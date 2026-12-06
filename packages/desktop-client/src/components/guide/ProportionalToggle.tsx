import React, { useId } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { Toggle } from '@actual-app/components/toggle';
import { View } from '@actual-app/components/view';

type ProportionalToggleProps = {
  isOn: boolean;
  onToggle: (isOn: boolean) => void;
};

/**
 * Whether savings suggestions ask for the whole month's plan, rather than
 * only this paycheck's share of it
 */
export function ProportionalToggle({
  isOn,
  onToggle,
}: ProportionalToggleProps) {
  const { t } = useTranslation();
  const id = useId();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
        <Trans>Budget for the whole month</Trans>
      </Text>
      <Toggle
        id={id}
        isOn={isOn}
        onToggle={onToggle}
        aria-label={t('Suggest the whole month for savings')}
      />
    </View>
  );
}
