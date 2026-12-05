import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { comingSoonColor, RAIL_HEIGHT, unfundedBackground } from './PaceRail';
import type { SavingsRow } from './savings';

type SavingsRailProps = {
  row: SavingsRow;
};

export const savedColor = theme.reportsGreen;

/**
 * This month's contribution to a fund, measured against what the month's
 * plan sets aside: solid for what's added, gray for what the next paycheck
 * brings, faint lines for the rest of the month's share
 */
export function SavingsRail({ row }: SavingsRailProps) {
  const added = Math.max(0, row.contributed);
  const scale = Math.max(row.plan, added);

  const segment = {
    position: 'absolute' as const,
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: RAIL_HEIGHT / 2,
  };

  if (scale <= 0) {
    return (
      <View
        aria-hidden
        style={{ position: 'relative', height: RAIL_HEIGHT, width: '100%' }}
      >
        <View
          style={{
            ...segment,
            right: 0,
            border: `1px dashed ${theme.tableBorder}`,
          }}
        />
      </View>
    );
  }

  const toPercent = (value: number) =>
    Math.max(0, Math.min(value / scale, 1)) * 100;

  return (
    <View
      aria-hidden
      style={{ position: 'relative', height: RAIL_HEIGHT, width: '100%' }}
    >
      <View
        style={{
          ...segment,
          width: `${toPercent(row.plan)}%`,
          background: unfundedBackground,
        }}
      />
      {row.comingSoon > 0 && (
        <View
          style={{
            ...segment,
            width: `${toPercent(added + row.comingSoon)}%`,
            backgroundColor: comingSoonColor,
          }}
        />
      )}
      <View
        style={{
          ...segment,
          width: `${toPercent(added)}%`,
          minWidth: added > 0 ? RAIL_HEIGHT : 0,
          backgroundColor: savedColor,
        }}
      />
    </View>
  );
}
