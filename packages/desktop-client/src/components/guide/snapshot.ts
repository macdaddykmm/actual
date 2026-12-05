import type { GuidePayment } from '@actual-app/core/server/guide/payments';
import type {
  GuideProjection,
  GuideTrackCategory,
} from '@actual-app/core/server/guide/track';

export type ShownPayment = GuidePayment & {
  /** Due by the shown day but not paid yet: counted as paid, on faith */
  isProjected?: boolean;
};

/** A category as it stands on the day shown, past, present or projected */
export type ShownCategory = GuideTrackCategory & {
  payments: ShownPayment[];
  /** Of what's spent, what's projected rather than real */
  projectedSpent: number;
  /** Of what's funded, what expected paychecks would add */
  projectedFunding: number;
};

function asShown(category: GuideTrackCategory): ShownCategory {
  return { ...category, projectedSpent: 0, projectedFunding: 0 };
}

/**
 * A category on another day this month. Looking back: spending up to that
 * day, what the envelope had been funded with by then, and which payments
 * had posted. Looking ahead: expected paychecks shared out by the templates,
 * scheduled payments made, and the rest of the plan spent at an even pace.
 */
export function getCategoryOnDay(
  category: GuideTrackCategory,
  date: string,
  today: string,
  /** Templates' budget after each expected paycheck, for looking ahead */
  projections: GuideProjection[] = [],
): ShownCategory {
  if (date === today) return asShown(category);
  if (date > today) return getProjected(category, date, today, projections);

  // Pages loaded before the backend kept daily history can't look back
  if (!category.spentByDay || !category.fundedByDay) {
    return asShown(category);
  }
  const day = Number(date.slice(8));
  const spent = category.spentByDay
    .slice(0, day)
    .reduce((total, amount) => total + amount, 0);
  const funded = category.fundedByDay[day - 1] ?? category.funded;
  return {
    ...category,
    spent,
    funded,
    balance: funded - spent,
    // The next paycheck is about what's ahead, not a day already gone
    comingSoon: 0,
    payments: category.payments.map(payment => ({
      ...payment,
      isPaid:
        payment.isPaid && payment.paidOn !== null && payment.paidOn <= date,
    })),
    projectedSpent: 0,
    projectedFunding: 0,
  };
}

function getProjected(
  category: GuideTrackCategory,
  date: string,
  today: string,
  projections: GuideProjection[],
): ShownCategory {
  const budgetedAfter = (projection: GuideProjection | undefined) =>
    Math.max(
      category.budgeted,
      projection?.budgeted[category.id] ?? category.budgeted,
    );
  const arrived = projections.filter(p => p.date <= date);
  const next = projections.find(p => p.date > date);
  const budgeted = budgetedAfter(arrived[arrived.length - 1]);
  const projectedFunding = budgeted - category.budgeted;

  let projectedSpent: number;
  const payments = category.payments.map((payment): ShownPayment => {
    const isProjected = !payment.isPaid && payment.date <= date;
    return isProjected ? { ...payment, isPaid: true, isProjected } : payment;
  });
  if (category.payments.length > 0) {
    // Bills on a schedule: what falls due by then
    projectedSpent = payments
      .filter(payment => payment.isProjected)
      .reduce((total, payment) => total + payment.amount, 0);
  } else {
    // Everything else: the rest of the plan, spread evenly over the month
    const plan = Math.max(0, category.planned ?? category.budgeted);
    const daysInMonth = category.spentByDay?.length || 30;
    const todayDay = Number(today.slice(8));
    const daysLeft = daysInMonth - todayDay;
    const share =
      daysLeft > 0 ? (Number(date.slice(8)) - todayDay) / daysLeft : 0;
    projectedSpent = Math.round(
      Math.max(0, plan - category.spent) * Math.min(share, 1),
    );
  }

  const funded = category.funded + projectedFunding;
  const spent = category.spent + projectedSpent;
  return {
    ...category,
    budgeted,
    funded,
    spent,
    balance: funded - spent,
    comingSoon: next ? budgetedAfter(next) - budgeted : 0,
    payments,
    projectedSpent,
    projectedFunding,
  };
}
