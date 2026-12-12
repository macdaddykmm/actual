import React from 'react';
import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import {
  SvgCheckmark,
  SvgCheveronDown,
  SvgCheveronRight,
} from '@actual-app/components/icons/v1';
import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import { currencyToInteger } from '@actual-app/core/shared/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { PlanNeedRow } from './PlanNeedRow';
import type { PlanNeed } from './planning';
import { PLAN_ROW_COLUMNS } from './planning';
import { useGuideMoney } from './useGuideMoney';

type PlanTierProps = {
  title: ReactNode;
  subtitle: ReactNode;
  /** Controls at the right of the title */
  aside?: ReactNode;
  needs: PlanNeed[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onUseAmount: (key: string, amount: number) => void;
  onSkip: (key: string, isSkipped: boolean) => void;
  /** Take a row off the list, where the list is chosen by hand */
  onRemove?: (need: PlanNeed) => void;
  /** Said in place of the rows when there are none */
  emptyText?: ReactNode;
  /** The step's place in the plan, from 1 */
  step: number;
  /** Showing its envelopes; otherwise only the header */
  isOpen: boolean;
  /** Marked done on the way through the plan */
  isDone: boolean;
  /** The step to take next, offered with a Start button while closed */
  isNext: boolean;
  onToggle: () => void;
  /** Close this step and open the one after it */
  onDone: () => void;
  /** The title of the step after this one; none for the last */
  nextTitle?: ReactNode;
  isNarrow: boolean;
};

const columnText = {
  fontSize: 12,
  fontWeight: 600,
  color: theme.pageTextLight,
};

/** One step of the plan, in priority order: its envelopes and their needs */
export function PlanTier({
  title,
  subtitle,
  aside,
  needs,
  values,
  onChange,
  onUseAmount,
  onSkip,
  onRemove,
  emptyText,
  step,
  isOpen,
  isDone,
  isNext,
  onToggle,
  onDone,
  nextTitle,
  isNarrow,
}: PlanTierProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const suggested = needs.reduce((total, need) => total + need.suggested, 0);
  const entered = needs.reduce(
    (total, need) => total + (currencyToInteger(values[need.key] ?? '') ?? 0),
    0,
  );
  const count = needs.length;
  const Chevron = isOpen ? SvgCheveronDown : SvgCheveronRight;

  // What a closed step holds, in a few words
  const amount = (value: number) => (
    <PrivacyFilter>
      <FinancialText>{money(value)}</FinancialText>
    </PrivacyFilter>
  );
  const envelopes = t('{{count}} envelopes', { count });
  let summary: ReactNode = envelopes;
  if (entered !== 0) {
    summary = (
      <>
        {amount(entered)} <Trans>to move in</Trans>
      </>
    );
  } else if (suggested > 0) {
    summary = (
      <>
        {envelopes} · {amount(suggested)} <Trans>suggested</Trans>
      </>
    );
  }

  return (
    <View
      style={{
        flexShrink: 0,
        border: `1px solid ${isOpen ? theme.tableBorderSelected : theme.tableBorder}`,
        borderRadius: 8,
        backgroundColor: theme.tableBackground,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          padding: isNarrow ? '10px 12px' : '12px 16px',
        }}
      >
        <Button
          variant="bare"
          aria-expanded={isOpen}
          onPress={onToggle}
          style={{
            flex: 1,
            minWidth: 0,
            justifyContent: 'flex-start',
            gap: 12,
            padding: 0,
            textAlign: 'left',
            backgroundColor: 'transparent',
          }}
        >
          <View
            aria-hidden
            style={{
              width: 24,
              height: 24,
              flexShrink: 0,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 600,
              ...styles.tnum,
              ...(isDone
                ? {
                    backgroundColor: theme.reportsGreen,
                    color: theme.tableBackground,
                  }
                : isOpen || isNext
                  ? {
                      backgroundColor: theme.buttonPrimaryBackground,
                      color: theme.buttonPrimaryText,
                    }
                  : {
                      border: `1.5px solid ${theme.tableBorder}`,
                      color: theme.pageTextLight,
                    }),
            }}
          >
            {isDone ? <SvgCheckmark width={10} height={10} /> : step}
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text
              style={{
                fontSize: isNarrow ? 15 : 16,
                fontWeight: 600,
                color: isDone && !isOpen ? theme.pageTextLight : theme.pageText,
              }}
            >
              {title}
            </Text>
            <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
              {isOpen && !isNarrow ? subtitle : summary}
            </Text>
          </View>
          <Chevron
            aria-hidden
            width={12}
            height={12}
            style={{ flexShrink: 0, color: theme.pageTextLight }}
          />
        </Button>
        {isOpen && !isNarrow && aside}
        {isNext && !isOpen && (
          <Button variant="primary" onPress={onToggle}>
            <Trans>Start</Trans>
          </Button>
        )}
      </View>
      {isOpen && (
        <View
          style={{
            borderTop: `1px solid ${theme.tableBorder}`,
          }}
        >
          {!isNarrow && needs.length > 0 && (
            <View
              style={{
                display: 'grid',
                gridTemplateColumns: PLAN_ROW_COLUMNS,
                columnGap: 16,
                padding: '8px 20px',
              }}
            >
              <Text style={columnText}>
                <Trans>Envelope</Trans>
              </Text>
              <Text style={{ ...columnText, textAlign: 'right' }}>
                <Trans>Holds now</Trans>
              </Text>
              <Text style={{ ...columnText, textAlign: 'right' }}>
                <Trans>Spent of plan</Trans>
              </Text>
              <Text style={{ ...columnText, textAlign: 'right' }}>
                <Trans>Suggested</Trans>
              </Text>
              <Text style={{ ...columnText, textAlign: 'right' }}>
                <Trans>Move in</Trans>
              </Text>
            </View>
          )}
          {needs.map(need => (
            <PlanNeedRow
              key={need.key}
              need={need}
              value={values[need.key] ?? ''}
              onChange={value => onChange(need.key, value)}
              onUseAmount={amount => onUseAmount(need.key, amount)}
              onSkip={isSkipped => onSkip(need.key, isSkipped)}
              onRemove={onRemove && (() => onRemove(need))}
              isNarrow={isNarrow}
            />
          ))}
          {needs.length === 0 && emptyText && (
            <Text
              style={{
                padding: isNarrow ? '12px 14px' : '14px 20px',
                fontSize: 13,
                color: theme.pageTextLight,
              }}
            >
              {emptyText}
            </Text>
          )}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              padding: isNarrow ? '10px 12px' : '12px 20px',
              borderTop: `1px solid ${theme.tableBorder}`,
            }}
          >
            <Button variant="primary" onPress={onDone}>
              {nextTitle ? (
                <>
                  <Trans>Next:</Trans> {nextTitle}
                </>
              ) : (
                <Trans>Done</Trans>
              )}
            </Button>
          </View>
        </View>
      )}
    </View>
  );
}
