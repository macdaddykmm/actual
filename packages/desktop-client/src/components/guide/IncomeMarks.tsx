import React from 'react';

import { View } from '@actual-app/components/view';

import { IncomeGlyph } from './IncomeGlyph';
import type { IncomeMark } from './timeline';

type IncomeMarksProps = {
  marks: IncomeMark[];
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
};

/** Days income arrived or is expected, along the bottom of a header */
export function IncomeMarks({ marks, scale }: IncomeMarksProps) {
  return (
    <>
      {marks.map(mark => (
        <View
          key={mark.key}
          title={mark.label}
          style={{
            position: 'absolute',
            bottom: 0,
            left: `${(mark.fraction / scale) * 100}%`,
            transform: 'translateX(-50%)',
            padding: '4px 3px 2px',
            zIndex: 1,
          }}
        >
          <IncomeGlyph
            isReceived={mark.isReceived}
            isProjected={mark.isProjected}
          />
        </View>
      ))}
    </>
  );
}
