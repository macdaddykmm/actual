import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { GlanceFigures } from './GlanceFigures';
import { useGuideMoney } from './useGuideMoney';

type SavingsRowFiguresProps = {
  saved: number;
  contributed: number;
  withdrawn: number;
  /** The goal in a few words; null without one, undefined to leave it out */
  goal: string | null | undefined;
  background: string;
};

/** Saved, this month's money in and out, and the goal, above a fund's rail */
export function SavingsRowFigures({
  saved,
  contributed,
  withdrawn,
  goal,
  background,
}: SavingsRowFiguresProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();

  return (
    <GlanceFigures
      background={background}
      left={{
        title: t('Saved'),
        content: (
          <Text style={{ color: theme.pageText, fontWeight: 500 }}>
            <PrivacyFilter>
              <FinancialText>{money(saved)}</FinancialText>
            </PrivacyFilter>
          </Text>
        ),
      }}
      center={{
        title: t('Added and spent this month'),
        content: (
          <Text style={{ color: theme.pageTextLight }}>
            <PrivacyFilter>
              <FinancialText>+{money(contributed)}</FinancialText>
              {withdrawn > 0 && (
                <>
                  {' '}
                  <FinancialText style={{ color: theme.warningText }}>
                    −{money(withdrawn)}
                  </FinancialText>
                </>
              )}
            </PrivacyFilter>
          </Text>
        ),
      }}
      right={{
        title: t('Goal'),
        content:
          goal === undefined ? null : goal ? (
            <Text style={{ color: theme.pageText, fontWeight: 500 }}>
              <PrivacyFilter>{goal}</PrivacyFilter>
            </Text>
          ) : (
            <Text style={{ color: theme.pageTextLight }}>
              <Trans>No goal</Trans>
            </Text>
          ),
      }}
    />
  );
}
