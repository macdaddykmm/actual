import React from 'react';

import { theme } from '@actual-app/components/theme';

import type { SavingsRow } from './savings';
import { SavingsIndicator } from './SavingsIndicator';
import { SavingsRail } from './SavingsRail';
import { SavingsRowFigures } from './SavingsRowFigures';
import { TrackRowLayout } from './TrackRowLayout';
import { useGoalText } from './useGoalText';

type SavingsTrackRowProps = {
  row: SavingsRow;
  isNarrow: boolean;
};

/** One savings fund against its goal */
export function SavingsTrackRow({ row, isNarrow }: SavingsTrackRowProps) {
  const goalText = useGoalText();

  return (
    <TrackRowLayout
      name={row.name}
      isNarrow={isNarrow}
      todayFraction={0}
      scale={1}
      figures={
        <SavingsRowFigures
          saved={row.saved}
          contributed={row.contributed}
          withdrawn={row.withdrawn}
          goal={row.goal ? goalText(row.goal) : null}
          background={theme.tableBackground}
        />
      }
      rail={<SavingsRail row={row} />}
      face={<SavingsIndicator row={row} />}
    />
  );
}
