import { describe, expect, it } from 'vitest';

import type { RecurConfig } from '#types/models';

import { getOccurrences, matchReceived } from './month-plan';

const recur = (config: RecurConfig) => ({
  op: 'isapprox' as const,
  value: { interval: 1, endMode: 'never', ...config } satisfies RecurConfig,
});

describe('getOccurrences', () => {
  it('lists every biweekly paycheck in the range', () => {
    const cond = recur({
      frequency: 'weekly',
      interval: 2,
      start: '2026-11-06',
    });
    expect(getOccurrences(cond, '2026-12-01', '2026-12-31')).toEqual([
      '2026-12-04',
      '2026-12-18',
    ]);
  });

  it('lists a monthly paycheck once', () => {
    const cond = recur({ frequency: 'monthly', start: '2026-01-15' });
    expect(getOccurrences(cond, '2027-01-01', '2027-01-31')).toEqual([
      '2027-01-15',
    ]);
  });

  it('moves a weekend date to the Friday before when asked to', () => {
    // 2027-05-15 is a Saturday
    const cond = recur({
      frequency: 'monthly',
      start: '2027-01-15',
      skipWeekend: true,
      weekendSolveMode: 'before',
    });
    expect(getOccurrences(cond, '2027-05-01', '2027-05-31')).toEqual([
      '2027-05-14',
    ]);
  });

  it('includes a one-time date only when it falls in the range', () => {
    const cond = { op: 'is' as const, value: '2026-12-10' };
    expect(getOccurrences(cond, '2026-12-01', '2026-12-31')).toEqual([
      '2026-12-10',
    ]);
    expect(getOccurrences(cond, '2027-01-01', '2027-01-31')).toEqual([]);
  });

  it('stops after a schedule has ended', () => {
    const cond = recur({
      frequency: 'monthly',
      start: '2026-10-01',
      endMode: 'after_n_occurrences',
      endOccurrences: 2,
    });
    expect(getOccurrences(cond, '2026-12-01', '2026-12-31')).toEqual([]);
  });
});

describe('matchReceived', () => {
  it('counts a paycheck that arrived a couple of days early', () => {
    expect(matchReceived(['2026-12-04', '2026-12-18'], ['2026-12-02'])).toEqual(
      new Map([['2026-12-04', '2026-12-02']]),
    );
  });

  it('ignores deposits too far from any scheduled date', () => {
    expect(matchReceived(['2026-12-18'], ['2026-12-04'])).toEqual(new Map());
  });

  it('matches each deposit to one scheduled date', () => {
    expect(
      matchReceived(
        ['2026-11-27', '2026-12-11', '2026-12-25'],
        ['2026-11-27', '2026-12-11'],
      ),
    ).toEqual(
      new Map([
        ['2026-11-27', '2026-11-27'],
        ['2026-12-11', '2026-12-11'],
      ]),
    );
  });
});
