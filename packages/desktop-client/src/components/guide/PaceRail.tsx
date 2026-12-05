import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import type { PaceRow, PaceStatus } from './pace';

export const RAIL_HEIGHT = 10;

/** The fill for what has been spent: calm while on pace, louder when not */
export function getSpentColor(status: PaceStatus) {
  switch (status) {
    case 'overspent':
      return theme.errorText;
    case 'ahead':
    case 'before-funding':
    case 'over-plan':
    case 'unplanned':
      return theme.warningText;
    default:
      return theme.reportsBlue;
  }
}

/**
 * Planned money with no paycheck lined up to fund it yet: faint diagonal
 * lines, so it reads as a gap rather than money on its way
 */
export const unfundedBackground = `repeating-linear-gradient(-45deg, color-mix(in srgb, ${theme.pageTextSubdued} 34%, transparent) 0 1.5px, color-mix(in srgb, ${theme.pageTextSubdued} 10%, transparent) 1.5px 5px)`;

export function getFundedColor(status: PaceStatus) {
  // Opaque, so the plan's hatching doesn't show through money already in hand
  return `color-mix(in srgb, ${getSpentColor(status)} 40%, ${theme.tableBackground})`;
}

/**
 * The same gray for legends, which sit on the page rather than the panel;
 * see-through so it shows against either
 */
export const comingSoonSwatch = `color-mix(in srgb, ${theme.pageTextSubdued} 32%, transparent)`;

/** Money the next paycheck will bring to the envelope: a quiet, solid gray */
export const comingSoonColor = `color-mix(in srgb, ${theme.pageTextSubdued} 28%, ${theme.tableBackground})`;

/**
 * Money projected for a day still ahead: the real thing's color in stripes,
 * so it reads as expected rather than done
 */
export function getProjectedBackground(color: string) {
  return `repeating-linear-gradient(-45deg, ${color} 0 2.5px, color-mix(in srgb, ${color} 30%, ${theme.tableBackground}) 2.5px 5px)`;
}

type PaceRailProps = {
  row: PaceRow;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
};

function toPercent(value: number, plan: number, scale: number) {
  if (plan <= 0) return 0;
  return Math.max(0, Math.min(value / plan / scale, 1)) * 100;
}

/**
 * One category's month as a track scaled to its plan: gray for the plan,
 * faint for what the next paycheck brings, tinted for what has been funded,
 * solid for what has been spent
 */
export function PaceRail({ row, scale }: PaceRailProps) {
  const spentColor = getSpentColor(row.status);
  const planWidth = toPercent(row.plan, row.plan, scale);
  const fundedWidth = toPercent(row.funded, row.plan, scale);
  const comingSoonWidth = toPercent(
    Math.max(row.funded, 0) + row.comingSoon,
    row.plan,
    scale,
  );
  const spentWidth = toPercent(row.spent, row.plan, scale);
  const realFundedWidth = toPercent(
    row.funded - row.projectedFunding,
    row.plan,
    scale,
  );
  const realSpentWidth = toPercent(
    row.spent - row.projectedSpent,
    row.plan,
    scale,
  );
  const fundedColor = getFundedColor(row.status);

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
      style={{
        position: 'relative',
        height: RAIL_HEIGHT,
        width: '100%',
      }}
    >
      {row.plan > 0 ? (
        <>
          <View
            style={{
              ...segment,
              width: `${planWidth}%`,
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
              width: `${fundedWidth}%`,
              background:
                row.projectedFunding > 0
                  ? getProjectedBackground(fundedColor)
                  : fundedColor,
            }}
          />
          {row.projectedFunding > 0 && (
            <View
              style={{
                ...segment,
                width: `${realFundedWidth}%`,
                backgroundColor: fundedColor,
              }}
            />
          )}
          <View
            style={{
              ...segment,
              width: `${spentWidth}%`,
              minWidth: row.spent > 0 ? RAIL_HEIGHT : 0,
              background:
                row.projectedSpent > 0
                  ? getProjectedBackground(spentColor)
                  : spentColor,
            }}
          />
          {row.projectedSpent > 0 && row.spent > row.projectedSpent && (
            <View
              style={{
                ...segment,
                width: `${realSpentWidth}%`,
                minWidth: RAIL_HEIGHT,
                backgroundColor: spentColor,
              }}
            />
          )}
        </>
      ) : (
        <View
          style={{
            ...segment,
            right: 0,
            border: `1px dashed ${theme.tableBorder}`,
          }}
        />
      )}
    </View>
  );
}
