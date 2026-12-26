import { footerCurve } from './pageFlowStyles';
import { brand } from './tokens';
import { styled } from '@mui/material/styles';
import { Link } from '@tanstack/react-router';

const shell = {
  maxWidth: '96rem',
  marginInline: 'auto',
};

const contentSection = {
  padding: 'clamp(3.25rem, 6vw, 5.75rem) clamp(1.25rem, 5.05vw, 4.85rem)',
  '& h2': { fontSize: 'clamp(2rem, 3.6vw, 3.4rem)' },
  '& h3': { fontSize: 'clamp(1.45rem, 2.2vw, 2rem)', lineHeight: '1.15', letterSpacing: '-.04em' },
  '& p': { maxWidth: '38rem', fontSize: 'clamp(1rem, 1.3vw, 1.18rem)', marginTop: '.8rem' },
  '& > a': { marginTop: '1.25rem' },
};

const split = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'clamp(1rem, 3vw, 2.65rem)',
  '@media (max-width: 660px)': { gridTemplateColumns: '1fr' },
};

const heroEdgeHeight = 'clamp(1rem, 2.7vw, 2.75rem)';

export const HeroSection = styled('section')({
  alignItems: 'center',
  background: brand.tealSurface,
  color: brand.white,
  display: 'grid',
  isolation: 'isolate',
  minHeight: 'clamp(31rem, 43vw, 43rem)',
  position: 'relative',
  '&::after': {
    background: brand.surface,
    bottom: -1,
    clipPath:
      'polygon(0 20%, 10% 43%, 20% 63%, 33% 74%, 46% 70%, 60% 51%, 73% 25%, 87% 9%, 100% 17%, 100% 100%, 0 100%)',
    content: '""',
    height: heroEdgeHeight,
    insetInline: 0,
    pointerEvents: 'none',
    position: 'absolute',
    zIndex: 2,
    '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
      clipPath:
        'shape(from 0 20%, curve to 42% 72% with 15% 56% / 27% 84%, curve to 100% 17% with 65% 60% / 79% -8%, line to 100% 100%, line to 0 100%, close)',
    },
  },
  '@media (max-width: 760px)': { minHeight: 0 },
});

export const HeroCopy = styled('div')({
  marginInline: 'auto',
  maxWidth: '96rem',
  padding: 'clamp(3rem, 6vw, 6rem) clamp(1.25rem, 5vw, 5rem)',
  pointerEvents: 'none',
  width: '100%',
  zIndex: 1,
  '& > *': { pointerEvents: 'auto' },
  '& h1': {
    color: brand.white,
    fontSize: 'clamp(2.8rem, 5.1vw, 5.25rem)',
    fontWeight: 750,
    letterSpacing: '-.055em',
    lineHeight: 1.01,
    maxWidth: 'min(52%, 11em)',
    '& em': {
      color: brand.leaf,
      display: 'block',
      fontFamily: brand.serif,
      fontWeight: 500,
      letterSpacing: '-.045em',
      marginTop: '.08em',
    },
  },
  '& p:not(:first-of-type)': {
    color: brand.heroBodyText,
    fontSize: 'clamp(1rem, 1.45vw, 1.3rem)',
    lineHeight: 1.5,
    marginTop: '1.5rem',
    maxWidth: 'min(43%, 31rem)',
  },
  '@media (max-width: 760px)': {
    padding: '2.6rem 1.25rem 1.75rem',
    '& h1': { fontSize: 'clamp(2.55rem, 9vw, 4rem)', maxWidth: '14em' },
    '& p:not(:first-of-type)': { marginTop: '1rem', maxWidth: '32rem' },
  },
});

export const HeroEyebrow = styled('p')({
  color: brand.heroEyebrowText,
  fontSize: '.78rem',
  fontWeight: 740,
  letterSpacing: '.14em',
  lineHeight: 1.5,
  margin: '0 0 1.25rem',
  textTransform: 'uppercase',
});

export const HeroActions = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.65rem',
  marginTop: '1.65rem',
  maxWidth: '48%',
  '& > a': {
    fontSize: '.95rem',
    minHeight: '3rem',
    paddingInline: '1.05rem',
    textTransform: 'none',
    '&:focus-visible': { outline: `2px solid ${brand.white}`, outlineOffset: 4 },
  },
  '& .MuiButton-outlined': {
    borderColor: brand.heroOutline,
    color: brand.white,
    '&:hover': { background: brand.whiteHoverOverlay, borderColor: brand.white },
  },
  '@media (max-width: 760px)': { maxWidth: 'none' },
});

const heroQuoteFade = `linear-gradient(to top, ${brand.heroQuoteFade} 0%, ${brand.heroQuoteFade} 25%, transparent 72%)`;
const heroImageBlend = `linear-gradient(90deg, ${brand.tealSurface} 0%, ${brand.tealSurface} 4%, ${brand.heroImageFade} 29%, transparent 74%)`;

export const HeroArt = styled('div')({
  background: brand.heroImageFallback,
  inset: '0 0 0 auto',
  overflow: 'hidden',
  position: 'absolute',
  width: '58%',
  '&::after': {
    background: `${heroImageBlend}, ${heroQuoteFade}`,
    content: '""',
    inset: 0,
    pointerEvents: 'none',
    position: 'absolute',
  },
  '& > img': {
    display: 'block',
    height: '100%',
    inset: 0,
    objectFit: 'cover',
    opacity: 0,
    position: 'absolute',
    transition: 'opacity .85s ease',
    width: '100%',
    '&[data-visible="true"]': { opacity: 1 },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  '@media (max-width: 760px)': {
    aspectRatio: '1.55',
    minHeight: '15rem',
    position: 'relative',
    width: '100%',
    '&::after': {
      background: `linear-gradient(180deg, ${brand.tealSurface} 0%, transparent 21%), ${heroQuoteFade}`,
    },
  },
});

export const PillarsGrid = styled('div')({
  ...shell,
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'clamp(.75rem, 1.5vw, 1.5rem)',
  padding: 'clamp(1.25rem, 3vw, 3rem) clamp(1.25rem, 5vw, 5rem)',
  '@media (max-width: 850px)': {
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
});

export const PillarLink = styled(Link)({
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  gridTemplateAreas: '"icon arrow" "copy copy"',
  gap: 'clamp(.85rem, 1.6vw, 1.5rem)',
  alignItems: 'center',
  padding: 'clamp(1rem, 2vw, 2rem)',
  background: brand.surface,
  border: `1px solid ${brand.border}`,
  borderRadius: '1.1rem',
  boxShadow: `0 .85rem 1.8rem -.6rem ${brand.pillarShadow}`,
  textDecoration: 'none',
  transition: 'background-color .2s ease, border-color .2s ease, box-shadow .2s ease',
  '&:hover, &:focus-visible': {
    background: brand.tint,
    borderColor: brand.sage,
    boxShadow: `0 1rem 2rem -.5rem ${brand.pillarShadow}`,
  },
  '&:focus-visible': { outline: `2px solid ${brand.focus}`, outlineOffset: 3 },
  '& > span': { gridArea: 'icon' },
  '& > div': { gridArea: 'copy' },
  '& > svg': { gridArea: 'arrow', fontSize: '1.3rem', color: brand.action },
  '@media (max-width: 850px)': {
    gridTemplateAreas: '"icon copy arrow"',
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
  },
  '@media (prefers-reduced-motion: no-preference)': {
    '& > svg': { transition: 'transform .2s ease' },
    '&:hover > svg': { transform: 'translateX(3px)' },
  },
  '& h2': {
    margin: 0,
    fontFamily: 'inherit',
    fontWeight: 760,
    fontSize: 'clamp(1.1rem, 2vw, 1.85rem)',
  },
  '& p': {
    color: brand.muted,
    margin: '.35rem 0 0',
    fontSize: 'clamp(.9rem, 1.05vw, 1.05rem)',
    lineHeight: 1.45,
  },
});

export const PillarIcon = styled('span', {
  shouldForwardProp: prop => prop !== 'tone',
})<{ tone: string }>(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 'clamp(2.65rem, 4.3vw, 3.75rem)',
  aspectRatio: '1',
  color: brand.teal,
  position: 'relative',
  isolation: 'isolate',
  '&::before': {
    content: "''",
    position: 'absolute',
    inset: 0,
    zIndex: -1,
    background:
      { yellow: brand.pillarYellow, leaf: brand.pillarLeaf, blue: brand.pillarBlue }[tone] ??
      brand.sage,
    borderRadius: '.8rem',
  },
  '& svg': { width: '56%', height: '56%' },
}));

export const HomeIntro = styled('div')({
  background: `linear-gradient(180deg, ${brand.surface}, ${brand.tint} 45%, ${brand.welcomeGradientEnd})`,
  isolation: 'isolate',
  overflow: 'hidden',
  position: 'relative',
  '&::before, &::after': {
    content: '""',
    inset: 0,
    pointerEvents: 'none',
    position: 'absolute',
    zIndex: -1,
  },
  '&::before': {
    background: `linear-gradient(150deg, ${brand.tint} 16%, ${brand.welcomeLeftWave} 72%)`,
    clipPath:
      'polygon(0 9%, 9% 14%, 19% 27%, 31% 44%, 42% 54%, 53% 58%, 65% 54%, 80% 44%, 100% 38%, 100% 100%, 0 100%)',
    '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
      clipPath:
        'shape(from 0 9%, curve to 53% 58% with 18% 9% / 32% 60%, curve to 100% 38% with 70% 57% / 84% 35%, line to 100% 100%, line to 0 100%, close)',
    },
  },
  '&::after': {
    background: `linear-gradient(160deg, ${brand.welcomeGradientEnd} 52%, ${brand.welcomeForeground})`,
    clipPath:
      'polygon(0 76%, 16% 80%, 35% 82%, 49% 77%, 60% 67%, 70% 56%, 80% 45%, 90% 33%, 100% 16%, 100% 100%, 0 100%)',
    '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
      clipPath:
        'shape(from 0 76%, curve to 48% 78% with 17% 80% / 34% 86%, curve to 100% 16% with 66% 66% / 89% 39%, line to 100% 100%, line to 0 100%, close)',
    },
  },
  '@media (max-width: 850px)': {
    '&::before, &::after': { top: '26%' },
  },
});

export const ContentSplit = styled('div')({
  ...shell,
  ...contentSection,
  ...split,
});
export const WelcomeSection = styled('section')({
  ...shell,
  ...contentSection,
  ...split,
  alignItems: 'start',
  paddingBlockStart: 'clamp(1.25rem, 3vw, 3rem)',
  '& > div > p': { marginTop: 0 },
  '& > div > a': { marginTop: '1.25rem', textTransform: 'none' },
});

export const WelcomeHeading = styled('h2')({ maxWidth: '15ch', textWrap: 'balance' });

export const HeroQuote = styled('div')({
  bottom: heroEdgeHeight,
  color: brand.white,
  insetInline: 0,
  padding: '.75rem clamp(1rem, 3vw, 2.5rem)',
  position: 'absolute',
  textAlign: 'center',
  textShadow: `0 1px 3px ${brand.black}, 0 2px 8px ${brand.quoteShadow}`,
  zIndex: 1,
});

export const HeroQuoteSlides = styled('div')({
  display: 'grid',
  '& figure': {
    gridArea: '1 / 1',
    margin: 0,
    alignSelf: 'end',
    opacity: 1,
    transform: 'translateY(0)',
    transition: 'opacity .8s ease .25s, transform .8s ease-out .25s',
    '&[aria-hidden="true"]': {
      opacity: 0,
      transform: 'translateY(6px)',
      visibility: 'hidden',
      transition: 'opacity .4s ease-in, visibility 0s .4s, transform 0s .4s',
    },
  },
  '& blockquote': {
    fontFamily: brand.serif,
    margin: '0 auto',
    maxWidth: '42ch',
    fontSize: 'clamp(1rem, 1.45vw, 1.4rem)',
    fontWeight: 620,
    lineHeight: 1.24,
    letterSpacing: '-.035em',
  },
  '& figcaption': { marginTop: '.3rem', fontSize: '.8rem' },
  '@media (prefers-reduced-motion: reduce)': {
    '& figure, & figure[aria-hidden="true"]': { transform: 'none', transition: 'none' },
  },
});

export const ContentSection = styled('section')({ ...shell, ...contentSection });

export const SupportGrid = styled('div')({
  ...split,
  '@media (min-width: 900px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
  '@media (max-width: 899px)': { gridTemplateColumns: '1fr' },
  marginTop: '1.6rem',
  '& > article': {
    background: brand.surface,
    border: `1px solid ${brand.border}`,
    boxShadow: `0 .85rem 1.8rem -.6rem ${brand.pillarShadow}`,
  },
});

export const DetailCard = styled('article')({
  padding: 'clamp(1.15rem, 2.8vw, 2.65rem)',
  background: brand.supportSage,
  borderRadius: '1.4rem',
  '&:nth-of-type(2)': { background: brand.supportBlue },
  '& > svg': {
    width: '2.1rem',
    height: '2.1rem',
    marginBottom: '.75rem',
    color: brand.teal,
    strokeWidth: 1.55,
  },
  '@media (max-width: 660px)': { borderRadius: '1rem' },
});

export const TextLink = styled(Link)({
  color: brand.action,
  display: 'inline-block',
  marginTop: '1rem',
  textUnderlineOffset: '.2em',
  fontWeight: 650,
  '&:hover': { color: brand.linkHover },
});

const aboutWave = {
  content: '""',
  height: 'clamp(2.5rem, 5.5vw, 6rem)',
  insetInline: 0,
  pointerEvents: 'none',
  position: 'absolute',
  clipPath: 'polygon(0 0, 100% 0, 100% 65%, 75% 35%, 50% 55%, 25% 85%, 0 40%)',
  '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
    clipPath:
      'shape(from 0 0, line to 100% 0, line to 100% 65%, curve to 50% 55% with 82% 12% / 68% 22%, curve to 0 40% with 30% 94% / 16% 94%, close)',
  },
} as const;

export const AboutSection = styled('section')({
  background: brand.paper,
  position: 'relative',
  '&::before': {
    ...aboutWave,
    background: brand.paper,
    bottom: 'calc(100% - 1px)',
    transform: 'rotate(180deg)',
  },
  '&::after': {
    ...aboutWave,
    background: brand.tint,
    bottom: '-1px',
    transform: 'scaleY(-1)',
  },
});

export const AboutCard = styled(DetailCard)({
  background: brand.surface,
  border: `1px solid ${brand.border}`,
});

export const HomeClosing = styled('div')({
  background: `linear-gradient(155deg, ${brand.tint}, ${brand.sage} 62%, ${brand.welcomeLeftWave})`,
  '&::before': {
    background: brand.tint,
    top: '-1px',
    clipPath: 'polygon(0 0, 100% 0, 100% 35%, 75% 70%, 50% 45%, 25% 30%, 0 90%)',
    '@supports (clip-path: shape(from 0 0, line to 100% 100%, close))': {
      clipPath:
        'shape(from 0 0, line to 100% 0, line to 100% 35%, curve to 50% 45% with 82% 96% / 66% 74%, curve to 0 90% with 30% 8% / 18% 25%, close)',
    },
    content: '""',
    height: 'clamp(2rem, 5vw, 5rem)',
    insetInline: 0,
    position: 'absolute',
    pointerEvents: 'none',
  },
  paddingBottom: 'clamp(1.75rem, 5vw, 5rem)',
  position: 'relative',
  '&::after': footerCurve,
});
