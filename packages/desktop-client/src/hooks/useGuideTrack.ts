import { useEffect, useState } from 'react';

import { listen, send } from '@actual-app/core/platform/client/connection';
import type { GuideTrack } from '@actual-app/core/server/guide/track';

export type GuideTrackState =
  | { status: 'loading' }
  | { status: 'unavailable' }
  | { status: 'error' }
  | { status: 'ready'; track: GuideTrack };

// Saves the templates written in category notes, so the plan uses the latest
async function storeNoteTemplates() {
  try {
    await send('budget/store-note-templates');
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

/** The month's plan, funding and spending per category, kept up to date */
export function useGuideTrack(month: string): GuideTrackState {
  const [state, setState] = useState<GuideTrackState>({ status: 'loading' });

  useEffect(() => {
    let isCancelled = false;
    let reloadTimer: ReturnType<typeof setTimeout> | null = null;

    async function load() {
      try {
        const track = await send('guide/get-track', { month });
        if (isCancelled) return;
        setState(
          track ? { status: 'ready', track } : { status: 'unavailable' },
        );
      } catch {
        if (!isCancelled) setState({ status: 'error' });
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
  }, [month]);

  return state;
}
