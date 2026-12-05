import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { GlanceFigures } from './GlanceFigures';
import { useGuideMoney } from './useGuideMoney';

type PaceRowFiguresProps = {
  spent: number;
  funded: number;
  /** The month's planned amount; 0 when there's no plan */
  plan: number;
  /** The surface behind the text, so the today line passes beneath it */
  background: string;
};

/** Spent, in the envelope, and planned, above a spending rail */
export function PaceRowFigures({
  spent,
  funded,
  plan,
  background,
}: PaceRowFiguresProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const amount = (value: number, isStrong: boolean) => (
    <Text
      style={{
        color: isStrong ? theme.pageText : theme.pageTextLight,
        fontWeight: isStrong ? 500 : 400,
      }}
    >
      <PrivacyFilter>
        <FinancialText>{money(value)}</FinancialText>
      </PrivacyFilter>
    </Text>
  );

  return (
    <GlanceFigures
      background={background}
      left={{ title: t('Spent'), content: amount(spent, true) }}
      center={{ title: t('In the envelope'), content: amount(funded, false) }}
      right={{
        title: t('Planned for the month'),
        content:
          plan > 0 ? (
            amount(plan, true)
          ) : (
            <Text style={{ color: theme.pageTextLight }}>
              <Trans>No plan</Trans>
            </Text>
          ),
      }}
    />
  );
}
