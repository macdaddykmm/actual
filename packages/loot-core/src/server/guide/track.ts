import { aqlQuery } from '#server/aql';
import { getSheetValue, isTrackingBudget } from '#server/budget/actions';
import {
  dryRunAllCategoryTemplates,
  dryRunTemplatesWithFunds,
} from '#server/budget/goal-template';
import { getExpectedIncome } from '#server/budget/month-plan';
import type { MonthPlanIncome } from '#server/budget/month-plan';
import * as db from '#server/db';
import * as monthUtils from '#shared/months';
import { q } from '#shared/query';
import type { CategoryEntity, CategoryGroupEntity } from '#types/models';
import type { Template } from '#types/models/templates';

import { getGoals } from './goals';
import type { GuideGoal } from './goals';
import { getBudgetedByDay, getDailySpending } from './history';
import type { ByDay } from './history';
import { getIncomeMoments } from './income';
import type { GuideIncomeMoment } from './income';
import { getMonthPayments } from './payments';
import type { GuidePayment } from './payments';

export type GuideTrackCategory = {
  id: CategoryEntity['id'];
  name: string;
  /** What the category's templates plan for the month, or null without any */
  planned: number | null;
  /** Budgeted this month */
  budgeted: number;
  /** In the envelope this month: budgeted plus what carried over */
  funded: number;
  /** Spent this month, net of refunds */
  spent: number;
  /** Left in the envelope */
  balance: number;
  /**
   * What the templates would move into the envelope from money ready to
   * budget plus the next paycheck this month, beyond what's there now
   */
  comingSoon: number;
  /** What was spent on each day of the month (refunds count against it) */
  spentByDay: ByDay;
  /** What the envelope had been funded with by the end of each day */
  fundedByDay: ByDay;
  /** Scheduled payments due this month that draw from this category */
  payments: GuidePayment[];
  /** Long-term targets from the category's templates, soonest first */
  goals: GuideGoal[];
};

export type GuideTrackGroup = {
  id: CategoryGroupEntity['id'];
  name: string;
  categories: GuideTrackCategory[];
};

export type GuideIncome = {
  /** Income that has arrived this month */
  received: number;
  /** Income scheduled for the rest of the month that hasn't arrived yet */
  stillExpected: number;
  /** Arrived, but not yet moved into envelopes */
  toBudget: number;
  /** Planned by templates (every category) but not in the envelopes yet */
  stillToFund: number;
  /** The next scheduled income, this month or the next */
  next: MonthPlanIncome | null;
  /** Spending this month that has no category yet */
  uncategorized: number;
  uncategorizedCount: number;
};

export type GuideProjection = {
  date: string;
  /** The expected income counted by this day, on top of what's on hand */
  extra: number;
  budgeted: Record<CategoryEntity['id'], number>;
};

export type GuideTrack = {
  month: string;
  income: GuideIncome;
  groups: GuideTrackGroup[];
  /**
   * After each expected paycheck this month (in date order, counting the
   * ones before it), what the templates would have budgeted to each
   * templated category, for looking ahead
   */
  projections: GuideProjection[];
  /** Income that arrived this month and scheduled income still expected */
  incomeMoments: GuideIncomeMoment[];
  /**
   * Whether envelope amounts on earlier days come from the budget's sync
   * history; without it (a budget that isn't synced) they're today's amounts
   */
  hasFundingHistory: boolean;
  /** Scheduled payments due this month that couldn't be tied to a category */
  unmatchedPayments: GuidePayment[];
  /** Why the templates couldn't be read; planned amounts are missing then */
  templateErrors: string[];
};

/**
 * Each expense category's month: its plan, what has been put in its envelope
 * so far, and what has been spent. Envelope budgets only.
 */
export async function getGuideTrack({
  month,
  detail = 'track',
}: {
  month: string;
  /**
   * 'plan' leaves out what only the Track view draws (projections, money
   * coming next paycheck, and spending and funding day by day), which is
   * most of the work
   */
  detail?: 'plan' | 'track';
}): Promise<GuideTrack | null> {
  const isTrack = detail === 'track';
  if (isTrackingBudget()) {
    return null;
  }

  const sheetName = monthUtils.sheetForMonth(month);
  const { planned, errors } = await dryRunAllCategoryTemplates(month);

  // In budget order, as the budget page shows them
  const groups = (await db.getCategoriesGrouped()).filter(
    group => !group.is_income && !group.hidden,
  );

  let stillToFund = 0;
  for (const [id, amount] of Object.entries(planned)) {
    const budgeted = await getSheetValue(sheetName, `budget-${id}`);
    stillToFund += Math.max(0, amount - budgeted);
  }
  const income = await getIncome(month, sheetName, stillToFund);
  const payments = await getMonthPayments(month);
  const incomeMoments = await getIncomeMoments(month);
  const projections = isTrack ? await getProjections(month) : [];
  const comingSoon = isTrack
    ? await getComingSoon(month, income.next, projections)
    : {};
  const templates = await getCategoryTemplates();
  const dailySpending = isTrack
    ? await getDailySpending(month)
    : new Map<CategoryEntity['id'], number[]>();
  const days = Number(monthUtils.lastDayOfMonth(month).slice(8));

  const result: GuideTrackGroup[] = [];
  for (const group of groups) {
    const categories: GuideTrackCategory[] = [];
    for (const category of group.categories) {
      if (category.hidden) continue;
      const budgeted = await getSheetValue(sheetName, `budget-${category.id}`);
      const sumAmount = await getSheetValue(
        sheetName,
        `sum-amount-${category.id}`,
      );
      const balance = await getSheetValue(sheetName, `leftover-${category.id}`);
      categories.push({
        id: category.id,
        name: category.name,
        planned: category.id in planned ? planned[category.id] : null,
        budgeted,
        // The balance is what was funded plus the month's (negative) spending
        funded: balance - sumAmount,
        spent: -sumAmount,
        balance,
        comingSoon: Math.max(
          0,
          (comingSoon[category.id] ?? budgeted) - budgeted,
        ),
        spentByDay: dailySpending.get(category.id) ?? new Array(days).fill(0),
        // Filled in below, once every category's budget history is read
        fundedByDay: [],
        payments: payments.byCategory.get(category.id) ?? [],
        goals: getGoals(templates.get(category.id) ?? [], month),
      });
    }
    if (categories.length > 0) {
      result.push({ id: group.id, name: group.name, categories });
    }
  }

  const allCategories = result.flatMap(group => group.categories);
  const { byCategory: budgetedByDay, hasHistory } = isTrack
    ? await getBudgetedByDay(
        month,
        new Map(allCategories.map(c => [c.id, c.budgeted])),
      )
    : {
        byCategory: new Map<CategoryEntity['id'], number[]>(),
        hasHistory: false,
      };
  for (const category of allCategories) {
    // Carryover from last month stays as it is; only this month's budget moves
    const carried = category.funded - category.budgeted;
    category.fundedByDay = (budgetedByDay.get(category.id) ?? []).map(
      budgeted => carried + budgeted,
    );
  }

  return {
    month,
    income,
    groups: result,
    incomeMoments,
    projections,
    hasFundingHistory: hasHistory,
    unmatchedPayments: payments.unmatched,
    templateErrors: errors,
  };
}

/**
 * How the templates would share out what's ready to budget plus the next
 * paycheck, when that paycheck lands this month
 */
async function getComingSoon(
  month: string,
  next: MonthPlanIncome | null,
  projections: GuideProjection[],
): Promise<Record<CategoryEntity['id'], number>> {
  const extra =
    next && monthUtils.monthFromDate(next.date) === month ? next.amount : 0;
  // The first projection is usually this very dry run: reuse it
  const first = projections[0];
  if (
    extra > 0 &&
    first &&
    first.date === next?.date &&
    first.extra === extra
  ) {
    return first.budgeted;
  }
  const { allocated, errors } = await dryRunTemplatesWithFunds(month, extra);
  return errors.length > 0 ? {} : allocated;
}

/**
 * How the templates would share out each expected paycheck this month as it
 * arrives, on top of what's ready to budget and the paychecks before it
 */
async function getProjections(month: string): Promise<GuideProjection[]> {
  const byDate = new Map<string, number>();
  for (const expected of await getExpectedIncome(month)) {
    byDate.set(
      expected.date,
      (byDate.get(expected.date) ?? 0) + expected.amount,
    );
  }
  const projections: GuideProjection[] = [];
  let extra = 0;
  for (const [date, amount] of [...byDate].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    extra += amount;
    const { allocated, errors } = await dryRunTemplatesWithFunds(month, extra);
    if (errors.length > 0) break;
    projections.push({ date, extra, budgeted: allocated });
  }
  return projections;
}

async function getCategoryTemplates(): Promise<
  Map<CategoryEntity['id'], Template[]>
> {
  const { data }: { data: Pick<CategoryEntity, 'id' | 'goal_def'>[] } =
    await aqlQuery(
      q('categories')
        .filter({ goal_def: { $ne: null } })
        .select(['id', 'goal_def']),
    );
  const result = new Map<CategoryEntity['id'], Template[]>();
  for (const category of data) {
    if (!category.goal_def) continue;
    try {
      result.set(category.id, JSON.parse(category.goal_def));
    } catch {
      // A note that can't be read has no goals to show
    }
  }
  return result;
}

async function getIncome(
  month: string,
  sheetName: string,
  stillToFund: number,
): Promise<GuideIncome> {
  const received = await getSheetValue(sheetName, 'total-income');
  const toBudget = await getSheetValue(sheetName, 'to-budget');

  const expected = await getExpectedIncome(month);
  const today = monthUtils.currentDay();
  let next = expected.find(income => income.date >= today) ?? expected[0];
  if (!next) {
    [next] = await getExpectedIncome(monthUtils.nextMonth(month));
  }

  const { data: uncategorized }: { data: { amount: number }[] } =
    await aqlQuery(
      q('transactions')
        .filter({
          date: {
            $gte: monthUtils.firstDayOfMonth(month),
            $lte: monthUtils.lastDayOfMonth(month),
          },
          category: null,
          amount: { $lt: 0 },
          'account.offbudget': false,
          'payee.transfer_acct': null,
        })
        .options({ splits: 'inline' })
        .select(['amount']),
    );

  return {
    received,
    stillExpected: expected.reduce((sum, income) => sum + income.amount, 0),
    toBudget,
    stillToFund,
    next: next ?? null,
    uncategorized: -uncategorized.reduce((sum, t) => sum + t.amount, 0),
    uncategorizedCount: uncategorized.length,
  };
}
