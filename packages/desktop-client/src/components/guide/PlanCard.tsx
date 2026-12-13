import React from 'react';
import type { CSSProperties, ReactNode } from 'react';

import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type PlanCardProps = {
  children: ReactNode;
  style?: CSSProperties;
};

/** A bordered panel for planning money */
export function PlanCard({ children, style }: PlanCardProps) {
  return (
    <View
      style={{
        border: `1px solid ${theme.tableBorder}`,
        borderRadius: 6,
        backgroundColor: theme.tableBackground,
        padding: '16px 20px',
        gap: 10,
        flexShrink: 0,
        ...style,
      }}
    >
      {children}
    </View>
  );
}
