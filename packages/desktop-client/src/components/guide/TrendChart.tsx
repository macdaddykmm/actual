import React, { useState } from 'react';
import type { PointerEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { styles } from '@actual-app/components/styles';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import * as monthUtils from '@actual-app/core/shared/months';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useLocale } from '#hooks/useLocale';

import type { SpendingTrend, TrendPoint } from './trend';
import { useGuideMoney } from './useGuideMoney';

const CHART_HEIGHT = 64;
// Room for the line's own thickness and the end dot
const EDGE = 8;

export const TREND_DOTS = '1 5';
export const PLAN_DASHES = '6 4';

export function getTrendColor(trend: Pick<SpendingTrend, 'overBy'>) {
  return trend.overBy > 0 ? theme.errorText : theme.reportsBlue;
}

type TrendChartProps = {
  trend: SpendingTrend;
  plan: number;
  /** Where the shown day falls across the chart, from 0 to 1 */
  todayFraction: number;
  /** The month shown, as yyyy-MM */
  month: string;
  daysInMonth: number;
};

/**
 * A category's spending through the month, adding up day by day, with a
 * dotted line for where it's heading and a dashed one for the plan. Each has
 * its own frame; days fall under the panel's "today" tag.
 */
export function TrendChart({
  trend,
  plan,
  todayFraction,
  month,
  daysInMonth,
}: TrendChartProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const money = useGuideMoney();
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const all = [...trend.spent, ...trend.projection];
  const low = Math.min(0, ...all.map(point => point.amount));
  const high = Math.max(plan, 100, ...all.map(point => point.amount));
  const x = (day: number) => (day <= 0 ? 0 : ((day - 0.5) / daysInMonth) * 100);
  const y = (amount: number) =>
    CHART_HEIGHT -
    EDGE -
    ((amount - low) / (high - low)) * (CHART_HEIGHT - EDGE * 2);
  const path = (points: TrendPoint[]) =>
    points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.day)},${y(p.amount)}`)
      .join(' ');

  const trendColor = getTrendColor(trend);
  const line = {
    fill: 'none',
    vectorEffect: 'non-scaling-stroke' as const,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const dot = (point: TrendPoint, color: string) => (
    <View
      style={{
        position: 'absolute',
        left: `${x(point.day)}%`,
        top: y(point.amount),
        width: 8,
        height: 8,
        margin: -4,
        borderRadius: 4,
        backgroundColor: color,
        boxShadow: `0 0 0 2px ${theme.tableRowHeaderBackground}`,
      }}
    />
  );

  const lastSpent = trend.spent[trend.spent.length - 1];
  const lastProjected = trend.projection[trend.projection.length - 1];
  const isHoverProjected = hoveredDay !== null && hoveredDay > lastSpent.day;
  const hovered =
    hoveredDay === null
      ? undefined
      : (isHoverProjected ? trend.projection : trend.spent).find(
          point => point.day === hoveredDay,
        );

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    // A finger is scrolling, swiping or opening the row
    if (event.pointerType === 'touch') return;
    const box = event.currentTarget.getBoundingClientRect();
    const day = Math.ceil(
      ((event.clientX - box.left) / box.width) * daysInMonth,
    );
    setHoveredDay(Math.max(1, Math.min(day, daysInMonth)));
  };

  return (
    <View
      role="img"
      aria-label={
        plan > 0
          ? t(
              'Spent {{spent}}, heading for {{projected}} by the end of the month against a plan of {{plan}}',
              {
                spent: money(lastSpent.amount),
                projected: money(trend.projected),
                plan: money(plan),
              },
            )
          : t(
              'Spent {{spent}}, heading for {{projected}} by the end of the month',
              {
                spent: money(lastSpent.amount),
                projected: money(trend.projected),
              },
            )
      }
      onPointerMove={onPointerMove}
      onPointerLeave={() => setHoveredDay(null)}
      style={{
        position: 'relative',
        height: CHART_HEIGHT,
        width: '100%',
        borderRadius: 4,
        backgroundColor: theme.tableRowHeaderBackground,
        // A frame that takes no room, so days still line up with the tag
        boxShadow: `inset 0 0 0 1px ${theme.tableBorder}`,
      }}
    >
      {todayFraction > 0 && todayFraction < 1 && (
        <View
          aria-hidden
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${todayFraction * 100}%`,
            borderLeft: `1px solid ${theme.pageTextSubdued}`,
          }}
        />
      )}
      <svg
        aria-hidden
        viewBox={`0 0 100 ${CHART_HEIGHT}`}
        preserveAspectRatio="none"
        width="100%"
        height={CHART_HEIGHT}
        style={{ display: 'block', overflow: 'visible' }}
      >
        {plan > 0 && (
          <path
            d={`M0,${y(plan)} L100,${y(plan)}`}
            {...line}
            strokeLinecap="butt"
            stroke={theme.pageTextLight}
            strokeWidth={1.5}
            strokeDasharray={PLAN_DASHES}
          />
        )}
        <path
          d={`${path(trend.spent)} L${x(lastSpent.day)},${y(0)} Z`}
          fill={theme.reportsBlue}
          fillOpacity={0.1}
        />
        <path
          d={path(trend.projection)}
          {...line}
          stroke={trendColor}
          strokeWidth={2.5}
          strokeDasharray={TREND_DOTS}
        />
        <path
          d={path(trend.spent)}
          {...line}
          stroke={theme.reportsBlue}
          strokeWidth={2}
        />
      </svg>
      {trend.projection.length > 1 && dot(lastProjected, trendColor)}
      {hovered && (
        <>
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${x(hovered.day)}%`,
              borderLeft: `1px solid ${theme.pageTextSubdued}`,
              pointerEvents: 'none',
            }}
          />
          {dot(hovered, isHoverProjected ? trendColor : theme.reportsBlue)}
          <Text
            style={{
              position: 'absolute',
              zIndex: 3,
              top: 2,
              // On whichever side has room
              ...(x(hovered.day) < 50
                ? { left: `calc(${x(hovered.day)}% + 8px)` }
                : { right: `calc(${100 - x(hovered.day)}% + 8px)` }),
              padding: '3px 7px',
              borderRadius: 4,
              border: `1px solid ${theme.tooltipBorder}`,
              backgroundColor: theme.tooltipBackground,
              color: theme.tooltipText,
              fontSize: 11,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              ...styles.tnum,
            }}
          >
            <PrivacyFilter>
              <FinancialText style={{ fontWeight: 600 }}>
                {money(hovered.amount)}
              </FinancialText>
            </PrivacyFilter>{' '}
            {isHoverProjected ? <Trans>projected</Trans> : <Trans>spent</Trans>}
            {' · '}
            {monthUtils.format(
              `${month}-${String(hovered.day).padStart(2, '0')}`,
              'MMM d',
              locale,
            )}
          </Text>
        </>
      )}
    </View>
  );
}
