import type { GuidePayment } from '@actual-app/core/server/guide/payments';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';

export type UpcomingBill = GuidePayment & {
  /** The category it's paid from, or null when Guide can't tell */
  categoryName: string | null;
  /** Due before today and not paid yet */
  isOverdue: boolean;
};

/**
 * When the money on hand next gets topped up: the next paycheck still
 * expected this month, or else the end of the month
 */
export function getNextIncomeDate(track: GuideTrack, today: string) {
  const expected = (track.incomeMoments ?? []).find(
    moment => !moment.isReceived && moment.date > today,
  );
  return expected?.date ?? null;
}

/**
 * Bills not paid or skipped yet that come due before the next income
 * arrives, overdue ones included, soonest first
 */
export function getUpcomingBills(
  track: GuideTrack,
  today: string,
): { bills: UpcomingBill[]; until: string | null } {
  const until = getNextIncomeDate(track, today);
  const lastDay = until
    ? monthUtils.subDays(until, 1)
    : monthUtils.lastDayOfMonth(track.month);

  const withCategory = [
    ...track.groups.flatMap(group =>
      group.categories.flatMap(category =>
        category.payments.map(payment => ({
          ...payment,
          categoryName: category.name as string | null,
        })),
      ),
    ),
    ...(track.unmatchedPayments ?? []).map(payment => ({
      ...payment,
      categoryName: null,
    })),
  ];

  const bills = withCategory
    .filter(
      payment =>
        !payment.isPaid && !payment.isSkipped && payment.date <= lastDay,
    )
    .map(payment => ({ ...payment, isOverdue: payment.date < today }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return { bills, until };
}
