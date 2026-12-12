import React, { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import {
  SvgCheveronDown,
  SvgCheveronRight,
} from '@actual-app/components/icons/v1';
import { theme } from '@actual-app/components/theme';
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

/**
 * A section's totals, tucked away until asked for: in a row on wide screens
 * and two columns on narrow
 */
export function GlanceFigureRow({ figures, isNarrow }: GlanceFigureRowProps) {
  const money = useGuideMoney();
  const [isOpen, setIsOpen] = useState(false);
  const figuresId = useId();
  const Chevron = isOpen ? SvgCheveronDown : SvgCheveronRight;

  return (
    <View style={{ flexShrink: 0, gap: 10, alignItems: 'flex-start' }}>
      <Button
        variant="bare"
        aria-expanded={isOpen}
        aria-controls={figuresId}
        onPress={() => setIsOpen(open => !open)}
        style={{
          gap: 4,
          padding: '2px 6px',
          marginLeft: -6,
          fontSize: 12,
          color: theme.pageTextLight,
        }}
      >
        <Chevron aria-hidden width={9} height={9} />
        {isOpen ? <Trans>Hide totals</Trans> : <Trans>Show totals</Trans>}
      </Button>
      {isOpen && (
        <View
          id={figuresId}
          style={{
            alignSelf: 'stretch',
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
      )}
    </View>
  );
}
