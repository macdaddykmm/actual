import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { comingSoonColor, RAIL_HEIGHT, unfundedBackground } from './PaceRail';
import type { SavingsRow } from './savings';

type SavingsRailProps = {
  row: SavingsRow;
};

export const savedColor = theme.reportsGreen;

/** The quiet ground a fund's rail is drawn on, up to its goal */
export const goalGroundColor = `color-mix(in srgb, ${theme.pageTextSubdued} 10%, transparent)`;

/**
 * A fund measured against its goal: solid for what's saved, faint for what
 * the next paycheck brings, gray for what this month's plan still adds
 */
export function SavingsRail({ row }: SavingsRailProps) {
  const scale = row.goal
    ? row.goal.amount
    : Math.max(row.saved + row.stillToFund, 1);
  const toPercent = (value: number) =>
    Math.max(0, Math.min(value / scale, 1)) * 100;
  const savedWidth = toPercent(row.saved);
  const plannedWidth = toPercent(row.saved + row.stillToFund);
  const comingSoonWidth = toPercent(Math.max(row.saved, 0) + row.comingSoon);

  const segment = {
    position: 'absolute' as const,
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: RAIL_HEIGHT / 2,
  };

  return (
    <View
      aria-hidden
      style={{ position: 'relative', height: RAIL_HEIGHT, width: '100%' }}
    >
      <View
        style={{
          ...segment,
          right: 0,
          ...(row.goal
            ? { backgroundColor: goalGroundColor }
            : { border: `1px dashed ${theme.tableBorder}` }),
        }}
      />
      <View
        style={{
          ...segment,
          width: `${plannedWidth}%`,
          background: unfundedBackground,
        }}
      />
      {row.comingSoon > 0 && (
        <View
          style={{
            ...segment,
            width: `${comingSoonWidth}%`,
            backgroundColor: comingSoonColor,
          }}
        />
      )}
      <View
        style={{
          ...segment,
          width: `${savedWidth}%`,
          minWidth: row.saved > 0 ? RAIL_HEIGHT : 0,
          backgroundColor: row.saved < 0 ? theme.errorText : savedColor,
        }}
      />
    </View>
  );
}
