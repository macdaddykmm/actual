import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { useLocale } from '#hooks/useLocale';

import { GuideSection } from './GuideSection';
import { IncomeSummary } from './IncomeSummary';
import { IncomeTrack } from './IncomeTrack';
import type { MonthProgress } from './pace';
import { SectionSummary } from './SectionSummary';
import { useGuideMoney } from './useGuideMoney';

type IncomeGlanceProps = {
  track: GuideTrack;
  progress: MonthProgress;
  isNarrow: boolean;
};

/** The month's income: what's arrived, what's coming, and where it's going */
export function IncomeGlance({ track, progress, isNarrow }: IncomeGlanceProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const monthName = monthUtils.format(track.month, 'MMMM yyyy', locale);
  const day = progress.day;
  const days = progress.daysInMonth;
  const money = useGuideMoney();
  const moments = track.incomeMoments ?? [];
  const received = moments
    .filter(moment => moment.isReceived)
    .reduce((total, moment) => total + moment.amount, 0);
  const total = moments.reduce((sum, moment) => sum + moment.amount, 0);
  const waiting = moments.filter(moment => !moment.isReceived).length;

  return (
    <GuideSection
      isNarrow={isNarrow}
      title={<Trans>Income at a glance</Trans>}
      summary={
        <SectionSummary
          figure={`${money(received)} / ${money(total)}`}
          fraction={total > 0 ? received / total : 0}
          tone="good"
          flags={
            waiting > 0
              ? [
                  {
                    key: 'waiting',
                    value: waiting,
                    tone: 'neutral',
                    label: t('{{count}} paychecks still expected', {
                      count: waiting,
                    }),
                  },
                ]
              : []
          }
        />
      }
      subtitle={
        <Trans>
          {{ monthName } as TransObjectLiteral} · day{' '}
          {{ day } as TransObjectLiteral} of {{ days } as TransObjectLiteral}
        </Trans>
      }
    >
      {track.income && (
        <IncomeSummary income={track.income} isNarrow={isNarrow} />
      )}
      <IncomeTrack track={track} progress={progress} isNarrow={isNarrow} />
    </GuideSection>
  );
}
