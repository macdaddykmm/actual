import React from 'react';
import type { CSSProperties } from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';
import type { MonthPlan } from '#hooks/useMonthPlan';

type MonthPlanStatusProps = {
  plan: MonthPlan;
  /** "Plan −368" instead of "Plan is short by 368.00", for narrow screens */
  compact?: boolean;
  style?: CSSProperties;
};

/** One line: will the month's plan fit once the expected income arrives? */
export function MonthPlanStatus({
  plan,
  compact = false,
  style,
}: MonthPlanStatusProps) {
  const format = useFormat();

  if (plan.errors.length > 0) {
    return (
      <Text style={{ color: theme.pageTextSubdued, ...style }}>
        <Trans>Plan: check templates</Trans>
      </Text>
    );
  }

  const isShort = plan.projected < 0;
  const color = isShort ? theme.toBudgetNegative : theme.toBudgetPositive;
  const amount = compact
    ? (plan.projected > 0 ? '+' : '') +
      format(plan.projected, 'financial-no-decimals')
    : format(Math.abs(plan.projected), 'financial');

  return (
    <Text style={{ color, whiteSpace: 'nowrap', ...style }}>
      <PrivacyFilter>
        {compact ? (
          <Trans>
            Plan{' '}
            <FinancialText>{{ amount } as TransObjectLiteral}</FinancialText>
          </Trans>
        ) : isShort ? (
          <Trans>
            Plan is short by{' '}
            <FinancialText>{{ amount } as TransObjectLiteral}</FinancialText>
          </Trans>
        ) : (
          <Trans>
            Plan leaves{' '}
            <FinancialText>{{ amount } as TransObjectLiteral}</FinancialText>
          </Trans>
        )}
      </PrivacyFilter>
    </Text>
  );
}
