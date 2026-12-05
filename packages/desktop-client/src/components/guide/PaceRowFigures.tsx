import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { useGuideMoney } from './useGuideMoney';

type PaceRowFiguresProps = {
  spent: number;
  funded: number;
  /** The month's planned amount; 0 when there's no plan */
  plan: number;
  /** The surface behind the text, so the today line passes beneath it */
  background: string;
};

/**
 * Above the rail: what has been spent at the left, what is in the envelope in
 * the middle, and the month's target at the right
 */
export function PaceRowFigures({
  spent,
  funded,
  plan,
  background,
}: PaceRowFiguresProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();

  const figure = {
    position: 'relative' as const,
    zIndex: 2,
    flexDirection: 'row' as const,
    alignItems: 'center',
    gap: 4,
    paddingInline: 3,
    backgroundColor: background,
    fontSize: 11,
    lineHeight: '14px',
    whiteSpace: 'nowrap' as const,
  };

  return (
    <View
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        columnGap: 8,
        marginInline: -3,
      }}
    >
      <View style={{ ...figure, justifySelf: 'start' }} title={t('Spent')}>
        <Text style={{ color: theme.pageText, fontWeight: 500 }}>
          <PrivacyFilter>
            <FinancialText>{money(spent)}</FinancialText>
          </PrivacyFilter>
        </Text>
      </View>
      <View
        style={{ ...figure, justifySelf: 'center' }}
        title={t('In the envelope')}
      >
        <Text style={{ color: theme.pageTextLight }}>
          <PrivacyFilter>
            <FinancialText>{money(funded)}</FinancialText>
          </PrivacyFilter>
        </Text>
      </View>
      <View
        style={{ ...figure, justifySelf: 'end' }}
        title={t('Planned for the month')}
      >
        {plan > 0 ? (
          <Text style={{ color: theme.pageText, fontWeight: 500 }}>
            <PrivacyFilter>
              <FinancialText>{money(plan)}</FinancialText>
            </PrivacyFilter>
          </Text>
        ) : (
          <Text style={{ color: theme.pageTextLight }}>
            <Trans>No plan</Trans>
          </Text>
        )}
      </View>
    </View>
  );
}
