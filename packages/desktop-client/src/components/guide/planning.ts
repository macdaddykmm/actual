import type { GuideGoal } from '@actual-app/core/server/guide/goals';
import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';

/** Where money is needed, most urgent first */
export type PlanTierId =
  | 'overspent'
  | 'bills'
  | 'savings'
  | 'spending'
  | 'rest';

/** The space between the parts of Plan mode */
export function planGap(isNarrow: boolean) {
  return isNarrow ? 22 : 28;
}

/** The columns of a plan row on wide screens */
export const PLAN_ROW_COLUMNS = 'minmax(200px, 1fr) 100px 130px 160px 120px';

export const PLAN_TIER_ORDER: PlanTierId[] = [
  'overspent',
  'bills',
  'savings',
  'spending',
  'rest',
];

export type PlanNeedReason =
  | { kind: 'overspent' }
  /** Bills due before the next income, soonest first */
  | {
      kind: 'bills';
      /** The soonest due date, for ordering */
      date: string;
      bills: { name: string; date: string }[];
    }
  /** Variable spending for the weeks until the next income */
  | { kind: 'weeks'; weeks: number; weekly: number; until: string }
  /** This month's share toward a fund, and the fund's long-term goal */
  | { kind: 'savings'; goal: GuideGoal | null }
  | { kind: 'rest' };

export type PlanNeed = {
  /** Unique per row: a category can need money in more than one tier */
  key: string;
  tier: PlanTierId;
  categoryId: string;
  name: string;
  /** What the envelope holds now */
  balance: number;
  /** The month's whole plan for the category */
  plan: number;
  /** Spent so far this month */
  spent: number;
  /** What this row asks for */
  amount: number;
  /** What the money ready to budget can cover, most urgent rows first */
  suggested: number;
  /** Set aside for now: suggests nothing, leaving its share to the rest */
  isSkipped: boolean;
  reason: PlanNeedReason;
};

export type PlanSections = {
  /** Category groups followed as variable spending */
  flexible: string[];
  /** Category groups followed as savings funds */
  savings: string[];
};

type PlanGroup = { id: string; categories: GuideTrackCategory[] };

export type PlanInput = {
  groups: PlanGroup[];
  sections: PlanSections;
  /** Money ready to budget */
  available: number;
  today: string;
  /** When the next income is expected, if it's this month */
  nextIncomeDate: string | null;
  month: string;
  /** Rows set aside for now, by key */
  skipped?: string[];
  /**
   * The part of each fund's month to ask for now, from 0 to 1: the money on
   * hand as a share of the month's income. Unset asks for the whole month.
   */
  savingsShare?: number | null;
};

/**
 * What needs money from what's ready to budget, most urgent first: envelopes
 * already overspent, bills due before the next income, this month's savings,
 * variable spending for the weeks until then, and the rest of the month's
 * plan. Each row suggests what the money on hand can cover, in that order.
 */
export function getPlanNeeds({
  groups,
  sections,
  available,
  today,
  nextIncomeDate,
  month,
  skipped = [],
  savingsShare = null,
}: PlanInput): PlanNeed[] {
  const daysInMonth = Number(monthUtils.lastDayOfMonth(month).slice(8));
  const monthEnd = monthUtils.lastDayOfMonth(month);
  // Money has to last until the day before the next income arrives
  const until = nextIncomeDate
    ? monthUtils.subDays(nextIncomeDate, 1)
    : monthEnd;
  const daysToCover = Math.max(
    1,
    monthUtils.differenceInCalendarDays(until, today) + 1,
  );
  const weeks = Math.ceil(daysToCover / 7);

  const needs: Omit<PlanNeed, 'suggested' | 'isSkipped'>[] = [];
  const add = (
    tier: PlanTierId,
    category: GuideTrackCategory,
    amount: number,
    reason: PlanNeedReason,
  ) => {
    if (amount <= 0) return;
    needs.push({
      key: `${tier}-${category.id}`,
      tier,
      categoryId: category.id,
      name: category.name,
      balance: category.balance,
      plan: Math.max(0, category.planned ?? category.budgeted),
      spent: category.spent,
      amount,
      reason,
    });
  };

  for (const group of groups) {
    const isFlexible = sections.flexible.includes(group.id);
    const isSavings = sections.savings.includes(group.id);
    for (const category of group.categories) {
      const plan = Math.max(0, category.planned ?? category.budgeted);
      // What's in the envelope once any overspending is covered
      let onHand = Math.max(0, category.balance);
      // This month's plan still to come, shrinking as earlier tiers ask
      let planLeft = Math.max(0, plan - category.funded);

      if (category.balance < 0) {
        add('overspent', category, -category.balance, { kind: 'overspent' });
      }

      const dueSoon = category.payments.filter(
        payment => !payment.isPaid && payment.date <= until,
      );
      if (dueSoon.length > 0) {
        const total = dueSoon.reduce((sum, payment) => sum + payment.amount, 0);
        const need = Math.max(0, total - onHand);
        onHand = Math.max(0, onHand - total);
        planLeft = Math.max(0, planLeft - need);
        const bills = [...dueSoon]
          .sort((a, b) => a.date.localeCompare(b.date))
          .map(payment => ({ name: payment.name, date: payment.date }));
        add('bills', category, need, {
          kind: 'bills',
          date: bills[0].date,
          bills,
        });
      } else if (isFlexible && category.payments.length === 0 && plan > 0) {
        // The month's plan split into weeks, for the weeks until the next
        // income, never past what's left of the plan
        const weekly = Math.round((plan * 7) / daysInMonth);
        const upcoming = Math.min(
          weekly * weeks,
          Math.max(0, plan - category.spent),
        );
        const need = Math.max(0, upcoming - onHand);
        planLeft = Math.max(0, planLeft - need);
        add('spending', category, need, {
          kind: 'weeks',
          weeks,
          weekly,
          until,
        });
      }

      if (isSavings) {
        // Only this paycheck's share of the month, never past what's left
        const ask =
          savingsShare === null
            ? planLeft
            : Math.min(planLeft, Math.round(plan * savingsShare));
        add('savings', category, ask, {
          kind: 'savings',
          goal: category.goals[0] ?? null,
        });
        planLeft = 0;
      }
      add('rest', category, planLeft, { kind: 'rest' });
    }
  }

  // Within a tier, bills go by due date; the others keep the budget's order
  const ordered = PLAN_TIER_ORDER.flatMap(tier => {
    const rows = needs.filter(need => need.tier === tier);
    if (tier === 'bills') {
      rows.sort((a, b) =>
        a.reason.kind === 'bills' && b.reason.kind === 'bills'
          ? a.reason.date.localeCompare(b.reason.date)
          : 0,
      );
    }
    if (tier === 'overspent') {
      rows.sort((a, b) => b.amount - a.amount);
    }
    return rows;
  });

  let remaining = Math.max(0, available);
  return ordered.map(need => {
    if (skipped.includes(need.key)) {
      return { ...need, suggested: 0, isSkipped: true };
    }
    const suggested = Math.min(need.amount, remaining);
    remaining -= suggested;
    return { ...need, suggested, isSkipped: false };
  });
}
