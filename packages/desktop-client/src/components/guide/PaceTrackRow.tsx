import React from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import type { PaceRow } from './pace';
import { PaceIndicator } from './PaceIndicator';
import { PaceLines } from './PaceLines';
import { PaceRail } from './PaceRail';
import { PaceRowFigures } from './PaceRowFigures';
import { trackGridColumns } from './trackLayout';

type PaceTrackRowProps = {
  row: PaceRow;
  scale: number;
  todayFraction: number;
  isNarrow: boolean;
};

export function PaceTrackRow({
  row,
  scale,
  todayFraction,
  isNarrow,
}: PaceTrackRowProps) {
  const name = (
    <Text
      title={row.name}
      style={{
        fontSize: 13,
        fontWeight: 500,
        color: theme.pageText,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {row.name}
    </Text>
  );

  const rail = (
    <View style={{ position: 'relative', justifyContent: 'center' }}>
      <PaceRail row={row} scale={scale} />
      <PaceLines todayFraction={todayFraction} scale={scale} />
    </View>
  );

  const figures = (
    <PaceRowFigures
      spent={row.spent}
      funded={row.funded}
      plan={row.plan}
      background={theme.tableBackground}
    />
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
          <View style={{ flex: 1, minWidth: 0 }}>{name}</View>
          <PaceIndicator row={row} />
        </View>
        {figures}
        {rail}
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
      <View style={{ justifyContent: 'center', minWidth: 0 }}>{name}</View>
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
        <View style={{ position: 'relative' }}>
          <PaceRail row={row} scale={scale} />
        </View>
      </View>
      <View style={{ justifyContent: 'center', alignItems: 'center' }}>
        <PaceIndicator row={row} />
      </View>
    </View>
  );
}
