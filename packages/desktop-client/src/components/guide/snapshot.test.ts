import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';
import { describe, expect, it } from 'vitest';

import { getCategoryOnDay } from './snapshot';

const category: GuideTrackCategory = {
  id: 'groceries',
  name: 'Groceries',
  planned: 60000,
  budgeted: 60000,
  funded: 60000,
  spent: 25000,
  balance: 35000,
  comingSoon: 5000,
  spentByDay: [10000, 0, 15000, 0],
  fundedByDay: [30000, 30000, 60000, 60000],
  payments: [
    {
      scheduleId: 's',
      name: 'Bill',
      date: '2026-12-03',
      amount: 15000,
      isPaid: true,
      paidOn: '2026-12-03',
      isAutopay: false,
      canPost: true,
    },
  ],
  goals: [],
};

describe('getCategoryOnDay', () => {
  it('rebuilds spending, funding and payments as of an earlier day', () => {
    const past = getCategoryOnDay(category, '2026-12-02', '2026-12-04');
    expect(past.spent).toBe(10000);
    expect(past.funded).toBe(30000);
    expect(past.balance).toBe(20000);
    expect(past.comingSoon).toBe(0);
    expect(past.payments[0].isPaid).toBe(false);
  });

  it('leaves today as it is', () => {
    expect(getCategoryOnDay(category, '2026-12-04', '2026-12-04')).toEqual({
      ...category,
      projectedSpent: 0,
      projectedFunding: 0,
    });
  });

  it('projects paychecks, scheduled payments and an even pace ahead', () => {
    const bill = { ...category.payments[0], date: '2026-12-10', isPaid: false };
    const projections = [
      { date: '2026-12-08', extra: 0, budgeted: { groceries: 80000 } },
      { date: '2026-12-22', extra: 0, budgeted: { groceries: 90000 } },
    ];
    const ahead = getCategoryOnDay(
      { ...category, payments: [bill] },
      '2026-12-12',
      '2026-12-04',
      projections,
    );
    expect(ahead.projectedFunding).toBe(20000);
    expect(ahead.funded).toBe(80000);
    expect(ahead.comingSoon).toBe(10000);
    expect(ahead.projectedSpent).toBe(15000);
    expect(ahead.payments[0]).toMatchObject({
      isPaid: true,
      isProjected: true,
    });

    // Without a schedule, the rest of the plan (60000 - 25000) is spent
    // evenly over the days left: halfway from the 2nd to the 4th, half of it
    const paced = getCategoryOnDay(
      { ...category, payments: [] },
      '2026-12-03',
      '2026-12-02',
    );
    expect(paced.projectedSpent).toBe(17500);
  });
});
