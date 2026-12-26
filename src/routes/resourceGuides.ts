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
  '/resources/neurodivergence-and-hormones': {
    content: 'resourceGuides.hormones',
  },
  '/resources/neurodivergence-and-masculinity': {
    content: 'resourceGuides.masculinity',
  },
  '/resources/neurodivergent-partner': {
    content: 'resourceGuides.partner',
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
export const resourceGroups = [
  {
    key: 'rest',
    paths: [
      '/resources/sleep-hygiene-and-wind-down',
      '/resources/daily-grounding-techniques',
      '/resources/breathwork-basics',
      '/resources/somatic-reset',
    ],
  },
  {
    key: 'everyday',
    paths: ['/resources/managing-money', '/resources/body-doubling', '/resources/gamifying-tasks'],
  },
  {
    key: 'family',
    paths: [
      '/resources/communication-skills',
      '/resources/neurodivergent-partner',
      '/resources/parent-wellbeing',
    ],
  },
  {
    key: 'identity',
    paths: [
      '/resources/neurodivergence-and-masculinity',
      '/resources/neurodivergence-and-hormones',
    ],
  },
] satisfies { key: string; paths: (ResourceGuidePath & keyof typeof routeTitles)[] }[];

export const resourceGuidePaths = resourceGroups.flatMap(group => group.paths);
