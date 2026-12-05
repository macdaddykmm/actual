import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Input } from '@actual-app/components/input';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import type { PlanNeed } from './planning';
import { PLAN_ROW_COLUMNS } from './planning';
import { useGuideMoney } from './useGuideMoney';
import { usePlanNeedText } from './usePlanNeedText';

type PlanNeedRowProps = {
  need: PlanNeed;
  /** What's typed for this row, as text */
  value: string;
  onChange: (value: string) => void;
  /** Fill the row with what it needs, ignoring what's on hand */
  onUseAmount: (amount: number) => void;
  isNarrow: boolean;
};

/** One envelope's need: why, what it holds, a suggestion, and your amount */
export function PlanNeedRow({
  need,
  value,
  onChange,
  onUseAmount,
  isNarrow,
}: PlanNeedRowProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const reasonText = usePlanNeedText()(need);

  const suggestion =
    need.suggested > 0 ? (
      <Button
        variant="bare"
        onPress={() => onUseAmount(need.suggested)}
        aria-label={t('Use the suggested {{amount}} for {{name}}', {
          amount: money(need.suggested),
          name: need.name,
        })}
        style={{ padding: '2px 6px', color: theme.pageTextLink }}
      >
        <PrivacyFilter>
          <FinancialText>+{money(need.suggested)}</FinancialText>
        </PrivacyFilter>
      </Button>
    ) : (
      <Button
        variant="bare"
        onPress={() => onUseAmount(need.amount)}
        aria-label={t('Use the full {{amount}} for {{name}}', {
          amount: money(need.amount),
          name: need.name,
        })}
        style={{ padding: '2px 6px', color: theme.pageTextLight }}
      >
        <PrivacyFilter>
          <FinancialText>
            {t('needs {{amount}}', { amount: money(need.amount) })}
          </FinancialText>
        </PrivacyFilter>
      </Button>
    );

  const input = (
    <Input
      value={value}
      placeholder="0.00"
      inputMode="decimal"
      aria-label={t('Amount to move into {{name}}', { name: need.name })}
      onChangeValue={onChange}
      style={{ width: isNarrow ? 110 : 120, textAlign: 'right' }}
    />
  );

  const label = (
    <View style={{ minWidth: 0, gap: 2 }}>
      <Text style={{ fontSize: 14, fontWeight: 500, color: theme.pageText }}>
        {need.name}
      </Text>
      {reasonText && (
        <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
          <PrivacyFilter>{reasonText}</PrivacyFilter>
        </Text>
      )}
    </View>
  );

  // The month at a glance: spent so far against the whole month's plan
  const monthText = (
    <Text
      style={{
        fontSize: 12,
        color: theme.pageTextLight,
        textAlign: 'right',
        whiteSpace: 'nowrap',
      }}
    >
      <PrivacyFilter>
        <FinancialText style={{ color: theme.pageText }}>
          {money(need.spent)}
        </FinancialText>{' '}
        <FinancialText>
          {t('of {{plan}}', { plan: money(need.plan) })}
        </FinancialText>
      </PrivacyFilter>
    </Text>
  );

  const holds = (
    <Text
      style={{
        fontSize: 13,
        color: need.balance < 0 ? theme.errorText : theme.pageTextLight,
        textAlign: 'right',
        whiteSpace: 'nowrap',
      }}
    >
      <PrivacyFilter>
        <FinancialText>{money(need.balance)}</FinancialText>
      </PrivacyFilter>
    </Text>
  );

  if (isNarrow) {
    return (
      <View
        style={{
          padding: '10px 14px',
          gap: 8,
          borderTop: `1px solid ${theme.tableBorder}`,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          {label}
          <View style={{ alignItems: 'flex-end', gap: 2 }}>
            {holds}
            <Text style={{ fontSize: 11, color: theme.pageTextSubdued }}>
              <PrivacyFilter>
                {t('spent {{spent}} of {{plan}}', {
                  spent: money(need.spent),
                  plan: money(need.plan),
                })}
              </PrivacyFilter>
            </Text>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {suggestion}
          {input}
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        display: 'grid',
        gridTemplateColumns: PLAN_ROW_COLUMNS,
        columnGap: 16,
        alignItems: 'center',
        padding: '8px 20px',
        minHeight: 52,
        borderTop: `1px solid ${theme.tableBorder}`,
      }}
    >
      {label}
      {holds}
      {monthText}
      <View style={{ alignItems: 'flex-end' }}>{suggestion}</View>
      {input}
    </View>
  );
}
