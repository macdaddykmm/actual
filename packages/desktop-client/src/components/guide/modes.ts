/** Hub's tabs, in the order they're shown and swiped through */
export const GUIDE_MODES = [
  'overview',
  'income',
  'bills',
  'spending',
  'savings',
] as const;

export type GuideMode = (typeof GUIDE_MODES)[number];

/** The tab to open for a saved one, which may be from before these tabs */
export function getGuideMode(saved: string | undefined): GuideMode {
  if (saved === 'plan') return 'income';
  return GUIDE_MODES.find(mode => mode === saved) ?? 'overview';
}
