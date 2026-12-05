import type { GuideSectionId } from '#hooks/useTrackedGroups';

const fixedPattern = /fixed|bill|debt|loan/i;
const savingsPattern = /saving|fund|goal|sinking/i;

/**
 * The groups a section follows before any are picked, guessed from their
 * names: bills and debts are fixed, funds are savings, the rest is flexible
 */
export function getDefaultGroupIds(
  section: GuideSectionId,
  groups: Array<{ id: string; name: string }>,
): string[] {
  return groups
    .filter(group => {
      const isFixed = fixedPattern.test(group.name);
      const isSavings = !isFixed && savingsPattern.test(group.name);
      switch (section) {
        case 'fixed':
          return isFixed;
        case 'savings':
          return isSavings;
        default:
          return !isFixed && !isSavings;
      }
    })
    .map(group => group.id);
}
