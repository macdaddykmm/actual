import React from 'react';
import { Trans } from 'react-i18next';

import { theme } from '@actual-app/components/theme';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import type { PaceRow } from './pace';
import { PaceIndicator } from './PaceIndicator';
import type { DayScrub, IncomeMark } from './timeline';
import { TrackPanel } from './TrackPanel';
import { TrackRowLayout } from './TrackRowLayout';
import type { SpendingTrend } from './trend';
import { TrendChart } from './TrendChart';
import { TrendRowFigures } from './TrendRowFigures';
import { useGuideMoney } from './useGuideMoney';

type TrendTracksProps = {
  groups: Array<{ id: string; name: string; rows: PaceRow[] }>;
  /** Each category's trend, by its id */
  trends: Map<string, SpendingTrend>;
  todayFraction: number;
  scrub: DayScrub;
  incomeMarks?: IncomeMark[];
  isNarrow: boolean;
};

/** Every flexible category's spending as a line, heading for month's end */
export function TrendTracks({
  groups,
  trends,
  todayFraction,
  scrub,
  incomeMarks,
  isNarrow,
}: TrendTracksProps) {
  const money = useGuideMoney();

  return (
    <TrackPanel
      isNarrow={isNarrow}
      todayFraction={todayFraction}
      // The whole width is the month
      scale={1}
      // Each chart draws its own, so they stand apart
      hasGroupLines={false}
      scrub={scrub}
      incomeMarks={incomeMarks}
      headings={[
        <Trans key="spent">Spent</Trans>,
        <Trans key="projected">Projected</Trans>,
        <Trans key="planned">Planned</Trans>,
      ]}
      groups={groups.map(group => {
        const plan = group.rows.reduce((total, row) => total + row.plan, 0);
        const projected = group.rows.reduce(
          (total, row) => total + (trends.get(row.id)?.projected ?? 0),
          0,
        );
        return {
          id: group.id,
          name: group.name,
          figures: (
            <TrendRowFigures
              spent={group.rows.reduce((total, row) => total + row.spent, 0)}
              projected={projected}
              overBy={
                plan > 0 && projected - plan >= 100 ? projected - plan : 0
              }
              plan={plan}
              background={theme.tableRowHeaderBackground}
            />
          ),
          total: (
            <PrivacyFilter>
              <FinancialText>{money(plan)}</FinancialText>
            </PrivacyFilter>
          ),
          rows: group.rows.map(row => {
            const trend = trends.get(row.id);
            return (
              trend && (
                <TrackRowLayout
                  key={row.id}
                  categoryId={row.id}
                  name={row.name}
                  isNarrow={isNarrow}
                  todayFraction={0}
                  scale={1}
                  isRoomy
                  figures={
                    <TrendRowFigures
                      spent={row.spent}
                      projected={trend.projected}
                      overBy={trend.overBy}
                      plan={row.plan}
                      background={theme.tableBackground}
                    />
                  }
                  rail={
                    <TrendChart
                      trend={trend}
                      plan={row.plan}
                      todayFraction={todayFraction}
                      month={scrub.month}
                      daysInMonth={scrub.daysInMonth}
                    />
                  }
                  face={<PaceIndicator row={row} />}
                />
              )
            );
          }),
        };
      })}
    />
  );
}
