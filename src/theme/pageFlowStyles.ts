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

export const photoPageFlow = (photo: string, path: string): CSSObject => ({
  '&::before': {
    backgroundColor: brand.welcomeLeftWave,
    backgroundImage: `linear-gradient(90deg, ${brand.welcomeLeftWave} ${path === '/resources/daily-grounding-techniques' ? 'calc(100% - clamp(26rem, 38vw, 38rem)), transparent calc(100% - 12rem)' : `37%, transparent ${path === routePaths.whoWeAre ? '64%' : '78%'}`}),
      url('/images/page-headers/${photo}-1040.jpg')`,
    backgroundPosition:
      path === '/resources/daily-grounding-techniques' ? 'center, right top' : 'center, right 58%',
    backgroundRepeat: 'no-repeat',
    backgroundSize:
      path === '/resources/daily-grounding-techniques' ? 'cover, auto 80%' : 'cover, 62% auto',
    height: path === routePaths.contact ? 'clamp(22rem, 34vw, 34rem)' : 'clamp(18rem, 26vw, 26rem)',
    '@media (max-width: 899px)': {
      backgroundImage: `linear-gradient(180deg, ${brand.tint} ${path === routePaths.contact ? '47%, transparent 87%' : '6rem, transparent 10.5rem'}),
        url('/images/page-headers/${photo}-800.jpg')`,
      backgroundPosition: 'center, center bottom',
      backgroundSize: 'cover, 100% auto',
      height: path === routePaths.contact ? 'clamp(24rem, 65vw, 30rem)' : mobilePhotoHeaderHeight,
    },
  },
});
