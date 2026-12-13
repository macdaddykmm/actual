import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { SvgAdd } from '@actual-app/components/icons/v1';
import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useNavigate } from '#hooks/useNavigate';

import { GuideSection } from './GuideSection';
import { TrackMessage } from './TrackMessage';
import { getUpcomingBills } from './upcoming';
import type { UpcomingBill } from './upcoming';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

type UpcomingBillsProps = {
  track: GuideTrack;
  /** Shows only the summary line, which calls this when pressed */
  onOpen?: () => void;
  isNarrow: boolean;
};

/**
 * The bills the money on hand has to cover before the next paycheck, each
 * with a shortcut to entering it
 */
export function UpcomingBills({ track, onOpen, isNarrow }: UpcomingBillsProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day } = usePaymentText();
  const navigate = useNavigate();

  const { bills, until } = getUpcomingBills(track, monthUtils.currentDay());
  const untilDay = until ? day(until) : '';
  const billsTotal = bills.reduce((total, bill) => total + bill.amount, 0);
  const overdue = bills.filter(bill => bill.isOverdue).length;

  // Opens the new-transaction form with the bill filled in, to check and
  // save; the schedule's rule then links the transaction to the bill
  const newTransaction = (bill: UpcomingBill) => {
    const params = new URLSearchParams({
      date: bill.date,
      amount: (bill.amount / 100).toFixed(2),
    });
    if (bill.payeeName) params.set('payee', bill.payeeName);
    if (bill.accountName) params.set('account', bill.accountName);
    if (bill.categoryName) params.set('category', bill.categoryName);
    // Phones have the form at its usual place; wide screens get Hub's copy
    void navigate(
      `${isNarrow ? '' : '/guide'}/transactions/new?${params.toString()}`,
    );
  };
  return (
    <GuideSection
      isNarrow={isNarrow}
      onOpen={onOpen}
      title={<Trans>Upcoming bills</Trans>}
      summary={{
        value: money(billsTotal),
        flags: [
          {
            key: 'unpaid',
            count: bills.length,
            tone: 'neutral',
            word: t('unpaid'),
            label: until
              ? t('{{count}} unpaid bills before your next income', {
                  count: bills.length,
                })
              : t('{{count}} unpaid bills this month', {
                  count: bills.length,
                }),
          },
          {
            key: 'overdue',
            count: overdue,
            tone: 'bad',
            word: t('overdue'),
            label: t('{{count}} overdue', { count: overdue }),
          },
        ],
      }}
      subtitle={
        // Phones: the title says enough
        isNarrow ? undefined : until ? (
          <Trans>
            Due before your next income on {{ untilDay } as TransObjectLiteral}
          </Trans>
        ) : (
          <Trans>Due by the end of the month</Trans>
        )
      }
    >
      {bills.length === 0 ? (
        <TrackMessage>
          {until ? (
            <Trans>
              Nothing else is due before {{ untilDay } as TransObjectLiteral}.
            </Trans>
          ) : (
            <Trans>Nothing else is due this month.</Trans>
          )}
        </TrackMessage>
      ) : (
        <View
          style={{
            border: `1px solid ${theme.tableBorder}`,
            borderRadius: 6,
            backgroundColor: theme.tableBackground,
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          {bills.map((bill, index) => {
            const key = `${bill.scheduleId}-${bill.date}`;
            return (
              <View
                key={key}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: isNarrow ? 8 : 16,
                  padding: isNarrow ? '8px 12px' : '10px 20px',
                  borderTop:
                    index === 0 ? undefined : `1px solid ${theme.tableBorder}`,
                }}
              >
                <Text
                  style={{
                    width: isNarrow ? 44 : 48,
                    flexShrink: 0,
                    fontSize: 13,
                    color: bill.isOverdue ? theme.errorText : theme.pageText,
                    ...styles.tnum,
                  }}
                >
                  {day(bill.date)}
                </Text>
                {isNarrow ? (
                  // One line: the category's icon stands in for its name
                  <View
                    style={{
                      flex: 1,
                      minWidth: 0,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    {categoryIcon(bill.categoryName) && (
                      <Text
                        aria-label={bill.categoryName ?? undefined}
                        style={{ fontSize: 14, flexShrink: 0 }}
                      >
                        {categoryIcon(bill.categoryName)}
                      </Text>
                    )}
                    <Text
                      style={{
                        fontSize: 14,
                        color: theme.pageText,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {shortBillName(bill.name) || t('Unnamed schedule')}
                    </Text>
                  </View>
                ) : (
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <Text style={{ fontSize: 14, color: theme.pageText }}>
                      {bill.name || t('Unnamed schedule')}
                    </Text>
                    <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
                      {bill.isOverdue && (
                        <Text style={{ color: theme.errorText }}>
                          <Trans>Overdue</Trans> ·{' '}
                        </Text>
                      )}
                      {bill.categoryName ?? <Trans>No category yet</Trans>}
                      {bill.isAutopay && (
                        <>
                          {' · '}
                          <Trans>Autopay</Trans>
                        </>
                      )}
                    </Text>
                  </View>
                )}
                <Text
                  style={{
                    fontSize: 14,
                    color: theme.pageText,
                    textAlign: 'right',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <PrivacyFilter>
                    <FinancialText>{money(bill.amount)}</FinancialText>
                  </PrivacyFilter>
                </Text>
                <Button
                  variant="bare"
                  onPress={() => newTransaction(bill)}
                  aria-label={t('New transaction for {{name}}', {
                    name: bill.name,
                  })}
                  style={{
                    flexShrink: 0,
                    gap: 5,
                    padding: isNarrow ? 6 : '4px 8px',
                    fontSize: 13,
                    color: theme.pageTextLink,
                  }}
                >
                  <SvgAdd aria-hidden width={11} height={11} />
                  {!isNarrow && <Trans>New transaction</Trans>}
                </Button>
              </View>
            );
          })}
        </View>
      )}
    </GuideSection>
  );
}

/** The emoji a category's name starts with, if it has one */
function categoryIcon(name: string | null | undefined): string | null {
  const match = name?.match(
    /^\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/u,
  );
  return match ? match[0] : null;
}

/** "Hulu · autopay" → "Hulu": phones leave the details out */
function shortBillName(name: string) {
  return name.replace(/\s*·\s*autopay$/i, '').trim();
}
