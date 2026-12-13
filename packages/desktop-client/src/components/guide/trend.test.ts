import type { GuidePayment } from '@actual-app/core/server/guide/payments';
import { describe, expect, it } from 'vitest';

import { getSpendingTrend } from './trend';

const month = { day: 10, today: 10, daysInMonth: 30 };

function spending(days: Record<number, number>) {
  return Array.from({ length: 30 }, (_, index) => days[index + 1] ?? 0);
}

function bill(values: Partial<GuidePayment>): GuidePayment {
  return {
    scheduleId: 's',
    name: 'Bill',
    date: '2026-11-20',
    amount: 5000,
    isPaid: false,
    paidOn: null,
    canPost: true,
    isAutopay: false,
    ...values,
  };
}

const category = {
  planned: 30000,
  budgeted: 0,
  spentByDay: spending({ 2: 4000, 8: 6000 }),
  payments: [] as GuidePayment[],
};

describe('getSpendingTrend', () => {
  it('carries on at the average daily pace', () => {
    const trend = getSpendingTrend(category, month);
    expect(trend.spent).toHaveLength(11);
    expect(trend.spent[10]).toEqual({ day: 10, amount: 10000 });
    expect(trend.projection[0]).toEqual({ day: 10, amount: 10000 });
    expect(trend.projected).toBe(30000);
    expect(trend.overBy).toBe(0);
  });

  it('says how far past the plan it lands', () => {
    const trend = getSpendingTrend({ ...category, planned: 25000 }, month);
    expect(trend.overBy).toBe(5000);
  });

  it('counts scheduled bills once, on their day', () => {
    const trend = getSpendingTrend(
      {
        ...category,
        payments: [
          bill({ date: '2026-11-08', isPaid: true, paidOn: '2026-11-08' }),
          bill({ date: '2026-11-20' }),
          bill({ date: '2026-11-03', isSkipped: true }),
        ],
      },
      month,
    );
    // 5000 of everyday spending over 10 days, then one more bill
    expect(trend.projected).toBe(10000 + 500 * 20 + 5000);
    const jump = (day: number) =>
      trend.projection[day - 10].amount - trend.projection[day - 11].amount;
    expect(jump(19)).toBe(500);
    expect(jump(20)).toBe(5500);
  });

  it('looks ahead from an earlier day without knowing what came after', () => {
    const trend = getSpendingTrend(category, { ...month, day: 5 });
    expect(trend.projected).toBe(24000);
  });

  it('adds transactions already entered for later days', () => {
    const trend = getSpendingTrend(
      { ...category, spentByDay: spending({ 2: 10000, 25: 2000 }) },
      month,
    );
    expect(trend.projected).toBe(32000);
  });

  it('never projects refunds forward, and has no limit without a plan', () => {
    const trend = getSpendingTrend(
      { ...category, planned: null, spentByDay: spending({ 3: -2000 }) },
      month,
    );
    expect(trend.projected).toBe(-2000);
    expect(trend.overBy).toBe(0);
  });
});
