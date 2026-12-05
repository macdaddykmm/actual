/** Sections of Plan mode that another view can send you to */
export type PlanSectionId = 'unplaced-bills';

let requested: PlanSectionId | null = null;

/** Ask Plan mode to scroll to a section the next time it shows */
export function requestPlanSection(section: PlanSectionId) {
  requested = section;
}

/** The section Plan mode was asked to show, once */
export function takePlanSection(): PlanSectionId | null {
  const section = requested;
  requested = null;
  return section;
}
