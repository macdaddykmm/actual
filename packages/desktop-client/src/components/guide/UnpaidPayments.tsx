import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';

import { getUnpaidPayments } from './fixed';
import type { FixedPayment } from './fixed';
import { usePaymentText } from './usePaymentText';

type UnpaidPaymentsProps = {
  payments: FixedPayment[];
  isNarrow: boolean;
};

/**
 * A category's scheduled bills still to be paid this month, listed under its
 * transactions on the same columns
 */
export function UnpaidPayments({ payments, isNarrow }: UnpaidPaymentsProps) {
  const { t } = useTranslation();
  const format = useFormat();
  const { day } = usePaymentText();
  const today = monthUtils.currentDay();
  const unpaid = getUnpaidPayments(payments);
  const padding = isNarrow ? '6px 14px' : '6px 20px';

  if (unpaid.length === 0) {
    return null;
  }

  return (
    <View
      style={{
        flexShrink: 0,
        backgroundColor: theme.tableRowHeaderBackground,
        borderTop: `1px solid ${theme.tableBorder}`,
        paddingBlock: 4,
      }}
    >
      <Text
        style={{
          padding,
          fontSize: 12,
          fontWeight: 600,
          color: theme.pageTextLight,
        }}
      >
        <Trans>Scheduled, not paid yet</Trans>
      </Text>
      {unpaid.map(payment => {
        const isOverdue = payment.date < today;
        return (
          <View
            key={`${payment.scheduleId}-${payment.date}`}
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              gap: isNarrow ? 10 : 16,
              padding,
            }}
          >
            <Text
              style={{
                width: 48,
                flexShrink: 0,
                fontSize: 12,
                color: isOverdue ? theme.errorText : theme.pageTextLight,
                ...styles.tnum,
              }}
            >
              {day(payment.date)}
            </Text>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={{
                  fontSize: 13,
                  color: theme.pageText,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {payment.name || t('Unnamed schedule')}
              </Text>
              {isOverdue && (
                <Text style={{ fontSize: 11, color: theme.errorText }}>
                  <Trans>Overdue</Trans>
                </Text>
              )}
            </View>
            <Text
              style={{
                fontSize: 13,
                // Quieter than the transactions: not spent yet
                color: theme.pageTextLight,
                whiteSpace: 'nowrap',
              }}
            >
              <PrivacyFilter>
                <FinancialText>
                  {format(-payment.amount, 'financial')}
                </FinancialText>
              </PrivacyFilter>
            </Text>
          </View>
        );
      })}
    </View>
  );
}
