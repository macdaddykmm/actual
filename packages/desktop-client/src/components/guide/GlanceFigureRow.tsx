import React from 'react';
import type { ReactNode } from 'react';

import { View } from '@actual-app/components/view';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { TrackFigure } from './TrackFigure';
import { useGuideMoney } from './useGuideMoney';

export type GlanceFigureItem = {
  key: string;
  label: ReactNode;
  value: number;
  note?: ReactNode;
  color?: string;
};

type GlanceFigureRowProps = {
  figures: GlanceFigureItem[];
  isNarrow: boolean;
};

/** A section's totals, in a row on wide screens and two columns on narrow */
export function GlanceFigureRow({ figures, isNarrow }: GlanceFigureRowProps) {
  const money = useGuideMoney();

  return (
    <View
      style={{
        flexShrink: 0,
        ...(isNarrow
          ? {
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              columnGap: 16,
              rowGap: 14,
            }
          : {
              flexDirection: 'row',
              flexWrap: 'wrap',
              columnGap: 36,
              rowGap: 12,
            }),
      }}
    >
      {figures.map(figure => (
        <TrackFigure
          key={figure.key}
          label={figure.label}
          note={figure.note}
          color={figure.color}
        >
          <PrivacyFilter>
            <FinancialText>{money(figure.value)}</FinancialText>
          </PrivacyFilter>
        </TrackFigure>
      ))}
    </View>
  );
}
