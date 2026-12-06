import React, { useId } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Select } from '@actual-app/components/select';
import type { SelectOption } from '@actual-app/components/select';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { Toggle } from '@actual-app/components/toggle';
import { View } from '@actual-app/components/view';

type RestCategoryPickerProps = {
  /** Categories that could be listed but aren't yet */
  hidden: { id: string; name: string }[];
  showAll: boolean;
  onShowAll: (showAll: boolean) => void;
  onAdd: (categoryId: string) => void;
  isNarrow: boolean;
};

/**
 * Choose which envelopes the rest of the month lists, or list them all
 */
export function RestCategoryPicker({
  hidden,
  showAll,
  onShowAll,
  onAdd,
  isNarrow,
}: RestCategoryPickerProps) {
  const { t } = useTranslation();
  const id = useId();
  const options = hidden.map((category): SelectOption => [
    category.id,
    category.name,
  ]);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: isNarrow ? 10 : 16,
      }}
    >
      {!showAll && hidden.length > 0 && (
        <Select
          options={options}
          value=""
          defaultLabel={t('Add a category')}
          onChange={onAdd}
          style={{ minWidth: 180 }}
        />
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
          <Trans>Show all categories</Trans>
        </Text>
        <Toggle
          id={id}
          isOn={showAll}
          onToggle={onShowAll}
          aria-label={t('Show all categories in the rest of the month')}
        />
      </View>
    </View>
  );
}
