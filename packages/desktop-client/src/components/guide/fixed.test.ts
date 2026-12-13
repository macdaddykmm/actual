import type { GuidePayment } from '@actual-app/core/server/guide/payments';
import { describe, expect, it } from 'vitest';

import { getFixedRow, getUnpaidPayments } from './fixed';

function payment(values: Partial<GuidePayment>): GuidePayment {
  return {
    scheduleId: 's',
    name: 'Bill',
    date: '2026-12-15',
    amount: 10000,
    isPaid: false,
    paidOn: null,
    canPost: true,
    isAutopay: false,
    ...values,
  };
}

const category = {
  id: 'utilities',
  name: 'Utilities',
  planned: 30000,
  budgeted: 30000,
  funded: 30000,
  spent: 0,
  balance: 30000,
};

describe('getFixedRow', () => {
  it('covers payments in date order from what is in the envelope', () => {
    const row = getFixedRow(
      {
        ...category,
        funded: 15000,
        balance: 15000,
        payments: [
          payment({ date: '2026-12-10' }),
          payment({ date: '2026-12-20' }),
        ],
      },
      '2026-12-05',
    );
    expect(row.payments.map(p => p.status)).toEqual(['covered', 'short']);
    expect(row.needsFunding).toBe(5000);
    expect(row.nextShort?.date).toBe('2026-12-20');
    expect(row.level).toBe('drifting');
  });

  it('is urgent when a short payment is days away', () => {
    const row = getFixedRow(
      {
        ...category,
        funded: 0,
        balance: 0,
        payments: [payment({ date: '2026-12-07' })],
      },
      '2026-12-05',
    );
    expect(row.level).toBe('off-track');
  });

  it('gives late postings a few days before calling them overdue', () => {
    const late = (today: string) =>
      getFixedRow(
        { ...category, payments: [payment({ date: '2026-12-03' })] },
        today,
      ).payments[0].status;
    expect(late('2026-12-05')).toBe('covered');
    expect(late('2026-12-08')).toBe('overdue');
  });

  it('is great once every payment is covered and the plan is funded', () => {
    const row = getFixedRow(
      {
        ...category,
        spent: 10000,
        balance: 20000,
        payments: [
          payment({ date: '2026-12-02', isPaid: true }),
          payment({ date: '2026-12-20' }),
        ],
      },
      '2026-12-05',
    );
    expect(row.stillToPay).toBe(10000);
    expect(row.level).toBe('great');
  });

  it('counts on the next paycheck for bills due after it lands', () => {
    const row = getFixedRow(
      {
        ...category,
        funded: 10000,
        balance: 10000,
        comingSoon: 20000,
        payments: [
          payment({ date: '2026-12-10' }),
          payment({ date: '2026-12-20' }),
          payment({ date: '2026-12-28' }),
        ],
      },
      '2026-12-05',
      '2026-12-18',
    );
    expect(row.payments.map(p => p.status)).toEqual([
      'covered',
      'incoming',
      'incoming',
    ]);
    expect(row.coveredByPaycheck).toBe(20000);
    expect(row.nextShort).toBeNull();
    expect(row.level).toBe('fine');
  });

  it('still needs funding for bills due before the paycheck lands', () => {
    const row = getFixedRow(
      {
        ...category,
        funded: 0,
        balance: 0,
        comingSoon: 30000,
        payments: [
          payment({ date: '2026-12-10' }),
          payment({ date: '2026-12-20' }),
        ],
      },
      '2026-12-05',
      '2026-12-18',
    );
    expect(row.payments.map(p => p.status)).toEqual(['short', 'short']);
    expect(row.nextShort?.date).toBe('2026-12-10');
  });
});

describe('getUnpaidPayments', () => {
  it('lists unpaid bills by date, without paid or skipped ones', () => {
    const { payments } = getFixedRow(
      {
        ...category,
        payments: [
          payment({ scheduleId: 'later', date: '2026-12-20' }),
          payment({
            scheduleId: 'paid',
            date: '2026-12-03',
            isPaid: true,
            paidOn: '2026-12-03',
          }),
          payment({
            scheduleId: 'skipped',
            date: '2026-12-04',
            isSkipped: true,
          }),
          payment({ scheduleId: 'overdue', date: '2026-12-01' }),
        ],
      },
      '2026-12-12',
    );
    expect(getUnpaidPayments(payments).map(p => p.scheduleId)).toEqual([
      'overdue',
      'later',
    ]);
  });

  it('goes by what is really paid when another day is shown', () => {
    const { payments } = getFixedRow(
      {
        ...category,
        payments: [
          // Looking back: paid since, so not unpaid
          { ...payment({ scheduleId: 'since', paidOn: '2026-12-10' }) },
          // Looking ahead: only counted as paid
          {
            ...payment({ scheduleId: 'ahead', isPaid: true }),
            isProjected: true,
          },
        ],
      },
      '2026-12-12',
    );
    expect(getUnpaidPayments(payments).map(p => p.scheduleId)).toEqual([
      'ahead',
    ]);
  });
});
