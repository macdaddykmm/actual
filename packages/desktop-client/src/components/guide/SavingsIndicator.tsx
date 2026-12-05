import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { GlanceDetails } from './GlanceDetails';
import { GlanceFace } from './GlanceFace';
import type { SavingsRow } from './savings';
import { useGoalText } from './useGoalText';
import { useGuideMoney } from './useGuideMoney';

type SavingsIndicatorProps = {
  row: SavingsRow;
};

/** How a fund is coming along; tap it for the goal and this month's part */
export function SavingsIndicator({ row }: SavingsIndicatorProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const goalText = useGoalText();

  const amount = (value: number) => (
    <PrivacyFilter>
      <FinancialText>{money(value)}</FinancialText>
    </PrivacyFilter>
  );

  let summary;
  if (row.saved < 0) {
    summary = <Trans>More has come out of this fund than it held.</Trans>;
  } else if (row.goal && row.progress === 1) {
    summary = <Trans>The goal is reached.</Trans>;
  } else if (row.goal && row.progress !== null) {
    const percent = Math.round(row.progress * 100);
    const goal = goalText(row.goal);
    summary = (
      <Trans>
        {{ percent } as TransObjectLiteral}% of the way to{' '}
        {{ goal } as TransObjectLiteral}.
      </Trans>
    );
  } else {
    summary = <Trans>This fund has no goal set in its template.</Trans>;
  }

  return (
    <GlanceFace level={row.level} name={row.name}>
      <Text
        style={{
          fontSize: 12,
          lineHeight: 1.45,
          color: row.saved < 0 ? theme.errorText : theme.pageTextLight,
        }}
      >
        {summary}
      </Text>
      <GlanceDetails
        details={[
          { key: 'saved', label: t('Saved'), value: amount(row.saved) },
          ...(row.goal
            ? [{ key: 'goal', label: t('Goal'), value: goalText(row.goal) }]
            : []),
          ...row.otherGoals.map((goal, index) => ({
            key: `goal-${index}`,
            label: t('Also'),
            value: goalText(goal),
          })),
          {
            key: 'plan',
            label: t('Planned this month'),
            value: amount(row.plan),
          },
          {
            key: 'added',
            label: t('Added this month'),
            value: amount(row.contributed),
          },
          ...(row.stillToFund > 0
            ? [
                {
                  key: 'to-add',
                  label: t('Still to add'),
                  value: amount(row.stillToFund),
                },
              ]
            : []),
          ...(row.comingSoon > 0
            ? [
                {
                  key: 'coming-soon',
                  label: t('Coming with the next paycheck'),
                  value: amount(row.comingSoon),
                },
              ]
            : []),
          ...(row.withdrawn > 0
            ? [
                {
                  key: 'withdrawn',
                  label: t('Spent from the fund'),
                  value: amount(row.withdrawn),
                },
              ]
            : []),
        ]}
      />
    </GlanceFace>
  );
}
