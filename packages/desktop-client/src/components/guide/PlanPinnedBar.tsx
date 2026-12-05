import React from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { PlanActions } from './PlanActions';
import { useGuideMoney } from './useGuideMoney';

type PlanPinnedBarProps = {
  available: number;
  entered: number;
  hasSuggestions: boolean;
  canStartOver: boolean;
  isSaving: boolean;
  onFill: () => void;
  onClear: () => void;
  onSave: () => void;
  isNarrow: boolean;
};

/**
 * Ready to budget in a single line, pinned over the envelopes once the full
 * card has scrolled away
 */
export function PlanPinnedBar({
  available,
  entered,
  hasSuggestions,
  canStartOver,
  isSaving,
  onFill,
  onClear,
  onSave,
  isNarrow,
}: PlanPinnedBarProps) {
  const money = useGuideMoney();
  const left = available - entered;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: isNarrow ? '8px 14px' : '8px 20px',
        border: `1px solid ${theme.tableBorder}`,
        borderRadius: 6,
        backgroundColor: theme.tableBackground,
        boxShadow: `0 6px 12px -8px color-mix(in srgb, ${theme.pageText} 30%, transparent)`,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'baseline',
          gap: 8,
          minWidth: 0,
          flexWrap: 'wrap',
        }}
      >
        <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
          <Trans>Ready to budget</Trans>
        </Text>
        <Text
          style={{
            fontSize: 17,
            fontWeight: 600,
            color: available < 0 ? theme.errorText : theme.pageText,
          }}
        >
          <PrivacyFilter>
            <FinancialText>{money(available)}</FinancialText>
          </PrivacyFilter>
        </Text>
        {entered !== 0 && (
          <Text
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: left < 0 ? theme.errorText : theme.noticeText,
            }}
          >
            {left < 0 ? (
              <Trans>Over by</Trans>
            ) : (
              <Trans>Remaining to plan</Trans>
            )}{' '}
            <PrivacyFilter>
              <FinancialText>{money(Math.abs(left))}</FinancialText>
            </PrivacyFilter>
          </Text>
        )}
      </View>
      {isNarrow ? (
        // Only the final step fits beside the amount on a phone
        <Button
          variant="primary"
          onPress={onSave}
          isDisabled={isSaving || entered === 0}
          style={{ flexShrink: 0 }}
        >
          <Trans>Move into envelopes</Trans>
        </Button>
      ) : (
        <PlanActions
          entered={entered}
          hasSuggestions={hasSuggestions}
          canStartOver={canStartOver}
          isSaving={isSaving}
          onFill={onFill}
          onClear={onClear}
          onSave={onSave}
          isStacked={false}
        />
      )}
    </View>
  );
}
