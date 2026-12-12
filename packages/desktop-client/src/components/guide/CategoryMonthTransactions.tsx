import React, { useState } from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { AnimatedLoading } from '@actual-app/components/icons/AnimatedLoading';
import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';
import { q } from '@actual-app/core/shared/query';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';
import { useLocale } from '#hooks/useLocale';
import { usePayeesById } from '#hooks/usePayees';
import { useTransactions } from '#hooks/useTransactions';

type CategoryMonthTransactionsProps = {
  categoryId: string;
  /** The month shown, as yyyy-MM */
  month: string;
  isNarrow: boolean;
};

/**
 * The transactions behind a category's spending this month, oldest first,
 * so the amount on its rail can be traced line by line
 */
export function CategoryMonthTransactions({
  categoryId,
  month,
  isNarrow,
}: CategoryMonthTransactionsProps) {
  const locale = useLocale();
  const format = useFormat();
  const { data: payees } = usePayeesById();
  const [query] = useState(() =>
    q('transactions')
      .options({ splits: 'inline' })
      .filter({
        category: categoryId,
        date: { $transform: '$month', $eq: month },
      })
      .orderBy([{ date: 'asc' }, { sort_order: 'desc' }])
      .select('*'),
  );
  const { transactions, isPending, hasNextPage, fetchNextPage } =
    useTransactions({ query, options: { pageSize: 100 } });

  const padding = isNarrow ? '6px 14px' : '6px 20px';

  return (
    <View
      style={{
        flexShrink: 0,
        backgroundColor: theme.tableRowHeaderBackground,
        borderTop: `1px solid ${theme.tableBorder}`,
        paddingBlock: 4,
      }}
    >
      {isPending ? (
        <View style={{ padding, alignItems: 'center' }}>
          <AnimatedLoading style={{ width: 16, height: 16 }} />
        </View>
      ) : transactions.length === 0 ? (
        <Text style={{ padding, fontSize: 13, color: theme.pageTextLight }}>
          <Trans>No transactions in this category this month.</Trans>
        </Text>
      ) : (
        transactions.map(transaction => {
          const payee = transaction.payee
            ? payees?.[transaction.payee]?.name
            : undefined;
          return (
            <View
              key={transaction.id}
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
                  color: theme.pageTextLight,
                  ...styles.tnum,
                }}
              >
                {monthUtils.format(transaction.date, 'MMM d', locale)}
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
                  {payee || transaction.notes || <Trans>No payee</Trans>}
                </Text>
                {payee && transaction.notes && (
                  <Text
                    style={{
                      fontSize: 11,
                      color: theme.pageTextSubdued,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {transaction.notes}
                  </Text>
                )}
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color:
                    transaction.amount > 0
                      ? theme.noticeTextLight
                      : theme.pageText,
                  whiteSpace: 'nowrap',
                }}
              >
                <PrivacyFilter>
                  <FinancialText>
                    {format(transaction.amount, 'financial')}
                  </FinancialText>
                </PrivacyFilter>
              </Text>
            </View>
          );
        })
      )}
      {hasNextPage && (
        <Button
          variant="bare"
          onPress={() => void fetchNextPage()}
          style={{
            alignSelf: 'flex-start',
            margin: isNarrow ? '2px 8px' : '2px 14px',
            fontSize: 12,
            color: theme.pageTextLink,
          }}
        >
          <Trans>Show more</Trans>
        </Button>
      )}
    </View>
  );
}
