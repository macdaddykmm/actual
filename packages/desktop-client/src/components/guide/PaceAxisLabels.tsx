import React, { useRef } from 'react';
import type { ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { IncomeMarks } from './IncomeMarks';
import type { DayScrub, IncomeMark } from './timeline';
import { TodayPill } from './TodayPill';
import { TodayReturn } from './TodayReturn';
import { HEADINGS_HEIGHT, TAG_TOP } from './trackLayout';

type PaceAxisLabelsProps = {
  /** Over the left, center and right amounts of each row; none leaves the
   * strip alone */
  headings?: [ReactNode, ReactNode, ReactNode];
  /** Where the shown day sits on the rails, from 0 to 1; 0 hides the tag */
  todayFraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
  /** Lets the tag be dragged back to an earlier day */
  scrub?: DayScrub;
  incomeMarks?: IncomeMark[];
};

// The tag rides at the top of the strip, income marks along its bottom
const STRIP_HEIGHT = 32;

const headingText = {
  fontSize: 12,
  fontWeight: 600,
  color: theme.pageTextLight,
  whiteSpace: 'nowrap' as const,
};

/**
 * The column headings over the rails, lined up with the amounts in each row,
 * and under them a strip where the "Today" tag slides and income is marked.
 */
export function PaceAxisLabels({
  headings,
  todayFraction,
  scale,
  scrub,
  incomeMarks = [],
}: PaceAxisLabelsProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const showToday = todayFraction > 0 && todayFraction < 1;
  const todayLeft = `${(todayFraction / scale) * 100}%`;
  const hasStrip = showToday || incomeMarks.length > 0;

  return (
    <View ref={trackRef} style={{ flex: 1 }}>
      {headings && (
        <View
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            columnGap: 8,
            alignItems: 'center',
            height: HEADINGS_HEIGHT,
            marginBottom: hasStrip ? 0 : 8,
          }}
        >
          <Text style={{ ...headingText, justifySelf: 'start' }}>
            {headings[0]}
          </Text>
          <Text style={{ ...headingText, justifySelf: 'center' }}>
            {headings[1]}
          </Text>
          <Text style={{ ...headingText, justifySelf: 'end' }}>
            {headings[2]}
          </Text>
        </View>
      )}
      {/* Sections without a time line (savings) have nothing to put here */}
      {hasStrip && (
        <View style={{ position: 'relative', height: STRIP_HEIGHT }}>
          <IncomeMarks marks={incomeMarks} scale={scale} />
          {showToday && (
            // Joins the tag to the line running down through the rows
            <View
              aria-hidden
              style={{
                position: 'absolute',
                left: todayLeft,
                top: TAG_TOP + 10,
                bottom: 0,
                borderLeft: `1.5px solid ${theme.pageTextLight}`,
              }}
            />
          )}
          {scrub && scrub.day !== scrub.today && (
            <TodayReturn scrub={scrub} scale={scale} />
          )}
          {showToday && (
            <TodayPill
              fraction={todayFraction}
              scale={scale}
              scrub={scrub}
              trackRef={trackRef}
            />
          )}
        </View>
      )}
    </View>
  );
}
