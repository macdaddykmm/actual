import React from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { theme } from '@actual-app/components/theme';
import type { GuideIncome } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useLocale } from '#hooks/useLocale';
import { useLocalPref } from '#hooks/useLocalPref';
import { useNavigate } from '#hooks/useNavigate';

import { GlanceFigureRow } from './GlanceFigureRow';
import type { GlanceFigureItem } from './GlanceFigureRow';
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
  const [, setMode] = useLocalPref('guide.mode');
  const navigate = useNavigate();

  const received = money(income.received);
  const toBudget = Math.max(0, income.toBudget);
  const waitingOnIncome = Math.max(0, income.stillToFund - toBudget);
  const count = income.uncategorizedCount;

  const figures: GlanceFigureItem[] = [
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
          // Money waiting: one step to Plan mode to put it to work
          note: toBudget > 0 && (
            <Button
              variant="bare"
              onPress={() => setMode('plan')}
              style={{
                padding: 0,
                fontSize: 'inherit',
                color: theme.pageTextLink,
              }}
            >
              <Trans>Plan it now →</Trans>
            </Button>
          ),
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
      // Straight to the list that needs sorting
      note: (
        <Button
          variant="bare"
          onPress={() => void navigate('/categories/uncategorized')}
          style={{
            padding: 0,
            fontSize: 'inherit',
            color: theme.pageTextLink,
          }}
        >
          {count === 1 ? (
            <Trans>Fix 1 transaction →</Trans>
          ) : (
            <Trans>Fix {{ count } as TransObjectLiteral} transactions →</Trans>
          )}
        </Button>
      ),
    });
  }

  return <GlanceFigureRow figures={figures} isNarrow={isNarrow} />;
}
