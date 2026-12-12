import React from 'react';
import type { CSSProperties } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Trans, useTranslation } from 'react-i18next';

import { theme } from '@actual-app/components/theme';
import { css } from '@emotion/css';

export type GuideMode = 'plan' | 'track' | 'review';

/** Height of the bar pinned at the top on phones that holds the switch */
export const NARROW_MODE_BAR_HEIGHT = 52;

type GuideModeSwitchProps = {
  mode: GuideMode;
  onChange: (mode: GuideMode) => void;
  style?: CSSProperties;
};

const buttonClassName = ({
  isSelected,
  isFocusVisible,
}: {
  isSelected: boolean;
  isFocusVisible: boolean;
}) =>
  css({
    flex: 1,
    minWidth: 70,
    padding: '5px 14px',
    border: 0,
    borderRadius: 4,
    fontSize: 13,
    fontWeight: 500,
    fontFamily: 'inherit',
    cursor: 'pointer',
    transition: 'background-color .15s, color .15s',
    color: isSelected ? theme.buttonPrimaryText : theme.pageTextLight,
    backgroundColor: isSelected ? theme.buttonPrimaryBackground : 'transparent',
    outline: isFocusVisible
      ? `2px solid ${theme.buttonPrimaryBackground}`
      : 'none',
    outlineOffset: 2,
    '&[data-hovered]': {
      color: isSelected ? theme.buttonPrimaryText : theme.pageText,
    },
  });

/** Switches Hub between planning, tracking and reviewing the month */
export function GuideModeSwitch({
  mode,
  onChange,
  style,
}: GuideModeSwitchProps) {
  const { t } = useTranslation();

  return (
    <ToggleButtonGroup
      aria-label={t('Hub mode')}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[mode]}
      onSelectionChange={keys => {
        const [next] = [...keys];
        if (next === 'plan' || next === 'track' || next === 'review') {
          onChange(next);
        }
      }}
      className={css({
        display: 'flex',
        gap: 2,
        padding: 2,
        borderRadius: 6,
        border: `1px solid ${theme.tableBorder}`,
        backgroundColor: theme.tableBackground,
      })}
      style={style}
    >
      <ToggleButton id="plan" className={buttonClassName}>
        <Trans>Plan</Trans>
      </ToggleButton>
      <ToggleButton id="track" className={buttonClassName}>
        <Trans>Track</Trans>
      </ToggleButton>
      <ToggleButton id="review" className={buttonClassName}>
        <Trans>Review</Trans>
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
