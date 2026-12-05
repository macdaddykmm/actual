import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { GlanceFigures } from './GlanceFigures';
import { useGuideMoney } from './useGuideMoney';

type SavingsRowFiguresProps = {
  /** Added this month */
  contributed: number;
  /** Spent out of the fund this month */
  withdrawn: number;
  /** What the fund holds now */
  saved: number;
  /** This month's share from the plan */
  plan: number;
  background: string;
};

/**
 * This month's money in (and out) on the left, what the fund holds in the
 * middle, and this month's planned share on the right, above a fund's rail
 */
export function SavingsRowFigures({
  contributed,
  withdrawn,
  saved,
  plan,
  background,
}: SavingsRowFiguresProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();

  return (
    <GlanceFigures
      background={background}
      left={{
        title: t('Added and spent this month'),
        content: (
          <Text style={{ color: theme.pageText, fontWeight: 500 }}>
            <PrivacyFilter>
              <FinancialText>{money(contributed)}</FinancialText>
              {withdrawn > 0 && (
                <>
                  {' '}
                  <FinancialText
                    style={{ color: theme.warningText, fontWeight: 400 }}
                  >
                    −{money(withdrawn)}
                  </FinancialText>
                </>
              )}
            </PrivacyFilter>
          </Text>
        ),
      }}
      center={{
        title: t('Saved in the fund'),
        content: (
          <Text style={{ color: theme.pageTextLight }}>
            <PrivacyFilter>
              <FinancialText>{money(saved)}</FinancialText>
            </PrivacyFilter>
          </Text>
        ),
      }}
      right={{
        title: t('Planned for this month'),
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
