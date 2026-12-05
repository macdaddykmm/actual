import React from 'react';
import type { CSSProperties } from 'react';
import { Trans } from 'react-i18next';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { IncomeGlyph } from './IncomeGlyph';
import { PaceLegendItem } from './PaceLegendItem';
import {
  comingSoonSwatch,
  getFundedColor,
  getProjectedBackground,
  getSpentColor,
  unfundedBackground,
} from './PaceRail';
import type { IncomeMark } from './timeline';

type PaceLegendProps = {
  isNarrow: boolean;
  /** Some track shows money the next paycheck brings */
  hasComingSoon?: boolean;
  /** A day still ahead is shown, so some amounts are projections */
  isProjecting?: boolean;
  /** Income marked in the header, to explain the kinds that appear */
  incomeMarks?: IncomeMark[];
  style?: CSSProperties;
};

const swatch: CSSProperties = {
  width: 14,
  height: 8,
  borderRadius: 4,
  flexShrink: 0,
};

/** What the parts of a track mean */
export function PaceLegend({
  isNarrow,
  hasComingSoon = false,
  incomeMarks = [],
  isProjecting = false,
  style,
}: PaceLegendProps) {
  return (
    <View
      style={{
        ...(isNarrow
          ? {
              display: 'grid',
              gridTemplateColumns: 'repeat(2, max-content)',
            }
          : { flexDirection: 'row', flexWrap: 'wrap' }),
        flexShrink: 0,
        columnGap: 16,
        rowGap: 6,
        fontSize: 12,
        color: theme.pageTextLight,
        ...style,
      }}
    >
      <PaceLegendItem
        mark={
          <View
            style={{ ...swatch, backgroundColor: getSpentColor('on-pace') }}
          />
        }
      >
        <Trans>Spent</Trans>
      </PaceLegendItem>
      <PaceLegendItem
        mark={
          <View
            style={{ ...swatch, backgroundColor: getFundedColor('on-pace') }}
          />
        }
      >
        <Trans>In the envelope</Trans>
      </PaceLegendItem>
      {hasComingSoon && (
        <PaceLegendItem
          mark={
            <View
              style={{
                ...swatch,
                backgroundColor: comingSoonSwatch,
              }}
            />
          }
        >
          <Trans>Coming next paycheck</Trans>
        </PaceLegendItem>
      )}
      <PaceLegendItem
        mark={<View style={{ ...swatch, background: unfundedBackground }} />}
      >
        <Trans>Planned, not funded yet</Trans>
      </PaceLegendItem>
      <PaceLegendItem
        mark={
          <View
            style={{
              width: 0,
              height: 12,
              borderLeft: `1px dashed ${theme.pageTextLight}`,
            }}
          />
        }
      >
        <Trans>End of plan</Trans>
      </PaceLegendItem>
      {isProjecting && (
        <PaceLegendItem
          mark={
            <View
              style={{
                ...swatch,
                background: getProjectedBackground(getSpentColor('on-pace')),
              }}
            />
          }
        >
          <Trans>Projected</Trans>
        </PaceLegendItem>
      )}
      {incomeMarks.some(mark => mark.isReceived) && (
        <PaceLegendItem mark={<IncomeGlyph isReceived />}>
          <Trans>Income received</Trans>
        </PaceLegendItem>
      )}
      {incomeMarks.some(mark => !mark.isReceived) && (
        <PaceLegendItem mark={<IncomeGlyph isReceived={false} />}>
          <Trans>Income expected</Trans>
        </PaceLegendItem>
      )}
    </View>
  );
}
