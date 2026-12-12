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

type GuideSectionProps = {
  title: ReactNode;
  /** A short line under the title, such as where in the month we are */
  subtitle?: ReactNode;
  /** Controls at the right of the title, such as the group picker */
  aside?: ReactNode;
  /**
   * Makes the section open and close from its title, starting closed; this
   * stands in for the contents while closed
   */
  summary?: ReactNode;
  isCollapsible?: boolean;
  isNarrow: boolean;
  children: ReactNode;
};

/** One "at a glance" area of the Track view */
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
        fontSize: isNarrow ? 17 : 18,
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
          style={{
            padding: 0,
            gap: 8,
            fontSize: 'inherit',
            fontWeight: 'inherit',
            color: 'inherit',
            justifyContent: 'flex-start',
            backgroundColor: 'transparent',
          }}
        >
          <Chevron
            aria-hidden
            width={12}
            height={12}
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
      style={{
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        gap: isOpen ? (isNarrow ? 14 : 16) : 6,
      }}
    >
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
            <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
              {subtitle}
            </Text>
          )}
        </View>
        {isOpen && aside}
      </View>
      {isOpen ? (
        <View id={contentId} style={{ gap: isNarrow ? 14 : 16, flexShrink: 0 }}>
          {children}
        </View>
      ) : (
        summary && (
          // Lined up under the title, past the chevron
          <View id={contentId} style={{ paddingLeft: 20 }}>
            {summary}
          </View>
        )
      )}
    </section>
  );
}
