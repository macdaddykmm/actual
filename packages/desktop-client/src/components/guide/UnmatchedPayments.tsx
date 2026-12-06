import React, { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Menu } from '@actual-app/components/menu';
import { Select } from '@actual-app/components/select';
import type {
  SelectHeading,
  SelectOption,
} from '@actual-app/components/select';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import { send } from '@actual-app/core/platform/client/connection';
import type { GuidePayment } from '@actual-app/core/server/guide/payments';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useCategories } from '#hooks/useCategories';
import { reloadGuideTrack } from '#hooks/useGuideTrack';

import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

type UnmatchedPaymentsProps = {
  payments: GuidePayment[];
  isNarrow: boolean;
};

/**
 * Bills Guide can't place yet, each with a pick of the envelope it's paid
 * from. Picking one adds a schedule template for it to that category.
 */
export function UnmatchedPayments({
  payments,
  isNarrow,
}: UnmatchedPaymentsProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day } = usePaymentText();
  const { data: categories } = useCategories();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);

  // One row per schedule, at its first payment this month
  const schedules = payments.filter(
    (payment, index) =>
      payments.findIndex(p => p.scheduleId === payment.scheduleId) === index,
  );

  const options: SelectOption[] = (categories?.grouped ?? [])
    .filter(group => !group.is_income && !group.hidden)
    .flatMap((group): SelectOption[] => {
      const shown = (group.categories ?? []).filter(c => !c.hidden);
      if (shown.length === 0) return [];
      const heading: SelectHeading = [Menu.label, group.name];
      return [heading, ...shown.map((c): SelectOption => [c.id, c.name])];
    });

  const assign = async (scheduleId: string, categoryId: string) => {
    setSavingId(scheduleId);
    setFailedId(null);
    try {
      await send('guide/assign-schedule', { scheduleId, categoryId });
      reloadGuideTrack();
    } catch {
      setFailedId(scheduleId);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <View style={{ gap: 8, flexShrink: 0 }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 16, fontWeight: 600, color: theme.pageText }}>
          <Trans>Bills without a category</Trans>
        </Text>
        <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
          <Trans>
            Pick the category each one is paid from. Finance Hub adds a schedule
            template for it to that category, so it's planned and tracked there.
          </Trans>
        </Text>
      </View>
      <View
        style={{
          border: `1px solid ${theme.tableBorder}`,
          borderRadius: 6,
          backgroundColor: theme.tableBackground,
          overflow: 'hidden',
        }}
      >
        {schedules.map((payment, index) => (
          <View
            key={payment.scheduleId}
            style={{
              flexDirection: isNarrow ? 'column' : 'row',
              alignItems: isNarrow ? 'stretch' : 'center',
              justifyContent: 'space-between',
              gap: isNarrow ? 6 : 12,
              padding: isNarrow ? '10px 14px' : '10px 20px',
              borderTop:
                index === 0 ? undefined : `1px solid ${theme.tableBorder}`,
            }}
          >
            <View style={{ minWidth: 0 }}>
              <Text style={{ fontSize: 13, color: theme.pageText }}>
                {payment.name || t('Unnamed schedule')}
              </Text>
              <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
                <PrivacyFilter>
                  <FinancialText>{money(payment.amount)}</FinancialText>
                </PrivacyFilter>{' '}
                · {day(payment.date)}
                {failedId === payment.scheduleId && (
                  <Text style={{ color: theme.errorText }}>
                    {' '}
                    · <Trans>Couldn't save, try again</Trans>
                  </Text>
                )}
              </Text>
            </View>
            <Select
              options={options}
              value=""
              defaultLabel={
                savingId === payment.scheduleId
                  ? t('Saving…')
                  : t('Choose a category')
              }
              disabled={savingId !== null}
              onChange={categoryId =>
                void assign(payment.scheduleId, categoryId)
              }
              style={{ minWidth: isNarrow ? undefined : 200 }}
            />
          </View>
        ))}
      </View>
    </View>
  );
}
