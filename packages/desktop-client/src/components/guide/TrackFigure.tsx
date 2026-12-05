import React from 'react';
import type { ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type TrackFigureProps = {
  label: ReactNode;
  children: ReactNode;
};

/** A labelled total in the line of figures under the month's status */
export function TrackFigure({ label, children }: TrackFigureProps) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ fontSize: 12, color: theme.pageTextLight }}>{label}</Text>
      <Text style={{ fontSize: 15, fontWeight: 600, color: theme.pageText }}>
        {children}
      </Text>
    </View>
  );
}
