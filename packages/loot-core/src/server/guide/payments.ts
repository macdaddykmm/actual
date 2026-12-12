import { aqlQuery } from '#server/aql';
import { getOccurrences, matchReceived } from '#server/budget/month-plan';
import * as db from '#server/db';
import * as monthUtils from '#shared/months';
import { q } from '#shared/query';
import { getScheduledAmount } from '#shared/schedules';
import type { CategoryEntity, ScheduleEntity } from '#types/models';
import type { Template } from '#types/models/templates';

export type GuidePayment = {
  scheduleId: ScheduleEntity['id'];
  name: string;
  date: string;
  /** What the payment takes out, as a positive amount */
  amount: number;
  /** A transaction for this date has been linked to the schedule */
  isPaid: boolean;
  /** When that transaction posted */
  paidOn: string | null;
  /**
   * Not paid, but the schedule has moved on past it: skipped with "Skip next
   * date", so it's no longer coming
   */
  isSkipped?: boolean;
  /** Paid without the user doing anything: the schedule says so */
  isAutopay: boolean;
  /** The schedule names an account, so a transaction can be entered for it */
  canPost: boolean;
  /** Who it's paid to, for filling in a new transaction */
  payeeName?: string | null;
  /** The account it's paid from, for filling in a new transaction */
  accountId?: string | null;
  accountName?: string | null;
};

export type GuideMonthPayments = {
  byCategory: Map<CategoryEntity['id'], GuidePayment[]>;
  /** Payments whose category couldn't be worked out */
  unmatched: GuidePayment[];
};

// Bills can land a few days before or after their scheduled date
const MATCH_WINDOW_DAYS = 4;
// How far back a payee's spending is searched for its usual category
const PAYEE_HISTORY_DAYS = 180;

/**
 * Every scheduled payment due this month, paid or not, filed under the
 * category it draws from
 */
export async function getMonthPayments(
  month: string,
): Promise<GuideMonthPayments> {
  const monthStart = monthUtils.firstDayOfMonth(month);
  const monthEnd = monthUtils.lastDayOfMonth(month);

  const { data: schedules }: { data: ScheduleEntity[] } = await aqlQuery(
    q('schedules').filter({ completed: false }).select('*'),
  );
  const accounts = await db.getAccounts();
  const offBudget = new Set(
    accounts.filter(a => a.offbudget === 1).map(a => a.id),
  );
  const outgoing = schedules.filter(
    s =>
      getScheduledAmount(s._amount) < 0 &&
      !(s._account && offBudget.has(s._account)),
  );
  if (outgoing.length === 0) {
    return { byCategory: new Map(), unmatched: [] };
  }

  // Look before the month too, so last month's late payment isn't taken
  // for one of this month's
  const lookbackStart = monthUtils.subDays(monthStart, MATCH_WINDOW_DAYS * 2);
  const { data: linked }: { data: { schedule: string; date: string }[] } =
    await aqlQuery(
      q('transactions')
        .filter({
          schedule: { $oneof: outgoing.map(s => s.id) },
          date: {
            $gte: monthUtils.subDays(lookbackStart, MATCH_WINDOW_DAYS),
            $lte: monthUtils.addDays(monthEnd, MATCH_WINDOW_DAYS),
          },
        })
        .options({ splits: 'none' })
        .select(['schedule', 'date']),
    );

  const categoryFor = await getScheduleCategories(outgoing);

  // Each schedule's payee: unnamed schedules go by it, and a new
  // transaction for a bill starts with it
  const payeeIds = [
    ...new Set(outgoing.filter(s => s._payee).map(s => s._payee as string)),
  ];
  const payeeNames = new Map<string, string>();
  if (payeeIds.length > 0) {
    const rows = await db.all<{ id: string; name: string }>(
      `SELECT id, name FROM payees WHERE id IN (${payeeIds.map(() => '?').join(',')})`,
      payeeIds,
    );
    for (const row of rows) payeeNames.set(row.id, row.name);
  }
  const accountNames = new Map(accounts.map(a => [a.id, a.name]));

  const byCategory = new Map<CategoryEntity['id'], GuidePayment[]>();
  const unmatched: GuidePayment[] = [];
  for (const schedule of outgoing) {
    const dateCond = schedule._conditions?.find(c => c.field === 'date');
    if (!dateCond) continue;

    const occurrences = getOccurrences(dateCond, lookbackStart, monthEnd);
    const paid = matchReceived(
      occurrences,
      linked.filter(t => t.schedule === schedule.id).map(t => t.date),
    );
    const name =
      schedule.name ||
      (schedule._payee ? payeeNames.get(schedule._payee) : undefined) ||
      '';
    for (const date of occurrences) {
      if (date < monthStart) continue;
      const payment: GuidePayment = {
        scheduleId: schedule.id,
        name,
        date,
        amount: -getScheduledAmount(schedule._amount),
        isPaid: paid.has(date),
        paidOn: paid.get(date) ?? null,
        isSkipped:
          !paid.has(date) && !!schedule.next_date && date < schedule.next_date,
        isAutopay: schedule.posts_transaction || /autopay/i.test(name),
        canPost: !!schedule._account,
        payeeName: schedule._payee
          ? (payeeNames.get(schedule._payee) ?? null)
          : null,
        accountId: schedule._account ?? null,
        accountName: schedule._account
          ? (accountNames.get(schedule._account) ?? null)
          : null,
      };
      const categoryId = categoryFor.get(schedule.id);
      if (categoryId) {
        const list = byCategory.get(categoryId) ?? [];
        list.push(payment);
        byCategory.set(categoryId, list);
      } else {
        unmatched.push(payment);
      }
    }
  }

  for (const list of byCategory.values()) {
    list.sort((a, b) => a.date.localeCompare(b.date));
  }
  unmatched.sort((a, b) => a.date.localeCompare(b.date));
  return { byCategory, unmatched };
}

/**
 * The category each schedule pays from: named by a category's schedule
 * template, else set by the schedule's own rule, else where its own
 * transactions were filed, else where its payee's recent spending was filed
 */
async function getScheduleCategories(
  schedules: ScheduleEntity[],
): Promise<Map<ScheduleEntity['id'], CategoryEntity['id']>> {
  const result = new Map<ScheduleEntity['id'], CategoryEntity['id']>();

  const { data: categories }: { data: CategoryEntity[] } = await aqlQuery(
    q('categories').select(['id', 'is_income', 'goal_def']),
  );
  const expenseIds = new Set(
    categories.filter(c => !c.is_income).map(c => c.id),
  );

  const byTemplate = new Map<string, CategoryEntity['id']>();
  for (const category of categories) {
    if (!category.goal_def) continue;
    let templates: Template[];
    try {
      templates = JSON.parse(category.goal_def);
    } catch {
      continue;
    }
    for (const template of templates) {
      if (template.type !== 'schedule') continue;
      if (template.scheduleId) byTemplate.set(template.scheduleId, category.id);
      if (template.name) byTemplate.set(template.name.trim(), category.id);
    }
  }
  for (const schedule of schedules) {
    const categoryId =
      byTemplate.get(schedule.id) ??
      byTemplate.get((schedule.name || '').trim());
    if (categoryId) result.set(schedule.id, categoryId);
  }

  // A schedule's rule can file its payments itself
  for (const schedule of schedules) {
    if (result.has(schedule.id)) continue;
    const action = (schedule._actions ?? []).find(
      a => a.op === 'set' && a.field === 'category',
    );
    const categoryId = action && 'value' in action ? action.value : null;
    if (typeof categoryId === 'string' && expenseIds.has(categoryId)) {
      result.set(schedule.id, categoryId);
    }
  }

  const { data: own }: { data: { schedule: string; category: string }[] } =
    await aqlQuery(
      q('transactions')
        .filter({
          schedule: { $oneof: schedules.map(s => s.id) },
          category: { $ne: null },
        })
        .options({ splits: 'inline' })
        .orderBy({ date: 'desc' })
        .select(['schedule', 'category']),
    );
  for (const t of own) {
    if (!result.has(t.schedule) && expenseIds.has(t.category)) {
      result.set(t.schedule, t.category);
    }
  }

  const payees = [
    ...new Set(
      schedules
        .filter(s => !result.has(s.id) && s._payee)
        .map(s => s._payee as string),
    ),
  ];
  if (payees.length > 0) {
    const { data: recent }: { data: { payee: string; category: string }[] } =
      await aqlQuery(
        q('transactions')
          .filter({
            payee: { $oneof: payees },
            category: { $ne: null },
            date: {
              $gte: monthUtils.subDays(
                monthUtils.currentDay(),
                PAYEE_HISTORY_DAYS,
              ),
            },
          })
          .options({ splits: 'inline' })
          .orderBy({ date: 'desc' })
          .select(['payee', 'category']),
      );
    const byPayee = new Map<string, string>();
    for (const t of recent) {
      if (!byPayee.has(t.payee) && expenseIds.has(t.category)) {
        byPayee.set(t.payee, t.category);
      }
    }
    for (const schedule of schedules) {
      if (result.has(schedule.id) || !schedule._payee) continue;
      const categoryId = byPayee.get(schedule._payee);
      if (categoryId) result.set(schedule.id, categoryId);
    }
  }

  return result;
}
