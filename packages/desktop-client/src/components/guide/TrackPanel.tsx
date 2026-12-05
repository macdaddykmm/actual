import React from 'react';
import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PaceAxisLabels } from './PaceAxisLabels';
import { PaceLines } from './PaceLines';
import { trackGridColumns } from './trackLayout';

export type TrackPanelGroup = {
  id: string;
  name: string;
  /** The group's totals over its rails, on wide screens */
  figures: ReactNode;
  /** The group's main total at the right, on narrow screens */
  total: ReactNode;
  rows: ReactNode;
};

type TrackPanelProps = {
  headings: [ReactNode, ReactNode, ReactNode];
  groups: TrackPanelGroup[];
  /** Where today falls on the rails, from 0 to 1; 0 hides the today line */
  todayFraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
  isNarrow: boolean;
};

const headerText = {
  fontSize: 12,
  fontWeight: 600,
  color: theme.pageTextLight,
};

/** A bordered panel of category rows, grouped, under shared headings */
export function TrackPanel({
  headings,
  groups,
  todayFraction,
  scale,
  isNarrow,
}: TrackPanelProps) {
  const showToday = todayFraction > 0 && todayFraction < 1;

  return (
    <View
      style={{
        border: `1px solid ${theme.tableBorder}`,
        borderRadius: 6,
        backgroundColor: theme.tableBackground,
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {isNarrow ? (
        <View style={{ height: 30, paddingInline: 14, flexShrink: 0 }}>
          <View style={{ position: 'relative', flex: 1 }}>
            <PaceAxisLabels
              headings={headings}
              todayFraction={todayFraction}
              scale={scale}
            />
            {showToday && (
              <View
                aria-hidden
                style={{
                  position: 'absolute',
                  left: `${(todayFraction / scale) * 100}%`,
                  top: 'calc(50% + 8px)',
                  bottom: 0,
                  borderLeft: `1.5px solid ${theme.pageTextLight}`,
                }}
              />
            )}
          </View>
        </View>
      ) : (
        <View
          style={{
            display: 'grid',
            gridTemplateColumns: trackGridColumns,
            columnGap: 20,
            paddingInline: 20,
            height: 36,
            flexShrink: 0,
            alignItems: 'stretch',
          }}
        >
          <Text style={{ ...headerText, alignSelf: 'center' }}>
            <Trans>Category</Trans>
          </Text>
          <View style={{ position: 'relative' }}>
            <PaceAxisLabels
              headings={headings}
              todayFraction={todayFraction}
              scale={scale}
            />
          </View>
          <View />
        </View>
      )}

      {groups.map(group => (
        <View key={group.id}>
          {isNarrow ? (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                padding: '6px 14px',
                minHeight: 32,
                flexShrink: 0,
                borderTop: `1px solid ${theme.tableBorder}`,
                backgroundColor: theme.tableRowHeaderBackground,
              }}
            >
              <Text style={headerText}>{group.name}</Text>
              <Text style={{ ...headerText, whiteSpace: 'nowrap' }}>
                {group.total}
              </Text>
            </View>
          ) : (
            <View
              style={{
                display: 'grid',
                gridTemplateColumns: trackGridColumns,
                columnGap: 20,
                paddingInline: 20,
                alignItems: 'stretch',
                height: 32,
                flexShrink: 0,
                borderTop: `1px solid ${theme.tableBorder}`,
                backgroundColor: theme.tableRowHeaderBackground,
              }}
            >
              <Text style={{ ...headerText, alignSelf: 'center' }}>
                {group.name}
              </Text>
              <View style={{ position: 'relative', justifyContent: 'center' }}>
                <PaceLines todayFraction={todayFraction} scale={scale} />
                {group.figures}
              </View>
              <View />
            </View>
          )}
          {group.rows}
        </View>
      ))}
    </View>
  );
}
