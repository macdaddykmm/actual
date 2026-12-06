import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Input } from '@actual-app/components/input';
import { styles } from '@actual-app/components/styles';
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
  /** Set the row aside for now, or bring it back */
  onSkip: (isSkipped: boolean) => void;
  /** Take the row off a hand-picked list */
  onRemove?: () => void;
  isNarrow: boolean;
};

/** One envelope's need: why, what it holds, a suggestion, and your amount */
export function PlanNeedRow({
  need,
  value,
  onChange,
  onUseAmount,
  onSkip,
  onRemove,
  isNarrow,
}: PlanNeedRowProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const reasonText = usePlanNeedText()(need);

  const offer =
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

  const suggestion = need.isSkipped ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Text style={{ fontSize: 12, color: theme.pageTextSubdued }}>
        <Trans>Skipped</Trans>
      </Text>
      <Button
        variant="bare"
        onPress={() => onSkip(false)}
        aria-label={t('Bring {{name}} back into the suggestions', {
          name: need.name,
        })}
        style={{ padding: '2px 6px', fontSize: 12, color: theme.pageTextLink }}
      >
        <Trans>Restore</Trans>
      </Button>
    </View>
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {offer}
      {need.suggested > 0 && (
        <Button
          variant="bare"
          onPress={() => onSkip(true)}
          aria-label={t('Skip {{name}} for now', { name: need.name })}
          style={{
            padding: '2px 6px',
            fontSize: 12,
            color: theme.pageTextSubdued,
          }}
        >
          <Trans>Skip</Trans>
        </Button>
      )}
    </View>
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
    <View style={{ minWidth: 0, gap: 2, opacity: need.isSkipped ? 0.55 : 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <Text style={{ fontSize: 14, fontWeight: 500, color: theme.pageText }}>
          {need.name}
        </Text>
        {onRemove && (
          <Button
            variant="bare"
            onPress={onRemove}
            aria-label={t('Stop listing {{name}} here', { name: need.name })}
            style={{
              padding: '0 4px',
              fontSize: 12,
              color: theme.pageTextSubdued,
            }}
          >
            <Trans>Remove</Trans>
          </Button>
        )}
      </View>
      {reasonText.map((line, index) => (
        <View key={index} style={{ flexDirection: 'row', gap: 8, minWidth: 0 }}>
          {line.date && (
            // A fixed column, so the names after it line up
            <Text
              style={{
                fontSize: 12,
                color: theme.pageTextLight,
                width: 44,
                flexShrink: 0,
                ...styles.tnum,
              }}
            >
              {line.date}
            </Text>
          )}
          <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
            <PrivacyFilter>{line.text}</PrivacyFilter>
          </Text>
        </View>
      ))}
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
