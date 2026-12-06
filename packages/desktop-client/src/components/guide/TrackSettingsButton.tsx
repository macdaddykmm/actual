import React, { useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { SvgCog } from '@actual-app/components/icons/v1';
import { Popover } from '@actual-app/components/popover';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { LabeledCheckbox } from '#components/forms/LabeledCheckbox';
import { useTrackSettings } from '#hooks/useTrackSettings';

/**
 * Options for the whole Track view: turn off projections and legends for a
 * simpler view
 */
export function TrackSettingsButton() {
  const { t } = useTranslation();
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const { showProjections, showLegends, setShowProjections, setShowLegends } =
    useTrackSettings();

  const hint = {
    fontSize: 12,
    lineHeight: 1.4,
    color: theme.pageTextSubdued,
    marginLeft: 22,
  };

  return (
    <>
      <Button
        ref={triggerRef}
        variant="bare"
        aria-label={t('Track view settings')}
        onPress={() => setIsOpen(true)}
        style={{ padding: 6, color: theme.pageTextLight }}
      >
        <SvgCog aria-hidden width={15} height={15} />
      </Button>
      <Popover
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={() => setIsOpen(false)}
        placement="bottom end"
        style={{ width: 290, padding: '12px 14px', gap: 10 }}
      >
        <Text style={{ fontSize: 13, fontWeight: 600, color: theme.pageText }}>
          <Trans>Track view</Trans>
        </Text>
        <View style={{ gap: 2 }}>
          <LabeledCheckbox
            id="guide-show-projections"
            checked={showProjections}
            onChange={() => setShowProjections(!showProjections)}
          >
            <Trans>Look ahead</Trans>
          </LabeledCheckbox>
          <Text style={hint}>
            <Trans>
              Slide the Today tag past today to see expected income shared out
              and the rest of the month projected.
            </Trans>
          </Text>
        </View>
        <View style={{ gap: 2 }}>
          <LabeledCheckbox
            id="guide-hide-legends"
            checked={!showLegends}
            onChange={() => setShowLegends(!showLegends)}
          >
            <Trans>Hide legends</Trans>
          </LabeledCheckbox>
          <Text style={hint}>
            <Trans>
              Leave out the key to the colors and marks above each section.
            </Trans>
          </Text>
        </View>
      </Popover>
    </>
  );
}
