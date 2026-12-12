import React from 'react';
import type { ReactNode } from 'react';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { PrivacyFilter } from '#components/PrivacyFilter';

export type SummaryTone = 'good' | 'warn' | 'bad' | 'neutral';

export type SummaryFlag = {
  key: string;
  /** Shown big: usually a count */
  value: ReactNode;
  tone: SummaryTone;
  /** Says what the number counts, on hover and to screen readers */
  label: string;
};

type SectionSummaryProps = {
  /** The headline number, such as spent of planned */
  figure?: ReactNode;
  /** How far along, from 0 to 1, drawn as a short meter */
  fraction?: number;
  /** The meter's color */
  tone?: SummaryTone;
  /** Counts that need a look, each with a colored dot */
  flags?: SummaryFlag[];
};

export function toneColor(tone: SummaryTone) {
  switch (tone) {
    case 'good':
      return theme.reportsGreen;
    case 'warn':
      return theme.warningText;
    case 'bad':
      return theme.errorText;
    default:
      return theme.pageTextLight;
  }
}

/**
 * A closed section in a glance: one figure, a meter, and a few colored
 * counts, so the section can stay shut until something wants a look
 */
export function SectionSummary({
  figure,
  fraction,
  tone = 'neutral',
  flags = [],
}: SectionSummaryProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        columnGap: 14,
        rowGap: 6,
      }}
    >
      {figure && (
        <Text
          style={{
            fontSize: 14,
            fontWeight: 500,
            color: theme.pageText,
            whiteSpace: 'nowrap',
            ...styles.tnum,
          }}
        >
          <PrivacyFilter>{figure}</PrivacyFilter>
        </Text>
      )}
      {fraction !== undefined && (
        <View
          // The figure beside it says the same in numbers
          aria-hidden
          style={{
            width: 64,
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
              backgroundColor:
                tone === 'neutral' ? theme.pageTextSubdued : toneColor(tone),
            }}
          />
        </View>
      )}
      {flags.map(flag => (
        <View
          key={flag.key}
          title={flag.label}
          aria-label={flag.label}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
        >
          <View
            aria-hidden
            style={{
              width: 8,
              height: 8,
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
              ...styles.tnum,
            }}
          >
            {flag.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
