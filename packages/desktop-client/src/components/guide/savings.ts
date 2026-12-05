import type { GuideGoal } from '@actual-app/core/server/guide/goals';
import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';

import type { PaceLevel } from './pace';

export type SavingsRow = {
  id: string;
  name: string;
  /** What the fund holds now */
  saved: number;
  /** This month's contribution from the templates */
  plan: number;
  /** Moved into the fund this month */
  contributed: number;
  /** Planned for this month but not moved in yet */
  stillToFund: number;
  /** The share of the next paycheck the plan would move in */
  comingSoon: number;
  /** Spent out of the fund this month */
  withdrawn: number;
  /** The target the rail measures against, if any */
  goal: GuideGoal | null;
  otherGoals: GuideGoal[];
  /** Saved as a share of the goal, from 0 (none) to 1 (reached) */
  progress: number | null;
  level: PaceLevel | null;
};

/**
 * One savings fund: what's saved, what this month adds or takes out, and how
 * far along its goal is
 */
export function getSavingsRow(
  category: Pick<
    GuideTrackCategory,
    'id' | 'name' | 'planned' | 'budgeted' | 'spent' | 'balance'
  > & { goals: GuideGoal[]; comingSoon?: number },
  /** No more income is expected this month to fund what's still planned */
  isIncomeDone: boolean,
): SavingsRow {
  const plan = Math.max(0, category.planned ?? 0);
  const contributed = category.budgeted;
  const stillToFund = Math.max(0, plan - contributed);
  const [goal = null, ...otherGoals] = category.goals;
  const saved = category.balance;
  const progress =
    goal && goal.amount > 0
      ? Math.max(0, Math.min(saved / goal.amount, 1))
      : null;

  let level: PaceLevel | null;
  if (saved < 0) {
    level = 'off-track';
  } else if (goal && saved >= goal.amount) {
    level = 'great';
  } else if (plan > 0) {
    if (stillToFund === 0) {
      level = 'great';
    } else if (contributed > 0 || !isIncomeDone) {
      level = 'fine';
    } else {
      level = 'drifting';
    }
  } else {
    level = goal || saved > 0 ? 'fine' : null;
  }

  return {
    id: category.id,
    name: category.name,
    saved,
    plan,
    contributed,
    stillToFund,
    comingSoon: Math.min(category.comingSoon ?? 0, stillToFund),
    withdrawn: Math.max(0, category.spent),
    goal,
    otherGoals,
    progress,
    level,
  };
}
