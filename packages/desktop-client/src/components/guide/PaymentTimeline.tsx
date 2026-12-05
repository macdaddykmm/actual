import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import type { FixedPayment, FixedRow, PaymentStatus } from './fixed';
import {
  comingSoonColor,
  getFundedColor,
  getProjectedBackground,
  RAIL_HEIGHT,
  unfundedBackground,
} from './PaceRail';

const MARKER_SIZE = 12;

type PaymentTimelineProps = {
  row: FixedRow;
  daysInMonth: number;
  /** Describes one payment, for its tooltip */
  describe: (payment: FixedPayment) => string;
};

/**
 * Where a payment of this status is drawn: filled once paid, ringed before,
 * striped when it's only projected to be paid by a day still ahead
 */
export function getMarkerStyle(status: PaymentStatus, isProjected = false) {
  if (isProjected) {
    return {
      background: getProjectedBackground(theme.reportsBlue),
      border: `1.5px solid ${theme.reportsBlue}`,
    };
  }
  switch (status) {
    case 'paid':
      return { backgroundColor: theme.reportsBlue, border: 'none' };
    case 'overdue':
      return { backgroundColor: theme.errorText, border: 'none' };
    case 'incoming':
      // Ringed like a covered payment, filled with the paycheck's green
      return {
        backgroundColor: comingSoonColor,
        border: `2px solid ${theme.reportsBlue}`,
      };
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

/** Where a date's day sits on a month's calendar rail, from 0 to 1 */
export function dayFraction(date: string, daysInMonth: number) {
  const day = Number(date.slice(8));
  return (day - 0.5) / daysInMonth;
}

function dayPosition(date: string, daysInMonth: number) {
  const day = Number(date.slice(8));
  return ((day - 0.5) / daysInMonth) * 100;
}

/**
 * A fixed category's month as a calendar: each scheduled payment sits on its
 * date, and the tint shows how far into the month the envelope covers them,
 * then how much further the next paycheck carries it
 */
export function PaymentTimeline({
  row,
  daysInMonth,
  describe,
}: PaymentTimelineProps) {
  const startOf = (date: string) =>
    ((Number(date.slice(8)) - 1) / daysInMonth) * 100;
  const firstGap = row.payments.find(
    p => p.status === 'incoming' || p.status === 'short',
  );
  let coveredWidth: number;
  if (firstGap) {
    coveredWidth = startOf(firstGap.date);
  } else if (row.payments.some(p => !p.isPaid) || row.funded >= row.plan) {
    coveredWidth = 100;
  } else {
    coveredWidth = 0;
  }
  // The next paycheck carries the cover on, up to the first bill it can't meet
  let comingSoonWidth = 0;
  if (firstGap?.status === 'incoming') {
    comingSoonWidth = row.nextShort ? startOf(row.nextShort.date) : 100;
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
          background: unfundedBackground,
        }}
      />
      {comingSoonWidth > 0 && (
        <View
          aria-hidden
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: `${comingSoonWidth}%`,
            borderRadius: RAIL_HEIGHT / 2,
            backgroundColor: comingSoonColor,
          }}
        />
      )}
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
            ...getMarkerStyle(payment.status, payment.isProjected),
          }}
        />
      ))}
    </View>
  );
}
