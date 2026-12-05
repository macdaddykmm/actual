import React from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { SvgCheckmark } from '@actual-app/components/icons/v1';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';
import type { PlanProgress } from '#hooks/useMonthPlan';

type PlanHintProps = {
  progress: PlanProgress | null;
  /** Whole amounts only, for narrow screens */
  compact?: boolean;
  style?: CSSProperties;
};

/**
 * The templates' plan for a category or group, shown next to what has been
 * budgeted: the planned amount while it's short, a check mark once it's funded.
 */
export function PlanHint({ progress, compact = false, style }: PlanHintProps) {
  const { t } = useTranslation();
  const format = useFormat();

  if (!progress || progress.planned <= 0) {
    return null;
  }

  const amount = format(
    progress.planned,
    compact ? 'financial-no-decimals' : 'financial',
  );

  if (progress.budgeted >= progress.planned) {
    return (
      <Text
        title={t('Funded to plan ({{amount}})', { amount })}
        aria-label={t('Funded to plan ({{amount}})', { amount })}
        style={{
          display: 'flex',
          alignItems: 'center',
          color: theme.templateNumberFunded,
          ...style,
        }}
      >
        <SvgCheckmark width={9} height={9} />
      </Text>
    );
  }

  return (
    <FinancialText
      title={t('Plan for this month: {{amount}}', { amount })}
      aria-label={t('Plan for this month: {{amount}}', { amount })}
      style={{
        fontSize: 11,
        color: theme.pageTextSubdued,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        ...style,
      }}
    >
      <PrivacyFilter>{amount}</PrivacyFilter>
    </FinancialText>
  );
}
