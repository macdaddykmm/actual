import React from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { PlanCard } from './PlanCard';
import { useGuideMoney } from './useGuideMoney';

type PlanFinishProps = {
  /** What's been typed into the envelopes above, not saved yet */
  entered: number;
  /** Ready to budget before the amounts entered */
  available: number;
  isSaving: boolean;
  onSave: () => void;
  isNarrow: boolean;
};

/** The last step of a plan: move what's entered into the envelopes */
export function PlanFinish({
  entered,
  available,
  isSaving,
  onSave,
  isNarrow,
}: PlanFinishProps) {
  const money = useGuideMoney();
  const left = available - entered;

  return (
    <PlanCard
      style={{
        flexDirection: isNarrow ? 'column' : 'row',
        alignItems: isNarrow ? 'stretch' : 'center',
        justifyContent: 'space-between',
        gap: 14,
      }}
    >
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 15, fontWeight: 600, color: theme.pageText }}>
          <Trans>Finish this plan</Trans>
        </Text>
        <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
          {entered === 0 ? (
            <Trans>
              Enter amounts above, then move them into your envelopes here.
            </Trans>
          ) : left < 0 ? (
            <Trans>
              That's{' '}
              <PrivacyFilter>
                <FinancialText>
                  {{ over: money(-left) } as TransObjectLiteral}
                </FinancialText>
              </PrivacyFilter>{' '}
              more than you have ready to budget.
            </Trans>
          ) : (
            <Trans>
              <PrivacyFilter>
                <FinancialText>
                  {{ left: money(left) } as TransObjectLiteral}
                </FinancialText>
              </PrivacyFilter>{' '}
              stays ready to budget afterwards.
            </Trans>
          )}
        </Text>
      </View>
      <Button
        variant="primary"
        onPress={onSave}
        isDisabled={isSaving || entered === 0}
        style={{ padding: '8px 16px' }}
      >
        {entered === 0 ? (
          <Trans>Move into envelopes</Trans>
        ) : (
          // One span, so the button's flex layout keeps the spaces
          <span>
            <Trans>
              Move{' '}
              <PrivacyFilter>
                <FinancialText>
                  {{ amount: money(entered) } as TransObjectLiteral}
                </FinancialText>
              </PrivacyFilter>{' '}
              into envelopes
            </Trans>
          </span>
        )}
      </Button>
    </PlanCard>
  );
}
