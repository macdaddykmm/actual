import { aqlQuery } from '#server/aql';
import * as db from '#server/db';
import { deserializeValue } from '#server/sync/serialization';
import * as monthUtils from '#shared/months';
import { q } from '#shared/query';
import type { CategoryEntity } from '#types/models';

/** A value for each day of the month, the 1st at index 0 */
export type ByDay = number[];

function daysIn(month: string) {
  return Number(monthUtils.lastDayOfMonth(month).slice(8));
}

/**
 * What each category spent on each day of the month (refunds count against
 * it), from on-budget transactions
 */
export async function getDailySpending(
  month: string,
): Promise<Map<CategoryEntity['id'], ByDay>> {
  const days = daysIn(month);
  const {
    data,
  }: { data: { category: string; date: string; amount: number }[] } =
    await aqlQuery(
      q('transactions')
        .filter({
          date: {
            $gte: monthUtils.firstDayOfMonth(month),
            $lte: monthUtils.lastDayOfMonth(month),
          },
          category: { $ne: null },
          'account.offbudget': false,
        })
        .options({ splits: 'inline' })
        .select(['category', 'date', 'amount']),
    );

  const result = new Map<CategoryEntity['id'], ByDay>();
  for (const t of data) {
    let byDay = result.get(t.category);
    if (!byDay) {
      byDay = new Array(days).fill(0);
      result.set(t.category, byDay);
    }
    byDay[Number(t.date.slice(8)) - 1] -= t.amount;
  }
  return result;
}

/**
 * What was budgeted to each category at the end of each day of the month,
 * rebuilt from the sync history of budget changes. Categories without any
 * history keep today's amount throughout.
 */
export async function getBudgetedByDay(
  month: string,
  current: Map<CategoryEntity['id'], number>,
): Promise<{
  byCategory: Map<CategoryEntity['id'], ByDay>;
  /** Any budget change this month was found in the sync history */
  hasHistory: boolean;
}> {
  const days = daysIn(month);
  const rows = await db.all<{ id: string; category: string }>(
    'SELECT id, category FROM zero_budgets WHERE month = ?',
    [Number(month.replace('-', ''))],
  );
  const categoryOf = new Map(rows.map(row => [row.id, row.category]));

  const changes = new Map<
    CategoryEntity['id'],
    { day: string; amount: number }[]
  >();
  if (rows.length > 0) {
    const messages = await db.all<{
      row: string;
      timestamp: string;
      value: string;
    }>(
      `SELECT row, timestamp, value FROM messages_crdt
       WHERE dataset = 'zero_budgets' AND column = 'amount'
         AND row IN (${rows.map(() => '?').join(',')})
       ORDER BY timestamp`,
      rows.map(row => row.id),
    );
    for (const message of messages) {
      const category = categoryOf.get(message.row);
      const amount = deserializeValue(message.value);
      if (!category || typeof amount !== 'number') continue;
      // Sync timestamps are UTC; the day that counts is the user's own
      const day = monthUtils.dayFromDate(
        new Date(message.timestamp.slice(0, 24)),
      );
      const list = changes.get(category) ?? [];
      list.push({ day, amount });
      changes.set(category, list);
    }
  }

  const result = new Map<CategoryEntity['id'], ByDay>();
  for (const [category, now] of current) {
    const list = changes.get(category);
    if (!list) {
      result.set(category, new Array(days).fill(now));
      continue;
    }
    const byDay: ByDay = [];
    let index = 0;
    let amount = 0;
    for (let day = 1; day <= days; day++) {
      const date = `${month}-${String(day).padStart(2, '0')}`;
      while (index < list.length && list[index].day <= date) {
        amount = list[index].amount;
        index++;
      }
      byDay.push(amount);
    }
    result.set(category, byDay);
  }
  return { byCategory: result, hasHistory: changes.size > 0 };
}
