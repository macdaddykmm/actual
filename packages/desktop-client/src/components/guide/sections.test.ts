import { describe, expect, it } from 'vitest';

import { getDefaultGroupIds } from './sections';

const groups = ['Fixed', 'Debt', 'Variable', 'Irregular', 'Savings', 'Fun'].map(
  name => ({ id: name, name }),
);

describe('getDefaultGroupIds', () => {
  it('sorts groups into sections by their names', () => {
    expect(getDefaultGroupIds('fixed', groups)).toEqual(['Fixed', 'Debt']);
    expect(getDefaultGroupIds('savings', groups)).toEqual(['Savings']);
    expect(getDefaultGroupIds('flexible', groups)).toEqual([
      'Variable',
      'Irregular',
      'Fun',
    ]);
  });
});
