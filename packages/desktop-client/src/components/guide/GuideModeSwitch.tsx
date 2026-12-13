import React from 'react';
import type { CSSProperties } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { theme } from '@actual-app/components/theme';
import { css } from '@emotion/css';

import { GUIDE_MODES } from './modes';
import type { GuideMode } from './modes';

/** Height of the bar pinned at the top on phones that holds the switch */
export const NARROW_MODE_BAR_HEIGHT = 52;

type GuideModeSwitchProps = {
  mode: GuideMode;
  onChange: (mode: GuideMode) => void;
  isNarrow: boolean;
  style?: CSSProperties;
};

type ButtonState = { isSelected: boolean; isFocusVisible: boolean };

const buttonClassName = (
  { isSelected, isFocusVisible }: ButtonState,
  isNarrow: boolean,
) =>
  css({
    // Shares the width out by each name's length, so all five fit on phones
    flex: '1 1 auto',
    minWidth: isNarrow ? 0 : 70,
    padding: isNarrow ? '5px 4px' : '5px 14px',
    whiteSpace: 'nowrap',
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

/** Hub's tabs: the overview, then each part of the month */
export function GuideModeSwitch({
  mode,
  onChange,
  isNarrow,
  style,
}: GuideModeSwitchProps) {
  const { t } = useTranslation();
  const names: Record<GuideMode, string> = {
    overview: t('Overview'),
    income: t('Income'),
    bills: t('Bills'),
    spending: t('Spending'),
    savings: t('Savings'),
  };

  return (
    <ToggleButtonGroup
      aria-label={t('Hub mode')}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[mode]}
      onSelectionChange={keys => {
        const [next] = [...keys];
        const picked = GUIDE_MODES.find(id => id === next);
        if (picked) onChange(picked);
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
      {GUIDE_MODES.map(id => (
        <ToggleButton
          key={id}
          id={id}
          className={state => buttonClassName(state, isNarrow)}
        >
          {names[id]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
