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
import { useGuideMoney } from './useGuideMoney';

type IncomeGlanceProps = {
  track: GuideTrack;
  progress: MonthProgress;
  /** Shows only the summary line, which calls this when pressed */
  onOpen?: () => void;
  isNarrow: boolean;
};

/** The month's income: what's arrived, what's coming, and where it's going */
export function IncomeGlance({
  track,
  progress,
  onOpen,
  isNarrow,
}: IncomeGlanceProps) {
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
  const toPlan = Math.max(0, track.income.toBudget);
  const total = moments.reduce((sum, moment) => sum + moment.amount, 0);

  return (
    <GuideSection
      isNarrow={isNarrow}
      onOpen={onOpen}
      title={<Trans>Income</Trans>}
      summary={{
        value: money(received),
        total: money(total),
        fraction: total > 0 ? received / total : 0,
        flags: [
          {
            key: 'to-plan',
            count: toPlan,
            shown: money(toPlan),
            tone: 'neutral',
            word: t('to plan'),
            label: t('{{amount}} ready to move to envelopes', {
              amount: money(toPlan),
            }),
          },
        ],
      }}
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
