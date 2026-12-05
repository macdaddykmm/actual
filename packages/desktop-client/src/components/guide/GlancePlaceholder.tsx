import React from 'react';
import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type GlancePlaceholderProps = {
  title: ReactNode;
  children: ReactNode;
};

/** A section of the Track view that isn't built yet */
export function GlancePlaceholder({ title, children }: GlancePlaceholderProps) {
  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        gap: 6,
        padding: '14px 16px',
        borderRadius: 6,
        border: `1px dashed color-mix(in srgb, ${theme.pageTextSubdued} 45%, transparent)`,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: 600, color: theme.pageText }}>
          {title}
        </Text>
        <Text
          style={{
            fontSize: 11,
            fontWeight: 600,
            padding: '1px 7px',
            borderRadius: 4,
            color: theme.pageTextLight,
            backgroundColor: theme.tableRowHeaderBackground,
            whiteSpace: 'nowrap',
          }}
        >
          <Trans>Coming later</Trans>
        </Text>
      </View>
      <Text
        style={{ fontSize: 13, lineHeight: 1.5, color: theme.pageTextLight }}
      >
        {children}
      </Text>
    </View>
  );
}
