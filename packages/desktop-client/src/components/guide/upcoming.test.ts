import type { GuidePayment } from '@actual-app/core/server/guide/payments';
import type { GuideTrack } from '@actual-app/core/server/guide/track';
import { describe, expect, it } from 'vitest';

import { getUpcomingBills } from './upcoming';

function bill(values: Partial<GuidePayment>): GuidePayment {
  return {
    scheduleId: 's',
    name: 'Bill',
    date: '2026-12-10',
    amount: 10000,
    isPaid: false,
    paidOn: null,
    isAutopay: false,
    canPost: true,
    ...values,
  };
}

function track(payments: GuidePayment[], unmatched: GuidePayment[] = []) {
  return {
    month: '2026-12',
    groups: [
      {
        id: 'g',
        name: 'Bills',
        categories: [{ id: 'c', name: 'Phone', payments }],
      },
    ],
    unmatchedPayments: unmatched,
    incomeMoments: [
      { date: '2026-12-04', amount: 1, name: 'Pay', isReceived: true },
      { date: '2026-12-15', amount: 1, name: 'Pay', isReceived: false },
    ],
  } as unknown as GuideTrack;
}

describe('getUpcomingBills', () => {
  it('leaves out bills skipped with "Skip next date"', () => {
    const { bills } = getUpcomingBills(
      track([
        bill({ scheduleId: 'skipped', date: '2026-12-03', isSkipped: true }),
        bill({ scheduleId: 'due', date: '2026-12-08' }),
      ]),
      '2026-12-05',
    );
    expect(bills.map(b => b.scheduleId)).toEqual(['due']);
  });

  it('lists unpaid bills due before the next income, overdue ones first', () => {
    const { bills, until } = getUpcomingBills(
      track(
        [
          bill({ scheduleId: 'late', date: '2026-12-03' }),
          bill({ scheduleId: 'paid', date: '2026-12-06', isPaid: true }),
          bill({ scheduleId: 'soon', date: '2026-12-14' }),
          bill({ scheduleId: 'later', date: '2026-12-15' }),
        ],
        [bill({ scheduleId: 'loose', date: '2026-12-08' })],
      ),
      '2026-12-05',
    );
    expect(until).toBe('2026-12-15');
    expect(bills.map(b => [b.scheduleId, b.categoryName, b.isOverdue])).toEqual(
      [
        ['late', 'Phone', true],
        ['loose', null, false],
        ['soon', 'Phone', false],
      ],
    );
  });
});
