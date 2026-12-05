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
import { PaceLines } from './PaceLines';
import { PaceRail } from './PaceRail';
import { PaceStatusLabel } from './PaceStatusLabel';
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
  const format = useFormat();
  const spent = format(row.spent, 'financial-no-decimals');
  const plan = format(row.plan, 'financial-no-decimals');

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

  const figures = (
    <Text
      style={{
        fontSize: 13,
        color: theme.pageTextLight,
        whiteSpace: 'nowrap',
        textAlign: 'right',
      }}
    >
      <PrivacyFilter>
        {row.plan > 0 ? (
          <Trans>
            <FinancialText style={{ color: theme.pageText, fontWeight: 500 }}>
              {{ spent } as TransObjectLiteral}
            </FinancialText>{' '}
            of <FinancialText>{{ plan } as TransObjectLiteral}</FinancialText>
          </Trans>
        ) : (
          <FinancialText style={{ color: theme.pageText, fontWeight: 500 }}>
            {spent}
          </FinancialText>
        )}
      </PrivacyFilter>
    </Text>
  );

  if (isNarrow) {
    return (
      <View
        style={{
          padding: '12px 14px',
          flexShrink: 0,
          gap: 7,
          borderTop: `1px solid ${theme.tableBorder}`,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>{name}</View>
          {figures}
        </View>
        <View style={{ position: 'relative', paddingBlock: 3 }}>
          <PaceRail row={row} scale={scale} />
          <PaceLines todayFraction={todayFraction} scale={scale} />
        </View>
        <PaceStatusLabel row={row} />
      </View>
    );
  }

  return (
    <View
      style={{
        display: 'grid',
        gridTemplateColumns: trackGridColumns,
        alignItems: 'stretch',
        columnGap: 24,
        minHeight: 52,
        flexShrink: 0,
        paddingInline: 20,
        borderTop: `1px solid ${theme.tableBorder}`,
      }}
    >
      <View style={{ justifyContent: 'center', gap: 3, minWidth: 0 }}>
        {name}
        <PaceStatusLabel row={row} />
      </View>
      <View style={{ position: 'relative', justifyContent: 'center' }}>
        <PaceRail row={row} scale={scale} />
        <PaceLines todayFraction={todayFraction} scale={scale} />
      </View>
      <View style={{ justifyContent: 'center' }}>{figures}</View>
    </View>
  );
}
