import React from 'react';

import { theme } from '@actual-app/components/theme';

import type { FixedRow } from './fixed';
import { PaceRowFigures } from './PaceRowFigures';
import { PaymentTimeline } from './PaymentTimeline';
import { TrackRowLayout } from './TrackRowLayout';
import { UnpaidPayments } from './UnpaidPayments';
import { usePaymentText } from './usePaymentText';

type FixedTrackRowProps = {
  row: FixedRow;
  todayFraction: number;
  daysInMonth: number;
  isNarrow: boolean;
};

/** One fixed category: its payments on the month's calendar */
export function FixedTrackRow({
  row,
  todayFraction,
  daysInMonth,
  isNarrow,
}: FixedTrackRowProps) {
  const { describe } = usePaymentText();

  return (
    <TrackRowLayout
      categoryId={row.id}
      name={row.name}
      isNarrow={isNarrow}
      todayFraction={todayFraction}
      scale={1}
      figures={
        <PaceRowFigures
          spent={row.spent}
          funded={row.funded}
          plan={row.plan}
          background={theme.tableBackground}
        />
      }
      rail={
        <PaymentTimeline
          row={row}
          daysInMonth={daysInMonth}
          describe={describe}
        />
      }
      // No face here: the payment marks on the rail say how it stands
      face={null}
      details={<UnpaidPayments payments={row.payments} isNarrow={isNarrow} />}
    />
  );
}
