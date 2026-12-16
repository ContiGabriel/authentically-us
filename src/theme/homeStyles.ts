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
  ...shell,
  position: 'relative',
  isolation: 'isolate',
  minHeight: 'clamp(32rem, 41.7vw, 40rem)',
  display: 'grid',
  alignItems: 'start',
  '@media (max-width: 1280px)': { minHeight: 'clamp(22rem, 42vw, 36rem)' },
  '@media (max-width: 660px)': { display: 'block' },
});

export const HeroCopy = styled('div')({
  position: 'relative',
  width: '46%',
  zIndex: 1,
  padding: 'clamp(2rem, 2.45vw, 2.35rem) 0 3rem clamp(1.65rem, 5.2vw, 5rem)',
  '& h1': {
    fontFamily: 'inherit',
    fontSize: 'clamp(3rem, 4.9vw, 4.7rem)',
    fontWeight: 780,
    lineHeight: 0.97,
    letterSpacing: '-.06em',
    '& em': {
      position: 'relative',
      display: 'block',
      width: 'fit-content',
      color: '#557b49',
      fontStyle: 'italic',
      fontWeight: 740,
      '& span': { color: '#6d893b' },
      '& svg': {
        position: 'absolute',
        bottom: '-.36em',
        right: 0,
        width: '49%',
        height: '.23em',
        overflow: 'visible',
        fill: 'none',
        stroke: '#9ab74d',
        strokeWidth: 5,
        strokeLinecap: 'round',
      },
    },
  },
  '& p:not(:first-of-type)': {
    maxWidth: '35rem',
    marginTop: 'clamp(1.75rem, 3.2vw, 3.1rem)',
    fontSize: 'clamp(1.08rem, 1.61vw, 1.55rem)',
    fontWeight: 460,
    letterSpacing: '-.015em',
    lineHeight: 1.25,
  },
  '@media (max-width: 1280px)': {
    width: '49%',
    paddingTop: 'clamp(2rem, 5.6vw, 3.4rem)',
    '& h1': { fontSize: 'clamp(2.5rem, 5.65vw, 3.35rem)', letterSpacing: '-.067em' },
  },
  '@media (max-width: 660px)': {
    width: '100%',
    padding: '1.55rem 1.2rem .65rem',
    '& h1': { maxWidth: '13em', fontSize: 'clamp(2.55rem, 9vw, 3.6rem)' },
    '& p:not(:first-of-type)': { marginTop: '1.2rem', maxWidth: '32rem', fontSize: '1.08rem' },
  },
});

export const HeroEyebrow = styled('p')({
  margin: '0 0 1.4rem',
  maxWidth: '35rem',
  color: brand.ink,
  fontSize: 'clamp(.72rem, 1.1vw, 1.06rem)',
  fontWeight: 780,
  lineHeight: 1.5,
  letterSpacing: '.26em',
  textTransform: 'uppercase',
  '@media (max-width: 660px)': { maxWidth: '32rem' },
});

export const HeroActions = styled('div')({
  marginTop: 'clamp(1.2rem, 1.85vw, 1.8rem)',
  display: 'flex',
  gap: '.65rem',
  flexWrap: 'wrap',
  '& > a': {
    paddingInline: '1em',
    minHeight: 'clamp(2.95rem, 3.78vw, 3.625rem)',
    fontSize: 'clamp(.9rem, 1.1vw, 1.1rem)',
    textTransform: 'none',
  },
  '@media (max-width: 660px)': {
    marginTop: '1.15rem',
    gap: '.6rem',
    '& > a': { fontSize: '.94rem', minHeight: '2.75rem' },
  },
});

export const HeroArt = styled('div')({
  position: 'absolute',
  top: 0,
  right: 0,
  width: '56.4%',
  '& svg': { width: '100%', aspectRatio: '866 / 700' },
  '& > svg img': {
    display: 'block',
    height: '100%',
    objectFit: 'cover',
    opacity: 0,
    transition: 'opacity .85s ease',
    width: '100%',
    '&[data-visible="true"]': { opacity: 1 },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  '@media (max-width: 1280px)': { top: 'auto', bottom: 0, width: '53%' },
  '@media (max-width: 660px)': {
    position: 'relative',
    width: '100%',
    maxWidth: '35rem',
    marginLeft: 'auto',
  },
});

export const PillarsGrid = styled('div')({
  ...shell,
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 'clamp(.6rem, 1.5vw, 1.25rem)',
  padding: '.55rem clamp(1.25rem, 3.2vw, 3rem) clamp(1.5rem, 2.2vw, 2.1rem)',
  '@media (max-width: 660px)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    rowGap: '1.4rem',
    padding: '.4rem .6rem 2rem',
  },
});

export const PillarLink = styled(Link)({
  display: 'grid',
  gridTemplateRows: 'auto auto 1fr',
  justifyItems: 'start',
  alignItems: 'start',
  position: 'relative',
  padding: 'clamp(.8rem, 2vw, 1.6rem)',
  background: brand.surface,
  border: `1px solid ${brand.border}`,
  borderRadius: '1.1rem',
  textDecoration: 'none',
  transition: 'background-color .2s ease, border-color .2s ease, transform .2s ease',
  '&:hover, &:focus-visible': {
    background: brand.tint,
    borderColor: brand.bookingControlBorder,
  },
  '@media (prefers-reduced-motion: no-preference)': {
    '&:hover': { transform: 'translateY(-3px)' },
    '&:hover svg': { transform: 'scale(1.09)' },
  },
  '& h2': {
    marginTop: '.55rem',
    fontFamily: 'inherit',
    fontWeight: 760,
    fontSize: 'clamp(1.25rem, 1.8vw, 1.72rem)',
  },
  '& p': {
    maxWidth: '17em',
    marginTop: '.55rem',
    fontSize: 'clamp(.98rem, 1.3vw, 1.25rem)',
    lineHeight: 1.28,
  },
  '@media (max-width: 660px)': {
    paddingInline: '.75rem',
    '& h2': { fontSize: 'clamp(1.12rem, 4.1vw, 1.5rem)' },
  },
});

export const PillarIcon = styled('span', {
  shouldForwardProp: prop => prop !== 'tone',
})<{ tone: string }>(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 'clamp(4.1rem, 6.4vw, 6.1rem)',
  aspectRatio: '1.25',
  color: brand.teal,
  position: 'relative',
  isolation: 'isolate',
  '&::before': {
    content: "''",
    position: 'absolute',
    inset: 0,
    zIndex: -1,
    background: { yellow: '#f2dfa0', leaf: '#dbe2a5', blue: '#c0d5e5' }[tone] ?? brand.sage,
    borderRadius: '62% 19% 65% 24% / 71% 25% 75% 25%',
    transform: 'rotate(-7deg)',
  },
  '& svg': { width: '56%', height: '79%', transition: 'transform .18s ease' },
}));

export const WelcomeSection = styled('section')({
  marginTop: 'clamp(1.25rem, 3.15vw, 3rem)',
  background: 'linear-gradient(120deg, #edf2e9, #e4ecd5)',
  borderTop: '1px solid #d5dfca',
});

export const ContentSplit = styled('div')({
  ...shell,
  ...contentSection,
  ...split,
});
export const WelcomeSplit = styled(ContentSplit)({ alignItems: 'center' });

export const WelcomeHeading = styled('h2')({ maxWidth: '12em' });

export const WelcomeQuote = styled('div')({
  padding: 'clamp(1.3rem, 3.6vw, 3rem)',
  background: 'linear-gradient(145deg, #edf6fa, #dcebf2)',
  border: '1px solid #c9dce6',
  borderRadius: '1.4rem 1.4rem 3.5rem 1.4rem',
  color: brand.teal,
  '& .quote-controls': { display: 'flex', gap: '.35rem', marginTop: '1rem' },
  '& .MuiIconButton-root': {
    border: '1px solid #aac2cf',
    color: brand.teal,
    '&:hover': { backgroundColor: '#cde1eb' },
  },
});

export const WelcomeQuoteSlides = styled('div')({
  display: 'grid',
  '& figure': {
    gridArea: '1 / 1',
    margin: 0,
    alignSelf: 'center',
    opacity: 1,
    transition: 'opacity .65s ease, visibility .65s',
    '&[aria-hidden="true"]': { opacity: 0, visibility: 'hidden' },
  },
  '& blockquote': {
    fontFamily: brand.serif,
    margin: 0,
    maxWidth: '20em',
    fontSize: 'clamp(1.25rem, 2.4vw, 2.2rem)',
    fontWeight: 620,
    lineHeight: 1.24,
    letterSpacing: '-.035em',
  },
  '& figcaption': { marginTop: '1rem', fontSize: '.98rem' },
  '@media (prefers-reduced-motion: reduce)': {
    '& figure': { transition: 'none' },
  },
});

export const ContentSection = styled('section')({ ...shell, ...contentSection });
export const SplitSection = styled('section')({ ...shell, ...contentSection, ...split });

export const SupportGrid = styled('div')({
  ...split,
  marginTop: '1.6rem',
});

export const DetailCard = styled('article')({
  padding: 'clamp(1.15rem, 2.8vw, 2.65rem)',
  background: '#e9f0e7',
  borderRadius: '1.4rem',
  '&:nth-of-type(2)': { background: '#e5edf3' },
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
  '&:hover': { color: '#315f43' },
});

export const AboutSection = styled('section')({ background: '#eef1df' });
export const AboutCard = styled(DetailCard)({ background: brand.paper });
