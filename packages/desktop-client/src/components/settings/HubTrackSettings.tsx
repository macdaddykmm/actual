import React from 'react';
import { Trans } from 'react-i18next';

import { View } from '@actual-app/components/view';

import { Checkbox } from '#components/forms';
import { useTrackSettings } from '#hooks/useTrackSettings';

import { SettingsRow } from './SettingsRow';

/** Options for Hub's Track view, under Hub's experimental switch */
export function HubTrackSettings() {
  const { showProjections, showLegends, setShowProjections, setShowLegends } =
    useTrackSettings();

  return (
    <View style={{ gap: 12 }}>
      <SettingsRow
        isNested
        htmlFor="settings-hub-look-ahead"
        title={<Trans>Track: look ahead</Trans>}
        description={
          <Trans>
            Slide the Today tag past today to see expected income shared out and
            the rest of the month projected.
          </Trans>
        }
        control={
          <Checkbox
            id="settings-hub-look-ahead"
            checked={showProjections}
            onChange={() => setShowProjections(!showProjections)}
            style={{ marginRight: 0 }}
          />
        }
      />
      <SettingsRow
        isNested
        htmlFor="settings-hub-hide-legends"
        title={<Trans>Track: hide legends</Trans>}
        description={
          <Trans>
            Leave out the key to the colors and marks above each section.
          </Trans>
        }
        control={
          <Checkbox
            id="settings-hub-hide-legends"
            checked={!showLegends}
            onChange={() => setShowLegends(!showLegends)}
            style={{ marginRight: 0 }}
          />
        }
      />
    </View>
  );
}
