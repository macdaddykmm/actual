import React from 'react';
import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideIncome } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useLocale } from '#hooks/useLocale';

import { TrackFigure } from './TrackFigure';
import { useGuideMoney } from './useGuideMoney';

type IncomeSummaryProps = {
  income: GuideIncome;
  isNarrow: boolean;
};

/**
 * The month's money coming in: what is expected and received, what is ready
 * for the envelopes, and what has to wait for the next paycheck
 */
export function IncomeSummary({ income, isNarrow }: IncomeSummaryProps) {
  const locale = useLocale();
  const money = useGuideMoney();

  const amount = (value: number) => (
    <PrivacyFilter>
      <FinancialText>{money(value)}</FinancialText>
    </PrivacyFilter>
  );

  const received = money(income.received);
  const toBudget = Math.max(0, income.toBudget);
  const waitingOnIncome = Math.max(0, income.stillToFund - toBudget);
  const count = income.uncategorizedCount;

  const figures: Array<{
    key: string;
    label: ReactNode;
    value: number;
    note?: ReactNode;
    color?: string;
  }> = [
    {
      key: 'expected',
      label: <Trans>Income expected this month</Trans>,
      value: income.received + income.stillExpected,
      note: (
        <Trans>
          <PrivacyFilter>
            <FinancialText>{{ received } as TransObjectLiteral}</FinancialText>
          </PrivacyFilter>{' '}
          received so far
        </Trans>
      ),
    },
    income.toBudget < 0
      ? {
          key: 'to-budget',
          label: <Trans>Assigned beyond income</Trans>,
          value: -income.toBudget,
          color: theme.errorText,
        }
      : {
          key: 'to-budget',
          label: <Trans>Ready to move to envelopes</Trans>,
          value: toBudget,
        },
    {
      key: 'waiting',
      label: <Trans>Planned, waiting on income</Trans>,
      value: waitingOnIncome,
    },
  ];

  if (income.next) {
    const date = monthUtils.format(income.next.date, 'MMM d', locale);
    const name = income.next.name;
    figures.push({
      key: 'next',
      label: <Trans>Next income</Trans>,
      value: income.next.amount,
      note: name ? (
        <Trans>
          {{ date } as TransObjectLiteral} · {{ name } as TransObjectLiteral}
        </Trans>
      ) : (
        date
      ),
    });
  }

  if (income.uncategorized > 0) {
    figures.push({
      key: 'uncategorized',
      label: <Trans>Spending not categorized</Trans>,
      value: income.uncategorized,
      color: theme.warningText,
      note:
        count === 1 ? (
          <Trans>1 transaction</Trans>
        ) : (
          <Trans>{{ count } as TransObjectLiteral} transactions</Trans>
        ),
    });
  }

  return (
    <View
      style={{
        flexShrink: 0,
        ...(isNarrow
          ? {
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              columnGap: 16,
              rowGap: 14,
            }
          : {
              flexDirection: 'row',
              flexWrap: 'wrap',
              columnGap: 36,
              rowGap: 12,
            }),
      }}
    >
      {figures.map(figure => (
        <TrackFigure
          key={figure.key}
          label={figure.label}
          note={figure.note}
          color={figure.color}
        >
          {amount(figure.value)}
        </TrackFigure>
      ))}
    </View>
  );
}
