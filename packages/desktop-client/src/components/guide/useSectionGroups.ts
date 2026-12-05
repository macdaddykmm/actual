import { useTrackedGroups } from '#hooks/useTrackedGroups';
import type { GuideSectionId } from '#hooks/useTrackedGroups';

import { getDefaultGroupIds } from './sections';

/**
 * The groups a section follows: the ones picked for it, or its default
 * groups until some are picked
 */
export function useSectionGroups(
  section: GuideSectionId,
  groups: Array<{ id: string; name: string }>,
): [string[], (groupIds: string[]) => void] {
  const [picked, setPicked] = useTrackedGroups(section);
  return [picked ?? getDefaultGroupIds(section, groups), setPicked];
}
