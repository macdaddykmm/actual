import React from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { theme } from '@actual-app/components/theme';

import type { DayScrub } from './timeline';
import { TAG_TOP } from './trackLayout';

type TodayReturnProps = {
  scrub: DayScrub;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
};

/** Where today is while an earlier day is shown; tap it to come back */
export function TodayReturn({ scrub, scale }: TodayReturnProps) {
  return (
    <Button
      variant="bare"
      onPress={() => scrub.onDayChange(scrub.today)}
      style={{
        position: 'absolute',
        top: TAG_TOP,
        left: `${((scrub.today - 0.5) / scrub.daysInMonth / scale) * 100}%`,
        transform: 'translateX(-50%)',
        padding: '0 5px',
        minHeight: 0,
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 600,
        color: theme.buttonPrimaryBackground,
        border: `1px solid ${theme.buttonPrimaryBackground}`,
        backgroundColor: theme.tableBackground,
        boxShadow: `0 0 0 3px ${theme.tableBackground}`,
        whiteSpace: 'nowrap',
        zIndex: 2,
      }}
    >
      <Trans>Today</Trans>
    </Button>
  );
}
