import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { TransactionEdit } from '#components/mobile/transactions/TransactionEdit';

/**
 * The phone's transaction form, opened from Hub on any screen: on wide
 * screens it sits in a phone-width column, since Actual's desktop has no
 * form of its own outside an account register
 */
export function GuideTransactionEntry() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        backgroundColor: theme.pageBackground,
      }}
    >
      <View
        style={{
          flex: 1,
          width: '100%',
          maxWidth: 520,
          borderInline: `1px solid ${theme.tableBorder}`,
        }}
      >
        <TransactionEdit />
      </View>
    </View>
  );
}
