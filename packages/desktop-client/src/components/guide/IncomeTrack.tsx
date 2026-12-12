import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useLocale } from '#hooks/useLocale';

import { GlanceFigures } from './GlanceFigures';
import { IncomeRail } from './IncomeRail';
import type { MonthProgress } from './pace';
import { PaceLines } from './PaceLines';
import { dayFraction } from './PaymentTimeline';
import { TrackPanel } from './TrackPanel';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

type IncomeTrackProps = {
  track: GuideTrack;
  progress: MonthProgress;
  isNarrow: boolean;
};

/**
 * The month's income on one calendar bar, like the fixed bills: a ring on
 * each day a paycheck is expected, and a filled mark on each day money
 * arrived, expected or not
 */
export function IncomeTrack({ track, progress, isNarrow }: IncomeTrackProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day } = usePaymentText();
  const locale = useLocale();
  const moments = [...(track.incomeMoments ?? [])].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  if (moments.length === 0) {
    return null;
  }

  // One date under each marked day; a date too close to the one before it
  // drops to a second line so the two don't overlap
  const labelGap = isNarrow ? 0.12 : 0.06;
  const labels: { date: string; fraction: number; line: number }[] = [];
  for (const date of new Set(moments.map(m => m.date))) {
    const fraction = dayFraction(date, progress.daysInMonth);
    const previous = labels.at(-1);
    const line =
      previous && previous.line === 0 && fraction - previous.fraction < labelGap
        ? 1
        : 0;
    labels.push({ date, fraction, line });
  }
  const lineCount = labels.some(label => label.line === 1) ? 2 : 1;

  const received = moments
    .filter(m => m.isReceived)
    .reduce((sum, m) => sum + m.amount, 0);
  const expected = moments
    .filter(m => !m.isReceived)
    .reduce((sum, m) => sum + m.amount, 0);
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
    // Laid out like a phone's panel at every width: no names column, so the
    // one bar runs the panel's full width
    <TrackPanel
      isNarrow
      todayFraction={progress.position}
      scale={1}
      headings={[
        <Trans key="received">Received</Trans>,
        <Trans key="expected">Still expected</Trans>,
        <Trans key="total">This month</Trans>,
      ]}
      groups={[
        {
          id: 'income',
          name: t('Income'),
          isHeaderHidden: true,
          figures: null,
          total: null,
          rows: (
            <View
              style={{
                padding: isNarrow ? '8px 14px 12px' : '8px 14px 14px',
                gap: 4,
                flexShrink: 0,
                borderTop: `1px solid ${theme.tableBorder}`,
              }}
            >
              <GlanceFigures
                background={theme.tableBackground}
                left={{
                  title: t('Received'),
                  content: amount(received, true),
                }}
                center={{
                  title: t('Still expected'),
                  content: amount(expected, false),
                }}
                right={{
                  title: t('Income this month'),
                  content: amount(received + expected, true),
                }}
              />
              <View style={{ position: 'relative', justifyContent: 'center' }}>
                <IncomeRail
                  moments={moments}
                  daysInMonth={progress.daysInMonth}
                  describe={moment =>
                    moment.isReceived
                      ? t('{{name}}: {{amount}} arrived {{date}}', {
                          name: moment.name,
                          amount: money(moment.amount),
                          date: day(moment.date),
                        })
                      : t('{{name}}: {{amount}} expected {{date}}', {
                          name: moment.name,
                          amount: money(moment.amount),
                          date: day(moment.date),
                        })
                  }
                />
                <PaceLines todayFraction={progress.position} scale={1} />
              </View>
              <View
                aria-hidden
                style={{
                  position: 'relative',
                  height: lineCount * 14,
                  marginTop: 4,
                }}
              >
                {labels.map(label => (
                  <Text
                    key={label.date}
                    style={{
                      position: 'absolute',
                      top: label.line * 14,
                      left: `${label.fraction * 100}%`,
                      // Centred under the marker, but pulled inward near the
                      // ends so the first and last dates stay inside the bar
                      transform: `translateX(-${label.fraction * 100}%)`,
                      fontSize: 11,
                      lineHeight: '14px',
                      color: theme.pageTextLight,
                      whiteSpace: 'nowrap',
                      ...styles.tnum,
                    }}
                  >
                    {monthUtils.format(label.date, 'M/d', locale)}
                  </Text>
                ))}
              </View>
            </View>
          ),
        },
      ]}
    />
  );
}
