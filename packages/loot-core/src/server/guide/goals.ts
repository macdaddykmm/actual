import * as monthUtils from '#shared/months';
import { amountToInteger } from '#shared/util';
import type { Template } from '#types/models/templates';

export type GuideGoal = {
  /** The balance the fund is working toward */
  amount: number;
  /** When it's needed by, for a dated goal ("by 2027-04") */
  month: string | null;
  /** Dated target, a ceiling the fund stops growing at, or a plain goal */
  kind: 'by' | 'cap' | 'goal';
};

/**
 * The long-term targets in a category's templates, soonest first. Repeating
 * targets that have passed roll forward to their next date.
 */
export function getGoals(
  templates: Template[],
  month: string,
  decimalPlaces = 2,
): GuideGoal[] {
  const goals: GuideGoal[] = [];
  const toInteger = (amount: number) => amountToInteger(amount, decimalPlaces);

  for (const template of templates) {
    switch (template.type) {
      case 'by':
      case 'spend': {
        const repeat = template.annual
          ? (template.repeat || 1) * 12
          : template.repeat;
        let target = template.month;
        if (repeat && repeat > 0) {
          while (monthUtils.differenceInCalendarMonths(target, month) < 0) {
            target = monthUtils.addMonths(target, repeat);
          }
        }
        goals.push({
          amount: toInteger(template.amount),
          month: target,
          kind: 'by',
        });
        break;
      }
      case 'simple':
      case 'periodic':
      case 'remainder':
        if (template.limit) {
          goals.push({
            amount: toInteger(template.limit.amount),
            month: null,
            kind: 'cap',
          });
        }
        break;
      case 'limit':
        goals.push({
          amount: toInteger(template.amount),
          month: null,
          kind: 'cap',
        });
        break;
      case 'goal':
        goals.push({
          amount: toInteger(template.amount),
          month: null,
          kind: 'goal',
        });
        break;
      default:
        break;
    }
  }

  // Dated goals first, soonest first; undated ones keep their order after
  return goals.sort((a, b) => {
    if (a.month && b.month) return a.month.localeCompare(b.month);
    if (a.month) return -1;
    if (b.month) return 1;
    return 0;
  });
}
