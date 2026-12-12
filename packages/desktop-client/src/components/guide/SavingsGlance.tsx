import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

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
import { savedColor } from './SavingsRail';
import { SavingsRowFigures } from './SavingsRowFigures';
import { SavingsTrackRow } from './SavingsTrackRow';
import { SectionSummary } from './SectionSummary';
import type { SummaryFlag } from './SectionSummary';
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
  field: 'saved' | 'contributed' | 'withdrawn' | 'stillToFund' | 'plan',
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
  const withdrawn = sum(rows, 'withdrawn');

  // Closed, the section shows the month's saving against the plan, and
  // counts funds still waiting for their share or drawn on
  const { t } = useTranslation();
  const added = sum(rows, 'contributed');
  // Funds given more than their plan count what they got, so the meter
  // reads as this month's saving done, not past 100%
  const planned = added + sum(rows, 'stillToFund');
  const waiting = rows.filter(row => row.stillToFund > 0).length;
  const drawn = rows.filter(row => row.withdrawn > 0).length;
  const funded = rows.length - waiting;
  const allFlags: SummaryFlag[] = [
    {
      key: 'funded',
      value: funded,
      tone: 'good',
      label: t("{{count}} funds with this month's share", { count: funded }),
    },
    {
      key: 'waiting',
      value: waiting,
      tone: 'warn',
      label: t('{{count}} funds still to fund', { count: waiting }),
    },
    {
      key: 'drawn',
      value: drawn,
      tone: 'bad',
      label: t('{{count}} funds drawn on', { count: drawn }),
    },
  ];
  const savingsFlags = allFlags.filter(flag => flag.value !== 0);

  return (
    <GuideSection
      isNarrow={isNarrow}
      title={<Trans>Savings at a glance</Trans>}
      summary={
        <SectionSummary
          figure={`${money(added)} / ${money(planned)}`}
          fraction={planned > 0 ? added / planned : 0}
          tone={waiting > 0 ? 'warn' : 'good'}
          flags={savingsFlags}
        />
      }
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
                    label: <Trans>Added this month</Trans>,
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
                    label: <Trans>Still to add this month</Trans>,
                  },
                ]}
              />
            )}
            <TrackPanel
              isNarrow={isNarrow}
              todayFraction={0}
              scale={1}
              headings={[
                <Trans key="added">Added</Trans>,
                <Trans key="saved">Saved</Trans>,
                <Trans key="planned">Planned</Trans>,
              ]}
              groups={groups.map(group => ({
                id: group.id,
                name: group.name,
                figures: (
                  <SavingsRowFigures
                    contributed={sum(group.rows, 'contributed')}
                    withdrawn={sum(group.rows, 'withdrawn')}
                    saved={sum(group.rows, 'saved')}
                    plan={sum(group.rows, 'plan')}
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
