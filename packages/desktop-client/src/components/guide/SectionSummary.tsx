import React from 'react';
import type { ReactNode } from 'react';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PrivacyFilter } from '#components/PrivacyFilter';

export type SummaryTone = 'neutral' | 'warn' | 'bad';

export type SummaryFlag = {
  key: string;
  count: number;
  /** Shown in place of the count, such as an amount of money */
  shown?: string;
  tone: SummaryTone;
  /** One word after the count, such as "over" */
  word: string;
  /** Says in full what the count is, on hover and to screen readers */
  label: string;
};

/** What a closed section shows in place of its contents */
export type SectionSummaryData = {
  /** The headline amount, such as spent so far */
  value: ReactNode;
  /** What the amount is out of, such as the plan */
  total?: ReactNode;
  /** How far along, from 0 to 1, drawn as a bar */
  fraction?: number;
  /**
   * Things that want a look, or a plain count in a neutral tone; counts of
   * zero are left out
   */
  flags?: SummaryFlag[];
};

type SectionSummaryProps = SectionSummaryData & {
  /** The section's heading, which opens it */
  heading: ReactNode;
  isNarrow: boolean;
};

export function toneColor(tone: SummaryTone | 'good') {
  switch (tone) {
    case 'neutral':
      return theme.pageTextLight;
    case 'warn':
      return theme.warningText;
    case 'bad':
      return theme.errorText;
    default:
      return theme.reportsGreen;
  }
}

/**
 * A closed section: heading, bar, amount and anything needing a look, laid
 * out on the same columns in every section so closed sections line up
 */
export function SectionSummary({
  heading,
  value,
  total,
  fraction,
  flags = [],
  isNarrow,
}: SectionSummaryProps) {
  const shown = flags.filter(flag => flag.count > 0);
  const tone = shown.some(flag => flag.tone === 'bad')
    ? 'bad'
    : shown.some(flag => flag.tone === 'warn')
      ? 'warn'
      : 'good';

  const figure = (
    <Text
      style={{
        fontSize: 14,
        whiteSpace: 'nowrap',
        textAlign: 'right',
        ...styles.tnum,
      }}
    >
      <PrivacyFilter>
        <span style={{ fontWeight: 600, color: theme.pageText }}>{value}</span>
        {total !== undefined && (
          <span style={{ color: theme.pageTextLight }}> / {total}</span>
        )}
      </PrivacyFilter>
    </Text>
  );

  const bar =
    fraction === undefined ? (
      <View />
    ) : (
      <View
        // The amount beside it says the same in numbers
        aria-hidden
        style={{
          height: 6,
          borderRadius: 3,
          // Visible on both the page and a card, in light and dark
          backgroundColor: `color-mix(in srgb, ${theme.pageTextLight} 22%, transparent)`,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            width: `${Math.max(0, Math.min(1, fraction)) * 100}%`,
            height: '100%',
            borderRadius: 3,
            backgroundColor: toneColor(tone),
          }}
        />
      </View>
    );

  const flagList = (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: isNarrow ? 'flex-start' : 'flex-end',
        columnGap: 12,
        rowGap: 4,
      }}
    >
      {shown.map(flag => (
        <View
          key={flag.key}
          title={flag.label}
          aria-label={flag.label}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
        >
          <View
            aria-hidden
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: toneColor(flag.tone),
            }}
          />
          <Text
            aria-hidden
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: toneColor(flag.tone),
              whiteSpace: 'nowrap',
              ...styles.tnum,
            }}
          >
            <PrivacyFilter>{flag.shown ?? flag.count}</PrivacyFilter>{' '}
            {flag.word}
          </Text>
        </View>
      ))}
    </View>
  );

  if (isNarrow) {
    return (
      <View style={{ gap: 8 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          {heading}
          {figure}
        </View>
        {fraction !== undefined && bar}
        {shown.length > 0 && flagList}
      </View>
    );
  }

  return (
    <View
      style={{
        display: 'grid',
        gridTemplateColumns: '230px minmax(0, 1fr) 210px 170px',
        alignItems: 'center',
        columnGap: 24,
      }}
    >
      {heading}
      {bar}
      {figure}
      {flagList}
    </View>
  );
}
