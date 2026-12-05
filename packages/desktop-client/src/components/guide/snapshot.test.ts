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
    },
  ],
  goals: [],
};

describe('getCategoryOnDay', () => {
  it('rebuilds spending, funding and payments as of an earlier day', () => {
    const past = getCategoryOnDay(category, '2026-12-02', false);
    expect(past.spent).toBe(10000);
    expect(past.funded).toBe(30000);
    expect(past.balance).toBe(20000);
    expect(past.comingSoon).toBe(0);
    expect(past.payments[0].isPaid).toBe(false);
  });

  it('leaves today as it is', () => {
    expect(getCategoryOnDay(category, '2026-12-04', true)).toBe(category);
  });
});
