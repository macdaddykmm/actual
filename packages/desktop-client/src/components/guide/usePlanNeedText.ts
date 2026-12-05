import { useTranslation } from 'react-i18next';

import type { PlanNeed } from './planning';
import { useGoalText } from './useGoalText';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

/**
 * Why a row needs money, a line each (every bill due gets its own); nothing
 * where the section's title already says it
 */
export type PlanNeedLine = {
  /** A bill's due date, shown in a column of its own */
  date?: string;
  text: string;
};

export function usePlanNeedText() {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day } = usePaymentText();
  const goalText = useGoalText();

  return (need: PlanNeed): PlanNeedLine[] => {
    const { reason } = need;
    switch (reason.kind) {
      case 'overspent':
        return [
          {
            text: t('Overspent by {{amount}}', { amount: money(need.amount) }),
          },
        ];
      case 'bills':
        return reason.bills.map(bill => ({
          date: day(bill.date),
          text: bill.name,
        }));
      case 'savings':
        return [
          {
            text: reason.goal
              ? t('{{plan}} this month toward {{goal}}', {
                  plan: money(need.plan),
                  goal: goalText(reason.goal),
                })
              : t('{{plan}} this month', { plan: money(need.plan) }),
          },
        ];
      default:
        return [];
    }
  };
}
