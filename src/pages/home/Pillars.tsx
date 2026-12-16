import { routePaths } from '../../routes/routePaths';
import { PillarIcon, PillarLink, PillarsGrid } from '../../theme/homeStyles';
import { useTranslation } from 'react-i18next';

const pillars: {
  href: string;
  icon: keyof typeof supportIcons;
  text: string;
  title: string;
  tone: string;
}[] = [
  {
    href: routePaths.therapy,
    icon: 'brain',
    text: 'home.neuroAffirmingPersonCentredSupportFor',
    title: 'home.therapyCounselling',
    tone: 'sage',
  },
  {
    href: '#community',
    icon: 'community',
    text: 'home.aWelcomingSpaceToShareLearn',
    title: 'home.communityConnection',
    tone: 'yellow',
  },
  {
    href: `${routePaths.whatWeDo}#practical`,
    icon: 'sprout',
    text: 'home.toolsAndStrategiesForEverydayLife',
    title: 'home.practicalSupport2',
    tone: 'leaf',
  },
  {
    href: `${routePaths.whatWeDo}#organisations`,
    icon: 'briefcase',
    text: 'home.neuroInclusiveGuidanceForIndividualsTeams',
    title: 'home.workplaceWellbeing',
    tone: 'blue',
  },
];

const supportIcons = {
  brain:
    'M18 44c-7-1-10-6-8-11-6-4-6-12 0-16 0-6 6-10 11-8 3-6 10-7 14-2 6-3 13 1 13 7 7 2 9 11 4 15 2 6-2 12-9 12h-5l-3 9h-9l-1-8-7 2zM19 15c5 0 7 4 5 8m-6-2c-3 2-4 5-2 8m18-13c4-3 8-1 9 3m-16 13c1-4 5-6 9-5m2 9c-3 0-6 2-7 5',
  briefcase:
    'M8 20h48a3 3 0 0 1 3 3v24a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V23a3 3 0 0 1 3-3zm15 0v-5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5M5 30c15 9 39 9 54 0',
  community:
    'M24 18c0-5 3-9 8-9s8 4 8 9-3 9-8 9-8-4-8-9zM13 48v-4c0-8 8-12 19-12s19 4 19 12v4M14 16c-5 5-5 11 0 11s5-6 0-11zm36 0c-5 5-5 11 0 11s5-6 0-11zM4 46v-5c0-6 5-10 11-10m45 15v-5c0-6-5-10-11-10',
  sprout:
    'M32 53c0-15 3-25 14-32M34 34C32 21 38 10 57 9c-1 15-9 23-23 25zM31 40C27 25 19 19 6 17m24 21C17 39 9 29 6 17',
};

export const Pillars = () => {
  const { t } = useTranslation();
  return (
    <PillarsGrid>
      {pillars.map(({ href, icon, text, title, tone }) => (
        <PillarLink
          hash={href.split('#')[1]}
          key={title}
          to={href.split('#')[0] || routePaths.home}
        >
          <PillarIcon tone={tone}>
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.6"
              viewBox="0 0 64 58"
            >
              <path d={supportIcons[icon]} />
            </svg>
          </PillarIcon>
          <h2>{t(title)}</h2>
          <p>{t(text)}</p>
        </PillarLink>
      ))}
    </PillarsGrid>
  );
};
