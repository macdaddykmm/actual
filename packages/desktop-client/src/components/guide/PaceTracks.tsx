import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import type { PaceRow } from './pace';
import { PaceAxisLabels } from './PaceAxisLabels';
import { PaceLines } from './PaceLines';
import { PaceRowFigures } from './PaceRowFigures';
import { PaceTrackRow } from './PaceTrackRow';
import { narrowRailColumns, trackGridColumns } from './trackLayout';
import { useGuideMoney } from './useGuideMoney';

export type PaceGroup = {
  id: string;
  name: string;
  rows: PaceRow[];
};

type PaceTracksProps = {
  groups: PaceGroup[];
  scale: number;
  todayFraction: number;
  isNarrow: boolean;
};

const headerText = {
  fontSize: 12,
  fontWeight: 600,
  color: theme.pageTextLight,
};

function sum(rows: PaceRow[], field: 'spent' | 'funded' | 'plan') {
  return rows.reduce((total, row) => total + row[field], 0);
}

/** Every tracked category's month on one shared scale, crossed by "today" */
export function PaceTracks({
  groups,
  scale,
  todayFraction,
  isNarrow,
}: PaceTracksProps) {
  const money = useGuideMoney();
  const showToday = todayFraction > 0 && todayFraction < 1;

  const planLabel = (
    <Text style={{ ...headerText, alignSelf: 'center', textAlign: 'right' }}>
      <Trans>🎯 Month</Trans>
    </Text>
  );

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
        <View
          style={{
            display: 'grid',
            gridTemplateColumns: narrowRailColumns,
            columnGap: 12,
            height: 30,
            paddingInline: 14,
            flexShrink: 0,
          }}
        >
          <View style={{ position: 'relative' }}>
            <PaceAxisLabels todayFraction={todayFraction} scale={scale} />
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
          {planLabel}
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
            <PaceAxisLabels todayFraction={todayFraction} scale={scale} />
          </View>
          {planLabel}
          <View />
        </View>
      )}

      {groups.map(group => {
        const planTotal = (
          <Text
            style={{
              ...headerText,
              alignSelf: 'center',
              textAlign: 'right',
              whiteSpace: 'nowrap',
            }}
          >
            <PrivacyFilter>
              <FinancialText>{money(sum(group.rows, 'plan'))}</FinancialText>
            </PrivacyFilter>
          </Text>
        );
        const figures = (
          <PaceRowFigures
            spent={sum(group.rows, 'spent')}
            funded={sum(group.rows, 'funded')}
            background={theme.tableRowHeaderBackground}
          />
        );

        return (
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
                {planTotal}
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
                <View
                  style={{ position: 'relative', justifyContent: 'center' }}
                >
                  <PaceLines todayFraction={todayFraction} scale={scale} />
                  {figures}
                </View>
                {planTotal}
                <View />
              </View>
            )}
            {group.rows.map(row => (
              <PaceTrackRow
                key={row.id}
                row={row}
                scale={scale}
                todayFraction={todayFraction}
                isNarrow={isNarrow}
              />
            ))}
          </View>
        );
      })}
    </View>
  );
}
