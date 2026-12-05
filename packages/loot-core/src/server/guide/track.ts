import { aqlQuery } from '#server/aql';
import { getSheetValue, isTrackingBudget } from '#server/budget/actions';
import { dryRunAllCategoryTemplates } from '#server/budget/goal-template';
import { getExpectedIncome } from '#server/budget/month-plan';
import type { MonthPlanIncome } from '#server/budget/month-plan';
import * as db from '#server/db';
import * as monthUtils from '#shared/months';
import { q } from '#shared/query';
import type { CategoryEntity, CategoryGroupEntity } from '#types/models';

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

export type GuideTrack = {
  month: string;
  income: GuideIncome;
  groups: GuideTrackGroup[];
  /** Why the templates couldn't be read; planned amounts are missing then */
  templateErrors: string[];
};

/**
 * Each expense category's month: its plan, what has been put in its envelope
 * so far, and what has been spent. Envelope budgets only.
 */
export async function getGuideTrack({
  month,
}: {
  month: string;
}): Promise<GuideTrack | null> {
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
      });
    }
    if (categories.length > 0) {
      result.push({ id: group.id, name: group.name, categories });
    }
  }

  return { month, income, groups: result, templateErrors: errors };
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
