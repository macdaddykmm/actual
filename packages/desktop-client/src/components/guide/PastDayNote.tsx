import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import type { GuideTrack } from '@actual-app/core/server/guide/track';

import type { DayScrub } from './timeline';

type PastDayNoteProps = {
  track: GuideTrack;
  scrub: DayScrub;
};

/**
 * While an earlier day is shown, says so when the budget keeps no history of
 * envelope changes (it isn't synced), so envelopes show today's amounts
 */
export function PastDayNote({ track, scrub }: PastDayNoteProps) {
  if (scrub.day >= scrub.today || track.hasFundingHistory !== false) {
    return null;
  }
  return (
    <Text style={{ fontSize: 12, lineHeight: 1.5, color: theme.warningText }}>
      <Trans>
        This budget isn't synced, so it keeps no history of envelope changes.
        Spending is shown as of that day, but envelopes show today's amounts.
      </Trans>
    </Text>
  );
}
