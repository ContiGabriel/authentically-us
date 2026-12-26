import routeTitles from './site-routes.json';

export const resourceGuides = {
  '/resources/body-doubling': {
    content: 'resourceGuides.buddy',
  },
  '/resources/breathwork-basics': {
    content: 'resourceGuides.breathwork',
  },
  '/resources/communication-skills': {
    content: 'resourceGuides.communication',
  },
  '/resources/daily-grounding-techniques': {
    content: 'resourceGuides.grounding',
  },
  '/resources/gamifying-tasks': {
    content: 'resourceGuides.tasks',
  },
  '/resources/managing-money': {
    content: 'resourceGuides.money',
  },
  '/resources/parent-wellbeing': {
    content: 'resourceGuides.parent',
  },
  '/resources/sleep-hygiene-and-wind-down': {
    content: 'resourceGuides.sleep',
  },
  '/resources/somatic-reset': {
    content: 'resourceGuides.somatic',
  },
} as const;

export type ResourceGuidePath = keyof typeof resourceGuides;

export const isResourceGuidePath = (path: string): path is ResourceGuidePath =>
  Object.hasOwn(resourceGuides, path);
export const resourceGuidePaths = Object.keys(routeTitles).filter(isResourceGuidePath);
