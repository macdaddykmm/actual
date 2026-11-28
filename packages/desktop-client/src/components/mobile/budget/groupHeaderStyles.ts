import type { CSSProperties } from '@actual-app/components/styles';

// Shared by the expense and income group headers on the mobile budget page.

/** Arrow plus group name: one large target that expands or collapses. */
export const groupToggleButtonStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  minHeight: 40,
  justifyContent: 'flex-start',
  gap: 6,
  marginLeft: -5,
  '&[data-pressed]': {
    backgroundColor: 'transparent',
  },
};

/** The chevron after the name, which opens the group menu. */
export const groupEditButtonStyle: CSSProperties = {
  flexShrink: 0,
  minWidth: 40,
  minHeight: 40,
  '&[data-pressed]': {
    backgroundColor: 'transparent',
  },
};
