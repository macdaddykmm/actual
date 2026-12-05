import { describe, expect, it } from 'vitest';

import { getSavingsRow } from './savings';

const fund = {
  id: 'trip',
  name: 'Trip fund',
  planned: 40000,
  budgeted: 0,
  spent: 0,
  balance: 120000,
  goals: [{ amount: 200000, month: '2027-04', kind: 'by' as const }],
};

describe('getSavingsRow', () => {
  it('measures what is saved against the soonest goal', () => {
    const row = getSavingsRow(fund, false);
    expect(row.progress).toBe(0.6);
    expect(row.stillToFund).toBe(40000);
    expect(row.level).toBe('fine');
  });

  it('drifts when nothing went in and no more income is coming', () => {
    expect(getSavingsRow(fund, true).level).toBe('drifting');
  });

  it('is great once this month is funded or the goal is reached', () => {
    expect(getSavingsRow({ ...fund, budgeted: 40000 }, true).level).toBe(
      'great',
    );
    expect(getSavingsRow({ ...fund, balance: 250000 }, true).level).toBe(
      'great',
    );
  });

  it('counts spending out of the fund as withdrawn', () => {
    const row = getSavingsRow({ ...fund, spent: 30000, balance: 90000 }, false);
    expect(row.withdrawn).toBe(30000);
  });
});
