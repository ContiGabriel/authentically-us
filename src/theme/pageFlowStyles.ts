import { routePaths } from '../routes/routePaths';
import { brand, mobilePhotoHeaderHeight } from './tokens';
import type { CSSObject } from '@mui/material/styles';

export const footerCurve: CSSObject = {
  background: brand.teal,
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

export const publicPagePhotos: Readonly<Partial<Record<string, string>>> = {
  [routePaths.contact]: 'contact-coach-house',
  [routePaths.practicalSupport]: 'practical-support-tools',
  [routePaths.resources]: 'resources',
  [routePaths.therapy]: 'therapy-room',
  [routePaths.whatWeDo]: 'what-we-do-practice-room',
  [routePaths.whoWeAre]: 'who-we-are-gateway-sunny',
  [routePaths.workplaceWellbeing]: 'workplace-wellbeing',
  '/resources/breathwork-basics': 'guide-breathwork',
  '/resources/daily-grounding-techniques': 'guide-grounding-wide',
  '/resources/sleep-hygiene-and-wind-down': 'guide-sleep',
  '/resources/somatic-reset': 'guide-somatic',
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

const desktopPhotoFraming: Partial<
  Record<string, { height?: string; position: string; size: string; stops: string }>
> = {
  'guide-breathwork': {
    height: 'clamp(18rem, 27vw, 38rem)',
    position: 'right top',
    size: '56% auto',
    stops: `46%, color-mix(in srgb, ${brand.welcomeLeftWave} 50%, transparent) 60%, transparent 78%`,
  },
  'guide-grounding-wide': {
    height: 'clamp(18rem, 31vw, 40rem)',
    position: 'right top',
    size: 'auto 92%',
    stops: `calc(100% - clamp(25rem, 48vw, 62rem)), color-mix(in srgb, ${brand.welcomeLeftWave} 52%, transparent) 67%, transparent 79%`,
  },
  'guide-sleep': {
    height: 'clamp(18rem, 27vw, 38rem)',
    position: 'right 60%',
    size: '56% auto',
    stops: `46%, color-mix(in srgb, ${brand.welcomeLeftWave} 50%, transparent) 60%, transparent 78%`,
  },
};

export const photoPageFlow = (photo: string, path: string): CSSObject => {
  const desktop = desktopPhotoFraming[photo];
  const contact = path === routePaths.contact;
  const guide = path.startsWith(`${routePaths.resources}/`);
  const desktopStops =
    desktop?.stops ?? `37%, transparent ${path === routePaths.whoWeAre ? '64%' : '78%'}`;
  const mobileStops = contact
    ? '47%, transparent 87%'
    : guide
      ? '9.5rem, transparent 12rem'
      : '6rem, transparent 10.5rem';

  return {
    '--desktop-photo-heading-height': desktop?.height
      ? `calc(${desktop.height} - clamp(3.25rem, 6vw, 5.75rem))`
      : undefined,
    '@media (max-width: 899px)': {
      '--photo-header-top-padding': 'clamp(1rem, 4vw, 1.5rem)',
      '--photo-header-height': contact
        ? 'clamp(24rem, 65vw, 30rem)'
        : guide
          ? 'calc(10rem + min(56vw, 28rem))'
          : mobilePhotoHeaderHeight,
    },
    '&::before': {
      backgroundColor: brand.welcomeLeftWave,
      backgroundImage: `linear-gradient(90deg, ${brand.welcomeLeftWave} ${desktopStops}),
        url('/images/page-headers/${photo}-1040.jpg')`,
      backgroundPosition: `center, ${desktop?.position ?? 'right 58%'}`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `cover, ${desktop?.size ?? '62% auto'}`,
      height:
        desktop?.height ?? (contact ? 'clamp(22rem, 34vw, 34rem)' : 'clamp(18rem, 26vw, 26rem)'),
      '@media (max-width: 899px)': {
        backgroundImage: `linear-gradient(180deg, ${brand.tint} ${mobileStops}),
          url('/images/page-headers/${photo}-800.jpg')`,
        backgroundPosition: 'center, center bottom',
        backgroundSize: 'cover, 100% auto',
        height: 'var(--photo-header-height)',
      },
    },
  };
};
