import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { GlanceFigures } from './GlanceFigures';
import { useGuideMoney } from './useGuideMoney';

type TrendRowFiguresProps = {
  spent: number;
  /** Spent in all by the end of the month if the trend holds */
  projected: number;
  /** How far past the plan that is; 0 when it stays within */
  overBy: number;
  /** The month's planned amount; 0 when there's no plan */
  plan: number;
  /** The surface behind the text, so the today line passes beneath it */
  background: string;
};

/** Spent, where that's heading, and planned, above a trend chart */
export function TrendRowFigures({
  spent,
  projected,
  overBy,
  plan,
  background,
}: TrendRowFiguresProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();

  return (
    <GlanceFigures
      background={background}
      left={{
        title: t('Spent'),
        content: (
          <Text style={{ color: theme.pageText, fontWeight: 500 }}>
            <PrivacyFilter>
              <FinancialText>{money(spent)}</FinancialText>
            </PrivacyFilter>
          </Text>
        ),
      }}
      center={{
        title: t('Projected by the end of the month'),
        content: (
          <Text
            style={{
              color: overBy > 0 ? theme.errorText : theme.pageTextLight,
              fontWeight: overBy > 0 ? 500 : 400,
            }}
          >
            <PrivacyFilter>
              <FinancialText>{money(projected)}</FinancialText>
            </PrivacyFilter>
            {overBy > 0 && (
              <>
                {' · '}
                <PrivacyFilter>
                  <FinancialText>{money(overBy)}</FinancialText>
                </PrivacyFilter>{' '}
                <Trans>over</Trans>
              </>
            )}
          </Text>
        ),
      }}
      right={{
        title: t('Planned for the month'),
        content:
          plan > 0 ? (
            <Text style={{ color: theme.pageText, fontWeight: 500 }}>
              <PrivacyFilter>
                <FinancialText>{money(plan)}</FinancialText>
              </PrivacyFilter>
            </Text>
          ) : (
            <Text style={{ color: theme.pageTextLight }}>
              <Trans>No plan</Trans>
            </Text>
          ),
      }}
    />
  );
}
