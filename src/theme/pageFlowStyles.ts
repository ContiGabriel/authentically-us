import { routePaths } from '../routes/routePaths';
import { brand } from './tokens';
import type { CSSObject } from '@mui/material/styles';

export const footerCurve: CSSObject = {
  background: brand.tealSurface,
  borderRadius: '40% 60% 0 0 / 85% 100% 0 0',
  bottom: -1,
  content: '""',
  height: 'clamp(1.5rem, 4vw, 4rem)',
  insetInline: 0,
  pointerEvents: 'none',
  position: 'absolute',
};

export const publicPageFlow: CSSObject = {
  background: `linear-gradient(${brand.paper} 65%, ${brand.tint})`,
  isolation: 'isolate',
  paddingBottom: 'clamp(1.75rem, 5vw, 5rem)',
  position: 'relative',
  '&::before': {
    background: `linear-gradient(145deg, ${brand.welcomeLeftWave}, ${brand.tint} 72%)`,
    clipPath:
      'polygon(0 0, 100% 0, 100% 58%, 88% 73%, 76% 76%, 64% 68%, 52% 60%, 40% 62%, 27% 76%, 14% 93%, 0 98%)',
    content: '""',
    height: 'clamp(12rem, 27vw, 26rem)',
    insetInline: 0,
    pointerEvents: 'none',
    position: 'absolute',
    top: 0,
    zIndex: -1,
    '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
      clipPath:
        'shape(from 0 0, line to 100% 0, line to 100% 58%, curve to 52% 60% with 80% 97% / 65% 63%, curve to 0 98% with 34% 54% / 17% 98%, close)',
    },
    '@media (max-width: 899px)': {
      clipPath:
        'polygon(0 0, 100% 0, 100% 92%, 88% 93%, 75% 95%, 62% 96%, 50% 96%, 36% 95%, 23% 95%, 11% 97%, 0 98%)',
      '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
        clipPath:
          'shape(from 0 0, line to 100% 0, line to 100% 92%, curve to 53% 96% with 84% 92% / 70% 97%, curve to 0 98% with 35% 95% / 23% 93%, close)',
      },
    },
  },
  '&::after': footerCurve,
};

export const signInPageFlow: CSSObject = {
  '&::after': { display: 'none' },
  '&::before': {
    clipPath:
      'polygon(0 0, 100% 0, 100% 40%, 88% 55%, 76% 61%, 64% 56%, 50% 50%, 36% 45%, 24% 50%, 12% 62%, 0 66%)',
    height: '100%',
    '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
      clipPath:
        'shape(from 0 0, line to 100% 0, line to 100% 40%, curve to 50% 50% with 81% 75% / 65% 55%, curve to 0 66% with 29% 36% / 17% 65%, close)',
    },
    '@media (max-width: 899px)': {
      clipPath: 'polygon(0 0, 100% 0, 100% 45%, 75% 48%, 50% 50%, 25% 53%, 0 58%)',
      '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
        clipPath:
          'shape(from 0 0, line to 100% 0, line to 100% 45%, curve to 0 58% with 70% 52% / 35% 49%, close)',
      },
    },
  },
  display: 'grid',
  paddingBottom: 0,
  placeItems: 'center',
};

export const publicPagePhotos: Readonly<Partial<Record<string, string>>> = {
  [routePaths.contact]: 'contact-coach-house',
  [routePaths.practicalSupport]: 'practical-support-tools',
  [routePaths.resources]: 'resources',
  [routePaths.therapy]: 'therapy-room',
  [routePaths.whatWeDo]: 'what-we-do-practice-room',
  [routePaths.whereWeAre]: 'where-we-are-office-front',
  [routePaths.whoWeAre]: 'who-we-are-gateway-sunny',
  [routePaths.workplaceWellbeing]: 'workplace-wellbeing',
  '/resources/breathwork-basics': 'guide-breathwork',
  '/resources/daily-grounding-techniques': 'guide-grounding-wide',
  '/resources/sleep-hygiene-and-wind-down': 'guide-sleep',
  '/resources/somatic-reset': 'guide-somatic',
  '/resources/managing-money': 'guide-money',
  '/resources/body-doubling': 'guide-buddy',
  '/resources/gamifying-tasks': 'guide-tasks',
  '/resources/communication-skills': 'guide-communication',
  '/resources/parent-wellbeing': 'guide-parent',
  '/resources/neurodivergent-partner': 'guide-partner',
  '/resources/neurodivergence-and-masculinity': 'guide-masculinity',
  '/resources/neurodivergence-and-hormones': 'guide-hormones',
};

export const portalWorkspaceMedia = '@media (min-width: 1200px) and (min-height: 540px)';
export const portalRecordWorkspaceMedia = '@media (min-width: 1200px) and (min-height: 700px)';

export const portalPageFlow: CSSObject = {
  ...publicPageFlow,
  '&::after': { display: 'none' },
  display: 'flex',
  flexDirection: 'column',
  paddingBottom: 'clamp(1rem, 3vw, 3rem)',
  [portalWorkspaceMedia]: {
    flex: '1 1 0',
    minHeight: 0,
    overflowY: 'auto',
    paddingBottom: 0,
  },
};

const desktopGuideHeight = 'clamp(16rem, 18vw, 22rem)';
const desktopPhotoWidth = 'clamp(28rem, 48vw, 55rem)';
const desktopPhotoFade = `calc(100% - ${desktopPhotoWidth}), transparent calc(100% - ${desktopPhotoWidth} * .35)`;

const desktopPhotoFraming: Partial<
  Record<string, { position: string; size: string; stops: string }>
> = {
  'guide-breathwork': {
    position: 'right top',
    size: `${desktopPhotoWidth} auto`,
    stops: desktopPhotoFade,
  },
  'guide-grounding-wide': {
    position: 'right top',
    size: 'auto 100%',
    stops: `calc(100% - ${desktopGuideHeight} * 1.78), transparent calc(100% - ${desktopGuideHeight} * .65)`,
  },
  'guide-sleep': {
    position: 'right 60%',
    size: `${desktopPhotoWidth} auto`,
    stops: desktopPhotoFade,
  },
  'where-we-are-office-front': {
    position: 'right 60%',
    size: `${desktopPhotoWidth} auto`,
    stops: desktopPhotoFade,
  },
};

const mobilePhotoAspectRatios: Partial<Record<string, string>> = {
  'contact-coach-house': '8 / 5',
  'guide-grounding-wide': '16 / 9',
  'guide-somatic': '16 / 9',
  'practical-support-tools': '8 / 5',
  'therapy-room': '8 / 5',
  'where-we-are-office-front': '4 / 3',
};

export const mobilePhotoHeadingStyles: CSSObject = {
  backgroundColor: brand.tint,
  clipPath:
    'polygon(0 0, 100% 0, 100% calc(100% - .7rem), 65% calc(100% - .15rem), 30% calc(100% - .4rem), 0 100%)',
  display: 'block',
  marginInline: 'calc(-1 * var(--photo-content-inline-padding))',
  marginTop: 'calc(-1 * var(--photo-header-top-padding))',
  minHeight: 0,
  paddingInline: 'var(--photo-content-inline-padding)',
  paddingTop: 'var(--photo-header-top-padding)',
  '&::after': {
    aspectRatio: 'var(--mobile-photo-aspect, 2 / 1)',
    backgroundImage: 'var(--mobile-photo-image)',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'cover',
    clipPath:
      'polygon(0 .1rem, 15% .25rem, 30% .55rem, 44% .6rem, 60% .4rem, 76% .1rem, 90% .05rem, 100% .2rem, 100% 100%, 0 100%)',
    content: '""',
    display: 'block',
    marginInline: 'calc(-1 * var(--photo-content-inline-padding))',
    marginTop: '.5rem',
    pointerEvents: 'none',
    width: 'calc(100% + 2 * var(--photo-content-inline-padding))',
  },
  '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
    '&::after': {
      clipPath:
        'shape(from 0 .1rem, curve to 44% .6rem with 16% .05rem / 28% .75rem, curve to 100% .2rem with 65% .45rem / 82% -.15rem, line to 100% 100%, line to 0 100%, close)',
    },
    clipPath:
      'shape(from 0 0, line to 100% 0, line to 100% calc(100% - .7rem), curve to 0 100% with 64% 100% / 36% calc(100% - .5rem), close)',
  },
};

export const photoPageFlow = (photo: string, path: string): CSSObject => {
  const desktop = desktopPhotoFraming[photo];
  const contact = path === routePaths.contact;
  const guide = path.startsWith(`${routePaths.resources}/`);
  const desktopTopPadding = 'clamp(1rem, 1.5vw, 1.5rem)';
  const desktopHeight = contact
    ? 'clamp(21rem, 24vw, 28rem)'
    : guide
      ? desktopGuideHeight
      : 'clamp(15rem, 18vw, 21rem)';
  const desktopStops = desktop?.stops ?? (contact ? '37%, transparent 78%' : desktopPhotoFade);
  return {
    '--desktop-photo-heading-height': contact
      ? undefined
      : `calc(${desktopHeight} - ${desktopTopPadding} + 1rem)`,
    '--photo-header-top-padding': contact ? undefined : desktopTopPadding,
    '@media (max-width: 899px)': {
      '--photo-header-top-padding': 'clamp(1rem, 4vw, 1.5rem)',
      '--mobile-photo-aspect': mobilePhotoAspectRatios[photo] ?? '2 / 1',
      '--mobile-photo-image': `url('/images/page-headers/${photo}-800.jpg')`,
    },
    '&::before': {
      backgroundColor: brand.welcomeLeftWave,
      backgroundImage: `linear-gradient(90deg, ${brand.welcomeLeftWave} ${desktopStops}),
        url('/images/page-headers/${photo}-1040.jpg')`,
      backgroundPosition: `center, ${desktop?.position ?? (contact ? 'right 58%' : 'right 40%')}`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `cover, ${desktop?.size ?? (contact ? '62% auto' : `${desktopPhotoWidth} auto`)}`,
      height: desktopHeight,
      ...(!contact && {
        '@media (min-width: 900px)': {
          clipPath:
            'polygon(0 95%, 15% 91%, 30% 84%, 45% 80%, 55% 81%, 70% 88%, 85% 85%, 100% 68%, 100% 0, 0 0)',
          '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
            clipPath:
              'shape(from 0 0, line to 100% 0, line to 100% 68%, curve to 55% 81% with 82% 100% / 71% 87%, curve to 0 95% with 38% 75% / 16% 94%, close)',
          },
        },
      }),
      '@media (max-width: 899px)': {
        display: 'none',
      },
    },
  };
};
