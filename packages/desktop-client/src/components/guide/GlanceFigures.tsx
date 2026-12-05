import React from 'react';
import type { ReactNode } from 'react';

import { View } from '@actual-app/components/view';

type GlanceFigure = {
  content: ReactNode;
  title: string;
};

type GlanceFiguresProps = {
  left: GlanceFigure;
  center: GlanceFigure;
  right: GlanceFigure;
  /** The surface behind the text, so the today line passes beneath it */
  background: string;
};

/** Three small amounts above a rail, under the panel's three headings */
export function GlanceFigures({
  left,
  center,
  right,
  background,
}: GlanceFiguresProps) {
  const figure = {
    position: 'relative' as const,
    zIndex: 2,
    flexDirection: 'row' as const,
    alignItems: 'center',
    gap: 4,
    paddingInline: 3,
    backgroundColor: background,
    fontSize: 11,
    lineHeight: '14px',
    whiteSpace: 'nowrap' as const,
  };

  return (
    <View
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        columnGap: 8,
        marginInline: -3,
      }}
    >
      <View style={{ ...figure, justifySelf: 'start' }} title={left.title}>
        {left.content}
      </View>
      <View style={{ ...figure, justifySelf: 'center' }} title={center.title}>
        {center.content}
      </View>
      <View style={{ ...figure, justifySelf: 'end' }} title={right.title}>
        {right.content}
      </View>
    </View>
  );
}
