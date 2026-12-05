import React from 'react';
import type { ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PaceLines } from './PaceLines';
import { trackGridColumns } from './trackLayout';

type TrackRowLayoutProps = {
  name: string;
  /** A quiet line under the name, such as a fund's long-term goal */
  caption?: ReactNode;
  /** The small amounts above the rail */
  figures: ReactNode;
  rail: ReactNode;
  face: ReactNode;
  /** Where today falls on the rail, from 0 to 1; 0 hides the line */
  todayFraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
  isNarrow: boolean;
};

/**
 * One row of a Track panel: the category's name, its amounts over its rail,
 * and a face for how it's doing. Every section's rows share this shape.
 */
export function TrackRowLayout({
  name,
  caption,
  figures,
  rail,
  face,
  todayFraction,
  scale,
  isNarrow,
}: TrackRowLayoutProps) {
  const nameText = (
    <View style={{ minWidth: 0, gap: 1 }}>
      <Text
        title={name}
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: theme.pageText,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {name}
      </Text>
      {caption && (
        <Text
          style={{
            fontSize: 11,
            color: theme.pageTextSubdued,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {caption}
        </Text>
      )}
    </View>
  );

  if (isNarrow) {
    return (
      <View
        style={{
          padding: '10px 14px 12px',
          flexShrink: 0,
          gap: 4,
          borderTop: `1px solid ${theme.tableBorder}`,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            minHeight: 32,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>{nameText}</View>
          {face}
        </View>
        {figures}
        <View style={{ position: 'relative', justifyContent: 'center' }}>
          {rail}
          <PaceLines todayFraction={todayFraction} scale={scale} />
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        display: 'grid',
        gridTemplateColumns: trackGridColumns,
        alignItems: 'stretch',
        columnGap: 20,
        minHeight: 48,
        flexShrink: 0,
        paddingInline: 20,
        borderTop: `1px solid ${theme.tableBorder}`,
      }}
    >
      <View style={{ justifyContent: 'center', minWidth: 0 }}>{nameText}</View>
      <View
        style={{
          position: 'relative',
          justifyContent: 'center',
          gap: 4,
          paddingBlock: 7,
        }}
      >
        <PaceLines todayFraction={todayFraction} scale={scale} />
        {figures}
        <View style={{ position: 'relative' }}>{rail}</View>
      </View>
      <View style={{ justifyContent: 'center', alignItems: 'center' }}>
        {face}
      </View>
    </View>
  );
}
