import React from 'react';
import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PlanNeedRow } from './PlanNeedRow';
import type { PlanNeed } from './planning';
import { PLAN_ROW_COLUMNS } from './planning';

type PlanTierProps = {
  title: ReactNode;
  subtitle: ReactNode;
  /** Controls at the right of the title */
  aside?: ReactNode;
  needs: PlanNeed[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onUseAmount: (key: string, amount: number) => void;
  onSkip: (key: string, isSkipped: boolean) => void;
  /** Take a row off the list, where the list is chosen by hand */
  onRemove?: (need: PlanNeed) => void;
  /** Said in place of the rows when there are none */
  emptyText?: ReactNode;
  isNarrow: boolean;
};

const columnText = {
  fontSize: 12,
  fontWeight: 600,
  color: theme.pageTextLight,
};

/** One step of the plan, in priority order: its envelopes and their needs */
export function PlanTier({
  title,
  subtitle,
  aside,
  needs,
  values,
  onChange,
  onUseAmount,
  onSkip,
  onRemove,
  emptyText,
  isNarrow,
}: PlanTierProps) {
  return (
    <View style={{ gap: 8, flexShrink: 0 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <View style={{ gap: 2, minWidth: 0 }}>
          <Text
            style={{ fontSize: 16, fontWeight: 600, color: theme.pageText }}
          >
            {title}
          </Text>
          {!isNarrow && (
            <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
              {subtitle}
            </Text>
          )}
        </View>
        {!isNarrow && aside}
      </View>
      <View
        style={{
          border: `1px solid ${theme.tableBorder}`,
          borderRadius: 6,
          backgroundColor: theme.tableBackground,
          overflow: 'hidden',
        }}
      >
        {!isNarrow && needs.length > 0 && (
          <View
            style={{
              display: 'grid',
              gridTemplateColumns: PLAN_ROW_COLUMNS,
              columnGap: 16,
              padding: '8px 20px',
            }}
          >
            <Text style={columnText}>
              <Trans>Envelope</Trans>
            </Text>
            <Text style={{ ...columnText, textAlign: 'right' }}>
              <Trans>Holds now</Trans>
            </Text>
            <Text style={{ ...columnText, textAlign: 'right' }}>
              <Trans>Spent of plan</Trans>
            </Text>
            <Text style={{ ...columnText, textAlign: 'right' }}>
              <Trans>Suggested</Trans>
            </Text>
            <Text style={{ ...columnText, textAlign: 'right' }}>
              <Trans>Move in</Trans>
            </Text>
          </View>
        )}
        {needs.map(need => (
          <PlanNeedRow
            key={need.key}
            need={need}
            value={values[need.key] ?? ''}
            onChange={value => onChange(need.key, value)}
            onUseAmount={amount => onUseAmount(need.key, amount)}
            onSkip={isSkipped => onSkip(need.key, isSkipped)}
            onRemove={onRemove && (() => onRemove(need))}
            isNarrow={isNarrow}
          />
        ))}
        {needs.length === 0 && emptyText && (
          <Text
            style={{
              padding: isNarrow ? '12px 14px' : '14px 20px',
              fontSize: 13,
              color: theme.pageTextLight,
            }}
          >
            {emptyText}
          </Text>
        )}
      </View>
    </View>
  );
}
