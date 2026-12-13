import React, { useId } from 'react';
import type { ReactNode } from 'react';

import { Button } from '@actual-app/components/button';
import { SvgCheveronRight } from '@actual-app/components/icons/v1';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import { css } from '@emotion/css';

import { SectionSummary } from './SectionSummary';
import type { SectionSummaryData } from './SectionSummary';

type GuideSectionProps = {
  title: ReactNode;
  /** A short line under the title, such as where in the month we are */
  subtitle?: ReactNode;
  /** Controls at the right of the title, such as the group picker */
  aside?: ReactNode;
  /** The section in one line, for the overview */
  summary: SectionSummaryData;
  /** Shows only the summary line, which calls this when pressed */
  onOpen?: () => void;
  isNarrow: boolean;
  children: ReactNode;
};

// Stretches the title's button over the whole line, so a tap anywhere on it
// opens the section
const openClassName = css({
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: 6,
    cursor: 'pointer',
  },
});

const lineClassName = css({
  position: 'relative',
  borderRadius: 6,
  '&:hover': { backgroundColor: theme.tableRowBackgroundHover },
});

// A hairline between sections, none above the first
const sectionClassName = css({
  borderTop: `1px solid ${theme.tableBorder}`,
  '&:first-of-type': { borderTop: 0 },
});

/**
 * One part of the month, such as flexible spending: in full on its own tab,
 * or as a line on the overview that opens it
 */
export function GuideSection({
  title,
  subtitle,
  aside,
  summary,
  onOpen,
  isNarrow,
  children,
}: GuideSectionProps) {
  const headingId = useId();

  const heading = (
    <h2
      id={headingId}
      style={{
        margin: 0,
        minWidth: 0,
        fontSize: isNarrow ? 16 : 17,
        fontWeight: 600,
        color: theme.pageText,
      }}
    >
      {onOpen ? (
        <Button
          variant="bare"
          onPress={onOpen}
          className={openClassName}
          style={{
            padding: 0,
            gap: 8,
            fontSize: 'inherit',
            fontWeight: 'inherit',
            color: 'inherit',
            justifyContent: 'flex-start',
            textAlign: 'left',
            backgroundColor: 'transparent',
          }}
        >
          <SvgCheveronRight
            aria-hidden
            width={11}
            height={11}
            style={{ flexShrink: 0, color: theme.pageTextLight }}
          />
          {title}
        </Button>
      ) : (
        title
      )}
    </h2>
  );

  return (
    <section
      aria-labelledby={headingId}
      className={sectionClassName}
      style={{
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        paddingTop: 6,
        paddingBottom: onOpen ? 6 : isNarrow ? 28 : 36,
        gap: isNarrow ? 14 : 16,
      }}
    >
      <View
        className={onOpen ? lineClassName : undefined}
        style={{
          padding: isNarrow ? '12px 8px' : '12px 10px',
          margin: isNarrow ? '0 -8px' : '0 -10px',
        }}
      >
        {onOpen ? (
          <SectionSummary heading={heading} isNarrow={isNarrow} {...summary} />
        ) : (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <View style={{ gap: 2, minWidth: 0 }}>
              {heading}
              {subtitle && (
                <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
                  {subtitle}
                </Text>
              )}
            </View>
            {aside && <View style={{ flexShrink: 0 }}>{aside}</View>}
          </View>
        )}
      </View>
      {!onOpen && (
        <View style={{ gap: isNarrow ? 14 : 16, flexShrink: 0 }}>
          {children}
        </View>
      )}
    </section>
  );
}
