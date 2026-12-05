import React from 'react';
import { useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { getFundedColor, getSpentColor } from './PaceRail';
import { useGuideMoney } from './useGuideMoney';

type PaceRowFiguresProps = {
  spent: number;
  funded: number;
  /** The surface behind the text, so the today line passes beneath it */
  background: string;
};

const dot = {
  width: 6,
  height: 6,
  borderRadius: 3,
  flexShrink: 0,
};

/**
 * Above the rail: what has been spent at the left, what is in the envelope at
 * the right, each marked with its color from the rail
 */
export function PaceRowFigures({
  spent,
  funded,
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginInline: -3,
      }}
    >
      <View style={figure} title={t('Spent')}>
        <View style={{ ...dot, backgroundColor: getSpentColor('on-pace') }} />
        <Text style={{ color: theme.pageText, fontWeight: 500 }}>
          <PrivacyFilter>
            <FinancialText>{money(spent)}</FinancialText>
          </PrivacyFilter>
        </Text>
      </View>
      <View style={figure} title={t('In the envelope')}>
        <View style={{ ...dot, backgroundColor: getFundedColor('on-pace') }} />
        <Text style={{ color: theme.pageTextLight }}>
          <PrivacyFilter>
            <FinancialText>{money(funded)}</FinancialText>
          </PrivacyFilter>
        </Text>
      </View>
    </View>
  );
}
