import React from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { View } from '@actual-app/components/view';

type PlanActionsProps = {
  /** What's been typed into the envelopes, not saved yet */
  entered: number;
  hasSuggestions: boolean;
  /** Something was entered or skipped, so there's something to undo */
  canStartOver: boolean;
  isSaving: boolean;
  onFill: () => void;
  onClear: () => void;
  onSave: () => void;
  /** Two rows on phones: the helpers, then the final step at full width */
  isStacked: boolean;
};

/**
 * Use suggestions, Clear, and Move into envelopes, always in the same places:
 * buttons that can't be used yet are disabled rather than hidden
 */
export function PlanActions({
  entered,
  hasSuggestions,
  canStartOver,
  isSaving,
  onFill,
  onClear,
  onSave,
  isStacked,
}: PlanActionsProps) {
  const fill = (
    <Button
      onPress={onFill}
      isDisabled={isSaving || !hasSuggestions}
      style={isStacked ? { flex: 1 } : undefined}
    >
      <Trans>Use suggestions</Trans>
    </Button>
  );
  const clear = (
    <Button
      onPress={onClear}
      isDisabled={isSaving || !canStartOver}
      style={isStacked ? { flex: 1 } : undefined}
    >
      <Trans>Start over</Trans>
    </Button>
  );
  const save = (
    <Button
      variant="primary"
      onPress={onSave}
      isDisabled={isSaving || entered === 0}
    >
      <Trans>Move into envelopes</Trans>
    </Button>
  );

  if (isStacked) {
    return (
      <View style={{ gap: 8, alignSelf: 'stretch' }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {fill}
          {clear}
        </View>
        {save}
      </View>
    );
  }
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: 'center',
        gap: 8,
        flexShrink: 0,
      }}
    >
      {fill}
      {clear}
      {save}
    </View>
  );
}
