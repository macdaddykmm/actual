import React from 'react';
import type { CSSProperties } from 'react';
import { Trans } from 'react-i18next';

import {
  SvgArrowThinUp,
  SvgCheckmark,
  SvgExclamationSolid,
} from '@actual-app/components/icons/v1';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import type { PaceRow } from './pace';
import { useGuideMoney } from './useGuideMoney';

type PaceStatusLabelProps = {
  row: PaceRow;
  style?: CSSProperties;
};

/** In words, how a category is doing against its plan for the month */
export function PaceStatusLabel({ row, style }: PaceStatusLabelProps) {
  const money = useGuideMoney();

  let color = theme.pageTextLight;
  let Icon: typeof SvgCheckmark | null = null;
  let label;

  switch (row.status) {
    case 'overspent': {
      const amount = money(row.overspentBy);
      color = theme.errorText;
      Icon = SvgExclamationSolid;
      label = (
        <Trans>
          Overspent by{' '}
          <FinancialText>{{ amount } as TransObjectLiteral}</FinancialText>
        </Trans>
      );
      break;
    }
    case 'over-plan': {
      const amount = money(row.spent - row.plan);
      color = theme.warningText;
      Icon = SvgArrowThinUp;
      label = (
        <Trans>
          <FinancialText>{{ amount } as TransObjectLiteral}</FinancialText> past
          plan
        </Trans>
      );
      break;
    }
    case 'before-funding':
      color = theme.warningText;
      Icon = SvgArrowThinUp;
      label = <Trans>Spent ahead of funding</Trans>;
      break;
    case 'done':
      color = theme.pageTextLight;
      Icon = SvgCheckmark;
      label = <Trans>Spent for the month</Trans>;
      break;
    case 'ahead': {
      const amount = money(row.aheadBy);
      color = theme.warningText;
      Icon = SvgArrowThinUp;
      label = (
        <Trans>
          <FinancialText>{{ amount } as TransObjectLiteral}</FinancialText>{' '}
          ahead of pace
        </Trans>
      );
      break;
    }
    case 'unplanned':
      color = theme.warningText;
      Icon = SvgExclamationSolid;
      label = <Trans>Spending without a plan</Trans>;
      break;
    case 'idle':
      label = <Trans>No plan this month</Trans>;
      break;
    default:
      color = theme.pageTextLight;
      Icon = SvgCheckmark;
      label = <Trans>On pace</Trans>;
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        fontSize: 12,
        minWidth: 0,
        ...style,
      }}
    >
      {Icon && (
        <Icon
          aria-hidden
          width={10}
          height={10}
          style={{ color, flexShrink: 0 }}
        />
      )}
      <Text style={{ color }}>
        <PrivacyFilter>{label}</PrivacyFilter>
      </Text>
    </View>
  );
}
