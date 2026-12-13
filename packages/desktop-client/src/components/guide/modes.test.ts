import { describe, expect, it } from 'vitest';

import { getGuideMode } from './modes';

describe('getGuideMode', () => {
  it('opens the saved tab, or the overview without one', () => {
    expect(getGuideMode('bills')).toBe('bills');
    expect(getGuideMode(undefined)).toBe('overview');
  });

  it('finds a home for the modes that came before', () => {
    expect(getGuideMode('plan')).toBe('income');
    expect(getGuideMode('track')).toBe('overview');
    expect(getGuideMode('review')).toBe('overview');
  });
});
