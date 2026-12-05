import { describe, expect, it } from 'vitest';

import type { Template } from '#types/models/templates';

import { getGoals } from './goals';

const base = { directive: 'template', priority: 0 } as const;

describe('getGoals', () => {
  it('reads dated targets and ceilings, soonest first', () => {
    const templates: Template[] = [
      {
        ...base,
        type: 'simple',
        monthly: 93,
        limit: { amount: 1500, hold: false, period: 'monthly' },
      },
      { ...base, type: 'by', amount: 2000, month: '2027-04' },
    ];
    expect(getGoals(templates, '2026-12')).toEqual([
      { amount: 200000, month: '2027-04', kind: 'by' },
      { amount: 150000, month: null, kind: 'cap' },
    ]);
  });

  it('rolls a passed yearly target forward', () => {
    const templates: Template[] = [
      { ...base, type: 'by', amount: 1500, month: '2025-12', annual: true },
    ];
    expect(getGoals(templates, '2026-12')[0].month).toBe('2026-12');
    expect(getGoals(templates, '2027-01')[0].month).toBe('2027-12');
  });

  it('has nothing to say about a plain monthly amount', () => {
    expect(
      getGoals([{ ...base, type: 'simple', monthly: 80 }], '2026-12'),
    ).toEqual([]);
  });
});
