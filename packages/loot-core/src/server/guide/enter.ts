import { addTransactions } from '#server/accounts/sync';
import { aqlQuery } from '#server/aql';
import { q } from '#shared/query';
import { getScheduledAmount } from '#shared/schedules';
import type { ScheduleEntity } from '#types/models';

/**
 * Record a bill as paid: a transaction for the schedule on the date it was
 * due. Unlike posting the schedule's next transaction, this enters the very
 * bill picked, even when the schedule's next date has moved past it.
 */
export async function enterScheduledBill({
  scheduleId,
  date,
}: {
  scheduleId: ScheduleEntity['id'];
  date: string;
}): Promise<void> {
  const {
    data: [schedule],
  }: { data: ScheduleEntity[] } = await aqlQuery(
    q('schedules').filter({ id: scheduleId }).select('*'),
  );
  if (!schedule) throw new Error('Schedule not found');
  if (!schedule._account) throw new Error('Schedule has no account');

  await addTransactions(schedule._account, [
    {
      payee: schedule._payee,
      account: schedule._account,
      amount: getScheduledAmount(schedule._amount),
      date,
      schedule: schedule.id,
      cleared: false,
    },
  ]);
}
