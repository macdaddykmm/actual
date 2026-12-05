import React from 'react';
import type { CSSProperties } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';
import { useLocale } from '#hooks/useLocale';
import type { MonthPlan } from '#hooks/useMonthPlan';

import { MonthPlanBreakdownRow as BreakdownRow } from './MonthPlanBreakdownRow';

type MonthPlanBreakdownProps = {
  plan: MonthPlan;
  style?: CSSProperties;
};

/** How the month's plan adds up, from what's available now */
export function MonthPlanBreakdown({ plan, style }: MonthPlanBreakdownProps) {
  const { t } = useTranslation();
  const format = useFormat();
  const locale = useLocale();

  const fundedShare =
    plan.totalPlanned > 0
      ? Math.min(1, Math.max(0, plan.totalBudgeted / plan.totalPlanned))
      : 1;

  return (
    <View style={{ gap: 4, ...style }}>
      <Text style={{ fontWeight: 600 }}>
        <Trans>Month plan</Trans>
      </Text>
      <Text style={{ color: theme.pageTextSubdued, ...styles.smallText }}>
        <Trans>
          What the budget templates plan for this month, before the money is
          moved.
        </Trans>
      </Text>

      <BreakdownRow label={t('To Budget now')} value={plan.toBudget} />
      <BreakdownRow
        label={t('Income still expected')}
        value={plan.totalExpectedIncome}
        signed
      />
      {plan.expectedIncome.map(income => (
        <BreakdownRow
          key={`${income.scheduleId}-${income.date}`}
          label={`${monthUtils.format(income.date, 'MMM d', locale)} · ${income.name}`}
          value={income.amount}
          subtle
        />
      ))}
      {plan.expectedIncome.length === 0 && (
        <Text
          style={{
            color: theme.pageTextSubdued,
            paddingLeft: 10,
            ...styles.smallText,
          }}
        >
          <Trans>
            Add a schedule for each paycheck to include income that hasn't
            arrived yet.
          </Trans>
        </Text>
      )}
      <BreakdownRow
        label={t('Still to fund to plan')}
        value={-plan.stillToFund}
        signed
      />
      <View
        style={{
          borderTop: `1px solid ${theme.tableBorder}`,
          paddingTop: 4,
        }}
      >
        <BreakdownRow
          label={plan.projected < 0 ? t('Plan is short by') : t('Plan leaves')}
          value={plan.projected < 0 ? -plan.projected : plan.projected}
          bold
          color={
            plan.projected < 0 ? theme.toBudgetNegative : theme.toBudgetPositive
          }
        />
      </View>

      <View style={{ marginTop: 6, gap: 3 }}>
        <Text style={{ color: theme.pageTextSubdued, ...styles.smallText }}>
          <PrivacyFilter>
            <Trans>
              Funded so far:{' '}
              <FinancialText>
                {
                  {
                    budgeted: format(plan.totalBudgeted, 'financial'),
                  } as TransObjectLiteral
                }
              </FinancialText>{' '}
              of{' '}
              <FinancialText>
                {
                  {
                    planned: format(plan.totalPlanned, 'financial'),
                  } as TransObjectLiteral
                }
              </FinancialText>
            </Trans>
          </PrivacyFilter>
        </Text>
        {/* The text above says the same, so screen readers can skip it */}
        <View
          aria-hidden
          style={{
            height: 6,
            borderRadius: 3,
            backgroundColor: theme.tableBorder,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: `${fundedShare * 100}%`,
              height: '100%',
              backgroundColor: theme.templateNumberFunded,
            }}
          />
        </View>
      </View>

      {plan.errors.length > 0 && (
        <Text style={{ color: theme.errorText, ...styles.smallText }}>
          <Trans>
            Some templates have errors, so the plan can't be worked out. Use
            "Check templates" in the month menu to see them.
          </Trans>
        </Text>
      )}
      {plan.errors.length === 0 && plan.templateCheck !== null && (
        <View style={{ gap: 2 }}>
          <Text style={{ color: theme.errorText, ...styles.smallText }}>
            <Trans>The template check found problems:</Trans>
          </Text>
          <Text
            style={{
              color: theme.errorText,
              whiteSpace: 'pre-wrap',
              ...styles.smallText,
            }}
          >
            {plan.templateCheck}
          </Text>
        </View>
      )}
    </View>
  );
}
