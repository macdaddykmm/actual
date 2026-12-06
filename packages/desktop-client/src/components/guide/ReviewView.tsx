import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { useLocale } from '#hooks/useLocale';
import { useSyncedPref } from '#hooks/useSyncedPref';

import { GlancePlaceholder } from './GlancePlaceholder';
import { PlanCard } from './PlanCard';

type ReviewViewProps = {
  isNarrow: boolean;
};

/** The last day of the week holding `today`, given the week's first day */
export function getWeekEnd(today: string, firstDayOfWeek: number) {
  const weekday = new Date(`${today}T12:00:00`).getDay();
  const daysLeft = (firstDayOfWeek + 6 - weekday + 7) % 7;
  return monthUtils.addDays(today, daysLeft);
}

/**
 * Review: how things are going, with analysis and feedback. For now, a
 * reminder to check in once a week.
 */
export function ReviewView({ isNarrow }: ReviewViewProps) {
  const locale = useLocale();
  const [firstDayOfWeekIdx] = useSyncedPref('firstDayOfWeekIdx');
  const today = monthUtils.currentDay();
  const weekEnd = getWeekEnd(today, Number(firstDayOfWeekIdx || '0'));
  const weekEndDay = monthUtils.format(weekEnd, 'EEEE, MMM d', locale);
  const isToday = weekEnd === today;

  const steps = [
    <Trans key="categorize">Categorize any new transactions</Trans>,
    <Trans key="bills">
      Confirm the bills paid this week, and enter any that are missing
    </Trans>,
    <Trans key="pace">
      Look over Track for envelopes spending ahead of pace
    </Trans>,
    <Trans key="plan">Plan any income that arrived</Trans>,
  ];

  return (
    <View
      style={{
        flexShrink: 0,
        gap: isNarrow ? 22 : 28,
        maxWidth: 1120,
        paddingTop: isNarrow ? 12 : 20,
        paddingBottom: isNarrow ? 120 : 40,
      }}
    >
      <PlanCard style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text
            style={{ fontSize: 16, fontWeight: 600, color: theme.pageText }}
          >
            <Trans>Weekly check-in</Trans>
          </Text>
          <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
            {isToday ? (
              <Trans>
                The week ends today. Take a few minutes to check in.
              </Trans>
            ) : (
              <Trans>
                Check in before the week ends on{' '}
                {{ weekEndDay } as TransObjectLiteral}.
              </Trans>
            )}
          </Text>
        </View>
        <View style={{ gap: 6 }}>
          {steps.map((step, index) => (
            <View
              key={index}
              style={{ flexDirection: 'row', gap: 10, alignItems: 'baseline' }}
            >
              <Text
                style={{
                  width: 18,
                  flexShrink: 0,
                  fontSize: 13,
                  fontWeight: 600,
                  color: theme.pageTextLight,
                }}
              >
                {index + 1}.
              </Text>
              <Text style={{ fontSize: 14, color: theme.pageText }}>
                {step}
              </Text>
            </View>
          ))}
        </View>
      </PlanCard>
      <GlancePlaceholder title={<Trans>How things are going</Trans>}>
        <Trans>
          Analysis and feedback on your spending, saving and plans will appear
          here.
        </Trans>
      </GlancePlaceholder>
    </View>
  );
}
