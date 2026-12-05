import React from 'react';
import { Trans } from 'react-i18next';

import { View } from '@actual-app/components/view';

import { BudgetGlance } from './BudgetGlance';
import { GlancePlaceholder } from './GlancePlaceholder';
import { GuideSection } from './GuideSection';

type TrackViewProps = {
  isNarrow: boolean;
};

/**
 * Track: a few simple "at a glance" sections, one per part of the plan, each
 * meant to keep you on course without the full detail of the budget
 */
export function TrackView({ isNarrow }: TrackViewProps) {
  return (
    <View
      style={{
        flexShrink: 0,
        gap: isNarrow ? 32 : 40,
        maxWidth: 1120,
        paddingTop: isNarrow ? 16 : 20,
        paddingBottom: isNarrow ? 120 : 40,
      }}
    >
      <BudgetGlance isNarrow={isNarrow} />
      <GuideSection isNarrow={isNarrow} title={<Trans>More at a glance</Trans>}>
        <View
          style={{
            flexDirection: isNarrow ? 'column' : 'row',
            gap: 12,
          }}
        >
          <GlancePlaceholder title={<Trans>Funds at a glance</Trans>}>
            <Trans>
              Each savings goal and sinking fund, how close it is, and what this
              month adds to it.
            </Trans>
          </GlancePlaceholder>
          <GlancePlaceholder title={<Trans>Debt snowball at a glance</Trans>}>
            <Trans>
              Which debt is next to pay off, how fast the balances are
              shrinking, and when you'll be debt-free.
            </Trans>
          </GlancePlaceholder>
        </View>
      </GuideSection>
    </View>
  );
}
