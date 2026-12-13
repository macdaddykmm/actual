import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';

export type TrendPoint = {
  /** Day of the month, from 0 (nothing spent yet) */
  day: number;
  /** Spent in all by the end of that day */
  amount: number;
};

export type SpendingTrend = {
  /** Spending so far, up to the day the trend starts from */
  spent: TrendPoint[];
  /** Where it's heading, from that day to the end of the month */
  projection: TrendPoint[];
  /** Spent in all by the end of the month if the trend holds */
  projected: number;
  /** How far past the plan that lands (0 when it stays within, or no plan) */
  overBy: number;
};

type TrendCategory = Pick<
  GuideTrackCategory,
  'planned' | 'budgeted' | 'spentByDay' | 'payments'
>;

/**
 * Where a category's spending is heading. Everyday spending carries on at its
 * average daily pace so far; scheduled bills are left out of that pace and
 * added on the day they're due, so one paid early isn't counted on repeat.
 */
export function getSpendingTrend(
  category: TrendCategory,
  {
    day,
    today,
    daysInMonth,
  }: {
    /** The day to look ahead from: today, or an earlier one */
    day: number;
    today: number;
    daysInMonth: number;
  },
): SpendingTrend {
  const byDay = category.spentByDay ?? [];
  const from = Math.min(day, today);

  const spent: TrendPoint[] = [{ day: 0, amount: 0 }];
  let total = 0;
  for (let d = 1; d <= from; d++) {
    total += byDay[d - 1] ?? 0;
    spent.push({ day: d, amount: total });
  }

  const dayOf = (date: string) => Number(date.slice(8));
  let paidBills = 0;
  const billsByDay = new Map<number, number>();
  for (const payment of category.payments) {
    if (payment.paidOn !== null) {
      if (payment.paidOn.slice(0, 7) !== payment.date.slice(0, 7)) continue;
      const paidDay = dayOf(payment.paidOn);
      if (paidDay <= from) {
        paidBills += payment.amount;
        continue;
      }
      // Already entered for a day after today: counted from the entry below
      if (paidDay > today) continue;
    } else if (payment.isSkipped) {
      continue;
    }
    // A bill that's late is expected next
    const due = Math.max(dayOf(payment.date), from + 1);
    billsByDay.set(due, (billsByDay.get(due) ?? 0) + payment.amount);
  }

  const pace = from > 0 ? Math.max(0, total - paidBills) / from : 0;
  const projection: TrendPoint[] = [{ day: from, amount: total }];
  let running = total;
  for (let d = from + 1; d <= daysInMonth; d++) {
    running += pace + (billsByDay.get(d) ?? 0);
    // Transactions already entered for days still ahead
    if (d > today) running += byDay[d - 1] ?? 0;
    projection.push({ day: d, amount: Math.round(running) });
  }

  const projected = projection[projection.length - 1].amount;
  const plan = Math.max(0, category.planned ?? category.budgeted);
  const past = projected - plan;
  return {
    spent,
    projection,
    projected,
    // Less than a whole unit of money over is as good as on plan
    overBy: plan > 0 && past >= 100 ? past : 0,
  };
}
