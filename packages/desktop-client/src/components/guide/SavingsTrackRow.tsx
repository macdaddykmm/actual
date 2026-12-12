import React from 'react';
import { useTranslation } from 'react-i18next';

import { theme } from '@actual-app/components/theme';

import { PrivacyFilter } from '#components/PrivacyFilter';

import type { SavingsRow } from './savings';
import { SavingsIndicator } from './SavingsIndicator';
import { SavingsRail } from './SavingsRail';
import { SavingsRowFigures } from './SavingsRowFigures';
import { TrackRowLayout } from './TrackRowLayout';
import { useGoalText } from './useGoalText';

type SavingsTrackRowProps = {
  row: SavingsRow;
  isNarrow: boolean;
};

/** One savings fund: this month's share against the plan, and its goal */
export function SavingsTrackRow({ row, isNarrow }: SavingsTrackRowProps) {
  const { t } = useTranslation();
  const goalText = useGoalText();

  return (
    <TrackRowLayout
      categoryId={row.id}
      name={row.name}
      caption={
        row.goal && (
          <PrivacyFilter>
            {t('Goal {{goal}}', { goal: goalText(row.goal) })}
          </PrivacyFilter>
        )
      }
      isNarrow={isNarrow}
      todayFraction={0}
      scale={1}
      figures={
        <SavingsRowFigures
          contributed={row.contributed}
          withdrawn={row.withdrawn}
          saved={row.saved}
          plan={row.plan}
          background={theme.tableBackground}
        />
      }
      rail={<SavingsRail row={row} />}
      face={<SavingsIndicator row={row} />}
    />
  );
}
