import { aqlQuery } from '#server/aql';
import { storeTemplates } from '#server/budget/goal-template';
import { storeNoteTemplates } from '#server/budget/template-notes';
import * as db from '#server/db';
import { updateSchedule } from '#server/schedules/app';
import { q } from '#shared/query';
import type { CategoryEntity, ScheduleEntity } from '#types/models';
import type { Template } from '#types/models/templates';

/**
 * A name for an unnamed schedule, from its payee, that no other schedule
 * uses yet: schedule templates find their schedule by name
 */
async function nameSchedule(schedule: ScheduleEntity): Promise<string> {
  const payee = schedule._payee
    ? await db.first<{ name: string }>('SELECT name FROM payees WHERE id = ?', [
        schedule._payee,
      ])
    : null;
  const base = (payee?.name || 'Bill').trim();
  let name = base;
  for (let n = 2; ; n++) {
    const taken = await db.first(
      'SELECT id FROM schedules WHERE name = ? AND tombstone = 0',
      [name],
    );
    if (!taken) break;
    name = `${base} ${n}`;
  }
  await updateSchedule({ schedule: { id: schedule.id, name } });
  return name;
}

/**
 * File a schedule's payments under a category by adding a schedule template
 * for it: a `#template schedule` line in the category's notes, or the same
 * template directly when the category's templates are edited in the app
 */
export async function assignScheduleCategory({
  scheduleId,
  categoryId,
}: {
  scheduleId: ScheduleEntity['id'];
  categoryId: CategoryEntity['id'];
}): Promise<void> {
  const {
    data: [schedule],
  }: { data: ScheduleEntity[] } = await aqlQuery(
    q('schedules').filter({ id: scheduleId }).select('*'),
  );
  if (!schedule) throw new Error('Schedule not found');
  const name = schedule.name?.trim() || (await nameSchedule(schedule));

  const category = await db.first<{
    goal_def: string | null;
    template_settings: string | null;
  }>('SELECT goal_def, template_settings FROM categories WHERE id = ?', [
    categoryId,
  ]);
  if (!category) throw new Error('Category not found');

  let source = 'notes';
  try {
    source = JSON.parse(category.template_settings ?? '{}')?.source ?? source;
  } catch {
    // Unreadable settings: treat the notes as the templates' home
  }

  if (source === 'ui') {
    let templates: Template[] = [];
    try {
      templates = JSON.parse(category.goal_def ?? '[]');
    } catch {
      templates = [];
    }
    if (!templates.some(t => t.type === 'schedule' && t.name === name)) {
      templates.push({
        type: 'schedule',
        name,
        priority: 0,
        directive: 'template',
      });
      await storeTemplates({
        categoriesWithTemplates: [{ id: categoryId, templates }],
        source: 'ui',
      });
    }
    return;
  }

  const note = await db.first<{ note: string | null }>(
    'SELECT note FROM notes WHERE id = ?',
    [categoryId],
  );
  const text = note?.note ?? '';
  const line = `#template schedule ${name}`;
  const hasLine = text
    .split('\n')
    .some(existing => existing.trim().toLowerCase() === line.toLowerCase());
  if (!hasLine) {
    const updated = text.trim() ? `${text.replace(/\s+$/, '')}\n${line}` : line;
    await db.update('notes', { id: categoryId, note: updated });
  }
  await storeNoteTemplates([categoryId]);
}
