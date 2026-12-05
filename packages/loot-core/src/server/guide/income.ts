import { aqlQuery } from '#server/aql';
import { getExpectedIncome } from '#server/budget/month-plan';
import * as db from '#server/db';
import * as monthUtils from '#shared/months';
import { q } from '#shared/query';

export type GuideIncomeMoment = {
  date: string;
  amount: number;
  /** Who paid it, or the schedule it's expected from */
  name: string;
  /** Arrived (a deposit to an income category), or still expected */
  isReceived: boolean;
};

// How far a deposit can land from its scheduled date and still count as it
const ARRIVAL_WINDOW_DAYS = 4;

/**
 * Every moment income arrived this month, plus the scheduled income still
 * expected, in date order
 */
export async function getIncomeMoments(
  month: string,
): Promise<GuideIncomeMoment[]> {
  const { data }: { data: { date: string; amount: number; payee: string }[] } =
    await aqlQuery(
      q('transactions')
        .filter({
          date: {
            $gte: monthUtils.firstDayOfMonth(month),
            $lte: monthUtils.lastDayOfMonth(month),
          },
          'category.is_income': true,
          'account.offbudget': false,
          amount: { $gt: 0 },
        })
        .options({ splits: 'inline' })
        .select(['date', 'amount', 'payee']),
    );
  const payees = new Map(
    (await db.getPayees()).map(payee => [payee.id, payee.name]),
  );

  const moments: GuideIncomeMoment[] = data.map(t => ({
    date: t.date,
    amount: t.amount,
    name: payees.get(t.payee) ?? '',
    isReceived: true,
  }));
  // A deposit the bank brought in under another name still pays a schedule:
  // the same amount within a few days counts as that paycheck arriving
  const unclaimed = [...moments];
  for (const expected of await getExpectedIncome(month)) {
    const arrived = unclaimed.findIndex(
      received =>
        received.amount === expected.amount &&
        Math.abs(
          monthUtils.differenceInCalendarDays(received.date, expected.date),
        ) <= ARRIVAL_WINDOW_DAYS,
    );
    if (arrived !== -1) {
      unclaimed.splice(arrived, 1);
      continue;
    }
    moments.push({
      date: expected.date,
      amount: expected.amount,
      name: expected.name,
      isReceived: false,
    });
  }
  return moments.sort((a, b) => a.date.localeCompare(b.date));
}
