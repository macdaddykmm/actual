import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';

import { useResponsive } from '@actual-app/components/hooks/useResponsive';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import { css, keyframes } from '@emotion/css';

import { MobilePageHeader, Page, PageHeader } from '#components/Page';
import { useFeatureFlag } from '#hooks/useFeatureFlag';
import { useLocalPref } from '#hooks/useLocalPref';

import { GuideModeSwitch, NARROW_MODE_BAR_HEIGHT } from './GuideModeSwitch';
import type { GuideMode } from './GuideModeSwitch';
import { PlanView } from './PlanView';
import { ReviewView } from './ReviewView';
import { TrackView } from './TrackView';
import { useModeSwipe } from './useModeSwipe';

const MODE_ORDER: GuideMode[] = ['plan', 'track', 'review'];

const slideIn = (from: number) =>
  keyframes({
    from: { opacity: 0.4, transform: `translateX(${from}px)` },
    to: { opacity: 1, transform: 'translateX(0)' },
  });

/** Hub (Guide in the code): plan the month, then track it */
export function Guide() {
  const { t } = useTranslation();
  const { isNarrowWidth } = useResponsive();
  const isEnabled = useFeatureFlag('guide');
  const [mode = 'track', setStoredMode] = useLocalPref('guide.mode');
  // Which side the new mode slides in from on phones: 1 right, -1 left
  const [slideFrom, setSlideFrom] = useState(0);
  const setMode = (next: GuideMode) => {
    setSlideFrom(
      Math.sign(MODE_ORDER.indexOf(next) - MODE_ORDER.indexOf(mode)),
    );
    setStoredMode(next);
  };
  const swipe = useModeSwipe(mode, setMode);

  if (!isEnabled) {
    return <Navigate to="/budget" replace />;
  }

  const modeSwitch = <GuideModeSwitch mode={mode} onChange={setMode} />;

  const views = (
    <>
      {mode === 'plan' && <PlanView isNarrow={isNarrowWidth} />}
      {mode === 'track' && <TrackView isNarrow={isNarrowWidth} />}
      {mode === 'review' && <ReviewView isNarrow={isNarrowWidth} />}
    </>
  );

  return (
    <Page
      header={
        isNarrowWidth ? (
          <MobilePageHeader title={t('Hub')} />
        ) : (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              marginRight: 20,
            }}
          >
            <PageHeader title={t('Hub')} />
            {modeSwitch}
          </View>
        )
      }
    >
      {isNarrowWidth && (
        // Stays at the top while the page scrolls under it
        <View
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            margin: '0 -10px',
            height: NARROW_MODE_BAR_HEIGHT,
            boxSizing: 'border-box',
            padding: '0 10px',
            flexShrink: 0,
            backgroundColor: theme.mobilePageBackground,
            borderBottom: `1px solid ${theme.tableBorder}`,
          }}
        >
          <GuideModeSwitch mode={mode} onChange={setMode} style={{ flex: 1 }} />
        </View>
      )}
      {isNarrowWidth ? (
        // Swiping sideways anywhere here moves between the modes
        <View
          key={mode}
          {...swipe}
          className={
            slideFrom === 0
              ? undefined
              : css({
                  animation: `${slideIn(slideFrom * 40)} .2s ease-out`,
                  '@media (prefers-reduced-motion: reduce)': {
                    animation: 'none',
                  },
                })
          }
          style={{ flexGrow: 1, flexShrink: 0 }}
        >
          {views}
        </View>
      ) : (
        views
      )}
    </Page>
  );
}
