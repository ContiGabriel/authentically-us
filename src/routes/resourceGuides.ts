import routeTitles from './site-routes.json';

export const resourceGuides = {
  '/resources/breathwork-basics': {
    content: 'resourceGuides.breathwork',
    source: {
      label: 'resourceGuides.nhsBreathing',
      url: 'https://www.ashfordstpeters.nhs.uk/relaxation-breathing-and-mindful-movement',
    },
  },
  '/resources/daily-grounding-techniques': {
    content: 'resourceGuides.grounding',
    source: {
      label: 'resourceGuides.nhsGrounding',
      url: 'https://www.fhft.nhs.uk/patients-and-visitors/patient-information-library/managing-emotional-impact-long-term-condition',
    },
  },
  '/resources/sleep-hygiene-and-wind-down': {
    content: 'resourceGuides.sleep',
    source: {
      label: 'resourceGuides.nhsSleep',
      url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/',
    },
  },
  '/resources/somatic-reset': {
    content: 'resourceGuides.somatic',
    source: {
      label: 'resourceGuides.nhsMovement',
      url: 'https://www.guysandstthomas.nhs.uk/health-information/mindfulness-based-stress-reduction-mbsr/mbsr-exercises',
    },
  },
} as const;

export type ResourceGuidePath = keyof typeof resourceGuides;

export const isResourceGuidePath = (path: string): path is ResourceGuidePath =>
  Object.hasOwn(resourceGuides, path);
export const resourceGuidePaths = Object.keys(routeTitles).filter(isResourceGuidePath);
