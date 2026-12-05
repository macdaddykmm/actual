import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import type { FixedPayment, FixedRow, PaymentStatus } from './fixed';
import { getFundedColor, RAIL_HEIGHT, unfundedColor } from './PaceRail';

const MARKER_SIZE = 12;

type PaymentTimelineProps = {
  row: FixedRow;
  daysInMonth: number;
  /** Describes one payment, for its tooltip */
  describe: (payment: FixedPayment) => string;
};

/** Where a payment of this status is drawn: filled once paid, ringed before */
export function getMarkerStyle(status: PaymentStatus) {
  switch (status) {
    case 'paid':
      return { backgroundColor: theme.reportsBlue, border: 'none' };
    case 'overdue':
      return { backgroundColor: theme.errorText, border: 'none' };
    case 'short':
      return {
        backgroundColor: theme.tableBackground,
        border: `2px solid ${theme.warningText}`,
      };
    default:
      return {
        backgroundColor: theme.tableBackground,
        border: `2px solid ${theme.reportsBlue}`,
      };
  }
}

function dayPosition(date: string, daysInMonth: number) {
  const day = Number(date.slice(8));
  return ((day - 0.5) / daysInMonth) * 100;
}

/**
 * A fixed category's month as a calendar: each scheduled payment sits on its
 * date, and the tint shows how far into the month the envelope covers them
 */
export function PaymentTimeline({
  row,
  daysInMonth,
  describe,
}: PaymentTimelineProps) {
  let coveredWidth: number;
  if (row.nextShort) {
    const day = Number(row.nextShort.date.slice(8));
    coveredWidth = ((day - 1) / daysInMonth) * 100;
  } else if (row.payments.some(p => !p.isPaid) || row.funded >= row.plan) {
    coveredWidth = 100;
  } else {
    coveredWidth = 0;
  }

  return (
    <View
      style={{
        position: 'relative',
        height: RAIL_HEIGHT,
        width: '100%',
      }}
    >
      <View
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: RAIL_HEIGHT / 2,
          backgroundColor: unfundedColor,
        }}
      />
      <View
        aria-hidden
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: `${coveredWidth}%`,
          borderRadius: RAIL_HEIGHT / 2,
          backgroundColor: getFundedColor('on-pace'),
        }}
      />
      {row.payments.map(payment => (
        <View
          key={payment.scheduleId + payment.date}
          title={describe(payment)}
          style={{
            position: 'absolute',
            top: '50%',
            left: `${dayPosition(payment.date, daysInMonth)}%`,
            width: MARKER_SIZE,
            height: MARKER_SIZE,
            transform: 'translate(-50%, -50%)',
            borderRadius: MARKER_SIZE / 2,
            boxSizing: 'border-box',
            zIndex: 2,
            ...getMarkerStyle(payment.status),
          }}
        />
      ))}
    </View>
  );
}
