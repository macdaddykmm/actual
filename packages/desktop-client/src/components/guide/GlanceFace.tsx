import React, { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Popover } from '@actual-app/components/popover';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import type { PaceLevel } from './pace';

const faces: Record<PaceLevel, string> = {
  great: '⭐',
  fine: '🙂',
  drifting: '😕',
  'off-track': '😬',
};

type GlanceFaceProps = {
  level: PaceLevel | null;
  /** The category the face is about */
  name: string;
  /** What the popover explains */
  children: ReactNode;
};

/** A face for how something is doing; tap it to hear why */
export function GlanceFace({ level, name, children }: GlanceFaceProps) {
  const { t } = useTranslation();
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  if (!level) {
    return null;
  }

  const levelNames: Record<PaceLevel, string> = {
    great: t('Doing great'),
    fine: t('Doing well enough'),
    drifting: t('Moving off track'),
    'off-track': t('Way off track'),
  };

  return (
    <>
      <Button
        ref={triggerRef}
        variant="bare"
        aria-label={t('{{name}}: {{level}}', {
          name,
          level: levelNames[level],
        })}
        onPress={() => setIsOpen(true)}
        style={{
          width: 32,
          height: 32,
          padding: 0,
          borderRadius: 16,
          fontSize: 18,
          lineHeight: 1,
          justifyContent: 'center',
        }}
      >
        <span aria-hidden>{faces[level]}</span>
      </Button>
      <Popover
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={() => setIsOpen(false)}
        placement="bottom end"
        style={{
          width: 280,
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <View style={{ gap: 4 }}>
          <Text
            style={{ fontSize: 14, fontWeight: 600, color: theme.pageText }}
          >
            {faces[level]} {levelNames[level]}
          </Text>
          <Text style={{ fontSize: 12, color: theme.pageTextLight }}>
            {name}
          </Text>
        </View>
        {children}
      </Popover>
    </>
  );
}
