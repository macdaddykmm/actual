import React, { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useLocale } from '#hooks/useLocale';

import { PlanActions } from './PlanActions';
import { PlanCard } from './PlanCard';
import { planGap } from './planning';
import { PlanPinnedBar } from './PlanPinnedBar';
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

  // Once most of the card has scrolled away, a slim bar takes its place
  const cardRef = useRef<HTMLDivElement>(null);
  const [isPinned, setIsPinned] = useState(false);
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsPinned(entry.intersectionRatio < 0.5),
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <View
        style={{
          // Takes no room in the page; its bar hangs over the envelopes
          position: 'sticky',
          top: 0,
          zIndex: 2,
          height: 0,
          marginBottom: -planGap(isNarrow),
        }}
      >
        {isPinned && (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
            <PlanPinnedBar
              available={available}
              entered={entered}
              hasSuggestions={hasSuggestions}
              isSaving={isSaving}
              onFill={onFill}
              onClear={onClear}
              onSave={onSave}
              isNarrow={isNarrow}
            />
          </View>
        )}
      </View>
      <View ref={cardRef} style={{ flexShrink: 0 }}>
        <PlanCard style={{ gap: 14 }}>
          <View
            style={{
              flexDirection: isNarrow ? 'column' : 'row',
              alignItems: isNarrow ? 'stretch' : 'flex-end',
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
                    Carried over from {{ lastMonth } as TransObjectLiteral},
                    before this month's income arrives
                  </Trans>
                )}
              </Text>
              <Text style={{ fontSize: 13, color: theme.pageText }}>
                {next ? (
                  <Trans>
                    Next income:{' '}
                    {{ date: day(next.date) } as TransObjectLiteral} from{' '}
                    {{ name: next.name } as TransObjectLiteral}
                  </Trans>
                ) : (
                  <Trans>No more income scheduled this month</Trans>
                )}
              </Text>
              {/* Always shown, so the card keeps its size as amounts change */}
              <Text
                style={{
                  fontSize: 13,
                  color: left < 0 ? theme.errorText : theme.pageTextLight,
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
            </View>
            <PlanActions
              entered={entered}
              hasSuggestions={hasSuggestions}
              isSaving={isSaving}
              onFill={onFill}
              onClear={onClear}
              onSave={onSave}
              isStacked={isNarrow}
            />
          </View>
          {entered === 0 && (
            <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
              <Trans>
                Enter amounts below, or use the suggestions, then choose Move
                into envelopes to finish. Nothing changes until you do.
              </Trans>
            </Text>
          )}
        </PlanCard>
      </View>
    </>
  );
}
