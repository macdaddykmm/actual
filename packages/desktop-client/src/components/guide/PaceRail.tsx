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

/** Planned money that hasn't reached the envelope yet: drawn as hatching */
export const unfundedPattern = `repeating-linear-gradient(135deg, color-mix(in srgb, ${theme.pageTextSubdued} 80%, transparent) 0 1.5px, transparent 1.5px 5px)`;

export function getFundedColor(status: PaceStatus) {
  // Opaque, so the plan's hatching doesn't show through money already in hand
  return `color-mix(in srgb, ${getSpentColor(status)} 40%, ${theme.tableBackground})`;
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
 * One category's month as a track scaled to its plan: hatched for the plan,
 * tinted for what has been funded, solid for what has been spent
 */
export function PaceRail({ row, scale }: PaceRailProps) {
  const spentColor = getSpentColor(row.status);
  const planWidth = toPercent(row.plan, row.plan, scale);
  const fundedWidth = toPercent(row.funded, row.plan, scale);
  const spentWidth = toPercent(row.spent, row.plan, scale);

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
              backgroundImage: unfundedPattern,
              boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${theme.pageTextSubdued} 45%, transparent)`,
            }}
          />
          <View
            style={{
              ...segment,
              width: `${fundedWidth}%`,
              backgroundColor: getFundedColor(row.status),
            }}
          />
          <View
            style={{
              ...segment,
              width: `${spentWidth}%`,
              minWidth: row.spent > 0 ? RAIL_HEIGHT : 0,
              backgroundColor: spentColor,
            }}
          />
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
