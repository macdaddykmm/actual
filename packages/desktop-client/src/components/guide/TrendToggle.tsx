import React, { useId } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { Toggle } from '@actual-app/components/toggle';
import { View } from '@actual-app/components/view';

import { useTrackSettings } from '#hooks/useTrackSettings';

/** Switches flexible spending between progress bars and trend charts */
export function TrendToggle() {
  const { t } = useTranslation();
  const id = useId();
  const { showTrends, setShowTrends } = useTrackSettings();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flexShrink: 0,
      }}
    >
      <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
        <Trans>Trend</Trans>
      </Text>
      <Toggle
        id={id}
        isOn={showTrends}
        onToggle={setShowTrends}
        aria-label={t('Show spending trends instead of progress bars')}
      />
    </View>
  );
}
