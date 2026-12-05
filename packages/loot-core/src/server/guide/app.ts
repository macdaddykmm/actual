import { createApp } from '#server/app';

import { getGuideTrack } from './track';

export type GuideHandlers = {
  'guide/get-track': typeof getGuideTrack;
};

export const app = createApp<GuideHandlers>();

app.method('guide/get-track', getGuideTrack);
