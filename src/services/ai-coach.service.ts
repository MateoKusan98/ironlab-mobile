/**
 * Public entry point for the AI-coach API. The endpoints live by domain in ./ai-coach/;
 * this file keeps the one `aiCoachService` object and the type exports every screen
 * already imports from here.
 */
import { planApi } from './ai-coach/plan';
import { insightsApi } from './ai-coach/insights';
import { debriefApi } from './ai-coach/debrief';
import { chatApi } from './ai-coach/chat';
import { profileApi } from './ai-coach/profile';
import { checkInApi } from './ai-coach/checkIn';
import { pathApi } from './ai-coach/path';

export * from './ai-coach/plan';
export * from './ai-coach/insights';
export * from './ai-coach/debrief';
export * from './ai-coach/chat';
export * from './ai-coach/profile';
export * from './ai-coach/checkIn';
export * from './ai-coach/path';
export * from './ai-coach/admin';

export const aiCoachService = {
  ...planApi,
  ...insightsApi,
  ...debriefApi,
  ...chatApi,
  ...profileApi,
  ...checkInApi,
  ...pathApi,
};
