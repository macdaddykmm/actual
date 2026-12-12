import React from 'react';

import { theme } from '@actual-app/components/theme';

import type { PaceRow } from './pace';
import { PaceIndicator } from './PaceIndicator';
import { PaceRail } from './PaceRail';
import { PaceRowFigures } from './PaceRowFigures';
import { TrackRowLayout } from './TrackRowLayout';

type PaceTrackRowProps = {
  row: PaceRow;
  scale: number;
  todayFraction: number;
  isNarrow: boolean;
};

/** One flexible category: spending against the plan on a shared scale */
export function PaceTrackRow({
  row,
  scale,
  todayFraction,
  isNarrow,
}: PaceTrackRowProps) {
  return (
    <TrackRowLayout
      categoryId={row.id}
      name={row.name}
      isNarrow={isNarrow}
      todayFraction={todayFraction}
      scale={scale}
      figures={
        <PaceRowFigures
          spent={row.spent}
          funded={row.funded}
          plan={row.plan}
          background={theme.tableBackground}
        />
      }
      rail={<PaceRail row={row} scale={scale} />}
      face={<PaceIndicator row={row} />}
    />
  );
}
