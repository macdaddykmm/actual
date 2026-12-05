import React from 'react';
import type { ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type GlanceDetailsProps = {
  details: Array<{ key: string; label: ReactNode; value: ReactNode }>;
};

/** Labelled amounts, one per line, for a face's popover */
export function GlanceDetails({ details }: GlanceDetailsProps) {
  return (
    <View style={{ gap: 4 }}>
      {details.map(detail => (
        <View
          key={detail.key}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: 13,
          }}
        >
          <Text style={{ color: theme.pageTextLight }}>{detail.label}</Text>
          <Text style={{ color: theme.pageText, textAlign: 'right' }}>
            {detail.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
