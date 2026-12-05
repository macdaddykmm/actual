import { useTranslation } from 'react-i18next';

import type { GuideGoal } from '@actual-app/core/server/guide/goals';
import * as monthUtils from '@actual-app/core/shared/months';

import { useLocale } from '#hooks/useLocale';

import { useGuideMoney } from './useGuideMoney';

/** A goal in a few words: "$2,000 by Apr 2027", "Up to $1,500" */
export function useGoalText() {
  const { t } = useTranslation();
  const locale = useLocale();
  const money = useGuideMoney();

  return (goal: GuideGoal) => {
    const amount = money(goal.amount);
    if (goal.kind === 'by' && goal.month) {
      return t('{{amount}} by {{month}}', {
        amount,
        month: monthUtils.format(goal.month, 'MMM yyyy', locale),
      });
    }
    if (goal.kind === 'cap') {
      return t('Up to {{amount}}', { amount });
    }
    return amount;
  };
}
