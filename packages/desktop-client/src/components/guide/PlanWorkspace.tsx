import React, { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import { send } from '@actual-app/core/platform/client/connection';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import * as monthUtils from '@actual-app/core/shared/months';
import {
  currencyToInteger,
  integerToCurrency,
} from '@actual-app/core/shared/util';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { useSyncedPref } from '#hooks/useSyncedPref';

import { GlancePlaceholder } from './GlancePlaceholder';
import { MoneyToPlan } from './MoneyToPlan';
import { PlanCheckBack } from './PlanCheckBack';
import { PlanFinish } from './PlanFinish';
import { takePlanSection } from './planFocus';
import { getPlanNeeds, PLAN_TIER_ORDER, planGap } from './planning';
import type { PlanTierId } from './planning';
import { PlanTier } from './PlanTier';
import { ProportionalToggle } from './ProportionalToggle';
import { RestCategoryPicker } from './RestCategoryPicker';
import { TrackMessage } from './TrackMessage';
import { UnmatchedPayments } from './UnmatchedPayments';
import { usePaymentText } from './usePaymentText';
import { useSectionGroups } from './useSectionGroups';

type PlanWorkspaceProps = {
  track: GuideTrack;
  isNarrow: boolean;
};

/**
 * Plan the money that's ready to budget: what's on hand up top, then every
 * envelope that needs money, most urgent first, each with a suggestion
 * and room for your own amount
 */
export function PlanWorkspace({ track, isNarrow }: PlanWorkspaceProps) {
  const { day } = usePaymentText();
  const allGroups = track.groups.map(group => ({
    id: group.id,
    name: group.name,
  }));
  const [flexible] = useSectionGroups('flexible', allGroups);
  const [savings] = useSectionGroups('savings', allGroups);
  const [values, setValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  // Rows set aside for now; the suggestions pass their share to the rest
  const [skipped, setSkipped] = useState<string[]>([]);
  // Plan walks through one step at a time: all start closed, and finishing
  // one opens the next
  const [openStep, setOpenStep] = useState<PlanTierId | null>(null);
  const [doneSteps, setDoneSteps] = useState<PlanTierId[]>([]);

  // Track mode can send you straight to the bills without a category
  const unplacedRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (takePlanSection() === 'unplaced-bills') {
      unplacedRef.current?.scrollIntoView({ block: 'start' });
    }
  }, []);

  const next = track.income.next;
  const nextIncomeDate =
    next && monthUtils.monthFromDate(next.date) === track.month
      ? next.date
      : null;
  // Savings ask for this paycheck's share of the month: what's on hand as a
  // part of all the month's income, received and still expected
  const [proportionalPref, setProportionalPref] = useSyncedPref(
    'guide.proportionalSavings',
  );
  const isProportional = proportionalPref !== 'false';
  const monthIncome = (track.incomeMoments ?? []).reduce(
    (total, moment) => total + moment.amount,
    0,
  );
  const savingsShare =
    isProportional && monthIncome > 0
      ? Math.min(1, Math.max(0, track.income.toBudget) / monthIncome)
      : null;
  const sharePercent = Math.round((savingsShare ?? 1) * 100);

  const allNeeds = getPlanNeeds({
    groups: track.groups,
    sections: { flexible, savings },
    available: track.income.toBudget,
    today: monthUtils.currentDay(),
    nextIncomeDate,
    month: track.month,
    skipped,
    savingsShare,
  });

  // The rest of the month lists only the envelopes picked for it, unless
  // all are shown; the rest come last, so hiding them moves no suggestions
  const [restPref, setRestPref] = useSyncedPref('guide.restCategories');
  const [showAllRestPref, setShowAllRestPref] =
    useSyncedPref('guide.showAllRest');
  const showAllRest = showAllRestPref === 'true';
  const restCategories = parseIds(restPref);
  const restNeeds = allNeeds.filter(need => need.tier === 'rest');
  const isListed = (categoryId: string) =>
    showAllRest || restCategories.includes(categoryId);
  const needs = allNeeds.filter(
    need => need.tier !== 'rest' || isListed(need.categoryId),
  );
  const unlistedRest = restNeeds
    .filter(need => !isListed(need.categoryId))
    .map(need => ({ id: need.categoryId, name: need.name }));
  const setRestCategories = (ids: string[]) => setRestPref(JSON.stringify(ids));

  const amountOf = (key: string) => currencyToInteger(values[key] ?? '') ?? 0;
  const entered = needs.reduce((total, need) => total + amountOf(need.key), 0);
  const hasSuggestions = needs.some(need => need.suggested > 0);

  const setAmount = (key: string, amount: number) =>
    setValues(current => ({ ...current, [key]: integerToCurrency(amount) }));

  const save = async () => {
    const byCategory = new Map<string, number>();
    for (const need of needs) {
      const amount = amountOf(need.key);
      if (amount !== 0) {
        byCategory.set(
          need.categoryId,
          (byCategory.get(need.categoryId) ?? 0) + amount,
        );
      }
    }
    const budgeted = new Map(
      track.groups
        .flatMap(group => group.categories)
        .map(category => [category.id, category.budgeted]),
    );
    setIsSaving(true);
    try {
      for (const [category, amount] of byCategory) {
        await send('budget/budget-amount', {
          month: track.month,
          category,
          amount: (budgeted.get(category) ?? 0) + amount,
        });
      }
      setValues({});
    } finally {
      setIsSaving(false);
    }
  };

  const until = nextIncomeDate ? day(nextIncomeDate) : null;
  const tiers: Record<PlanTierId, { title: ReactNode; subtitle: ReactNode }> = {
    overspent: {
      title: <Trans>Cover overspending</Trans>,
      subtitle: <Trans>Envelopes already spent past what they hold</Trans>,
    },
    bills: {
      title: until ? (
        <Trans>Bills due before {{ until } as TransObjectLiteral}</Trans>
      ) : (
        <Trans>Bills still due this month</Trans>
      ),
      subtitle: (
        <Trans>Scheduled payments the envelope has to hold in time</Trans>
      ),
    },
    spending: {
      title: until ? (
        <Trans>Spending until {{ until } as TransObjectLiteral}</Trans>
      ) : (
        <Trans>Spending for the rest of the month</Trans>
      ),
      subtitle: (
        <Trans>
          Variable spending, a week at a time, to last until the next income
        </Trans>
      ),
    },
    savings: {
      title: <Trans>Savings this month</Trans>,
      subtitle:
        savingsShare === null ? (
          <Trans>This month's share toward your funds</Trans>
        ) : (
          <Trans>
            This paycheck's part of each fund's month: what you have is{' '}
            {{ sharePercent } as TransObjectLiteral}% of the month's income
          </Trans>
        ),
    },
    rest: {
      title: <Trans>The rest of the month</Trans>,
      subtitle: (
        <Trans>What the plan still sets aside once the above is covered</Trans>
      ),
    },
  };

  const isAllPlanned = track.income.toBudget <= 0 && entered === 0;

  // The steps shown, in order: a tier with nothing in it is left out, except
  // the rest of the month on wide screens, which offers to add envelopes
  const steps = PLAN_TIER_ORDER.filter(tier => {
    const hasNeeds = needs.some(need => need.tier === tier);
    const showsEmpty = tier === 'rest' && restNeeds.length > 0 && !isNarrow;
    return hasNeeds || showsEmpty;
  });
  const nextStep = steps.find(tier => !doneSteps.includes(tier)) ?? null;

  return (
    <View
      style={{
        flexShrink: 0,
        gap: planGap(isNarrow),
        maxWidth: 1120,
        paddingTop: isNarrow ? 12 : 20,
        paddingBottom: isNarrow ? 120 : 40,
      }}
    >
      {!isNarrow && (
        <GlancePlaceholder title={<Trans>Monthly objectives</Trans>}>
          <Trans>
            A reminder of what you're working toward this month, kept at the top
            of every plan.
          </Trans>
        </GlancePlaceholder>
      )}
      {isAllPlanned ? (
        <PlanCheckBack track={track} />
      ) : (
        <MoneyToPlan
          track={track}
          entered={entered}
          hasSuggestions={hasSuggestions}
          canStartOver={entered !== 0 || skipped.length > 0}
          isSaving={isSaving}
          onFill={() =>
            setValues(
              Object.fromEntries(
                needs
                  .filter(need => need.suggested > 0)
                  .map(need => [need.key, integerToCurrency(need.suggested)]),
              ),
            )
          }
          onClear={() => {
            // Start over: nothing entered and nothing skipped
            setValues({});
            setSkipped([]);
            setOpenStep(null);
            setDoneSteps([]);
          }}
          onSave={() => void save()}
          isNarrow={isNarrow}
        />
      )}
      {isAllPlanned && needs.length > 0 && (
        <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
          <Trans>What's still needed below waits for the next income.</Trans>
        </Text>
      )}
      {!isNarrow && track.unmatchedPayments.length > 0 && (
        <View
          ref={unplacedRef}
          // Clear of the pinned Ready to budget bar
          style={{ scrollMarginTop: 72, flexShrink: 0 }}
        >
          <UnmatchedPayments
            payments={track.unmatchedPayments}
            isNarrow={isNarrow}
          />
        </View>
      )}
      {allNeeds.length === 0 ? (
        <TrackMessage>
          <Trans>Every envelope holds what this month's plan asks of it.</Trans>
        </TrackMessage>
      ) : (
        steps.map((tier, index) => {
          const tierNeeds = needs.filter(need => need.tier === tier);
          const isRest = tier === 'rest';
          const following = steps[index + 1];
          return (
            <PlanTier
              key={tier}
              step={index + 1}
              isOpen={openStep === tier}
              isDone={doneSteps.includes(tier)}
              isNext={openStep === null && nextStep === tier}
              onToggle={() =>
                setOpenStep(current => (current === tier ? null : tier))
              }
              onDone={() => {
                setDoneSteps(current =>
                  current.includes(tier) ? current : [...current, tier],
                );
                setOpenStep(
                  following && !doneSteps.includes(following)
                    ? following
                    : null,
                );
              }}
              nextTitle={following && tiers[following].title}
              title={tiers[tier].title}
              subtitle={tiers[tier].subtitle}
              aside={
                tier === 'savings' ? (
                  <ProportionalToggle
                    isOn={!isProportional}
                    onToggle={isOn =>
                      setProportionalPref(isOn ? 'false' : 'true')
                    }
                  />
                ) : (
                  isRest && (
                    <RestCategoryPicker
                      hidden={unlistedRest}
                      showAll={showAllRest}
                      onShowAll={isOn =>
                        setShowAllRestPref(isOn ? 'true' : 'false')
                      }
                      onAdd={id => setRestCategories([...restCategories, id])}
                      isNarrow={isNarrow}
                    />
                  )
                )
              }
              onRemove={
                isRest && !showAllRest && !isNarrow
                  ? need => {
                      setRestCategories(
                        restCategories.filter(id => id !== need.categoryId),
                      );
                      // What was typed for it goes with it
                      setValues(current =>
                        Object.fromEntries(
                          Object.entries(current).filter(
                            ([k]) => k !== need.key,
                          ),
                        ),
                      );
                    }
                  : undefined
              }
              emptyText={
                isRest && (
                  <Trans>
                    No categories listed. Add the ones you want to plan here, or
                    show all.
                  </Trans>
                )
              }
              needs={tierNeeds}
              values={values}
              onChange={(key, value) =>
                setValues(current => ({ ...current, [key]: value }))
              }
              onUseAmount={setAmount}
              onSkip={(key, isSkipped) => {
                setSkipped(current =>
                  isSkipped
                    ? [...current, key]
                    : current.filter(k => k !== key),
                );
                // A skipped row keeps nothing typed in it
                if (isSkipped) {
                  setValues(current =>
                    Object.fromEntries(
                      Object.entries(current).filter(([k]) => k !== key),
                    ),
                  );
                }
              }}
              isNarrow={isNarrow}
            />
          );
        })
      )}
      {/* Phones finish from the pinned bar */}
      {!isAllPlanned && needs.length > 0 && !isNarrow && (
        <PlanFinish
          entered={entered}
          available={track.income.toBudget}
          isSaving={isSaving}
          onSave={() => void save()}
          isNarrow={isNarrow}
        />
      )}
    </View>
  );
}

/** A saved list of ids, read leniently: anything unreadable is no list */
function parseIds(value: string | undefined): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}
