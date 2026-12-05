import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';

import { GuideSection } from './GuideSection';
import { getPaceRow, getPaceScale } from './pace';
import type { MonthProgress } from './pace';
import { PaceLegend } from './PaceLegend';
import { PaceTracks } from './PaceTracks';
import { TrackedGroupsButton } from './TrackedGroupsButton';
import { TrackMessage } from './TrackMessage';
import { useSectionGroups } from './useSectionGroups';

type FlexibleGlanceProps = {
  track: GuideTrack;
  progress: MonthProgress;
  isNarrow: boolean;
};

/**
 * Variable and irregular spending that's hard to predict, measured against
 * where an even pace through the month would be
 */
export function FlexibleGlance({
  track,
  progress,
  isNarrow,
}: FlexibleGlanceProps) {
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
        getPaceRow(category, progress.fraction),
      ),
    }));
  const rows = groups.flatMap(group => group.rows);

  return (
    <GuideSection
      isNarrow={isNarrow}
      title={<Trans>Flexible spending at a glance</Trans>}
      subtitle={
        <Trans>Variable and irregular costs that are hard to predict</Trans>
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
          <View style={{ gap: 10, flexShrink: 0 }}>
            <PaceLegend isNarrow={isNarrow} />
            <PaceTracks
              groups={groups}
              scale={getPaceScale(rows)}
              todayFraction={progress.fraction}
              isNarrow={isNarrow}
            />
          </View>
        </>
      )}
    </GuideSection>
  );
}
