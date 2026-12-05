import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { Link } from '#components/common/Link';
import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { GlanceDetails } from './GlanceDetails';
import { GlanceFace } from './GlanceFace';
import { getPaceLevel } from './pace';
import type { PaceRow } from './pace';
import { PaceStatusLabel } from './PaceStatusLabel';
import { useGuideMoney } from './useGuideMoney';

type PaceIndicatorProps = {
  row: PaceRow;
};

/** How a flexible category is doing; tap it to hear why */
export function PaceIndicator({ row }: PaceIndicatorProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const level = getPaceLevel(row);

  const amount = (value: number) => (
    <PrivacyFilter>
      <FinancialText>{money(value)}</FinancialText>
    </PrivacyFilter>
  );
  const details = [
    { key: 'spent', label: t('Spent'), value: amount(row.spent) },
    { key: 'funded', label: t('In the envelope'), value: amount(row.funded) },
    {
      key: 'plan',
      label: t('Planned for the month'),
      value: amount(row.plan),
    },
    ...(row.comingSoon > 0
      ? [
          {
            key: 'coming-soon',
            label: t('Coming with the next paycheck'),
            value: amount(row.comingSoon),
          },
        ]
      : []),
    ...(row.stillToFund > 0
      ? [
          {
            key: 'to-fund',
            label: t('Still to fund'),
            value: amount(row.stillToFund),
          },
        ]
      : []),
  ];

  return (
    <GlanceFace level={level} name={row.name}>
      <PaceStatusLabel row={row} />
      {row.plan > 0 && (
        <Text
          style={{ fontSize: 12, lineHeight: 1.45, color: theme.pageTextLight }}
        >
          <Trans>
            Spread evenly over the month, the plan would have spent{' '}
            <PrivacyFilter>
              <FinancialText>
                {{ expected: money(row.expected) } as TransObjectLiteral}
              </FinancialText>
            </PrivacyFilter>{' '}
            by today.
          </Trans>
        </Text>
      )}
      <GlanceDetails details={details} />
      {(level === 'drifting' || level === 'off-track') && (
        <Link
          variant="internal"
          to="/budget"
          style={{ fontSize: 13, color: theme.pageTextLink }}
        >
          <Trans>Adjust the plan</Trans>
        </Link>
      )}
    </GlanceFace>
  );
}
