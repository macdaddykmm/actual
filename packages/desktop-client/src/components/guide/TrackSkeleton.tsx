import React from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

const WIDTHS = [72, 45, 88, 30, 60, 52];

/** The shape of the tracks while the month loads */
export function TrackSkeleton() {
  const bar = {
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.tableRowHeaderBackground,
  };

  return (
    <View
      aria-hidden
      style={{
        border: `1px solid ${theme.tableBorder}`,
        borderRadius: 6,
        backgroundColor: theme.tableBackground,
        overflow: 'hidden',
      }}
    >
      {WIDTHS.map((width, index) => (
        <View
          key={index}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 24,
            height: 52,
            paddingInline: 20,
            borderTop: index > 0 ? `1px solid ${theme.tableBorder}` : 0,
          }}
        >
          <View style={{ ...bar, width: 120 }} />
          <View style={{ flex: 1 }}>
            <View style={{ ...bar, width: `${width}%` }} />
          </View>
        </View>
      ))}
    </View>
  );
}
