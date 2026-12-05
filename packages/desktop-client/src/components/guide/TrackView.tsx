import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { useGuideTrack } from '#hooks/useGuideTrack';
import { useLocale } from '#hooks/useLocale';
import { useTrackedGroups } from '#hooks/useTrackedGroups';

import {
  getMonthProgress,
  getPaceRow,
  getPaceScale,
  summarizePace,
} from './pace';
import { PaceLegend } from './PaceLegend';
import { PaceTracks } from './PaceTracks';
import { TrackedGroupsButton } from './TrackedGroupsButton';
import { TrackMessage } from './TrackMessage';
import { TrackSkeleton } from './TrackSkeleton';
import { TrackStatus } from './TrackStatus';

type TrackViewProps = {
  isNarrow: boolean;
};

/** This month's spending against the plan, for the groups that drift */
export function TrackView({ isNarrow }: TrackViewProps) {
  const locale = useLocale();
  const month = monthUtils.currentMonth();
  const state = useGuideTrack(month);
  const [trackedIds, setTrackedIds] = useTrackedGroups();
  const progress = getMonthProgress(month);

  const monthName = monthUtils.format(month, 'MMMM yyyy', locale);
  const day = progress.day;
  const days = progress.daysInMonth;

  if (state.status === 'unavailable') {
    return (
      <TrackMessage>
        <Trans>
          Tracking follows money moved into envelopes, so it works with envelope
          budgets only.
        </Trans>
      </TrackMessage>
    );
  }
  if (state.status === 'error') {
    return (
      <TrackMessage>
        <Trans>
          Guide couldn't load this month. Try again after the budget finishes
          syncing.
        </Trans>
      </TrackMessage>
    );
  }

  const allGroups =
    state.status === 'ready'
      ? state.track.groups.map(group => ({ id: group.id, name: group.name }))
      : [];
  const tracked = new Set(trackedIds ?? allGroups.map(group => group.id));
  const groups =
    state.status === 'ready'
      ? state.track.groups
          .filter(group => tracked.has(group.id))
          .map(group => ({
            id: group.id,
            name: group.name,
            rows: group.categories.map(category =>
              getPaceRow(category, progress.fraction),
            ),
          }))
      : [];
  const templateErrors =
    state.status === 'ready' ? state.track.templateErrors : [];
  const rows = groups.flatMap(group => group.rows);
  const scale = getPaceScale(rows);

  return (
    <View
      aria-busy={state.status === 'loading'}
      style={{
        flexShrink: 0,
        gap: isNarrow ? 16 : 20,
        maxWidth: 1120,
        paddingTop: isNarrow ? 14 : 4,
        paddingBottom: isNarrow ? 120 : 40,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
          <Trans>
            {{ monthName } as TransObjectLiteral} · day{' '}
            {{ day } as TransObjectLiteral} of {{ days } as TransObjectLiteral}
          </Trans>
        </Text>
        {state.status === 'ready' && allGroups.length > 0 && (
          <TrackedGroupsButton
            groups={allGroups}
            selectedIds={trackedIds}
            onChange={setTrackedIds}
          />
        )}
      </View>

      {state.status === 'loading' ? (
        <TrackSkeleton />
      ) : rows.length === 0 ? (
        <TrackMessage>
          <Trans>
            Choose the category groups to track, such as everyday spending that
            tends to drift, with the groups button above.
          </Trans>
        </TrackMessage>
      ) : (
        <>
          <TrackStatus summary={summarizePace(rows)} isNarrow={isNarrow} />
          {templateErrors.length > 0 && (
            <Text style={{ fontSize: 13, color: theme.warningText }}>
              <Trans>
                Some category templates couldn't be read, so those categories
                use what's budgeted as their plan. Run "Check templates" on the
                budget page to see why.
              </Trans>
            </Text>
          )}
          <View style={{ gap: 10 }}>
            <PaceLegend isNarrow={isNarrow} />
            <PaceTracks
              groups={groups}
              scale={scale}
              todayFraction={progress.fraction}
              isNarrow={isNarrow}
            />
          </View>
        </>
      )}
    </View>
  );
}
