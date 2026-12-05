import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type PaceAxisLabelsProps = {
  /** How far through the month today is, from 0 to 1 */
  todayFraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
};

const headingText = {
  fontSize: 12,
  fontWeight: 600,
  color: theme.pageTextLight,
  whiteSpace: 'nowrap' as const,
};

/**
 * The headings over the rails, lined up with the amounts in each row (spent,
 * envelope, the month's plan), with the "Today" tag riding above them. The
 * tag is ringed in the panel's color, so wherever the month has got to it
 * covers the headings cleanly instead of colliding with them.
 */
export function PaceAxisLabels({ todayFraction, scale }: PaceAxisLabelsProps) {
  const showToday = todayFraction > 0 && todayFraction < 1;

  return (
    <View style={{ position: 'relative', flex: 1, justifyContent: 'center' }}>
      <View
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          columnGap: 8,
          alignItems: 'center',
        }}
      >
        <Text style={{ ...headingText, justifySelf: 'start' }}>
          <Trans>Spent</Trans>
        </Text>
        <Text style={{ ...headingText, justifySelf: 'center' }}>
          <Trans>Envelope</Trans>
        </Text>
        <Text style={{ ...headingText, justifySelf: 'end' }}>
          <Trans>Planned</Trans>
        </Text>
      </View>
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
            boxShadow: `0 0 0 4px ${theme.tableBackground}`,
            whiteSpace: 'nowrap',
            zIndex: 2,
          }}
        >
          <Trans>Today</Trans>
        </Text>
      )}
    </View>
  );
}
