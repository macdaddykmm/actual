import React, { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Popover } from '@actual-app/components/popover';
import { styles } from '@actual-app/components/styles';
import { View } from '@actual-app/components/view';

import { MonthPlanBreakdown } from '#components/budget/MonthPlanBreakdown';
import { MonthPlanStatus } from '#components/budget/MonthPlanStatus';
import { useMonthPlan } from '#hooks/useMonthPlan';

type PlanStatusButtonProps = {
  month: string;
  style?: CSSProperties;
};

/** "Plan leaves $125" under To Budget; click it to see how it adds up */
export function PlanStatusButton({ month, style }: PlanStatusButtonProps) {
  const { t } = useTranslation();
  const plan = useMonthPlan(month);
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  if (!plan) {
    return null;
  }

  return (
    <View style={{ alignItems: 'center', ...style }}>
      <Button
        ref={triggerRef}
        variant="bare"
        aria-label={t('Show how the month plan adds up')}
        onPress={() => setIsOpen(true)}
        style={{ ...styles.smallText, padding: '2px 6px' }}
      >
        <MonthPlanStatus plan={plan} />
      </Button>
      <Popover
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={() => setIsOpen(false)}
        style={{ width: 320, padding: 12 }}
      >
        <MonthPlanBreakdown plan={plan} />
      </Popover>
    </View>
  );
}
