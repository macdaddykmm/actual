import React from 'react';
import type { ReactNode } from 'react';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';

type BreakdownRowProps = {
  label: ReactNode;
  value: number;
  signed?: boolean;
  subtle?: boolean;
  bold?: boolean;
  color?: string;
};

export function MonthPlanBreakdownRow({
  label,
  value,
  signed = false,
  subtle = false,
  bold = false,
  color,
}: BreakdownRowProps) {
  const format = useFormat();
  const formatted = signed
    ? (value < 0 ? '−' : '+') + format(Math.abs(value), 'financial')
    : format(value, 'financial');

  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        ...(subtle && {
          paddingLeft: 10,
          color: theme.pageTextSubdued,
          ...styles.smallText,
        }),
        ...(bold && { fontWeight: 600 }),
      }}
    >
      <Text
        style={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </Text>
      <PrivacyFilter>
        <FinancialText style={{ whiteSpace: 'nowrap', color }}>
          {formatted}
        </FinancialText>
      </PrivacyFilter>
    </View>
  );
}
