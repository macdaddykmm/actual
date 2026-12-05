import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';

import type { PaceRow } from './pace';
import { PaceAxisLabels } from './PaceAxisLabels';
import { PaceLines } from './PaceLines';
import { PaceTrackRow } from './PaceTrackRow';
import { trackGridColumns } from './trackLayout';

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

/** Every tracked category's month on one shared scale, crossed by "today" */
export function PaceTracks({
  groups,
  scale,
  todayFraction,
  isNarrow,
}: PaceTracksProps) {
  const format = useFormat();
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
      {!isNarrow && (
        <View
          style={{
            display: 'grid',
            gridTemplateColumns: trackGridColumns,
            columnGap: 24,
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
          <Text
            style={{ ...headerText, alignSelf: 'center', textAlign: 'right' }}
          >
            <Trans>Spent of plan</Trans>
          </Text>
        </View>
      )}

      {isNarrow && (showToday || scale > 1) && (
        <View style={{ height: 30, paddingInline: 14, flexShrink: 0 }}>
          <View style={{ position: 'relative', flex: 1 }}>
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
        </View>
      )}

      {groups.map(group => {
        const spent = format(
          group.rows.reduce((sum, row) => sum + row.spent, 0),
          'financial-no-decimals',
        );
        const plan = format(
          group.rows.reduce((sum, row) => sum + row.plan, 0),
          'financial-no-decimals',
        );
        const total = (
          <Text
            style={{
              fontSize: 12,
              color: theme.pageTextLight,
              whiteSpace: 'nowrap',
              textAlign: 'right',
            }}
          >
            <PrivacyFilter>
              <Trans>
                <FinancialText>{{ spent } as TransObjectLiteral}</FinancialText>{' '}
                of{' '}
                <FinancialText>{{ plan } as TransObjectLiteral}</FinancialText>
              </Trans>
            </PrivacyFilter>
          </Text>
        );

        return (
          <View key={group.id}>
            <View
              style={{
                ...(isNarrow
                  ? {
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0 14px',
                    }
                  : {
                      display: 'grid',
                      gridTemplateColumns: trackGridColumns,
                      columnGap: 24,
                      paddingInline: 20,
                      alignItems: 'stretch',
                    }),
                height: 32,
                flexShrink: 0,
                borderTop: `1px solid ${theme.tableBorder}`,
                backgroundColor: theme.tableRowHeaderBackground,
              }}
            >
              <Text style={{ ...headerText, alignSelf: 'center' }}>
                {group.name}
              </Text>
              {!isNarrow && (
                <View style={{ position: 'relative' }}>
                  <PaceLines todayFraction={todayFraction} scale={scale} />
                </View>
              )}
              <View style={{ justifyContent: 'center' }}>{total}</View>
            </View>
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
