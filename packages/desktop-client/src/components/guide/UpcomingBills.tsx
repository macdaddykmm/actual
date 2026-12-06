import React, { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { AnimatedLoading } from '@actual-app/components/icons/AnimatedLoading';
import { SvgArrowOutlineRight } from '@actual-app/components/icons/v1';
import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { Tooltip } from '@actual-app/components/tooltip';
import { View } from '@actual-app/components/view';
import { send } from '@actual-app/core/platform/client/connection';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { reloadGuideTrack } from '#hooks/useGuideTrack';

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
 * The bills the money on hand has to cover before the next paycheck, each
 * with a way to record it as paid
 */
export function UpcomingBills({ track, isNarrow }: UpcomingBillsProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day } = usePaymentText();
  const [postingId, setPostingId] = useState<string | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);

  const { bills, until } = getUpcomingBills(track, monthUtils.currentDay());
  const untilDay = until ? day(until) : '';
  // Bills are entered soonest first, so a later one waits for the one before
  const firstOfSchedule = new Set(
    bills
      .filter(
        (bill, index) =>
          bills.findIndex(b => b.scheduleId === bill.scheduleId) === index,
      )
      .map(bill => `${bill.scheduleId}-${bill.date}`),
  );

  const enter = async (scheduleId: string, date: string) => {
    setPostingId(scheduleId);
    setFailedId(null);
    try {
      await send('guide/enter-bill', { scheduleId, date });
      reloadGuideTrack();
    } catch {
      setFailedId(scheduleId);
    } finally {
      setPostingId(null);
    }
  };

  return (
    <GuideSection
      isNarrow={isNarrow}
      title={<Trans>Upcoming bills</Trans>}
      subtitle={
        until ? (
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
            const canEnter = bill.canPost && firstOfSchedule.has(key);
            return (
              <View
                key={key}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: isNarrow ? 10 : 16,
                  padding: isNarrow ? '10px 14px' : '10px 20px',
                  borderTop:
                    index === 0 ? undefined : `1px solid ${theme.tableBorder}`,
                }}
              >
                <Text
                  style={{
                    width: 48,
                    flexShrink: 0,
                    fontSize: 13,
                    color: bill.isOverdue ? theme.errorText : theme.pageText,
                    ...styles.tnum,
                  }}
                >
                  {day(bill.date)}
                </Text>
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
                    {!bill.canPost && (
                      <>
                        {' · '}
                        <Trans>No account on the schedule</Trans>
                      </>
                    )}
                    {failedId === bill.scheduleId && (
                      <Text style={{ color: theme.errorText }}>
                        {' · '}
                        <Trans>Couldn't enter it, try again</Trans>
                      </Text>
                    )}
                  </Text>
                </View>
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
                {/* A small forward arrow: record this one as paid */}
                <View style={{ width: 28, alignItems: 'flex-end' }}>
                  {canEnter && (
                    <Tooltip content={t('Enter transaction')} placement="left">
                      <Button
                        variant="bare"
                        onPress={() => void enter(bill.scheduleId, bill.date)}
                        isDisabled={postingId !== null}
                        aria-label={t('Enter a transaction for {{name}}', {
                          name: bill.name,
                        })}
                        style={{ padding: 4, color: theme.pageTextLink }}
                      >
                        {postingId === bill.scheduleId ? (
                          <AnimatedLoading width={16} height={16} />
                        ) : (
                          <SvgArrowOutlineRight width={16} height={16} />
                        )}
                      </Button>
                    </Tooltip>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      )}
    </GuideSection>
  );
}
