import React from 'react';
import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PaceAxisLabels } from './PaceAxisLabels';
import { PaceLines } from './PaceLines';
import type { DayScrub, IncomeMark } from './timeline';
import { HEADINGS_HEIGHT, trackGridColumns } from './trackLayout';

export type TrackPanelGroup = {
  id: string;
  name: string;
  /** The group's totals over its rails, on wide screens */
  figures: ReactNode;
  /** The group's main total at the right, on narrow screens */
  total: ReactNode;
  rows: ReactNode;
  /** Leave out the group's header row, for a panel of a single row */
  isHeaderHidden?: boolean;
};

type TrackPanelProps = {
  /** Column headings over the rails; none for a panel whose figures speak
   * for themselves */
  headings?: [ReactNode, ReactNode, ReactNode];
  /** The heading over the names column; "Category" unless given */
  nameHeading?: ReactNode;
  groups: TrackPanelGroup[];
  /** Where today falls on the rails, from 0 to 1; 0 hides the today line */
  todayFraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
  /** Draw the today line through the group headers, joining the rows' */
  hasGroupLines?: boolean;
  /** Lets the "today" tag be dragged back to an earlier day */
  scrub?: DayScrub;
  /** Income arrived and expected, marked in the header */
  incomeMarks?: IncomeMark[];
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
  nameHeading,
  groups,
  todayFraction,
  scale,
  hasGroupLines = true,
  scrub,
  incomeMarks,
  isNarrow,
}: TrackPanelProps) {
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
        <View style={{ paddingTop: 8, paddingInline: 14, flexShrink: 0 }}>
          <PaceAxisLabels
            headings={headings}
            todayFraction={todayFraction}
            scale={scale}
            scrub={scrub}
            incomeMarks={incomeMarks}
          />
        </View>
      ) : (
        <View
          style={{
            display: 'grid',
            gridTemplateColumns: trackGridColumns,
            columnGap: 20,
            paddingInline: 20,
            paddingTop: 8,
            flexShrink: 0,
            alignItems: 'stretch',
          }}
        >
          <Text
            style={{
              ...headerText,
              alignSelf: 'start',
              lineHeight: `${HEADINGS_HEIGHT}px`,
            }}
          >
            {nameHeading ?? <Trans>Category</Trans>}
          </Text>
          <View style={{ position: 'relative' }}>
            <PaceAxisLabels
              headings={headings}
              todayFraction={todayFraction}
              scale={scale}
              scrub={scrub}
              incomeMarks={incomeMarks}
            />
          </View>
          <View />
        </View>
      )}

      {groups.map(group => (
        <View key={group.id}>
          {group.isHeaderHidden ? null : isNarrow ? (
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
                {hasGroupLines && (
                  <PaceLines todayFraction={todayFraction} scale={scale} />
                )}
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
