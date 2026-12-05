import { useSyncedPref } from './useSyncedPref';

function parseGroupIds(raw: string | undefined): string[] | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((id): id is string => typeof id === 'string');
    }
  } catch {
    // Fall back to every group
  }
  return null;
}

/**
 * The category groups Guide tracks. Null means every expense group, which is
 * where a budget starts before any are picked.
 */
export function useTrackedGroups(): [
  string[] | null,
  (groupIds: string[]) => void,
] {
  const [raw, setRaw] = useSyncedPref('guide.trackedGroups');
  const setGroupIds = (groupIds: string[]) => setRaw(JSON.stringify(groupIds));
  return [parseGroupIds(raw), setGroupIds];
}
