import { getSheetValue, isTrackingBudget } from '#server/budget/actions';
import { dryRunAllCategoryTemplates } from '#server/budget/goal-template';
import * as db from '#server/db';
import * as monthUtils from '#shared/months';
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

export type GuideTrack = {
  month: string;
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

  return { month, groups: result, templateErrors: errors };
}
