import React from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';

import { useResponsive } from '@actual-app/components/hooks/useResponsive';
import { View } from '@actual-app/components/view';

import { MobilePageHeader, Page, PageHeader } from '#components/Page';
import { useFeatureFlag } from '#hooks/useFeatureFlag';
import { useLocalPref } from '#hooks/useLocalPref';

import { GuideModeSwitch } from './GuideModeSwitch';
import { PlanView } from './PlanView';
import { ReviewView } from './ReviewView';
import { TrackSettingsButton } from './TrackSettingsButton';
import { TrackView } from './TrackView';

/** Finance Hub (Guide in the code): plan the month, then track it */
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
          <MobilePageHeader title={t('Finance Hub')} />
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
            <PageHeader title={t('Finance Hub')} />
            {modeSwitch}
          </View>
        )
      }
    >
      {isNarrowWidth && (
        <View style={{ paddingTop: 12, paddingBottom: 6, flexShrink: 0 }}>
          {modeSwitch}
        </View>
      )}
      {mode === 'plan' && <PlanView isNarrow={isNarrowWidth} />}
      {mode === 'track' && <TrackView isNarrow={isNarrowWidth} />}
      {mode === 'review' && <ReviewView isNarrow={isNarrowWidth} />}
    </Page>
  );
}
