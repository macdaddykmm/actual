import { useTranslation } from 'react-i18next';

import type { PlanNeed } from './planning';
import { useGoalText } from './useGoalText';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

/** Why a row needs money, in a few words */
export function usePlanNeedText() {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const { day } = usePaymentText();
  const goalText = useGoalText();

  return (need: PlanNeed) => {
    const { reason } = need;
    switch (reason.kind) {
      case 'overspent':
        return t('Overspent by {{amount}}', { amount: money(need.amount) });
      case 'bills':
        return reason.count > 1
          ? t('{{name}} due {{date}}, and {{count}} more', {
              name: reason.name,
              date: day(reason.date),
              count: reason.count - 1,
            })
          : t('{{name}} due {{date}}', {
              name: reason.name,
              date: day(reason.date),
            });
      case 'weeks':
        return t('{{count}} weeks at {{weekly}} a week', {
          count: reason.weeks,
          weekly: money(reason.weekly),
        });
      case 'savings':
        return reason.goal
          ? t('{{plan}} this month toward {{goal}}', {
              plan: money(need.plan),
              goal: goalText(reason.goal),
            })
          : t('{{plan}} this month', { plan: money(need.plan) });
      default:
        return t("The rest of this month's plan");
    }
  };
}
