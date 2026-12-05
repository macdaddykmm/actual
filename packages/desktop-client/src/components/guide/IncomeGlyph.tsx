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
      width={9}
      height={8}
      viewBox="0 0 9 8"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <path
        d="M1 1 H8 L4.5 7 Z"
        fill={isReceived ? theme.reportsGreen : theme.tableBackground}
        stroke={theme.reportsGreen}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}
