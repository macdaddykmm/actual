import React, { useState } from 'react';
import type { KeyboardEvent, PointerEvent, RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import * as monthUtils from '@actual-app/core/shared/months';

import { useLocale } from '#hooks/useLocale';

import type { DayScrub } from './timeline';
import { TAG_TOP } from './trackLayout';

type TodayPillProps = {
  /** Where the shown day falls on the month, from 0 to 1 */
  fraction: number;
  /** How far past the plan the shared scale reaches (1 = the plan) */
  scale: number;
  /** Lets the tag be dragged back through the month */
  scrub?: DayScrub;
  /** The rail area the tag slides along */
  trackRef: RefObject<HTMLDivElement | null>;
};

/**
 * The "today" tag over a panel's rails. Drag it (or use the arrow keys) back
 * to see the month as it stood on an earlier day, or ahead to see it
 * projected.
 */
export function TodayPill({
  fraction,
  scale,
  scrub,
  trackRef,
}: TodayPillProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const [isDragging, setIsDragging] = useState(false);

  const isOtherDay = scrub !== undefined && scrub.day !== scrub.today;
  const label = isOtherDay
    ? monthUtils.format(
        `${scrub.month}-${String(scrub.day).padStart(2, '0')}`,
        'MMM d',
        locale,
      )
    : t('Today');

  const moveTo = (day: number) => {
    if (!scrub) return;
    const next = Math.max(1, Math.min(Math.round(day), scrub.daysInMonth));
    if (next !== scrub.day) scrub.onDayChange(next);
  };
  const dayAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!scrub || !rect || rect.width === 0) return scrub?.day ?? 1;
    // Each day's middle sits at (day - 0.5) / daysInMonth along the rail
    return (
      ((clientX - rect.left) / rect.width) * scale * scrub.daysInMonth + 0.5
    );
  };

  const onPointerDown = (event: PointerEvent<HTMLSpanElement>) => {
    if (!scrub) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (isDragging) moveTo(dayAt(event.clientX));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (!scrub) return;
    const steps: Record<string, number> = {
      ArrowLeft: scrub.day - 1,
      ArrowDown: scrub.day - 1,
      ArrowRight: scrub.day + 1,
      ArrowUp: scrub.day + 1,
      Home: 1,
      End: scrub.daysInMonth,
    };
    if (event.key in steps) {
      event.preventDefault();
      moveTo(steps[event.key]);
    }
  };

  return (
    <Text
      {...(scrub && {
        role: 'slider',
        tabIndex: 0,
        'aria-label': t('Day shown'),
        'aria-valuemin': 1,
        'aria-valuemax': scrub.daysInMonth,
        'aria-valuenow': scrub.day,
        'aria-valuetext': label,
        title: t(
          'Drag to see another day: back to how it was, ahead to how it could go',
        ),
        onPointerDown,
        onPointerMove,
        onPointerUp: () => setIsDragging(false),
        onPointerCancel: () => setIsDragging(false),
        onKeyDown,
      })}
      style={{
        position: 'absolute',
        top: TAG_TOP,
        left: `${(fraction / scale) * 100}%`,
        transform: 'translateX(-50%)',
        padding: '1px 6px',
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 600,
        color: theme.buttonPrimaryText,
        backgroundColor: theme.buttonPrimaryBackground,
        boxShadow: `0 0 0 4px ${theme.tableBackground}`,
        whiteSpace: 'nowrap',
        zIndex: 3,
        ...(scrub && {
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none',
          outlineOffset: 3,
        }),
      }}
    >
      {label}
    </Text>
  );
}
