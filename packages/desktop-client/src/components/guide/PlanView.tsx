import React from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { useNavigate } from '#hooks/useNavigate';

type PlanViewProps = {
  isNarrow: boolean;
  onTrack: () => void;
};

/** Plan mode isn't built yet; until then the plan lives in the budget */
export function PlanView({ isNarrow, onTrack }: PlanViewProps) {
  const navigate = useNavigate();

  return (
    <View
      style={{
        maxWidth: 640,
        gap: 14,
        paddingTop: isNarrow ? 14 : 4,
        paddingBottom: 40,
      }}
    >
      <Text
        style={{
          fontSize: isNarrow ? 16 : 18,
          fontWeight: 500,
          color: theme.pageText,
          textWrap: 'balance',
        }}
      >
        <Trans>Planning in Guide is on its way.</Trans>
      </Text>
      <Text
        style={{ fontSize: 14, lineHeight: 1.55, color: theme.pageTextLight }}
      >
        <Trans>
          Guide will help you lay out the month before the money arrives, then
          adjust the plan when something unexpected comes up. For now, your plan
          comes from the templates in each category's notes, and Track measures
          your spending against it.
        </Trans>
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Button variant="primary" onPress={onTrack}>
          <Trans>Track this month</Trans>
        </Button>
        <Button onPress={() => navigate('/budget')}>
          <Trans>Open the budget</Trans>
        </Button>
      </View>
    </View>
  );
}
