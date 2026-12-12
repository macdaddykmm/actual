import React, { useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { SvgCog } from '@actual-app/components/icons/v1';
import { Popover } from '@actual-app/components/popover';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { LabeledCheckbox } from '#components/forms/LabeledCheckbox';
import { useTrackSettings } from '#hooks/useTrackSettings';

type TrackedGroupsButtonProps = {
  groups: Array<{ id: string; name: string }>;
  /** Null when every group is tracked */
  selectedIds: string[] | null;
  onChange: (groupIds: string[]) => void;
  /** Offer the switch for the green paycheck-day notches */
  hasPaydaysOption?: boolean;
};

/** Picks which category groups the Track view follows */
export function TrackedGroupsButton({
  groups,
  selectedIds,
  onChange,
  hasPaydaysOption = false,
}: TrackedGroupsButtonProps) {
  const { showPaydays, setShowPaydays } = useTrackSettings();
  const { t } = useTranslation();
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const selected = new Set(selectedIds ?? groups.map(group => group.id));
  const count = groups.filter(group => selected.has(group.id)).length;
  const total = groups.length;

  return (
    <>
      <Button
        ref={triggerRef}
        variant="bare"
        aria-label={t(
          'Choose the groups to track ({{count}} of {{total}} shown)',
          { count, total },
        )}
        onPress={() => setIsOpen(true)}
        style={{ padding: 6, color: theme.pageTextLight }}
      >
        <SvgCog aria-hidden width={15} height={15} />
      </Button>
      <Popover
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={() => setIsOpen(false)}
        placement="bottom end"
        style={{ width: 260, padding: '10px 14px' }}
      >
        <Text
          style={{
            fontSize: 12,
            color: theme.pageTextSubdued,
            marginBottom: 6,
          }}
        >
          <Trans>Track spending in these groups</Trans>
        </Text>
        <View>
          {groups.map(group => (
            <LabeledCheckbox
              key={group.id}
              id={`guide-group-${group.id}`}
              checked={selected.has(group.id)}
              onChange={() => {
                const next = new Set(selected);
                if (next.has(group.id)) {
                  next.delete(group.id);
                } else {
                  next.add(group.id);
                }
                onChange(groups.map(g => g.id).filter(id => next.has(id)));
              }}
            >
              {group.name}
            </LabeledCheckbox>
          ))}
        </View>
        {hasPaydaysOption && (
          <View
            style={{
              marginTop: 8,
              paddingTop: 8,
              borderTop: `1px solid ${theme.tableBorder}`,
            }}
          >
            <LabeledCheckbox
              id="guide-show-paydays"
              checked={showPaydays}
              onChange={() => setShowPaydays(!showPaydays)}
            >
              <Trans>Mark paycheck days</Trans>
            </LabeledCheckbox>
          </View>
        )}
      </Popover>
    </>
  );
}
