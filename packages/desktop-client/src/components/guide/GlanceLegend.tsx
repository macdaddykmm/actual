import React from 'react';
import type { ReactNode } from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PaceLegendItem } from './PaceLegendItem';

type GlanceLegendProps = {
  items: Array<{ key: string; mark: ReactNode; label: ReactNode }>;
  isNarrow: boolean;
};

/** What the marks on a section's rails mean */
export function GlanceLegend({ items, isNarrow }: GlanceLegendProps) {
  return (
    <View
      style={{
        ...(isNarrow
          ? {
              display: 'grid',
              gridTemplateColumns: 'repeat(2, max-content)',
            }
          : { flexDirection: 'row', flexWrap: 'wrap' }),
        flexShrink: 0,
        columnGap: 16,
        rowGap: 6,
        fontSize: 12,
        color: theme.pageTextLight,
      }}
    >
      {items.map(item => (
        <PaceLegendItem key={item.key} mark={item.mark}>
          {item.label}
        </PaceLegendItem>
      ))}
    </View>
  );
}
