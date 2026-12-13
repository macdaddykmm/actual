import React, { useState } from 'react';
import { Trans } from 'react-i18next';

import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';

import { useGuideTrack } from '#hooks/useGuideTrack';
import { useTrackSettings } from '#hooks/useTrackSettings';

import { FixedGlance } from './FixedGlance';
import { FlexibleGlance } from './FlexibleGlance';
import { IncomeGlance } from './IncomeGlance';
import type { GuideMode } from './modes';
import { getMonthProgress } from './pace';
import { PlanWorkspace } from './PlanWorkspace';
import { SavingsGlance } from './SavingsGlance';
import { TrackMessage } from './TrackMessage';
import { TrackSkeleton } from './TrackSkeleton';
import { UnmatchedPayments } from './UnmatchedPayments';
import { UpcomingBills } from './UpcomingBills';

type GuideViewProps = {
  mode: GuideMode;
  onModeChange: (mode: GuideMode) => void;
  isNarrow: boolean;
};

/**
 * What a Hub tab shows. The overview has a line for every part of the month,
 * each opening the tab with the whole of it.
 */
export function GuideView({ mode, onModeChange, isNarrow }: GuideViewProps) {
  const month = monthUtils.currentMonth();
  const state = useGuideTrack(month);
  const progress = getMonthProgress(month);
  // Another day picked by dragging the "today" tag; null is today
  const [pickedDay, setPickedDay] = useState<number | null>(null);
  const { showProjections, showLegends } = useTrackSettings();
  const maxDay = showProjections ? progress.daysInMonth : progress.day;
  // The overview has no tag to drag back, so it's always about today
  const picked = mode === 'overview' ? null : pickedDay;
  const day = Math.min(picked ?? progress.day, maxDay);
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
          Hub follows money moved into envelopes, so it works with envelope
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
    // On the overview a section is one line that opens its tab
    const opens = (target: GuideMode) =>
      mode === 'overview' ? () => onModeChange(target) : undefined;
    const shows = (target: GuideMode) => mode === 'overview' || mode === target;
    const dayProps = {
      track,
      progress: shownProgress,
      scrub,
      date,
      showLegend: showLegends,
      isNarrow,
    };

    content = (
      <>
        {shows('income') && (
          <IncomeGlance
            track={track}
            progress={progress}
            onOpen={opens('income')}
            isNarrow={isNarrow}
          />
        )}
        {mode === 'income' && (
          <PlanWorkspace track={track} isNarrow={isNarrow} />
        )}
        {shows('bills') && (
          <UpcomingBills
            track={track}
            onOpen={opens('bills')}
            isNarrow={isNarrow}
          />
        )}
        {/* Too much to do on a phone: the picker lists every category */}
        {mode === 'bills' &&
          !isNarrow &&
          track.unmatchedPayments.length > 0 && (
            <View style={{ paddingBottom: 36, flexShrink: 0 }}>
              <UnmatchedPayments
                payments={track.unmatchedPayments}
                isNarrow={isNarrow}
              />
            </View>
          )}
        {shows('spending') && (
          <FlexibleGlance {...dayProps} onOpen={opens('spending')} />
        )}
        {shows('bills') && (
          <FixedGlance {...dayProps} onOpen={opens('bills')} />
        )}
        {shows('savings') && (
          <SavingsGlance
            track={track}
            showLegend={showLegends}
            onOpen={opens('savings')}
            isNarrow={isNarrow}
          />
        )}
      </>
    );
  }

  return (
    <View
      aria-busy={state.status === 'loading'}
      style={{
        flexShrink: 0,
        maxWidth: 1120,
        paddingTop: isNarrow ? 16 : 20,
        paddingBottom: isNarrow ? 120 : 40,
      }}
    >
      {content}
    </View>
  );
}
