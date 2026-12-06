import { createApp } from '#server/app';
import { mutator } from '#server/mutators';
import { undoable } from '#server/undo';

import { assignScheduleCategory } from './assign';
import { enterScheduledBill } from './enter';
import { getGuideTrack } from './track';

export type GuideHandlers = {
  'guide/get-track': typeof getGuideTrack;
  'guide/assign-schedule': typeof assignScheduleCategory;
  'guide/enter-bill': typeof enterScheduledBill;
};

export const app = createApp<GuideHandlers>();

app.method('guide/get-track', getGuideTrack);
app.method('guide/assign-schedule', mutator(undoable(assignScheduleCategory)));
app.method('guide/enter-bill', mutator(undoable(enterScheduledBill)));
