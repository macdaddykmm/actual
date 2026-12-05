import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type PaceLinesProps = {
  /** How far through the month today is, from 0 to 1 */
  todayFraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
};

/**
 * The "today" line, and the end of the plan when tracks run past it. Every
 * row draws them at the same place, so together they cross the whole panel.
 */
export function PaceLines({ todayFraction, scale }: PaceLinesProps) {
  const line = {
    position: 'absolute' as const,
    top: -1,
    bottom: -1,
    width: 0,
    pointerEvents: 'none' as const,
  };

  return (
    <>
      {scale > 1 && (
        <View
          aria-hidden
          style={{
            ...line,
            left: `${100 / scale}%`,
            borderLeft: `1px dashed ${theme.tableBorder}`,
          }}
        />
      )}
      {todayFraction > 0 && todayFraction < 1 && (
        <View
          aria-hidden
          style={{
            ...line,
            left: `${(todayFraction / scale) * 100}%`,
            borderLeft: `1.5px solid ${theme.pageTextLight}`,
            zIndex: 1,
          }}
        />
      )}
    </>
  );
}
