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

import { GuideSection } from './GuideSection';
import { IncomeSummary } from './IncomeSummary';
import { getMonthProgress, getPaceRow, getPaceScale } from './pace';
import { PaceLegend } from './PaceLegend';
import { PaceTracks } from './PaceTracks';
import { TrackedGroupsButton } from './TrackedGroupsButton';
import { TrackMessage } from './TrackMessage';
import { TrackSkeleton } from './TrackSkeleton';

type BudgetGlanceProps = {
  isNarrow: boolean;
};

/** This month's spending against the plan, for the groups that drift */
export function BudgetGlance({ isNarrow }: BudgetGlanceProps) {
  const locale = useLocale();
  const month = monthUtils.currentMonth();
  const state = useGuideTrack(month);
  const [trackedIds, setTrackedIds] = useTrackedGroups();
  const progress = getMonthProgress(month);

  const monthName = monthUtils.format(month, 'MMMM yyyy', locale);
  const day = progress.day;
  const days = progress.daysInMonth;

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
          Guide couldn't load this month. Try again after the budget finishes
          syncing.
        </Trans>
      </TrackMessage>
    );
  } else if (state.status === 'loading') {
    content = <TrackSkeleton />;
  } else if (rows.length === 0) {
    content = (
      <TrackMessage>
        <Trans>
          Choose the category groups to track, such as everyday spending that
          tends to drift, with the groups button above.
        </Trans>
      </TrackMessage>
    );
  } else {
    content = (
      <>
        {/* Missing while a page loaded before an update still runs the old backend */}
        {state.track.income && (
          <IncomeSummary income={state.track.income} isNarrow={isNarrow} />
        )}
        {templateErrors.length > 0 && (
          <Text style={{ fontSize: 13, color: theme.warningText }}>
            <Trans>
              Some category templates couldn't be read, so those categories use
              what's budgeted as their plan. Run "Check templates" on the budget
              page to see why.
            </Trans>
          </Text>
        )}
        <View style={{ gap: 10, flexShrink: 0 }}>
          <PaceLegend isNarrow={isNarrow} />
          <PaceTracks
            groups={groups}
            scale={scale}
            todayFraction={progress.fraction}
            isNarrow={isNarrow}
          />
        </View>
      </>
    );
  }

  return (
    <View aria-busy={state.status === 'loading'} style={{ flexShrink: 0 }}>
      <GuideSection
        isNarrow={isNarrow}
        title={<Trans>Budget at a glance</Trans>}
        subtitle={
          <Trans>
            {{ monthName } as TransObjectLiteral} · day{' '}
            {{ day } as TransObjectLiteral} of {{ days } as TransObjectLiteral}
          </Trans>
        }
        aside={
          state.status === 'ready' &&
          allGroups.length > 0 && (
            <TrackedGroupsButton
              groups={allGroups}
              selectedIds={trackedIds}
              onChange={setTrackedIds}
            />
          )
        }
      >
        {content}
      </GuideSection>
    </View>
  );
}
