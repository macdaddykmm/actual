import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';

type PaceAxisLabelsProps = {
  /** How far through the month today is, from 0 to 1 */
  todayFraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
};

/** Names the shared lines where they enter the panel: "Today", "End of plan" */
export function PaceAxisLabels({ todayFraction, scale }: PaceAxisLabelsProps) {
  const showToday = todayFraction > 0 && todayFraction < 1;

  return (
    <>
      {showToday && (
        <Text
          style={{
            position: 'absolute',
            top: '50%',
            left: `${(todayFraction / scale) * 100}%`,
            transform: 'translate(-50%, -50%)',
            padding: '1px 6px',
            borderRadius: 4,
            fontSize: 11,
            fontWeight: 600,
            color: theme.buttonPrimaryText,
            backgroundColor: theme.buttonPrimaryBackground,
            whiteSpace: 'nowrap',
            zIndex: 2,
          }}
        >
          <Trans>Today</Trans>
        </Text>
      )}
      {scale > 1 && (
        <Text
          style={{
            position: 'absolute',
            top: '50%',
            left: `calc(${100 / scale}% + 5px)`,
            transform: 'translateY(-50%)',
            fontSize: 11,
            color: theme.pageTextLight,
            whiteSpace: 'nowrap',
          }}
        >
          <Trans>End of plan</Trans>
        </Text>
      )}
    </>
  );
}
