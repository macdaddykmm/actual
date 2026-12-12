import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideIncomeMoment } from '@actual-app/core/server/guide/income';

import { RAIL_HEIGHT, unfundedBackground } from './PaceRail';
import { dayFraction } from './PaymentTimeline';

const MARKER_SIZE = 12;

type IncomeRailProps = {
  moments: GuideIncomeMoment[];
  daysInMonth: number;
  describe: (moment: GuideIncomeMoment) => string;
};

/**
 * A source's month as a calendar: tinted through its latest deposit, with a
 * mark on each day it pays
 */
export function IncomeRail({
  moments,
  daysInMonth,
  describe,
}: IncomeRailProps) {
  const lastReceived = moments.filter(m => m.isReceived).at(-1);
  const receivedWidth = lastReceived
    ? (Number(lastReceived.date.slice(8)) / daysInMonth) * 100
    : 0;

  return (
    <View style={{ position: 'relative', height: RAIL_HEIGHT, width: '100%' }}>
      <View
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: RAIL_HEIGHT / 2,
          background: unfundedBackground,
        }}
      />
      <View
        aria-hidden
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: `${receivedWidth}%`,
          borderRadius: RAIL_HEIGHT / 2,
          backgroundColor: `color-mix(in srgb, ${theme.reportsGreen} 40%, ${theme.tableBackground})`,
        }}
      />
      {moments.map(moment => (
        <View
          key={`${moment.date}-${moment.name}-${moment.amount}`}
          title={describe(moment)}
          style={{
            position: 'absolute',
            top: '50%',
            left: `${dayFraction(moment.date, daysInMonth) * 100}%`,
            width: MARKER_SIZE,
            height: MARKER_SIZE,
            transform: 'translate(-50%, -50%)',
            borderRadius: MARKER_SIZE / 2,
            boxSizing: 'border-box',
            zIndex: 2,
            ...(moment.isReceived
              ? { backgroundColor: theme.reportsGreen, border: 'none' }
              : {
                  backgroundColor: theme.tableBackground,
                  border: `2px solid ${theme.reportsGreen}`,
                }),
          }}
        />
      ))}
    </View>
  );
}
