import React from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';

import { useResponsive } from '@actual-app/components/hooks/useResponsive';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { MobilePageHeader, Page, PageHeader } from '#components/Page';
import { useFeatureFlag } from '#hooks/useFeatureFlag';
import { useLocalPref } from '#hooks/useLocalPref';

import { GuideModeSwitch, NARROW_MODE_BAR_HEIGHT } from './GuideModeSwitch';
import { PlanView } from './PlanView';
import { ReviewView } from './ReviewView';
import { TrackSettingsButton } from './TrackSettingsButton';
import { TrackView } from './TrackView';

/** Hub (Guide in the code): plan the month, then track it */
export function Guide() {
  const { t } = useTranslation();
  const { isNarrowWidth } = useResponsive();
  const isEnabled = useFeatureFlag('guide');
  const [mode = 'track', setMode] = useLocalPref('guide.mode');

  if (!isEnabled) {
    return <Navigate to="/budget" replace />;
  }

  const modeSwitch = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {mode === 'track' && <TrackSettingsButton />}
      <GuideModeSwitch mode={mode} onChange={setMode} />
    </View>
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
          {mode === 'track' && <TrackSettingsButton />}
        </View>
      )}
      {mode === 'plan' && <PlanView isNarrow={isNarrowWidth} />}
      {mode === 'track' && <TrackView isNarrow={isNarrowWidth} />}
      {mode === 'review' && <ReviewView isNarrow={isNarrowWidth} />}
    </Page>
  );
}
