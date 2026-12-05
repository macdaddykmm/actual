import React from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { PlanCard } from './PlanCard';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

type PlanCheckBackProps = {
  track: GuideTrack;
};

/** Once every dollar has a job: when to come back, and what to expect */
export function PlanCheckBack({ track }: PlanCheckBackProps) {
  const money = useGuideMoney();
  const { day } = usePaymentText();
  const { next, toBudget } = track.income;

  return (
    <PlanCard style={{ gap: 6 }}>
      <Text style={{ fontSize: 15, fontWeight: 600, color: theme.pageText }}>
        {toBudget < 0 ? (
          <Trans>More is budgeted than you have</Trans>
        ) : (
          <Trans>Everything is planned for now</Trans>
        )}
      </Text>
      <Text
        style={{ fontSize: 14, lineHeight: 1.5, color: theme.pageTextLight }}
      >
        {toBudget < 0 && (
          <>
            <Trans>
              Envelopes hold{' '}
              <PrivacyFilter>
                <FinancialText style={{ color: theme.errorText }}>
                  {{ over: money(-toBudget) } as TransObjectLiteral}
                </FinancialText>
              </PrivacyFilter>{' '}
              more than has come in. Take it back from envelopes that can spare
              it, or wait for the next paycheck to cover it.
            </Trans>{' '}
          </>
        )}
        {next ? (
          <Trans>
            Next income:{' '}
            <PrivacyFilter>
              <FinancialText style={{ color: theme.pageText }}>
                {{ amount: money(next.amount) } as TransObjectLiteral}
              </FinancialText>
            </PrivacyFilter>{' '}
            from {{ name: next.name } as TransObjectLiteral}, expected{' '}
            {{ date: day(next.date) } as TransObjectLiteral}. Check back then to
            plan it.
          </Trans>
        ) : (
          <Trans>No more income is expected this month.</Trans>
        )}
      </Text>
    </PlanCard>
  );
}
