import React from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { SvgAlertTriangle } from '@actual-app/components/icons/v2';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuidePayment } from '@actual-app/core/server/guide/payments';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { useLocalPref } from '#hooks/useLocalPref';

import { requestPlanSection } from './planFocus';

type UnplacedBillsWarningProps = {
  payments: GuidePayment[];
};

/** Scheduled bills left out of the section, with a way to place them */
export function UnplacedBillsWarning({ payments }: UnplacedBillsWarningProps) {
  const [, setMode] = useLocalPref('guide.mode');
  const count = new Set(payments.map(payment => payment.scheduleId)).size;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        padding: '8px 12px',
        borderRadius: 6,
        backgroundColor: theme.warningBackground,
        flexShrink: 0,
      }}
    >
      <SvgAlertTriangle
        width={14}
        height={14}
        style={{ color: theme.warningText, flexShrink: 0 }}
      />
      <Text style={{ fontSize: 13, color: theme.warningText, flex: 1 }}>
        <Trans count={count}>
          {{ count } as TransObjectLiteral} scheduled bills aren't in a category
          yet, so they're left out above.
        </Trans>
      </Text>
      <Button
        variant="bare"
        onPress={() => {
          requestPlanSection('unplaced-bills');
          setMode('plan');
        }}
        style={{ color: theme.pageTextLink, padding: '2px 6px' }}
      >
        <Trans>Choose their categories in Plan</Trans>
      </Button>
    </View>
  );
}
