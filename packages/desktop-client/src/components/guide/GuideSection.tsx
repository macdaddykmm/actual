import React, { useId, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '@actual-app/components/button';
import {
  SvgCheveronDown,
  SvgCheveronRight,
} from '@actual-app/components/icons/v1';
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
  /**
   * Makes the section open and close, starting closed; this stands in for
   * the contents while closed
   */
  summary?: SectionSummaryData;
  isCollapsible?: boolean;
  isNarrow: boolean;
  children: ReactNode;
};

// Stretches the title's button over its whole header, so a tap anywhere
// there opens or closes the section
const toggleClassName = css({
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: 6,
    cursor: 'pointer',
  },
});

// A hairline between sections, none above the first
const sectionClassName = css({
  borderTop: `1px solid ${theme.tableBorder}`,
  '&:first-of-type': { borderTop: 0 },
});

/** One area of the Track view, such as flexible spending */
export function GuideSection({
  title,
  subtitle,
  aside,
  summary,
  isCollapsible = summary !== undefined,
  isNarrow,
  children,
}: GuideSectionProps) {
  const headingId = useId();
  const contentId = useId();
  const [isOpen, setIsOpen] = useState(!isCollapsible);
  const Chevron = isOpen ? SvgCheveronDown : SvgCheveronRight;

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
      {isCollapsible ? (
        <Button
          variant="bare"
          aria-expanded={isOpen}
          aria-controls={contentId}
          onPress={() => setIsOpen(open => !open)}
          className={toggleClassName}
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
          <Chevron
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

  const header =
    !isOpen && summary ? (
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
          {isOpen && subtitle && (
            <Text
              style={{
                fontSize: 13,
                color: theme.pageTextLight,
                paddingLeft: isCollapsible ? 19 : 0,
              }}
            >
              {subtitle}
            </Text>
          )}
        </View>
        {isOpen && aside && (
          // Above the stretched toggle, so it gets its own taps
          <View style={{ position: 'relative', zIndex: 1, flexShrink: 0 }}>
            {aside}
          </View>
        )}
      </View>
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
        paddingBottom: isOpen ? (isNarrow ? 28 : 36) : 6,
        gap: isNarrow ? 14 : 16,
      }}
    >
      <View
        className={
          isCollapsible
            ? css({
                position: 'relative',
                borderRadius: 6,
                '&:hover': { backgroundColor: theme.tableRowBackgroundHover },
              })
            : undefined
        }
        style={{
          padding: isNarrow ? '12px 8px' : '12px 10px',
          margin: isNarrow ? '0 -8px' : '0 -10px',
        }}
      >
        {header}
      </View>
      {isOpen && (
        <View id={contentId} style={{ gap: isNarrow ? 14 : 16, flexShrink: 0 }}>
          {children}
        </View>
      )}
    </section>
  );
}
