import { useTranslation } from 'react-i18next';

import type { GuideTrack } from '@actual-app/core/server/guide/track';

import { dayFraction } from './PaymentTimeline';
import type { IncomeMark } from './timeline';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

/**
 * This month's income as header marks, one per day for what arrived and one
 * for what's still expected, with words for their tooltips
 */
export function useIncomeMarks(
  track: GuideTrack,
  daysInMonth: number,
  /** The day shown and the real today, to tell which expected income counts */
  shownDate: string,
  today: string,
): IncomeMark[] {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day } = usePaymentText();

  const byDay = new Map<string, NonNullable<GuideTrack['incomeMoments']>>();
  // Pages loaded before the backend tracked income moments won't have them
  for (const moment of track.incomeMoments ?? []) {
    const key = `${moment.date}-${moment.isReceived ? 'in' : 'due'}`;
    byDay.set(key, [...(byDay.get(key) ?? []), moment]);
  }

  return [...byDay].map(([key, moments]) => {
    const [first] = moments;
    const total = moments.reduce((sum, moment) => sum + moment.amount, 0);
    const names = moments.map(moment => moment.name).filter(Boolean);
    return {
      key,
      fraction: dayFraction(first.date, daysInMonth),
      isReceived: first.isReceived,
      isProjected:
        !first.isReceived && shownDate > today && first.date <= shownDate,
      label: [
        day(first.date),
        first.isReceived ? t('Income received') : t('Income expected'),
        money(total),
        names.join(', '),
      ]
        .filter(Boolean)
        .join(' · '),
    };
  });
}
