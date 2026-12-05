import React, { useId } from 'react';
import type { ReactNode } from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type GuideSectionProps = {
  title: ReactNode;
  /** A short line under the title, such as where in the month we are */
  subtitle?: ReactNode;
  /** Controls at the right of the title, such as the group picker */
  aside?: ReactNode;
  isNarrow: boolean;
  children: ReactNode;
};

/** One "at a glance" area of the Track view */
export function GuideSection({
  title,
  subtitle,
  aside,
  isNarrow,
  children,
}: GuideSectionProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      style={{
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        gap: isNarrow ? 14 : 16,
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
          <h2
            id={headingId}
            style={{
              margin: 0,
              fontSize: isNarrow ? 17 : 18,
              fontWeight: 600,
              color: theme.pageText,
            }}
          >
            {title}
          </h2>
          {subtitle && (
            <Text style={{ fontSize: 13, color: theme.pageTextLight }}>
              {subtitle}
            </Text>
          )}
        </View>
        {aside}
      </View>
      {children}
    </section>
  );
}
