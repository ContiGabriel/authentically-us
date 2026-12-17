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

export const HeroSection = styled('section')({
  alignItems: 'center',
  background: brand.teal,
  color: brand.surface,
  display: 'grid',
  isolation: 'isolate',
  minHeight: 'clamp(31rem, 43vw, 43rem)',
  position: 'relative',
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
    color: brand.surface,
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
  '& .MuiButton-contained': {
    background: brand.action,
    color: brand.white,
    '&:hover': { background: brand.discoveryHover },
  },
  '& .MuiButton-outlined': {
    borderColor: brand.heroOutline,
    color: brand.surface,
    '&:hover': { background: brand.whiteHoverOverlay, borderColor: brand.surface },
  },
  '@media (max-width: 760px)': { maxWidth: 'none' },
});

const heroQuoteFade = `linear-gradient(to top, ${brand.heroQuoteFade}, transparent 42%)`;

export const HeroArt = styled('div')({
  background: brand.heroImageFallback,
  inset: '0 0 0 auto',
  overflow: 'hidden',
  position: 'absolute',
  width: '58%',
  '&::after': {
    background: `${heroQuoteFade}, linear-gradient(90deg, ${brand.teal} 0%, ${brand.heroImageFade} 22%, transparent 62%)`,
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
      background: `${heroQuoteFade}, linear-gradient(180deg, ${brand.teal} 0%, transparent 21%)`,
    },
  },
});

export const PillarsGrid = styled('div')({
  ...shell,
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'clamp(.65rem, 1.25vw, 1.25rem)',
  padding: 'clamp(1.25rem, 2.5vw, 2.5rem) clamp(1.25rem, 5vw, 5rem)',
  '@media (max-width: 850px)': {
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
});

export const PillarLink = styled(Link)({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr) auto',
  gap: 'clamp(.65rem, 1.1vw, 1rem)',
  alignItems: 'center',
  padding: 'clamp(.9rem, 1.5vw, 1.5rem)',
  background: brand.surface,
  border: `1px solid ${brand.border}`,
  borderRadius: '1rem',
  textDecoration: 'none',
  transition: 'background-color .2s ease, border-color .2s ease',
  '&:hover, &:focus-visible': {
    background: brand.tint,
    borderColor: brand.sage,
  },
  '&:focus-visible': { outline: `2px solid ${brand.focus}`, outlineOffset: 3 },
  '& > svg': { fontSize: '1.15rem', color: brand.teal },
  '@media (prefers-reduced-motion: no-preference)': {
    '& > svg': { transition: 'transform .2s ease' },
    '&:hover > svg': { transform: 'translateX(3px)' },
  },
  '& h2': {
    margin: 0,
    fontFamily: 'inherit',
    fontWeight: 760,
    fontSize: 'clamp(1.1rem, 1.55vw, 1.5rem)',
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

export const WelcomeSection = styled('section')({
  background: `linear-gradient(120deg, ${brand.tint}, ${brand.welcomeGradientEnd})`,
  borderTop: `1px solid ${brand.welcomeBorder}`,
});

export const ContentSplit = styled('div')({
  ...shell,
  ...contentSection,
  ...split,
});
export const WelcomeSplit = styled('div')({
  ...shell,
  ...contentSection,
  '& > a': { marginTop: '1.25rem', textTransform: 'none' },
});

export const WelcomeHeading = styled('h2')({ maxWidth: '22em' });

export const HeroQuote = styled('div')({
  bottom: 0,
  color: brand.surface,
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
  marginTop: '1.6rem',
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
  display: 'inline-block',
  marginTop: '1rem',
  textUnderlineOffset: '.2em',
  fontWeight: 650,
  '&:hover': { color: brand.linkHover },
});

export const AboutSection = styled('section')({ background: brand.aboutSurface });
export const AboutCard = styled(DetailCard)({ background: brand.paper });
