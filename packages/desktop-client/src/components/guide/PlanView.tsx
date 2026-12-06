import React from 'react';
import { Trans } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';

import { useGuideTrack } from '#hooks/useGuideTrack';

import { PlanWorkspace } from './PlanWorkspace';
import { TrackMessage } from './TrackMessage';
import { TrackSkeleton } from './TrackSkeleton';

type PlanViewProps = {
  isNarrow: boolean;
};

/**
 * Plan: put money to work as it arrives. At the start of the month that's
 * what carried over; after that, each new paycheck.
 */
export function PlanView({ isNarrow }: PlanViewProps) {
  const month = monthUtils.currentMonth();
  const state = useGuideTrack(month, 'plan');

  if (state.status === 'unavailable') {
    return (
      <TrackMessage>
        <Trans>
          Planning moves money into envelopes, so it works with envelope budgets
          only.
        </Trans>
      </TrackMessage>
    );
  }
  if (state.status === 'error') {
    return (
      <TrackMessage>
        <Trans>
          Finance Hub couldn't load this month. Try again after the budget
          finishes syncing.
        </Trans>
      </TrackMessage>
    );
  }
  if (state.status === 'loading') {
    return <TrackSkeleton />;
  }
  return <PlanWorkspace track={state.track} isNarrow={isNarrow} />;
}
