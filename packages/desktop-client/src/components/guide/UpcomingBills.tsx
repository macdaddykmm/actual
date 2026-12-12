import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { GuideSection } from './GuideSection';
import { TrackMessage } from './TrackMessage';
import { getUpcomingBills } from './upcoming';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

type UpcomingBillsProps = {
  track: GuideTrack;
  isNarrow: boolean;
};

/**
 * The bills the money on hand has to cover before the next paycheck
 */
export function UpcomingBills({ track, isNarrow }: UpcomingBillsProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day } = usePaymentText();

  const { bills, until } = getUpcomingBills(track, monthUtils.currentDay());
  const untilDay = until ? day(until) : '';
  return (
    <GuideSection
      isNarrow={isNarrow}
      title={<Trans>Upcoming bills</Trans>}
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
