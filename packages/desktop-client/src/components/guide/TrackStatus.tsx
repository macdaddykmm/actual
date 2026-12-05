import React from 'react';
import type { CSSProperties } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { Link } from '#components/common/Link';
import { FinancialText } from '#components/FinancialText';
import { PrivacyFilter } from '#components/PrivacyFilter';
import { useFormat } from '#hooks/useFormat';

import type { PaceSummary } from './pace';
import { TrackFigure } from './TrackFigure';

type TrackStatusProps = {
  summary: PaceSummary;
  isNarrow: boolean;
  style?: CSSProperties;
};

/** One sentence on how the month is going, and the totals behind it */
export function TrackStatus({ summary, isNarrow, style }: TrackStatusProps) {
  const { i18n } = useTranslation();
  const format = useFormat();
  const money = (value: number) => format(value, 'financial-no-decimals');
  const listOf = (rows: PaceSummary['ahead']) =>
    new Intl.ListFormat(i18n.language, {
      style: 'long',
      type: 'conjunction',
    }).format(rows.map(row => row.name));

  const needsAdjusting =
    summary.overspent.length > 0 || summary.ahead.length > 0;

  let sentence;
  if (summary.overspent.length > 0) {
    const names = listOf(summary.overspent);
    sentence = (
      <Trans>
        Spending ran past the envelope in {{ names } as TransObjectLiteral}.
      </Trans>
    );
  } else if (summary.ahead.length > 0) {
    const names = listOf(summary.ahead);
    sentence = (
      <Trans>
        Spending is ahead of pace in {{ names } as TransObjectLiteral}.
      </Trans>
    );
  } else if (summary.beforeFunding.length > 0) {
    const names = listOf(summary.beforeFunding);
    sentence = (
      <Trans>
        On pace, with spending in {{ names } as TransObjectLiteral} waiting on
        the next paycheck to fund it.
      </Trans>
    );
  } else {
    sentence = (
      <Trans>Everything is on pace for this point in the month.</Trans>
    );
  }

  return (
    <View style={{ gap: isNarrow ? 12 : 14, flexShrink: 0, ...style }}>
      <Text
        style={{
          fontSize: isNarrow ? 16 : 18,
          fontWeight: 500,
          lineHeight: 1.35,
          color: theme.pageText,
          textWrap: 'balance',
          maxWidth: '60ch',
        }}
      >
        {sentence}
        {needsAdjusting && (
          <>
            {' '}
            <Link
              variant="internal"
              to="/budget"
              style={{
                fontSize: isNarrow ? 14 : 15,
                fontWeight: 400,
                color: theme.pageTextLink,
                whiteSpace: 'nowrap',
              }}
            >
              <Trans>Adjust the plan</Trans>
            </Link>
          </>
        )}
      </Text>
      <View
        style={
          isNarrow
            ? {
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                columnGap: 16,
                rowGap: 12,
              }
            : {
                flexDirection: 'row',
                flexWrap: 'wrap',
                columnGap: 32,
                rowGap: 10,
              }
        }
      >
        <TrackFigure label={<Trans>Spent</Trans>}>
          <PrivacyFilter>
            <FinancialText>{money(summary.spent)}</FinancialText>
          </PrivacyFilter>
        </TrackFigure>
        <TrackFigure label={<Trans>Even pace by today</Trans>}>
          <PrivacyFilter>
            <FinancialText>{money(summary.expected)}</FinancialText>
          </PrivacyFilter>
        </TrackFigure>
        <TrackFigure label={<Trans>In the envelopes</Trans>}>
          <PrivacyFilter>
            <FinancialText>{money(summary.funded)}</FinancialText>
          </PrivacyFilter>
        </TrackFigure>
        <TrackFigure label={<Trans>Planned</Trans>}>
          <PrivacyFilter>
            <FinancialText>{money(summary.plan)}</FinancialText>
          </PrivacyFilter>
        </TrackFigure>
        {summary.stillToFund > 0 && (
          <TrackFigure label={<Trans>Still to fund</Trans>}>
            <PrivacyFilter>
              <FinancialText>{money(summary.stillToFund)}</FinancialText>
            </PrivacyFilter>
          </TrackFigure>
        )}
      </View>
    </View>
  );
}
