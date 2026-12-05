import React from 'react';
import type { ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type TrackFigureProps = {
  label: ReactNode;
  /** A short line under the amount, such as when it is due */
  note?: ReactNode;
  color?: string;
  children: ReactNode;
};

/** A labelled amount in the line of figures at the top of a section */
export function TrackFigure({
  label,
  note,
  color = theme.pageText,
  children,
}: TrackFigureProps) {
  return (
    <View style={{ gap: 2, minWidth: 0 }}>
      <Text style={{ fontSize: 12, color: theme.pageTextLight }}>{label}</Text>
      <Text style={{ fontSize: 15, fontWeight: 600, color }}>{children}</Text>
      {note && (
        <Text style={{ fontSize: 12, color: theme.pageTextLight }}>{note}</Text>
      )}
    </View>
  );
}
