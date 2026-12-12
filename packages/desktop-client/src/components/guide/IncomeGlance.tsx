import React from 'react';
import { Trans } from 'react-i18next';

import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { useLocale } from '#hooks/useLocale';

import { GuideSection } from './GuideSection';
import { IncomeSummary } from './IncomeSummary';
import { IncomeTrack } from './IncomeTrack';
import type { MonthProgress } from './pace';

type IncomeGlanceProps = {
  track: GuideTrack;
  progress: MonthProgress;
  isNarrow: boolean;
};

/** The month's income: what's arrived, what's coming, and where it's going */
export function IncomeGlance({ track, progress, isNarrow }: IncomeGlanceProps) {
  const locale = useLocale();
  const monthName = monthUtils.format(track.month, 'MMMM yyyy', locale);
  const day = progress.day;
  const days = progress.daysInMonth;

  return (
    <GuideSection
      isNarrow={isNarrow}
      title={<Trans>Income at a glance</Trans>}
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
