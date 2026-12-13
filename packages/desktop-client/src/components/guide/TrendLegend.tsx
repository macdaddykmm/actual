import React from 'react';
import { Trans } from 'react-i18next';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PaceLegendItem } from './PaceLegendItem';
import { PLAN_DASHES, TREND_DOTS } from './TrendChart';

/** What the lines of a trend chart mean */
export function TrendLegend() {
  const key = (color: string, width: number, dashes?: string) => (
    <svg aria-hidden width={18} height={6} style={{ flexShrink: 0 }}>
      <path
        d="M2,3 L16,3"
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashes}
        strokeLinecap={dashes === PLAN_DASHES ? 'butt' : 'round'}
      />
    </svg>
  );

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        flexShrink: 0,
        columnGap: 16,
        rowGap: 6,
        fontSize: 12,
        color: theme.pageTextLight,
      }}
    >
      <PaceLegendItem mark={key(theme.reportsBlue, 2)}>
        <Trans>Spent so far</Trans>
      </PaceLegendItem>
      <PaceLegendItem mark={key(theme.reportsBlue, 2.5, TREND_DOTS)}>
        <Trans>Heading for, within plan</Trans>
      </PaceLegendItem>
      <PaceLegendItem mark={key(theme.errorText, 2.5, TREND_DOTS)}>
        <Trans>Heading for, over plan</Trans>
      </PaceLegendItem>
      <PaceLegendItem mark={key(theme.pageTextLight, 1.5, PLAN_DASHES)}>
        <Trans>Planned</Trans>
      </PaceLegendItem>
    </View>
  );
}
