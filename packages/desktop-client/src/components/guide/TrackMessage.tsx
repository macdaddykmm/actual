import React from 'react';
import type { ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type TrackMessageProps = {
  children: ReactNode;
};

/** A calm explanation in place of the tracks, when there's nothing to show */
export function TrackMessage({ children }: TrackMessageProps) {
  return (
    <View
      style={{
        padding: '28px 24px',
        border: `1px solid ${theme.tableBorder}`,
        borderRadius: 6,
        backgroundColor: theme.tableBackground,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          lineHeight: 1.5,
          color: theme.pageTextLight,
          maxWidth: '60ch',
        }}
      >
        {children}
      </Text>
    </View>
  );
}
