import { useEffect, useState } from 'react';

import { listen, send } from '@actual-app/core/platform/client/connection';
import type { GuideTrack } from '@actual-app/core/server/guide/track';

import { useMetadataPref } from './useMetadataPref';

export type GuideTrackState =
  | { status: 'loading' }
  | { status: 'unavailable' }
  | { status: 'error' }
  | { status: 'ready'; track: GuideTrack };

// Saves any templates changed in category notes, so the plan uses the
// latest; when nothing changed it writes nothing, so nothing syncs or reloads
async function storeNoteTemplates() {
  try {
    await send('guide/refresh-note-templates');
  } catch {
    // The plan still works with the templates saved last time
  }
}

// Every open Guide view's reload, for changes made from within Guide
const reloaders = new Set<() => void>();

/** Load Guide again after changing the budget from within it */
export function reloadGuideTrack() {
  for (const reload of reloaders) reload();
}

type Detail = 'plan' | 'track';

// The last month loaded for each view, shown at once on the next visit while
// it loads again; Track's has everything Plan needs, so Plan can start there
const lastLoaded = new Map<string, GuideTrack>();

function cached(key: string, detail: Detail): GuideTrackState {
  const track =
    lastLoaded.get(`${key}:${detail}`) ??
    (detail === 'plan' ? lastLoaded.get(`${key}:track`) : undefined);
  return track ? { status: 'ready', track } : { status: 'loading' };
}

/**
 * The month's plan, funding and spending per category, kept up to date.
 * 'plan' skips what only the Track view draws, so it loads faster.
 */
export function useGuideTrack(
  month: string,
  detail: Detail = 'track',
): GuideTrackState {
  // Per budget, so opening another budget never shows this one's numbers
  const [budgetId] = useMetadataPref('id');
  const key = `${budgetId}:${month}`;
  const [state, setState] = useState<GuideTrackState>(() =>
    cached(key, detail),
  );

  useEffect(() => {
    let isCancelled = false;
    let reloadTimer: ReturnType<typeof setTimeout> | null = null;

    async function load() {
      try {
        const track = await send('guide/get-track', { month, detail });
        if (isCancelled) return;
        if (track) lastLoaded.set(`${key}:${detail}`, track);
        setState(
          track ? { status: 'ready', track } : { status: 'unavailable' },
        );
      } catch {
        // Keep showing what was loaded before rather than an error
        if (!isCancelled) {
          setState(current =>
            current.status === 'ready' ? current : { status: 'error' },
          );
        }
      }
    }

    // Budget amounts, transactions and templates all change the picture
    function scheduleReload() {
      if (reloadTimer) clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => {
        reloadTimer = null;
        void load();
      }, 300);
    }

    void storeNoteTemplates().then(load);
    reloaders.add(scheduleReload);

    const stopSync = listen('sync-event', event => {
      if (
        (event.type === 'applied' || event.type === 'success') &&
        event.tables.length > 0
      ) {
        // Saving templates changes categories, not notes, so this can't loop
        if (event.tables.includes('notes')) {
          void storeNoteTemplates().then(scheduleReload);
        } else {
          scheduleReload();
        }
      }
    });
    const stopCells = listen('cells-changed', () => scheduleReload());

    return () => {
      isCancelled = true;
      reloaders.delete(scheduleReload);
      if (reloadTimer) clearTimeout(reloadTimer);
      stopSync();
      stopCells();
    };
  }, [month, detail, key]);

  return state;
}
