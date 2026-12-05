import React from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useLocale } from '#hooks/useLocale';

import { PlanCard } from './PlanCard';
import { useGuideMoney } from './useGuideMoney';
import { usePaymentText } from './usePaymentText';

type MoneyToPlanProps = {
  track: GuideTrack;
  /** What's been typed into the envelopes below, not saved yet */
  entered: number;
  hasSuggestions: boolean;
  isSaving: boolean;
  onFill: () => void;
  onClear: () => void;
  onSave: () => void;
  isNarrow: boolean;
};

/**
 * The money waiting for a plan, where it came from, and what's left of it
 * after the amounts entered below
 */
export function MoneyToPlan({
  track,
  entered,
  hasSuggestions,
  isSaving,
  onFill,
  onClear,
  onSave,
  isNarrow,
}: MoneyToPlanProps) {
  const money = useGuideMoney();
  const locale = useLocale();
  const { day } = usePaymentText();
  const available = track.income.toBudget;
  const left = available - entered;

  // The latest money in: this month's newest deposit, or last month's
  // leftovers before any arrives
  const received = (track.incomeMoments ?? []).filter(m => m.isReceived);
  const latest = received[received.length - 1];
  const next = track.income.next;
  const lastMonth = monthUtils.format(
    monthUtils.prevMonth(track.month),
    'MMMM',
    locale,
  );

  return (
    <PlanCard
      style={{
        gap: 14,
        // Stays in view while scrolling through the envelopes
        position: 'sticky',
        top: 0,
        zIndex: 2,
        boxShadow: `0 6px 12px -8px color-mix(in srgb, ${theme.pageText} 30%, transparent)`,
      }}
    >
      <View
        style={{
          flexDirection: isNarrow ? 'column' : 'row',
          alignItems: isNarrow ? 'flex-start' : 'flex-end',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
            <Trans>Ready to budget</Trans>
          </Text>
          <Text
            style={{
              fontSize: 28,
              fontWeight: 600,
              color: available < 0 ? theme.errorText : theme.pageText,
            }}
          >
            <PrivacyFilter>
              <FinancialText>{money(available)}</FinancialText>
            </PrivacyFilter>
          </Text>
          <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
            {latest ? (
              <Trans>
                Latest income:{' '}
                <PrivacyFilter>
                  <FinancialText>
                    {{ amount: money(latest.amount) } as TransObjectLiteral}
                  </FinancialText>
                </PrivacyFilter>{' '}
                {{ name: latest.name } as TransObjectLiteral} on{' '}
                {{ date: day(latest.date) } as TransObjectLiteral}
              </Trans>
            ) : (
              <Trans>
                Carried over from {{ lastMonth } as TransObjectLiteral}, before
                this month's income arrives
              </Trans>
            )}
          </Text>
          <Text style={{ fontSize: 13, color: theme.pageText }}>
            {next ? (
              <Trans>
                This has to last until{' '}
                {{ date: day(next.date) } as TransObjectLiteral}, when{' '}
                <PrivacyFilter>
                  <FinancialText>
                    {{ amount: money(next.amount) } as TransObjectLiteral}
                  </FinancialText>
                </PrivacyFilter>{' '}
                from {{ name: next.name } as TransObjectLiteral} is expected.
              </Trans>
            ) : (
              <Trans>
                No more income is scheduled, so this has to last the rest of the
                month.
              </Trans>
            )}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {entered !== 0 && (
            <Text
              style={{
                fontSize: 13,
                color: left < 0 ? theme.errorText : theme.pageTextLight,
                marginRight: 4,
              }}
            >
              {left < 0 ? (
                <Trans>
                  <PrivacyFilter>
                    <FinancialText>
                      {{ over: money(-left) } as TransObjectLiteral}
                    </FinancialText>
                  </PrivacyFilter>{' '}
                  more than you have
                </Trans>
              ) : (
                <Trans>
                  <PrivacyFilter>
                    <FinancialText>
                      {{ left: money(left) } as TransObjectLiteral}
                    </FinancialText>
                  </PrivacyFilter>{' '}
                  left after these
                </Trans>
              )}
            </Text>
          )}
          {hasSuggestions && (
            <Button onPress={onFill} isDisabled={isSaving}>
              <Trans>Use suggestions</Trans>
            </Button>
          )}
          {entered !== 0 && (
            <Button variant="bare" onPress={onClear} isDisabled={isSaving}>
              <Trans>Clear</Trans>
            </Button>
          )}
          <Button
            variant="primary"
            onPress={onSave}
            isDisabled={isSaving || entered === 0}
          >
            <Trans>Move into envelopes</Trans>
          </Button>
        </View>
      </View>
      {/* Kept short on phones, where the card stays pinned over the list */}
      {entered === 0 && !isNarrow && (
        <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
          <Trans>
            Enter amounts below, or use the suggestions, then choose Move into
            envelopes to finish. Nothing changes until you do.
          </Trans>
        </Text>
      )}
    </PlanCard>
  );
}
