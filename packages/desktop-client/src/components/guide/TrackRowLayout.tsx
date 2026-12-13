import React, { useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';

import { CategoryMonthTransactions } from './CategoryMonthTransactions';
import { PaceLines } from './PaceLines';
import { trackGridColumns } from './trackLayout';

type TrackRowLayoutProps = {
  /** The category, so a click opens its transactions this month */
  categoryId: string;
  name: string;
  /** A quiet line under the name, such as a fund's long-term goal */
  caption?: ReactNode;
  /** The small amounts above the rail */
  figures: ReactNode;
  rail: ReactNode;
  face: ReactNode;
  /** Shown under the transactions while the row is open */
  details?: ReactNode;
  /** Where today falls on the rail, from 0 to 1; 0 hides the line */
  todayFraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
  /** More space around the row, for a chart rather than a bar */
  isRoomy?: boolean;
  isNarrow: boolean;
};

/**
 * One row of a Track panel: the category's name, its amounts over its rail,
 * and a face for how it's doing. Every section's rows share this shape.
 * Clicking it opens the month's transactions underneath.
 */
export function TrackRowLayout({
  categoryId,
  name,
  caption,
  figures,
  rail,
  face,
  details,
  todayFraction,
  scale,
  isRoomy = false,
  isNarrow,
}: TrackRowLayoutProps) {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = {
    role: 'button',
    tabIndex: 0,
    'aria-expanded': isOpen,
    onClick: () => setIsOpen(open => !open),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setIsOpen(open => !open);
      }
    },
  } as const;
  const rowHover = {
    cursor: 'pointer',
    ':hover': { backgroundColor: theme.tableRowBackgroundHover },
  };
  const transactions = isOpen && (
    <>
      <CategoryMonthTransactions
        categoryId={categoryId}
        month={monthUtils.currentMonth()}
        isNarrow={isNarrow}
      />
      {details}
    </>
  );
  const nameText = (
    <View style={{ minWidth: 0, gap: 1 }}>
      <Text
        title={name}
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: theme.pageText,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {name}
      </Text>
      {caption && (
        <Text
          style={{
            fontSize: 11,
            color: theme.pageTextSubdued,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {caption}
        </Text>
      )}
    </View>
  );

  if (isNarrow) {
    return (
      <>
        <View
          {...toggle}
          style={{
            padding: isRoomy ? '14px 14px 18px' : '10px 14px 12px',
            flexShrink: 0,
            gap: isRoomy ? 6 : 4,
            borderTop: `1px solid ${theme.tableBorder}`,
            ...rowHover,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              minHeight: 32,
            }}
          >
            <View style={{ flex: 1, minWidth: 0 }}>{nameText}</View>
            {/* The face explains itself on tap without opening the row */}
            <View onClick={event => event.stopPropagation()}>{face}</View>
          </View>
          {figures}
          <View style={{ position: 'relative', justifyContent: 'center' }}>
            {rail}
            <PaceLines todayFraction={todayFraction} scale={scale} />
          </View>
        </View>
        {transactions}
      </>
    );
  }

  return (
    <>
      <View
        {...toggle}
        style={{
          ...rowHover,
          display: 'grid',
          gridTemplateColumns: trackGridColumns,
          alignItems: 'stretch',
          columnGap: 20,
          minHeight: 48,
          flexShrink: 0,
          paddingInline: 20,
          borderTop: `1px solid ${theme.tableBorder}`,
        }}
      >
        <View style={{ justifyContent: 'center', minWidth: 0 }}>
          {nameText}
        </View>
        <View
          style={{
            position: 'relative',
            justifyContent: 'center',
            gap: isRoomy ? 6 : 4,
            paddingBlock: isRoomy ? 16 : 7,
          }}
        >
          <PaceLines todayFraction={todayFraction} scale={scale} />
          {figures}
          <View style={{ position: 'relative' }}>{rail}</View>
        </View>
        <View
          style={{ justifyContent: 'center', alignItems: 'center' }}
          onClick={event => event.stopPropagation()}
        >
          {face}
        </View>
      </View>
      {transactions}
    </>
  );
}
