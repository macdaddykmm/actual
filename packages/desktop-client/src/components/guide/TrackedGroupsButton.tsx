import React, { useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { SvgCheveronDown } from '@actual-app/components/icons/v1';
import { Popover } from '@actual-app/components/popover';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { LabeledCheckbox } from '#components/forms/LabeledCheckbox';

type TrackedGroupsButtonProps = {
  groups: Array<{ id: string; name: string }>;
  /** Null when every group is tracked */
  selectedIds: string[] | null;
  onChange: (groupIds: string[]) => void;
};

/** Picks which category groups the Track view follows */
export function TrackedGroupsButton({
  groups,
  selectedIds,
  onChange,
}: TrackedGroupsButtonProps) {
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
        aria-label={t('Choose the groups to track')}
        onPress={() => setIsOpen(true)}
        style={{
          gap: 4,
          padding: '4px 8px',
          fontSize: 13,
          color: theme.pageTextLight,
        }}
      >
        {count === groups.length ? (
          <Trans>All groups</Trans>
        ) : (
          <Trans>
            {{ count } as TransObjectLiteral} of{' '}
            {{ total } as TransObjectLiteral} groups
          </Trans>
        )}
        <SvgCheveronDown aria-hidden width={10} height={10} />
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
      </Popover>
    </>
  );
}
