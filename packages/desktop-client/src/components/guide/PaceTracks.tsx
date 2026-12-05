import React from 'react';
import { Trans } from 'react-i18next';

import { theme } from '@actual-app/components/theme';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import type { PaceRow } from './pace';
import { PaceRowFigures } from './PaceRowFigures';
import { PaceTrackRow } from './PaceTrackRow';
import type { DayScrub, IncomeMark } from './timeline';
import { TrackPanel } from './TrackPanel';
import { useGuideMoney } from './useGuideMoney';

export type PaceGroup = {
  id: string;
  name: string;
  rows: PaceRow[];
};

type PaceTracksProps = {
  groups: PaceGroup[];
  scale: number;
  todayFraction: number;
  scrub?: DayScrub;
  incomeMarks?: IncomeMark[];
  isNarrow: boolean;
};

function sum(rows: PaceRow[], field: 'spent' | 'funded' | 'plan') {
  return rows.reduce((total, row) => total + row[field], 0);
}

/** Every flexible category's month on one shared scale, crossed by "today" */
export function PaceTracks({
  groups,
  scale,
  todayFraction,
  scrub,
  incomeMarks,
  isNarrow,
}: PaceTracksProps) {
  const money = useGuideMoney();

  return (
    <TrackPanel
      isNarrow={isNarrow}
      todayFraction={todayFraction}
      scale={scale}
      scrub={scrub}
      incomeMarks={incomeMarks}
      headings={[
        <Trans key="spent">Spent</Trans>,
        <Trans key="envelope">Envelope</Trans>,
        <Trans key="planned">Planned</Trans>,
      ]}
      groups={groups.map(group => ({
        id: group.id,
        name: group.name,
        figures: (
          <PaceRowFigures
            spent={sum(group.rows, 'spent')}
            funded={sum(group.rows, 'funded')}
            plan={sum(group.rows, 'plan')}
            background={theme.tableRowHeaderBackground}
          />
        ),
        total: (
          <PrivacyFilter>
            <FinancialText>{money(sum(group.rows, 'plan'))}</FinancialText>
          </PrivacyFilter>
        ),
        rows: group.rows.map(row => (
          <PaceTrackRow
            key={row.id}
            row={row}
            scale={scale}
            todayFraction={todayFraction}
            isNarrow={isNarrow}
          />
        )),
      }))}
    />
  );
}
