import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import type { FixedRow } from './fixed';
import { GlanceDetails } from './GlanceDetails';
import { GlanceFace } from './GlanceFace';
import { getMarkerStyle } from './PaymentTimeline';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

type FixedIndicatorProps = {
  row: FixedRow;
};

/** How a fixed category's payments stand; tap it for each payment */
export function FixedIndicator({ row }: FixedIndicatorProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day, status } = usePaymentText();

  const amount = (value: number) => (
    <PrivacyFilter>
      <FinancialText>{money(value)}</FinancialText>
    </PrivacyFilter>
  );

  const overdue = row.payments.find(p => p.status === 'overdue');
  let summary;
  let summaryColor = theme.pageTextLight;
  if (row.balance < 0) {
    const over = money(-row.balance);
    summaryColor = theme.errorText;
    summary = (
      <Trans>
        The envelope is overspent by{' '}
        <PrivacyFilter>
          <FinancialText>{{ over } as TransObjectLiteral}</FinancialText>
        </PrivacyFilter>
        .
      </Trans>
    );
  } else if (overdue) {
    const name = overdue.name;
    const date = day(overdue.date);
    summaryColor = theme.errorText;
    summary = (
      <Trans>
        {{ name } as TransObjectLiteral} was due{' '}
        {{ date } as TransObjectLiteral} and hasn't shown up yet.
      </Trans>
    );
  } else if (row.nextShort) {
    const needed = money(row.needsFunding);
    const date = day(row.nextShort.date);
    summaryColor = theme.warningText;
    summary =
      row.nextShort.daysAway < 0 ? (
        <Trans>
          Add{' '}
          <PrivacyFilter>
            <FinancialText>{{ needed } as TransObjectLiteral}</FinancialText>
          </PrivacyFilter>{' '}
          to the envelope to cover what was due {{ date } as TransObjectLiteral}{' '}
          and what's still coming.
        </Trans>
      ) : (
        <Trans>
          Add{' '}
          <PrivacyFilter>
            <FinancialText>{{ needed } as TransObjectLiteral}</FinancialText>
          </PrivacyFilter>{' '}
          to the envelope before {{ date } as TransObjectLiteral} to cover
          what's coming.
        </Trans>
      );
  } else if (row.coveredByPaycheck > 0) {
    summary = (
      <Trans>
        The envelope covers what's due before the next paycheck, and the
        paycheck's planned share covers the rest.
      </Trans>
    );
  } else if (row.payments.length === 0) {
    summary = <Trans>No scheduled payments this month.</Trans>;
  } else if (row.payments.every(p => p.isPaid)) {
    summary = <Trans>Every payment this month is paid.</Trans>;
  } else {
    summary = <Trans>The envelope covers every payment still to come.</Trans>;
  }

  return (
    <GlanceFace level={row.level} name={row.name}>
      <Text style={{ fontSize: 12, lineHeight: 1.45, color: summaryColor }}>
        {summary}
      </Text>
      {row.payments.length > 0 && (
        <View style={{ gap: 8 }}>
          {row.payments.map(payment => (
            <View
              key={payment.scheduleId + payment.date}
              style={{ flexDirection: 'row', gap: 8 }}
            >
              <View
                aria-hidden
                style={{
                  width: 10,
                  height: 10,
                  marginTop: 3,
                  borderRadius: 5,
                  boxSizing: 'border-box',
                  flexShrink: 0,
                  ...getMarkerStyle(payment.status, payment.isProjected),
                }}
              />
              <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: 13,
                  }}
                >
                  <Text style={{ color: theme.pageText }}>
                    {day(payment.date)} · {payment.name}
                  </Text>
                  <Text style={{ color: theme.pageText }}>
                    {amount(payment.amount)}
                  </Text>
                </View>
                <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
                  {status(payment)} ·{' '}
                  {payment.isAutopay ? t('Autopay') : t('You pay')}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
      <GlanceDetails
        details={[
          { key: 'spent', label: t('Spent'), value: amount(row.spent) },
          {
            key: 'funded',
            label: t('In the envelope'),
            value: amount(row.funded),
          },
          {
            key: 'plan',
            label: t('Planned for the month'),
            value: amount(row.plan),
          },
          ...(row.comingSoon > 0
            ? [
                {
                  key: 'coming-soon',
                  label: t('Coming with the next paycheck'),
                  value: amount(row.comingSoon),
                },
              ]
            : []),
          ...(row.stillToPay > 0
            ? [
                {
                  key: 'to-pay',
                  label: t('Still to pay'),
                  value: amount(row.stillToPay),
                },
              ]
            : []),
        ]}
      />
    </GlanceFace>
  );
}
