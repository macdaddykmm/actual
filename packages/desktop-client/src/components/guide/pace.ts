import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';

export type PaceStatus =
  | 'overspent'
  | 'over-plan'
  | 'before-funding'
  | 'ahead'
  | 'done'
  | 'on-pace'
  | 'unplanned'
  | 'idle';

export type PaceRow = {
  id: string;
  name: string;
  /** The month's plan: the templates' amount, or what was budgeted without one */
  plan: number;
  hasTemplate: boolean;
  funded: number;
  spent: number;
  balance: number;
  /** Where spending would be today if it were spread evenly over the month */
  expected: number;
  /** Spending beyond the even pace (negative when below it) */
  aheadBy: number;
  /** Planned but not yet put in the envelope */
  stillToFund: number;
  /** The share of the next paycheck the plan would move in (within the plan) */
  comingSoon: number;
  /** Of what's spent, what's projected for a day still ahead */
  projectedSpent: number;
  /** Of what's funded, what expected paychecks would add by then */
  projectedFunding: number;
  /**
   * How far spending has gone past what the envelope will hold once the plan
   * is funded (0 unless overspent)
   */
  overspentBy: number;
  status: PaceStatus;
};

export type MonthProgress = {
  day: number;
  daysInMonth: number;
  /** How far through the month today is, from 0 to 1 */
  fraction: number;
  /**
   * Where today sits on a month's rail: the middle of its day, the same place
   * a payment or paycheck due that day is drawn (0 before the month starts)
   */
  position: number;
};

export type PaceSummary = {
  plan: number;
  funded: number;
  spent: number;
  stillToFund: number;
  expected: number;
  overspent: PaceRow[];
  ahead: PaceRow[];
  /** Spent within the plan, before the paycheck that funds it arrived */
  beforeFunding: PaceRow[];
};

// The scale shared by every track stops here, so one large envelope (a
// sinking fund, say) can't squeeze every other row
const MAX_SCALE = 1.5;

export function getMonthProgress(
  month: string,
  today: string = monthUtils.currentDay(),
): MonthProgress {
  const daysInMonth = Number(monthUtils.lastDayOfMonth(month).slice(8));
  const todayMonth = monthUtils.monthFromDate(today);
  let day = Number(today.slice(8));
  if (todayMonth > month) {
    day = daysInMonth;
  } else if (todayMonth < month) {
    day = 0;
  }
  return {
    day,
    daysInMonth,
    fraction: day / daysInMonth,
    position: day > 0 ? (day - 0.5) / daysInMonth : 0,
  };
}

export function getPaceRow(
  category: GuideTrackCategory & {
    projectedSpent?: number;
    projectedFunding?: number;
  },
  fraction: number,
): PaceRow {
  const hasTemplate = category.planned !== null;
  const plan = Math.max(0, category.planned ?? category.budgeted);
  const expected = Math.round(plan * fraction);
  const aheadBy = category.spent - expected;
  // Small differences are noise, not drift
  const tolerance = Math.max(Math.round(plan * 0.05), 100);

  const stillToFund = Math.max(0, plan - category.funded);
  const isFundedToPlan = category.funded >= plan;
  let status: PaceStatus;
  let overspentBy = 0;
  if (category.balance < 0) {
    if (isFundedToPlan || category.spent > plan) {
      status = 'overspent';
      // Paycheck by paycheck, the envelope runs dry before it is funded;
      // only spending past the plan is a real overspend
      overspentBy = isFundedToPlan ? -category.balance : category.spent - plan;
    } else {
      status = 'before-funding';
    }
  } else if (plan <= 0) {
    status = category.spent > 0 ? 'unplanned' : 'idle';
  } else if (category.spent > plan) {
    status = 'over-plan';
  } else if (category.spent >= plan - tolerance && category.spent > expected) {
    // A bill paid in one go, or a plan used up: done, not running ahead
    status = 'done';
  } else if (aheadBy > tolerance) {
    status = 'ahead';
  } else {
    status = 'on-pace';
  }

  return {
    id: category.id,
    name: category.name,
    plan,
    hasTemplate,
    funded: category.funded,
    spent: category.spent,
    balance: category.balance,
    expected,
    aheadBy,
    stillToFund,
    comingSoon: Math.min(category.comingSoon ?? 0, stillToFund),
    projectedSpent: category.projectedSpent ?? 0,
    projectedFunding: category.projectedFunding ?? 0,
    overspentBy,
    status,
  };
}

/**
 * How far past its plan the longest track reaches (1 = exactly the plan),
 * so every track can share one scale, and with it one "today" line
 */
export function getPaceScale(rows: PaceRow[]): number {
  let scale = 1;
  for (const row of rows) {
    if (row.plan <= 0) continue;
    scale = Math.max(scale, Math.max(row.funded, row.spent) / row.plan);
  }
  return Math.min(scale, MAX_SCALE);
}

export function summarizePace(rows: PaceRow[]): PaceSummary {
  const summary: PaceSummary = {
    plan: 0,
    funded: 0,
    spent: 0,
    stillToFund: 0,
    expected: 0,
    overspent: [],
    ahead: [],
    beforeFunding: [],
  };
  for (const row of rows) {
    summary.plan += row.plan;
    summary.funded += row.funded;
    summary.spent += row.spent;
    summary.stillToFund += row.stillToFund;
    summary.expected += row.expected;
    if (row.status === 'overspent') {
      summary.overspent.push(row);
    } else if (row.status === 'ahead' || row.status === 'over-plan') {
      summary.ahead.push(row);
    } else if (row.status === 'before-funding') {
      summary.beforeFunding.push(row);
    }
  }
  return summary;
}

/** How a category is doing, from best to worst, for its at-a-glance face */
export type PaceLevel = 'great' | 'fine' | 'drifting' | 'off-track';

// Running ahead by more than this share of the plan is well off track
const FAR_OFF_SHARE = 0.25;

export function getPaceLevel(row: PaceRow): PaceLevel | null {
  switch (row.status) {
    case 'idle':
      return null;
    case 'overspent':
      return 'off-track';
    case 'over-plan':
      return row.spent - row.plan > row.plan * 0.1 ? 'off-track' : 'drifting';
    case 'ahead':
      return row.aheadBy > row.plan * FAR_OFF_SHARE ? 'off-track' : 'drifting';
    case 'unplanned':
      return 'drifting';
    case 'before-funding':
      return 'fine';
    case 'done':
      return 'great';
    default:
      return row.aheadBy <= 0 ? 'great' : 'fine';
  }
}
