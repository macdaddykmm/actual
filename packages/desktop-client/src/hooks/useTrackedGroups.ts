import { useSyncedPref } from './useSyncedPref';

export type GuideSectionId = 'flexible' | 'fixed' | 'savings';

const prefFor = {
  flexible: 'guide.trackedGroups',
  fixed: 'guide.fixedGroups',
  savings: 'guide.savingsGroups',
} as const;

function parseGroupIds(raw: string | undefined): string[] | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((id): id is string => typeof id === 'string');
    }
  } catch {
    // Fall back to the section's default groups
  }
  return null;
}

/**
 * The category groups one of Guide's Track sections follows. Null means none
 * have been picked yet, so the section falls back to its default groups.
 */
export function useTrackedGroups(
  section: GuideSectionId,
): [string[] | null, (groupIds: string[]) => void] {
  const [raw, setRaw] = useSyncedPref(prefFor[section]);
  const setGroupIds = (groupIds: string[]) => setRaw(JSON.stringify(groupIds));
  return [parseGroupIds(raw), setGroupIds];
}
