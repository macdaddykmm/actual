import React, { useState } from 'react';
import { Trans } from 'react-i18next';

import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';

import { useGuideTrack } from '#hooks/useGuideTrack';
import { useTrackSettings } from '#hooks/useTrackSettings';

import { FixedGlance } from './FixedGlance';
import { FlexibleGlance } from './FlexibleGlance';
import { GlancePlaceholder } from './GlancePlaceholder';
import { GuideSection } from './GuideSection';
import { IncomeGlance } from './IncomeGlance';
import { getMonthProgress } from './pace';
import { SavingsGlance } from './SavingsGlance';
import { TrackMessage } from './TrackMessage';
import { TrackSkeleton } from './TrackSkeleton';
import { UpcomingBills } from './UpcomingBills';

type TrackViewProps = {
  isNarrow: boolean;
};

/**
 * Track: a few simple "at a glance" sections, one per part of the plan, each
 * meant to keep you on course without the full detail of the budget
 */
export function TrackView({ isNarrow }: TrackViewProps) {
  const month = monthUtils.currentMonth();
  const state = useGuideTrack(month);
  const progress = getMonthProgress(month);
  // Another day picked by dragging the "today" tag; null is today
  const [pickedDay, setPickedDay] = useState<number | null>(null);
  const { showProjections, showLegends } = useTrackSettings();
  const maxDay = showProjections ? progress.daysInMonth : progress.day;
  const day = Math.min(pickedDay ?? progress.day, maxDay);
  const date = `${month}-${String(Math.max(day, 1)).padStart(2, '0')}`;
  const shownProgress = getMonthProgress(month, date);
  const scrub = {
    month,
    day,
    today: progress.day,
    daysInMonth: progress.daysInMonth,
    maxDay,
    onDayChange: (next: number) =>
      setPickedDay(next === progress.day ? null : next),
  };

  let content;
  if (state.status === 'unavailable') {
    content = (
      <TrackMessage>
        <Trans>
          Tracking follows money moved into envelopes, so it works with envelope
          budgets only.
        </Trans>
      </TrackMessage>
    );
  } else if (state.status === 'error') {
    content = (
      <TrackMessage>
        <Trans>
          Hub couldn't load this month. Try again after the budget finishes
          syncing.
        </Trans>
      </TrackMessage>
    );
  } else if (state.status === 'loading') {
    content = <TrackSkeleton />;
  } else {
    const { track } = state;
    content = (
      <>
        <IncomeGlance track={track} progress={progress} isNarrow={isNarrow} />
        {/* Older backends (a page loaded before an update) have no payments */}
        {track.unmatchedPayments && (
          <UpcomingBills track={track} isNarrow={isNarrow} />
        )}
        <FlexibleGlance
          track={track}
          progress={shownProgress}
          scrub={scrub}
          date={date}
          showLegend={showLegends}
          isNarrow={isNarrow}
        />
        {/* Older backends (a page loaded before an update) have no payments */}
        {track.unmatchedPayments && (
          <>
            <FixedGlance
              track={track}
              progress={shownProgress}
              scrub={scrub}
              date={date}
              showLegend={showLegends}
              isNarrow={isNarrow}
            />
            <SavingsGlance
              track={track}
              showLegend={showLegends}
              isNarrow={isNarrow}
            />
          </>
        )}
        <GuideSection
          isNarrow={isNarrow}
          title={<Trans>More at a glance</Trans>}
          isCollapsible
        >
          <GlancePlaceholder title={<Trans>Debt snowball at a glance</Trans>}>
            <Trans>
              Which debt is next to pay off, how fast the balances are
              shrinking, and when you'll be debt-free.
            </Trans>
          </GlancePlaceholder>
        </GuideSection>
      </>
    );
  }

  return (
    <View
      aria-busy={state.status === 'loading'}
      style={{
        flexShrink: 0,
        gap: isNarrow ? 36 : 48,
        maxWidth: 1120,
        paddingTop: isNarrow ? 16 : 20,
        paddingBottom: isNarrow ? 120 : 40,
      }}
    >
      {content}
    </View>
  );
}
