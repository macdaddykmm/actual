import React from 'react';
import type { ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { View } from '@actual-app/components/view';

type PaceLegendItemProps = {
  mark: ReactNode;
  children: ReactNode;
};

export function PaceLegendItem({ mark, children }: PaceLegendItemProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {mark}
      <Text style={{ whiteSpace: 'nowrap' }}>{children}</Text>
    </View>
  );
}
