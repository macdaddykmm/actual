import type { GuideTrackCategory } from '@actual-app/core/server/guide/track';
import { describe, expect, it } from 'vitest';

import {
  getMonthProgress,
  getPaceLevel,
  getPaceRow,
  getPaceScale,
  summarizePace,
} from './pace';

function category(
  values: Partial<GuideTrackCategory> = {},
): GuideTrackCategory {
  return {
    id: 'groceries',
    name: 'Groceries',
    planned: 80000,
    budgeted: 50000,
    funded: 50000,
    spent: 0,
    balance: 50000,
    comingSoon: 0,
    spentByDay: [],
    fundedByDay: [],
    payments: [],
    goals: [],
    ...values,
  };
}

describe('getMonthProgress', () => {
  it('counts today as part of the month', () => {
    expect(getMonthProgress('2026-12', '2026-12-05')).toEqual({
      day: 5,
      daysInMonth: 31,
      fraction: 5 / 31,
      position: 4.5 / 31,
    });
  });

  it('treats past months as finished and future ones as not started', () => {
    expect(getMonthProgress('2026-11', '2026-12-05').fraction).toBe(1);
    expect(getMonthProgress('2027-01', '2026-12-05').fraction).toBe(0);
  });
});

describe('getPaceRow', () => {
  it('measures pace against the plan, not what is funded so far', () => {
    const row = getPaceRow(category({ spent: 41000, balance: 9000 }), 0.25);
    expect(row.expected).toBe(20000);
    expect(row.aheadBy).toBe(21000);
    expect(row.stillToFund).toBe(30000);
    expect(row.status).toBe('ahead');
  });

  it('is on pace within a small tolerance', () => {
    const row = getPaceRow(category({ spent: 21000, balance: 29000 }), 0.25);
    expect(row.status).toBe('on-pace');
  });

  it('calls an empty envelope overspent once the plan is funded', () => {
    const row = getPaceRow(
      category({ funded: 80000, spent: 90000, balance: -10000 }),
      0.9,
    );
    expect(row.status).toBe('overspent');
    expect(row.overspentBy).toBe(10000);
  });

  it('waits on funding when spending is still within the plan', () => {
    const row = getPaceRow(category({ spent: 60000, balance: -10000 }), 0.9);
    expect(row.status).toBe('before-funding');
    expect(row.overspentBy).toBe(0);
    expect(row.stillToFund).toBe(30000);
  });

  it('counts only spending past the plan as overspent before funding', () => {
    const row = getPaceRow(
      category({ planned: 15000, funded: 0, spent: 15100, balance: -15100 }),
      0.2,
    );
    expect(row.status).toBe('overspent');
    expect(row.overspentBy).toBe(100);
  });

  it('treats a plan spent in one go as done, not ahead', () => {
    const row = getPaceRow(
      category({ planned: 120000, funded: 120000, spent: 120000, balance: 0 }),
      0.15,
    );
    expect(row.status).toBe('done');
  });

  it('notes spending past the plan that the envelope still covers', () => {
    const row = getPaceRow(
      category({ planned: 10000, funded: 30000, spent: 15000, balance: 15000 }),
      0.9,
    );
    expect(row.status).toBe('over-plan');
  });

  it('uses the budgeted amount when there is no template', () => {
    const row = getPaceRow(category({ planned: null }), 0.5);
    expect(row.plan).toBe(50000);
    expect(row.hasTemplate).toBe(false);
    expect(row.stillToFund).toBe(0);
  });

  it('tells spending without a plan apart from a quiet category', () => {
    const none = { planned: null, budgeted: 0, funded: 0, balance: 0 };
    expect(getPaceRow(category(none), 0.5).status).toBe('idle');
    expect(
      getPaceRow(category({ ...none, spent: 2000, balance: 0 }), 0.5).status,
    ).toBe('unplanned');
  });
});

describe('coming soon', () => {
  it('shows only the share of the next paycheck that fits the plan', () => {
    const row = getPaceRow(
      category({ planned: 40000, funded: 10000, comingSoon: 50000 }),
      0.5,
    );
    expect(row.comingSoon).toBe(30000);
  });
});

describe('getPaceScale', () => {
  it('stretches to the longest track, up to a limit', () => {
    const rows = [
      getPaceRow(category({ funded: 96000 }), 0.5),
      getPaceRow(category({ id: 'gas' }), 0.5),
    ];
    expect(getPaceScale(rows)).toBe(1.2);
    expect(getPaceScale([getPaceRow(category({ funded: 800000 }), 0.5)])).toBe(
      1.5,
    );
  });
});

describe('summarizePace', () => {
  it('adds up the rows and lists the ones that need a look', () => {
    const rows = [
      getPaceRow(category({ spent: 41000, balance: 9000 }), 0.25),
      getPaceRow(
        category({ id: 'gas', name: 'Gas', spent: 60000, balance: -10000 }),
        0.25,
      ),
    ];
    const summary = summarizePace(rows);
    expect(summary.spent).toBe(101000);
    expect(summary.stillToFund).toBe(60000);
    expect(summary.ahead.map(row => row.id)).toEqual(['groceries']);
    expect(summary.overspent).toEqual([]);
    expect(summary.beforeFunding.map(row => row.id)).toEqual(['gas']);
  });
});

describe('getPaceLevel', () => {
  it('runs from great to off track', () => {
    const level = (values: Partial<GuideTrackCategory>, fraction = 0.5) =>
      getPaceLevel(getPaceRow(category(values), fraction));
    expect(level({ spent: 20000, balance: 30000 })).toBe('great');
    expect(level({ spent: 43000, balance: 7000 })).toBe('fine');
    expect(level({ spent: 35000, balance: 15000 }, 0.25)).toBe('drifting');
    expect(level({ funded: 80000, spent: 70000, balance: 10000 }, 0.25)).toBe(
      'off-track',
    );
    expect(level({ funded: 80000, spent: 90000, balance: -10000 })).toBe(
      'off-track',
    );
  });

  it('has nothing to say about a category with no plan or spending', () => {
    const none = { planned: null, budgeted: 0, funded: 0, balance: 0 };
    expect(getPaceLevel(getPaceRow(category(none), 0.5))).toBeNull();
  });
});
