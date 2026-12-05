import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { getFixedRow } from './fixed';
import type { FixedRow } from './fixed';
import { FixedTrackRow } from './FixedTrackRow';
import { GlanceFigureRow } from './GlanceFigureRow';
import { GlanceLegend } from './GlanceLegend';
import { GuideSection } from './GuideSection';
import type { MonthProgress } from './pace';
import { getFundedColor } from './PaceRail';
import { PaceRowFigures } from './PaceRowFigures';
import { getMarkerStyle } from './PaymentTimeline';
import { TrackedGroupsButton } from './TrackedGroupsButton';
import { TrackMessage } from './TrackMessage';
import { TrackPanel } from './TrackPanel';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';
import { useSectionGroups } from './useSectionGroups';

type FixedGlanceProps = {
  track: GuideTrack;
  progress: MonthProgress;
  isNarrow: boolean;
};

function sum(rows: FixedRow[], field: 'spent' | 'funded' | 'plan') {
  return rows.reduce((total, row) => total + row[field], 0);
}

const marker = (status: Parameters<typeof getMarkerStyle>[0]) => (
  <View
    style={{
      width: 10,
      height: 10,
      borderRadius: 5,
      boxSizing: 'border-box',
      flexShrink: 0,
      ...getMarkerStyle(status),
    }}
  />
);

/**
 * Bills and payments on a known schedule: when each comes due this month, and
 * whether its envelope is funded in time
 */
export function FixedGlance({ track, progress, isNarrow }: FixedGlanceProps) {
  const money = useGuideMoney();
  const { day } = usePaymentText();
  const allGroups = track.groups.map(group => ({
    id: group.id,
    name: group.name,
  }));
  const [groupIds, setGroupIds] = useSectionGroups('fixed', allGroups);
  const today = monthUtils.currentDay();

  const groups = track.groups
    .filter(group => groupIds.includes(group.id))
    .map(group => ({
      id: group.id,
      name: group.name,
      rows: group.categories.map(category => getFixedRow(category, today)),
    }));
  const rows = groups.flatMap(group => group.rows);
  const payments = rows.flatMap(row => row.payments);
  const firstShort = rows
    .map(row => row.nextShort)
    .filter(payment => payment !== null)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const needsFunding = rows.reduce((total, row) => total + row.needsFunding, 0);
  const firstShortDate = firstShort ? day(firstShort.date) : '';

  return (
    <GuideSection
      isNarrow={isNarrow}
      title={<Trans>Fixed spending at a glance</Trans>}
      subtitle={
        <Trans>Bills and payments on a known schedule, and when they hit</Trans>
      }
      aside={
        allGroups.length > 0 && (
          <TrackedGroupsButton
            groups={allGroups}
            selectedIds={groupIds}
            onChange={setGroupIds}
          />
        )
      }
    >
      {rows.length === 0 ? (
        <TrackMessage>
          <Trans>
            Choose the groups that hold your bills and other fixed payments with
            the groups button above.
          </Trans>
        </TrackMessage>
      ) : (
        <>
          <GlanceFigureRow
            isNarrow={isNarrow}
            figures={[
              {
                key: 'due',
                label: <Trans>Due this month</Trans>,
                value: payments.reduce((total, p) => total + p.amount, 0),
              },
              {
                key: 'paid',
                label: <Trans>Paid so far</Trans>,
                value: payments
                  .filter(p => p.isPaid)
                  .reduce((total, p) => total + p.amount, 0),
              },
              {
                key: 'to-pay',
                label: <Trans>Still to pay</Trans>,
                value: rows.reduce((total, row) => total + row.stillToPay, 0),
              },
              {
                key: 'needs-funding',
                label: <Trans>Envelopes still need</Trans>,
                value: needsFunding,
                color: needsFunding > 0 ? theme.warningText : undefined,
                note: firstShort ? (
                  firstShort.daysAway < 0 ? (
                    <Trans>
                      Behind since {{ firstShortDate } as TransObjectLiteral}
                    </Trans>
                  ) : (
                    <Trans>
                      First by {{ firstShortDate } as TransObjectLiteral}
                    </Trans>
                  )
                ) : (
                  <Trans>Everything due is covered</Trans>
                ),
              },
            ]}
          />
          <View style={{ gap: 10, flexShrink: 0 }}>
            <GlanceLegend
              isNarrow={isNarrow}
              items={[
                {
                  key: 'paid',
                  mark: marker('paid'),
                  label: <Trans>Paid</Trans>,
                },
                {
                  key: 'covered',
                  mark: marker('covered'),
                  label: <Trans>Covered</Trans>,
                },
                {
                  key: 'short',
                  mark: marker('short'),
                  label: <Trans>Needs funding</Trans>,
                },
                {
                  key: 'overdue',
                  mark: marker('overdue'),
                  label: <Trans>Overdue</Trans>,
                },
                {
                  key: 'covered-through',
                  mark: (
                    <View
                      style={{
                        width: 14,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: getFundedColor('on-pace'),
                      }}
                    />
                  ),
                  label: <Trans>Envelope covers through</Trans>,
                },
              ]}
            />
            <TrackPanel
              isNarrow={isNarrow}
              todayFraction={progress.fraction}
              scale={1}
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
                    <FinancialText>
                      {money(sum(group.rows, 'plan'))}
                    </FinancialText>
                  </PrivacyFilter>
                ),
                rows: group.rows.map(row => (
                  <FixedTrackRow
                    key={row.id}
                    row={row}
                    todayFraction={progress.fraction}
                    daysInMonth={progress.daysInMonth}
                    isNarrow={isNarrow}
                  />
                )),
              }))}
            />
          </View>
          {track.unmatchedPayments.length > 0 && (
            <Text
              style={{
                fontSize: 12,
                lineHeight: 1.5,
                color: theme.pageTextLight,
              }}
            >
              <Trans>
                Not tied to a category yet, so not shown above:{' '}
                {
                  {
                    unmatched: track.unmatchedPayments
                      .map(p => `${p.name} (${day(p.date)})`)
                      .join(', '),
                  } as TransObjectLiteral
                }
                . Name the schedule in a category's template, or categorize one
                of its payments, to place it.
              </Trans>
            </Text>
          )}
        </>
      )}
    </GuideSection>
  );
}
