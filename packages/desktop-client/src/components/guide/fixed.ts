import type { GuidePayment } from '@actual-app/core/server/guide/payments';
import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';

import type { PaceLevel } from './pace';

export type PaymentStatus =
  | 'paid'
  | 'covered'
  /** Short for now, but the next paycheck's share arrives before it's due */
  | 'incoming'
  | 'short'
  | 'overdue';

export type FixedPayment = GuidePayment & {
  /** Due by a day still ahead, so counted as paid on faith */
  isProjected?: boolean;
  status: PaymentStatus;
  /** For a payment the envelope can't cover yet, what's missing */
  shortBy: number;
  /** Days from today until it's due (negative once past) */
  daysAway: number;
};

export type FixedRow = {
  id: string;
  name: string;
  plan: number;
  funded: number;
  spent: number;
  balance: number;
  payments: FixedPayment[];
  /** Still to come out of the envelope this month */
  stillToPay: number;
  /** How much more the envelope needs before its payments come due */
  needsFunding: number;
  /** The share of the next paycheck the plan would move in */
  comingSoon: number;
  /** Of what's funded, what expected paychecks would add by then */
  projectedFunding: number;
  /** Of what the envelope needs, what the next paycheck covers in time */
  coveredByPaycheck: number;
  /** The first payment neither the envelope nor the next paycheck covers */
  nextShort: FixedPayment | null;
  level: PaceLevel | null;
};

// A payment this close that the envelope can't cover is urgent
const URGENT_DAYS = 3;
// Payments post a few days late; only call one overdue after that
const GRACE_DAYS = 3;

/**
 * The bills still to be paid, soonest first. Goes by what has really been
 * paid, so looking at another day doesn't change the list
 */
export function getUnpaidPayments(payments: FixedPayment[]) {
  return payments
    .filter(
      payment =>
        payment.paidOn === null &&
        (!payment.isPaid || payment.isProjected) &&
        !payment.isSkipped,
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * One fixed category's month: its scheduled payments in date order, each
 * marked paid, covered by what's in the envelope, short, or overdue
 */
export function getFixedRow(
  category: Pick<
    GuideTrackCategory,
    'id' | 'name' | 'planned' | 'budgeted' | 'funded' | 'spent' | 'balance'
  > & {
    payments: Array<GuidePayment & { isProjected?: boolean }>;
    comingSoon?: number;
    projectedFunding?: number;
  },
  today: string,
  /** When the next paycheck lands, if it's this month */
  nextPayday: string | null = null,
): FixedRow {
  const plan = Math.max(0, category.planned ?? category.budgeted);
  let available = Math.max(0, category.balance);
  let stillToPay = 0;
  let needsFunding = 0;
  const comingSoon = Math.max(
    0,
    Math.min(category.comingSoon ?? 0, plan - category.funded),
  );
  let incoming = comingSoon;
  let coveredByPaycheck = 0;

  const payments = category.payments.map(payment => {
    const daysAway = monthUtils.differenceInCalendarDays(payment.date, today);
    let status: PaymentStatus;
    let shortBy = 0;
    if (payment.isPaid) {
      status = 'paid';
    } else {
      stillToPay += payment.amount;
      if (available >= payment.amount) {
        available -= payment.amount;
        status = daysAway < -GRACE_DAYS ? 'overdue' : 'covered';
      } else {
        shortBy = payment.amount - available;
        needsFunding += shortBy;
        available = 0;
        if (daysAway < -GRACE_DAYS) {
          status = 'overdue';
        } else if (
          nextPayday &&
          payment.date >= nextPayday &&
          incoming >= shortBy
        ) {
          incoming -= shortBy;
          coveredByPaycheck += shortBy;
          status = 'incoming';
        } else {
          // Once one payment misses out, later ones can't jump the queue
          incoming = 0;
          status = 'short';
        }
      }
    }
    return { ...payment, status, shortBy, daysAway };
  });

  const nextShort = payments.find(p => p.status === 'short') ?? null;

  let level: PaceLevel | null;
  if (category.balance < 0 || payments.some(p => p.status === 'overdue')) {
    level = 'off-track';
  } else if (payments.length > 0) {
    if (nextShort) {
      level = nextShort.daysAway <= URGENT_DAYS ? 'off-track' : 'drifting';
    } else {
      level = category.funded >= plan ? 'great' : 'fine';
    }
  } else if (plan <= 0) {
    level = category.spent > 0 ? 'drifting' : null;
  } else if (category.spent > plan) {
    level = 'drifting';
  } else {
    level = category.funded >= plan ? 'great' : 'fine';
  }

  return {
    id: category.id,
    name: category.name,
    plan,
    funded: category.funded,
    spent: category.spent,
    balance: category.balance,
    payments,
    stillToPay,
    needsFunding,
    comingSoon,
    projectedFunding: category.projectedFunding ?? 0,
    coveredByPaycheck,
    nextShort,
    level,
  };
}
