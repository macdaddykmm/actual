import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import type { GuideTrack } from '@actual-app/core/server/guide/track';

import type { DayScrub } from './timeline';

type ShownDayNoteProps = {
  track: GuideTrack;
  scrub: DayScrub;
};

/**
 * While another day is shown, says what the view is built from: a projection
 * when looking ahead, and today's envelopes when looking back on a budget
 * that keeps no history of envelope changes
 */
export function ShownDayNote({ track, scrub }: ShownDayNoteProps) {
  const style = { fontSize: 12, lineHeight: 1.5 };
  if (scrub.day > scrub.today) {
    return (
      <Text style={{ ...style, color: theme.pageTextLight }}>
        <Trans>
          Looking ahead: expected income is shared out by your templates,
          scheduled payments are counted as paid, and other plans are spent at
          an even pace. Projected amounts are striped.
        </Trans>
      </Text>
    );
  }
  if (scrub.day < scrub.today && track.hasFundingHistory === false) {
    return (
      <Text style={{ ...style, color: theme.warningText }}>
        <Trans>
          This budget isn't synced, so it keeps no history of envelope changes.
          Spending is shown as of that day, but envelopes show today's amounts.
        </Trans>
      </Text>
    );
  }
  return null;
}
