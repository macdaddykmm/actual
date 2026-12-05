import { useTranslation } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';

import { useLocale } from '#hooks/useLocale';

import type { FixedPayment } from './fixed';
import { useGuideMoney } from './useGuideMoney';

/** Words for a scheduled payment: its day, its status, and a one-line summary */
export function usePaymentText() {
  const { t } = useTranslation();
  const locale = useLocale();
  const money = useGuideMoney();

  const day = (date: string) => monthUtils.format(date, 'MMM d', locale);

  const status = (payment: FixedPayment) => {
    if (payment.isProjected) return t('Projected as paid by then');
    switch (payment.status) {
      case 'paid':
        return t('Paid');
      case 'overdue':
        return t('Overdue');
      case 'incoming':
        return t('Covered by the next paycheck');
      case 'short':
        return t('Needs {{amount}} more', { amount: money(payment.shortBy) });
      default:
        return payment.daysAway < 0 ? t('Due, not seen yet') : t('Covered');
    }
  };

  const describe = (payment: FixedPayment) =>
    [day(payment.date), payment.name, money(payment.amount), status(payment)]
      .filter(Boolean)
      .join(' · ');

  return { day, status, describe };
}
