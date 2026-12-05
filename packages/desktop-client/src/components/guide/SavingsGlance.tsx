import React from 'react';
import { Trans } from 'react-i18next';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { GlanceFigureRow } from './GlanceFigureRow';
import { GlanceLegend } from './GlanceLegend';
import { GuideSection } from './GuideSection';
import { comingSoonSwatch, unfundedBackground } from './PaceRail';
import { getSavingsRow } from './savings';
import type { SavingsRow } from './savings';
import { goalGroundColor, savedColor } from './SavingsRail';
import { SavingsRowFigures } from './SavingsRowFigures';
import { SavingsTrackRow } from './SavingsTrackRow';
import { TrackedGroupsButton } from './TrackedGroupsButton';
import { TrackMessage } from './TrackMessage';
import { TrackPanel } from './TrackPanel';
import { useGuideMoney } from './useGuideMoney';
import { useSectionGroups } from './useSectionGroups';

type SavingsGlanceProps = {
  track: GuideTrack;
  /** Explain the marks above the panel */
  showLegend: boolean;
  isNarrow: boolean;
};

function sum(
  rows: SavingsRow[],
  field: 'saved' | 'contributed' | 'withdrawn' | 'stillToFund',
) {
  return rows.reduce((total, row) => total + row[field], 0);
}

const swatch = (background: string) => (
  <View style={{ width: 14, height: 8, borderRadius: 4, background }} />
);

/**
 * Funds set aside for bigger costs later: what each holds, its goal, and
 * whether this month is adding its share
 */
export function SavingsGlance({
  track,
  showLegend,
  isNarrow,
}: SavingsGlanceProps) {
  const money = useGuideMoney();
  const allGroups = track.groups.map(group => ({
    id: group.id,
    name: group.name,
  }));
  const [groupIds, setGroupIds] = useSectionGroups('savings', allGroups);
  const isIncomeDone = track.income.stillExpected === 0;

  const groups = track.groups
    .filter(group => groupIds.includes(group.id))
    .map(group => ({
      id: group.id,
      name: group.name,
      rows: group.categories.map(category =>
        getSavingsRow(category, isIncomeDone),
      ),
    }));
  const rows = groups.flatMap(group => group.rows);
  // A group's goal is its funds' goals added up, when any have one
  const groupGoal = (groupRows: SavingsRow[]) => {
    const goals = groupRows.filter(row => row.goal);
    return goals.length > 0
      ? money(goals.reduce((total, row) => total + (row.goal?.amount ?? 0), 0))
      : undefined;
  };
  const withdrawn = sum(rows, 'withdrawn');

  return (
    <GuideSection
      isNarrow={isNarrow}
      title={<Trans>Savings at a glance</Trans>}
      subtitle={
        <Trans>Funds set aside now for bigger costs in the months ahead</Trans>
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
            Choose the groups that hold your savings funds with the groups
            button above.
          </Trans>
        </TrackMessage>
      ) : (
        <>
          <GlanceFigureRow
            isNarrow={isNarrow}
            figures={[
              {
                key: 'saved',
                label: <Trans>Saved in funds</Trans>,
                value: sum(rows, 'saved'),
              },
              {
                key: 'added',
                label: <Trans>Added this month</Trans>,
                value: sum(rows, 'contributed'),
              },
              {
                key: 'to-add',
                label: <Trans>Still to add this month</Trans>,
                value: sum(rows, 'stillToFund'),
              },
              ...(withdrawn > 0
                ? [
                    {
                      key: 'withdrawn',
                      label: <Trans>Spent from funds</Trans>,
                      value: withdrawn,
                      color: theme.warningText,
                    },
                  ]
                : []),
            ]}
          />
          <View style={{ gap: 10, flexShrink: 0 }}>
            {showLegend && (
              <GlanceLegend
                isNarrow={isNarrow}
                items={[
                  {
                    key: 'saved',
                    mark: swatch(savedColor),
                    label: <Trans>Saved</Trans>,
                  },
                  ...(rows.some(row => row.comingSoon > 0)
                    ? [
                        {
                          key: 'coming-soon',
                          mark: swatch(comingSoonSwatch),
                          label: <Trans>Coming next paycheck</Trans>,
                        },
                      ]
                    : []),
                  {
                    key: 'planned',
                    mark: swatch(unfundedBackground),
                    label: <Trans>This month's share, not added yet</Trans>,
                  },
                  {
                    key: 'goal',
                    mark: swatch(goalGroundColor),
                    label: <Trans>Rest of the goal</Trans>,
                  },
                ]}
              />
            )}
            <TrackPanel
              isNarrow={isNarrow}
              todayFraction={0}
              scale={1}
              headings={[
                <Trans key="saved">Saved</Trans>,
                <Trans key="month">This month</Trans>,
                <Trans key="goal">Goal</Trans>,
              ]}
              groups={groups.map(group => ({
                id: group.id,
                name: group.name,
                figures: (
                  <SavingsRowFigures
                    saved={sum(group.rows, 'saved')}
                    contributed={sum(group.rows, 'contributed')}
                    withdrawn={sum(group.rows, 'withdrawn')}
                    goal={groupGoal(group.rows)}
                    background={theme.tableRowHeaderBackground}
                  />
                ),
                total: (
                  <PrivacyFilter>
                    <FinancialText>
                      {money(sum(group.rows, 'saved'))}
                    </FinancialText>
                  </PrivacyFilter>
                ),
                rows: group.rows.map(row => (
                  <SavingsTrackRow key={row.id} row={row} isNarrow={isNarrow} />
                )),
              }))}
            />
          </View>
        </>
      )}
    </GuideSection>
  );
}
