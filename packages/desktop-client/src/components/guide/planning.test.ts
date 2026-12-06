import type { GuidePayment } from '@actual-app/core/server/guide/payments';
import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';
import { describe, expect, it } from 'vitest';

import { getPlanNeeds } from './planning';

function category(values: Partial<GuideTrackCategory>): GuideTrackCategory {
  return {
    id: 'c',
    name: 'Category',
    planned: 0,
    budgeted: 0,
    funded: 0,
    spent: 0,
    balance: 0,
    comingSoon: 0,
    spentByDay: [],
    fundedByDay: [],
    payments: [],
    goals: [],
    ...values,
  };
}

function bill(values: Partial<GuidePayment>): GuidePayment {
  return {
    scheduleId: 's',
    name: 'Bill',
    date: '2026-12-10',
    amount: 10000,
    isPaid: false,
    paidOn: null,
    canPost: true,
    isAutopay: false,
    ...values,
  };
}

const base = {
  sections: { flexible: ['flex'], savings: ['save'] },
  today: '2026-12-05',
  nextIncomeDate: '2026-12-19',
  month: '2026-12',
};

describe('getPlanNeeds', () => {
  it('asks for overspending, bills, savings, weeks of spending, then the rest', () => {
    const needs = getPlanNeeds({
      ...base,
      available: 1_000_000,
      groups: [
        {
          id: 'bills',
          categories: [
            category({
              id: 'phone',
              planned: 15000,
              payments: [
                bill({ date: '2026-12-12' }),
                bill({ date: '2026-12-26' }),
              ],
            }),
          ],
        },
        {
          id: 'flex',
          categories: [
            category({ id: 'food', planned: 62000, balance: -2000 }),
          ],
        },
        { id: 'save', categories: [category({ id: 'trip', planned: 30000 })] },
      ],
    });

    expect(needs.map(n => [n.tier, n.categoryId, n.amount])).toEqual([
      ['overspent', 'food', 2000],
      // Only the bill before the next paycheck now; the other comes later
      ['bills', 'phone', 10000],
      // Dec 5 to Dec 18 is two weeks of a $620 month: $140 a week
      ['savings', 'trip', 30000],
      ['spending', 'food', 28000],
      ['rest', 'phone', 5000],
      ['rest', 'food', 34000],
    ]);
  });

  it('suggests only what the money on hand covers, most urgent first', () => {
    const needs = getPlanNeeds({
      ...base,
      available: 15000,
      groups: [
        {
          id: 'bills',
          categories: [
            category({ id: 'phone', planned: 10000, payments: [bill({})] }),
          ],
        },
        { id: 'save', categories: [category({ id: 'trip', planned: 30000 })] },
      ],
    });
    expect(needs.map(n => n.suggested)).toEqual([10000, 5000]);
  });

  it('counts what the envelope already holds against what is due', () => {
    const [need] = getPlanNeeds({
      ...base,
      available: 50000,
      groups: [
        {
          id: 'bills',
          categories: [
            category({
              id: 'phone',
              planned: 10000,
              budgeted: 6000,
              funded: 6000,
              balance: 6000,
              payments: [bill({})],
            }),
          ],
        },
      ],
    });
    expect(need).toMatchObject({ tier: 'bills', amount: 4000 });
  });

  it("passes a skipped row's share on to the rows after it", () => {
    const needs = getPlanNeeds({
      ...base,
      available: 15000,
      skipped: ['bills-phone'],
      groups: [
        {
          id: 'bills',
          categories: [
            category({ id: 'phone', planned: 10000, payments: [bill({})] }),
          ],
        },
        { id: 'save', categories: [category({ id: 'trip', planned: 30000 })] },
      ],
    });
    expect(needs.map(n => [n.key, n.suggested, n.isSkipped])).toEqual([
      ['bills-phone', 0, true],
      ['savings-trip', 15000, false],
    ]);
  });

  it("asks for only the paycheck's share of savings when proportional", () => {
    const needs = getPlanNeeds({
      ...base,
      available: 100000,
      savingsShare: 0.25,
      groups: [
        {
          id: 'save',
          categories: [
            category({ id: 'trip', planned: 30000 }),
            // Most of this month is already in: only what's left is asked
            category({ id: 'car', planned: 40000, funded: 35000 }),
          ],
        },
      ],
    });
    expect(
      needs
        .filter(n => n.tier === 'savings')
        .map(n => [n.categoryId, n.amount]),
    ).toEqual([
      ['trip', 7500],
      ['car', 5000],
    ]);
  });
});
