import { aqlQuery } from '#server/aql';
import * as db from '#server/db';
import * as monthUtils from '#shared/months';
import { q } from '#shared/query';
import { getNextDate, getScheduledAmount } from '#shared/schedules';
import type {
  CategoryEntity,
  RuleConditionEntity,
  ScheduleEntity,
} from '#types/models';

import { getSheetValue, isTrackingBudget } from './actions';
import { dryRunAllCategoryTemplates } from './goal-template';

export type MonthPlanIncome = {
  scheduleId: ScheduleEntity['id'];
  name: string;
  date: string;
  amount: number;
  /** Set when asked to include income that has already arrived */
  isReceived?: boolean;
};

export type MonthPlan = {
  month: string;
  /** The amount each category's templates intend for the month */
  planned: Record<CategoryEntity['id'], number>;
  /** What each expense category has budgeted so far */
  budgeted: Record<CategoryEntity['id'], number>;
  /** Templated categories that are still short of their plan */
  stillToFund: number;
  /** Budgeted so far plus what is still to fund */
  totalPlanned: number;
  totalBudgeted: number;
  toBudget: number;
  /** Income schedules due this month that haven't been received yet */
  expectedIncome: MonthPlanIncome[];
  totalExpectedIncome: number;
  /** To Budget once the expected income arrives and the plan is funded */
  projected: number;
  errors: string[];
};

// Paychecks can land a few days before or after their scheduled date
const MATCH_WINDOW_DAYS = 4;

export async function getMonthPlan({
  month,
}: {
  month: string;
}): Promise<MonthPlan | null> {
  // Plans only make sense when money is moved into envelopes
  if (isTrackingBudget()) {
    return null;
  }

  const sheetName = monthUtils.sheetForMonth(month);
  const { planned, errors } = await dryRunAllCategoryTemplates(month);

  const { data: categories }: { data: CategoryEntity[] } = await aqlQuery(
    q('categories').filter({ is_income: false }).select(['id']),
  );

  const budgeted: Record<CategoryEntity['id'], number> = {};
  let totalBudgeted = 0;
  let stillToFund = 0;
  for (const { id } of categories) {
    budgeted[id] = await getSheetValue(sheetName, `budget-${id}`);
    totalBudgeted += budgeted[id];
    if (id in planned) {
      stillToFund += Math.max(0, planned[id] - budgeted[id]);
    }
  }

  const toBudget = await getSheetValue(sheetName, 'to-budget');
  const expectedIncome = await getExpectedIncome(month);
  const totalExpectedIncome = expectedIncome.reduce(
    (sum, income) => sum + income.amount,
    0,
  );

  return {
    month,
    planned,
    budgeted,
    stillToFund,
    totalPlanned: totalBudgeted + stillToFund,
    totalBudgeted,
    toBudget,
    expectedIncome,
    totalExpectedIncome,
    projected: toBudget + totalExpectedIncome - stillToFund,
    errors,
  };
}

export async function getExpectedIncome(
  month: string,
  { includeReceived = false }: { includeReceived?: boolean } = {},
): Promise<MonthPlanIncome[]> {
  const monthStart = monthUtils.firstDayOfMonth(month);
  const monthEnd = monthUtils.lastDayOfMonth(month);

  const { data: schedules }: { data: ScheduleEntity[] } = await aqlQuery(
    q('schedules').filter({ completed: false }).select('*'),
  );
  const accounts = await db.getAccounts();
  const offBudgetAccounts = new Set(
    accounts.filter(a => a.offbudget === 1).map(a => a.id),
  );
  // Money moved in from another account isn't income
  const transferPayees = new Set(
    (
      await db.all<{ id: string }>(
        'SELECT id FROM payees WHERE transfer_acct IS NOT NULL AND tombstone = 0',
      )
    ).map(p => p.id),
  );

  const incomeSchedules = schedules.filter(
    s =>
      getScheduledAmount(s._amount) > 0 &&
      !(s._account && offBudgetAccounts.has(s._account)) &&
      !(s._payee && transferPayees.has(s._payee)),
  );
  if (incomeSchedules.length === 0) {
    return [];
  }

  // Look a little before the month too, so a paycheck for the end of last
  // month that arrived late isn't taken for one of this month's
  const lookbackStart = monthUtils.subDays(monthStart, MATCH_WINDOW_DAYS * 2);
  const { data: linked }: { data: { schedule: string; date: string }[] } =
    await aqlQuery(
      q('transactions')
        .filter({
          schedule: { $oneof: incomeSchedules.map(s => s.id) },
          date: {
            $gte: monthUtils.subDays(lookbackStart, MATCH_WINDOW_DAYS),
            $lte: monthUtils.addDays(monthEnd, MATCH_WINDOW_DAYS),
          },
        })
        .options({ splits: 'none' })
        .select(['schedule', 'date']),
    );

  const expected: MonthPlanIncome[] = [];
  for (const schedule of incomeSchedules) {
    const dateCond = schedule._conditions?.find(c => c.field === 'date');
    if (!dateCond) continue;

    const occurrences = getOccurrences(dateCond, lookbackStart, monthEnd);
    const received = matchReceived(
      occurrences,
      linked.filter(t => t.schedule === schedule.id).map(t => t.date),
    );
    for (const date of occurrences) {
      if (date < monthStart) continue;
      const isReceived = received.has(date);
      if (isReceived && !includeReceived) continue;
      expected.push({
        scheduleId: schedule.id,
        name: schedule.name || '',
        date,
        amount: getScheduledAmount(schedule._amount),
        ...(includeReceived && { isReceived }),
      });
    }
  }
  return expected.sort((a, b) => a.date.localeCompare(b.date));
}

/** The schedule's dates from `start` to `end`, weekend rules applied */
export function getOccurrences(
  dateCond: Pick<RuleConditionEntity, 'op' | 'value'>,
  start: string,
  end: string,
): string[] {
  const dates: string[] = [];
  let from = start;
  // Daily schedules are the most frequent: at most ~45 dates in the range
  for (let i = 0; i < 64; i++) {
    const raw = getNextDate(dateCond, monthUtils._parse(from), true);
    // getNextDate falls back to the last date of a finished schedule
    if (raw == null || raw < from || raw > end) break;
    const date = getNextDate(dateCond, monthUtils._parse(raw)) ?? raw;
    if (!dates.includes(date)) dates.push(date);
    from = monthUtils.addDays(raw, 1);
  }
  return dates;
}

/** Pairs each received transaction with the nearest scheduled date */
export function matchReceived(
  occurrences: string[],
  transactionDates: string[],
): Map<string, string> {
  // Each matched scheduled date, with the date its transaction posted
  const received = new Map<string, string>();
  for (const txDate of [...transactionDates].sort()) {
    let best: string | null = null;
    let bestDistance = Infinity;
    for (const date of occurrences) {
      if (received.has(date)) continue;
      const distance = Math.abs(daysBetween(date, txDate));
      if (distance <= MATCH_WINDOW_DAYS && distance < bestDistance) {
        best = date;
        bestDistance = distance;
      }
    }
    if (best) received.set(best, txDate);
  }
  return received;
}

function daysBetween(a: string, b: string): number {
  return Math.round(
    (monthUtils._parse(b).getTime() - monthUtils._parse(a).getTime()) /
      86_400_000,
  );
}
