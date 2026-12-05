import React from 'react';
import type { CSSProperties } from 'react';
import { Trans } from 'react-i18next';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PaceLegendItem } from './PaceLegendItem';
import { getFundedColor, getSpentColor, unfundedColor } from './PaceRail';

type PaceLegendProps = {
  isNarrow: boolean;
  style?: CSSProperties;
};

const swatch: CSSProperties = {
  width: 14,
  height: 8,
  borderRadius: 4,
  flexShrink: 0,
};

/** What the parts of a track mean */
export function PaceLegend({ isNarrow, style }: PaceLegendProps) {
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
      <PaceLegendItem
        mark={<View style={{ ...swatch, backgroundColor: unfundedColor }} />}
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
    </View>
  );
}
