import React from 'react';

import { theme } from '@actual-app/components/theme';

type IncomeGlyphProps = {
  /** Filled once the money arrived; outlined while it's still expected */
  isReceived: boolean;
};

/** A small green notch pointing down at a day income lands */
export function IncomeGlyph({ isReceived }: IncomeGlyphProps) {
  return (
    <svg
      aria-hidden
      width={11}
      height={9}
      viewBox="0 0 11 9"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <path
        d="M1 1 H10 L5.5 8 Z"
        // Theme colors are CSS variables, which only styles resolve in
        // every browser (Safari and Firefox ignore them in attributes)
        style={{
          fill: isReceived ? theme.reportsGreen : theme.tableBackground,
          stroke: theme.reportsGreen,
          strokeWidth: 1.5,
          strokeLinejoin: 'round',
        }}
      />
    </svg>
  );
}
