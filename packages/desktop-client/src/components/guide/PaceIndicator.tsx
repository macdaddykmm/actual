import React, { useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Popover } from '@actual-app/components/popover';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { Link } from '#components/common/Link';
import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';

import { getPaceLevel } from './pace';
import type { PaceLevel, PaceRow } from './pace';
import { PaceStatusLabel } from './PaceStatusLabel';
import { useGuideMoney } from './useGuideMoney';

const faces: Record<PaceLevel, string> = {
  great: '⭐',
  fine: '🙂',
  drifting: '😕',
  'off-track': '😬',
};

type PaceIndicatorProps = {
  row: PaceRow;
};

/** A face for how a category is doing; tap it to hear why */
export function PaceIndicator({ row }: PaceIndicatorProps) {
  const { t } = useTranslation();
  const money = useGuideMoney();
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const level = getPaceLevel(row);

  if (!level) {
    return null;
  }

  const levelNames: Record<PaceLevel, string> = {
    great: t('Doing great'),
    fine: t('Doing well enough'),
    drifting: t('Moving off track'),
    'off-track': t('Way off track'),
  };
  const details = [
    { label: t('Spent'), value: row.spent },
    { label: t('In the envelope'), value: row.funded },
    { label: t('Planned for the month'), value: row.plan },
    ...(row.stillToFund > 0
      ? [{ label: t('Still to fund'), value: row.stillToFund }]
      : []),
  ];

  return (
    <>
      <Button
        ref={triggerRef}
        variant="bare"
        aria-label={t('{{name}}: {{level}}', {
          name: row.name,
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
          width: 260,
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
            {row.name}
          </Text>
        </View>
        <PaceStatusLabel row={row} />
        {row.plan > 0 && (
          <Text
            style={{
              fontSize: 12,
              lineHeight: 1.45,
              color: theme.pageTextLight,
            }}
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
        <View style={{ gap: 4 }}>
          {details.map(detail => (
            <View
              key={detail.label}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                fontSize: 13,
              }}
            >
              <Text style={{ color: theme.pageTextLight }}>{detail.label}</Text>
              <Text style={{ color: theme.pageText }}>
                <PrivacyFilter>
                  <FinancialText>{money(detail.value)}</FinancialText>
                </PrivacyFilter>
              </Text>
            </View>
          ))}
        </View>
        {(level === 'drifting' || level === 'off-track') && (
          <Link
            variant="internal"
            to="/budget"
            style={{ fontSize: 13, color: theme.pageTextLink }}
          >
            <Trans>Adjust the plan</Trans>
          </Link>
        )}
      </Popover>
    </>
  );
}
