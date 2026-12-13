import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';

import { useTrackSettings } from '#hooks/useTrackSettings';

import { GuideSection } from './GuideSection';
import { getPaceRow, getPaceScale } from './pace';
import type { MonthProgress } from './pace';
import { PaceLegend } from './PaceLegend';
import { PaceTracks } from './PaceTracks';
import type { SummaryFlag } from './SectionSummary';
import { ShownDayNote } from './ShownDayNote';
import { getCategoryOnDay } from './snapshot';
import type { DayScrub } from './timeline';
import { TrackedGroupsButton } from './TrackedGroupsButton';
import { TrackMessage } from './TrackMessage';
import { getSpendingTrend } from './trend';
import { TrendLegend } from './TrendLegend';
import { TrendToggle } from './TrendToggle';
import { TrendTracks } from './TrendTracks';
import { useGuideMoney } from './useGuideMoney';
import { useIncomeMarks } from './useIncomeMarks';
import { useSectionGroups } from './useSectionGroups';

type FlexibleGlanceProps = {
  track: GuideTrack;
  /** How far through the month the shown day is */
  progress: MonthProgress;
  scrub: DayScrub;
  /** The day shown, as a date */
  date: string;
  /** Explain the marks above the panel */
  showLegend: boolean;
  /** Shows only the summary line, which calls this when pressed */
  onOpen?: () => void;
  isNarrow: boolean;
};

/**
 * Variable and irregular spending that's hard to predict, measured against
 * where an even pace through the month would be
 */
export function FlexibleGlance({
  track,
  progress,
  scrub,
  date,
  showLegend,
  onOpen,
  isNarrow,
}: FlexibleGlanceProps) {
  const today = `${scrub.month}-${String(scrub.today).padStart(2, '0')}`;
  const allIncomeMarks = useIncomeMarks(
    track,
    progress.daysInMonth,
    date,
    today,
  );
  const { showPaydays, showTrends } = useTrackSettings();
  const incomeMarks = showPaydays ? allIncomeMarks : [];
  const allGroups = track.groups.map(group => ({
    id: group.id,
    name: group.name,
  }));
  const [groupIds, setGroupIds] = useSectionGroups('flexible', allGroups);

  const groups = track.groups
    .filter(group => groupIds.includes(group.id))
    .map(group => ({
      id: group.id,
      name: group.name,
      rows: group.categories.map(category =>
        getPaceRow(
          getCategoryOnDay(category, date, today, track.projections),
          progress.fraction,
        ),
      ),
    }));
  const rows = groups.flatMap(group => group.rows);
  // From the real spending, whichever day is shown: looking ahead, the trend
  // still starts today
  const trends = new Map(
    track.groups
      .filter(group => groupIds.includes(group.id))
      .flatMap(group => group.categories)
      .map(category => [category.id, getSpendingTrend(category, scrub)]),
  );

  // Closed, the section counts categories by how they're doing
  const { t } = useTranslation();
  const money = useGuideMoney();
  const spent = rows.reduce((total, row) => total + row.spent, 0);
  const plan = rows.reduce((total, row) => total + row.plan, 0);
  const over = rows.filter(row =>
    ['overspent', 'over-plan'].includes(row.status),
  ).length;
  const ahead = rows.filter(row =>
    ['ahead', 'before-funding'].includes(row.status),
  ).length;
  const flags: SummaryFlag[] = [
    {
      key: 'ahead',
      count: ahead,
      tone: 'warn',
      word: t('ahead'),
      label: t('{{count}} spending ahead of pace', { count: ahead }),
    },
    {
      key: 'over',
      count: over,
      tone: 'bad',
      word: t('over'),
      label: t('{{count}} over plan', { count: over }),
    },
  ];

  return (
    <GuideSection
      isNarrow={isNarrow}
      onOpen={onOpen}
      title={<Trans>Flexible spending</Trans>}
      summary={{
        value: money(spent),
        total: money(plan),
        fraction: plan > 0 ? spent / plan : 0,
        flags,
      }}
      subtitle={
        <Trans>Variable and irregular costs that are hard to predict</Trans>
      }
      aside={
        allGroups.length > 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TrendToggle />
            <TrackedGroupsButton
              groups={allGroups}
              selectedIds={groupIds}
              onChange={setGroupIds}
              hasPaydaysOption
            />
          </View>
        )
      }
    >
      {rows.length === 0 ? (
        <TrackMessage>
          <Trans>
            Choose the category groups to track, such as everyday spending that
            tends to drift, with the groups button above.
          </Trans>
        </TrackMessage>
      ) : (
        <>
          {track.templateErrors.length > 0 && (
            <Text style={{ fontSize: 13, color: theme.warningText }}>
              <Trans>
                Some category templates couldn't be read, so those categories
                use what's budgeted as their plan. Run "Check templates" on the
                budget page to see why.
              </Trans>
            </Text>
          )}
          <ShownDayNote track={track} scrub={scrub} />
          <View style={{ gap: 10, flexShrink: 0 }}>
            {showLegend && showTrends && <TrendLegend />}
            {showLegend && !showTrends && (
              <PaceLegend
                isNarrow={isNarrow}
                hasComingSoon={rows.some(row => row.comingSoon > 0)}
                incomeMarks={incomeMarks}
                isProjecting={scrub.day > scrub.today}
              />
            )}
            {showTrends ? (
              <TrendTracks
                groups={groups}
                trends={trends}
                todayFraction={progress.position}
                scrub={scrub}
                incomeMarks={incomeMarks}
                isNarrow={isNarrow}
              />
            ) : (
              <PaceTracks
                groups={groups}
                scale={getPaceScale(rows)}
                todayFraction={progress.position}
                scrub={scrub}
                incomeMarks={incomeMarks}
                isNarrow={isNarrow}
              />
            )}
          </View>
        </>
      )}
    </GuideSection>
  );
}
