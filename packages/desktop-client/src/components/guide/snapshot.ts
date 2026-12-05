import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';

/**
 * A category as it stood at the end of an earlier day this month: spending
 * up to that day, what the envelope had been funded with by then, and which
 * payments had posted. Today's view is the category as it is.
 */
export function getCategoryOnDay(
  category: GuideTrackCategory,
  date: string,
  isToday: boolean,
): GuideTrackCategory {
  // Pages loaded before the backend kept daily history can't look back
  if (isToday || !category.spentByDay || !category.fundedByDay) {
    return category;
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
  };
}
