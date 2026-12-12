import {
  getCategoriesWithTemplates,
  storeNoteTemplates,
} from '#server/budget/template-notes';
import * as db from '#server/db';

/**
 * Save the templates written in category notes, but only for the categories
 * whose notes say something different from what's saved. Saving rewrites a
 * category even when nothing changed, which syncs and reloads for nothing.
 * Returns how many categories were saved.
 */
export async function refreshNoteTemplates(): Promise<number> {
  const fromNotes = new Map(
    (await getCategoriesWithTemplates()).map(category => [
      category.id,
      category.templates.length > 0 ? JSON.stringify(category.templates) : null,
    ]),
  );
  const rows = await db.all<{
    id: string;
    goal_def: string | null;
    template_settings: string | null;
  }>(
    'SELECT id, goal_def, template_settings FROM categories WHERE tombstone = 0',
  );

  const changed = rows
    .filter(row => {
      // Templates edited in the app don't live in the notes
      if (templateSource(row.template_settings) === 'ui') return false;
      return (fromNotes.get(row.id) ?? null) !== (row.goal_def ?? null);
    })
    .map(row => row.id);

  if (changed.length > 0) {
    await storeNoteTemplates(changed);
  }
  return changed.length;
}

function templateSource(settings: string | null): string {
  try {
    return JSON.parse(settings ?? '{}')?.source ?? 'notes';
  } catch {
    return 'notes';
  }
}
