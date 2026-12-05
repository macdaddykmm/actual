import React, { useId } from 'react';

import { theme } from '@actual-app/components/theme';

type IncomeGlyphProps = {
  /** Filled once the money arrived; outlined while it's still expected */
  isReceived: boolean;
  /** Expected, but counted as arrived for a day still ahead: striped */
  isProjected?: boolean;
};

/** A small green notch pointing down at a day income lands */
export function IncomeGlyph({
  isReceived,
  isProjected = false,
}: IncomeGlyphProps) {
  const patternId = useId();

  let fill: string = theme.tableBackground;
  if (isReceived) {
    fill = theme.reportsGreen;
  } else if (isProjected) {
    fill = `url(#${CSS.escape(patternId)})`;
  }

  return (
    <svg
      aria-hidden
      width={13}
      height={10}
      viewBox="0 0 13 10"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {isProjected && (
        <defs>
          <pattern
            id={patternId}
            width={3.5}
            height={3.5}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect
              width={1.2}
              height={3.5}
              // Theme colors are CSS variables, which only styles resolve in
              // every browser (Safari and Firefox ignore them in attributes)
              style={{ fill: theme.reportsGreen }}
            />
          </pattern>
        </defs>
      )}
      <path
        d="M1 1 H12 L6.5 9 Z"
        style={{
          fill,
          stroke: theme.reportsGreen,
          strokeWidth: 1.5,
          strokeLinejoin: 'round',
        }}
      />
    </svg>
  );
}
