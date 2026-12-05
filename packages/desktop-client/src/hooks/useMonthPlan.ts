import { useCallback, useSyncExternalStore } from 'react';

import { listen, send } from '@actual-app/core/platform/client/connection';
import type { MonthPlan as ServerMonthPlan } from '@actual-app/core/server/budget/month-plan';
import type { CategoryEntity } from '@actual-app/core/types/models';

import { useFeatureFlag } from './useFeatureFlag';
import { useLocalPref } from './useLocalPref';
import { useSyncedPref } from './useSyncedPref';

export type MonthPlan = ServerMonthPlan & {
  /** What "Check templates" found wrong in the notes, if anything */
  templateCheck: string | null;
};

// One shared copy of each month's plan, so every row of the budget (and the
// summary modal, which renders outside the budget page) reads the same data
// and the server only works it out once per change.
const plans = new Map<string, MonthPlan | null>();
const subscribers = new Map<string, Set<() => void>>();
let unlisten: (() => void) | null = null;
let reloadTimer: ReturnType<typeof setTimeout> | null = null;
let templatesReady: Promise<void> = Promise.resolve();
let templateCheck: string | null = null;

// Saves the templates from the category notes (as "Check templates" and
// "Apply budget templates" do) so the plan uses the latest ones, and keeps
// what the check found wrong to show with the plan.
function refreshTemplates() {
  templatesReady = (async () => {
    try {
      await send('budget/store-note-templates');
    } catch {
      // The plan still works with the templates saved last time
    }
    try {
      const result = await send('budget/check-templates');
      templateCheck =
        result.message === 'template-errors' ? (result.pre ?? '') : null;
    } catch {
      templateCheck = null;
    }
  })();
}

async function loadPlan(month: string) {
  let plan: MonthPlan | null = null;
  try {
    await templatesReady;
    const serverPlan = await send('budget/get-month-plan', { month });
    plan = serverPlan ? { ...serverPlan, templateCheck } : null;
  } catch {
    plan = null;
  }
  if (!subscribers.has(month)) return;
  plans.set(month, plan);
  subscribers.get(month)?.forEach(notify => notify());
}

// Budget amounts, transactions, templates and schedules all change the plan
function scheduleReload() {
  if (reloadTimer) clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    reloadTimer = null;
    for (const month of subscribers.keys()) {
      void loadPlan(month);
    }
  }, 300);
}

function startListening() {
  refreshTemplates();
  const stopSync = listen('sync-event', event => {
    if (
      (event.type === 'applied' || event.type === 'success') &&
      event.tables.length > 0
    ) {
      // Saving templates changes categories, not notes, so this can't loop
      if (event.tables.includes('notes')) {
        refreshTemplates();
      }
      scheduleReload();
    }
  });
  const stopCells = listen('cells-changed', () => scheduleReload());
  unlisten = () => {
    stopSync();
    stopCells();
  };
}

function subscribe(month: string, notify: () => void) {
  let monthSubscribers = subscribers.get(month);
  if (!unlisten) startListening();
  if (!monthSubscribers) {
    monthSubscribers = new Set();
    subscribers.set(month, monthSubscribers);
    void loadPlan(month);
  }
  monthSubscribers.add(notify);

  return () => {
    monthSubscribers.delete(notify);
    if (monthSubscribers.size === 0) {
      subscribers.delete(month);
      plans.delete(month);
    }
    if (subscribers.size === 0 && unlisten) {
      unlisten();
      unlisten = null;
      if (reloadTimer) clearTimeout(reloadTimer);
      reloadTimer = null;
    }
  };
}

// Nothing to unsubscribe from while the plan is turned off
function noop() {
  return undefined;
}

/** Whether the month plan overlay is turned on (envelope budgets only) */
export function useIsMonthPlanShown() {
  const [showPlan = false] = useLocalPref('budget.showPlan');
  const [budgetType = 'envelope'] = useSyncedPref('budgetType');
  const isGoalTemplatesEnabled = useFeatureFlag('goalTemplatesEnabled');
  return showPlan && budgetType === 'envelope' && isGoalTemplatesEnabled;
}

/** The month's plan, or undefined while it's loading or turned off */
export function useMonthPlan(month: string): MonthPlan | null | undefined {
  const isShown = useIsMonthPlanShown();
  // A stable subscribe function, so React doesn't resubscribe (and reload
  // the plan) on every render
  const subscribeToMonth = useCallback(
    (notify: () => void) => (isShown ? subscribe(month, notify) : noop),
    [isShown, month],
  );
  return useSyncExternalStore(subscribeToMonth, () =>
    isShown ? plans.get(month) : undefined,
  );
}

export type PlanProgress = {
  planned: number;
  budgeted: number;
};

/** A category's plan, or null when it has no template */
export function getCategoryPlan(
  plan: MonthPlan | null | undefined,
  categoryId: CategoryEntity['id'],
): PlanProgress | null {
  if (!plan || !(categoryId in plan.planned)) return null;
  return {
    planned: plan.planned[categoryId],
    budgeted: plan.budgeted[categoryId] ?? 0,
  };
}

/**
 * A group's plan: categories with a template count their planned amount (or
 * more if more is budgeted), the rest count what is budgeted.
 */
export function getGroupPlan(
  plan: MonthPlan | null | undefined,
  categoryIds: CategoryEntity['id'][],
): PlanProgress | null {
  if (!plan || !categoryIds.some(id => id in plan.planned)) return null;
  let planned = 0;
  let budgeted = 0;
  for (const id of categoryIds) {
    const categoryBudgeted = plan.budgeted[id] ?? 0;
    budgeted += categoryBudgeted;
    planned +=
      categoryBudgeted +
      Math.max(0, (plan.planned[id] ?? 0) - categoryBudgeted);
  }
  return { planned, budgeted };
}
