import { mobilePhotoHeadingStyles } from './pageFlowStyles';
import { brand } from './tokens';
import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link } from '@tanstack/react-router';

export const PageSection = styled(Box)({
  '--photo-content-inline-padding': 'clamp(1.25rem, 5.05vw, 4.85rem)',
  maxWidth: '96rem',
  marginInline: 'auto',
  padding: 'clamp(3.25rem, 6vw, 5.75rem) var(--photo-content-inline-padding)',
  paddingTop: 'var(--photo-header-top-padding, clamp(3.25rem, 6vw, 5.75rem))',
  '& h1': {
    fontSize: 'clamp(2.6rem, 6.3vw, 5.2rem)',
    letterSpacing: '-.063em',
    lineHeight: '1.05',
  },
  '& h2': { fontSize: 'clamp(1.55rem, 2.8vw, 2.45rem)' },
  '& h3': { fontSize: 'clamp(1.45rem, 2.2vw, 2rem)', lineHeight: '1.15', letterSpacing: '-.04em' },
  '& p': { maxWidth: '38rem', fontSize: 'clamp(1rem, 1.3vw, 1.18rem)', marginTop: '.8rem' },
  '& .action': { marginTop: '1.25rem' },
}) as typeof Box;

export const PhotoPageHeading = styled('header')({
  minHeight: 'var(--desktop-photo-heading-height, clamp(14rem, 18vw, 19rem))',
  '& h1': { maxWidth: '48%' },
  '@media (min-width: 900px)': {
    '& + section': { marginTop: 0 },
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    paddingBottom: 'clamp(3.5rem, 5vw, 5rem)',
  },
  '@media (max-width: 899px)': {
    ...mobilePhotoHeadingStyles,
    '& h1': { maxWidth: 'none' },
    '& + section': { marginTop: '.8rem' },
    marginBottom: '.6rem',
  },
});

export const DetailCard = styled(Box)({
  padding: 'clamp(1.15rem, 2.8vw, 2.65rem)',
  background: brand.surface,
  border: `1px solid ${brand.border}`,
  borderRadius: '1.4rem',
  boxShadow: `0 .85rem 1.8rem -.6rem ${brand.pillarShadow}`,
  '@media (max-width: 660px)': { borderRadius: '1rem' },
}) as typeof Box;

export const DetailIntro = styled('p')({
  '&&': { maxWidth: '42rem', fontSize: 'clamp(1.12rem, 1.9vw, 1.45rem)' },
});

export const DetailBlock = styled(Box)({ marginTop: 'clamp(1.7rem, 4vw, 3.4rem)' }) as typeof Box;

export const PolicyContent = styled(Box)({
  marginTop: 'clamp(1.7rem, 4vw, 3.4rem)',
  maxWidth: '49rem',
  '&& p': { maxWidth: 'none' },
  '& h2': { marginTop: '1.55rem' },
  '& li': { marginBottom: '.45rem' },
  '& a': { textUnderlineOffset: '.2em' },
}) as typeof Box;

export const SupportGrid = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'clamp(1rem, 3vw, 2.65rem)',
  marginTop: '1.6rem',
  '@media (max-width: 660px)': { gridTemplateColumns: '1fr' },
});

export const FounderCard = styled(DetailCard)({
  '[data-theme="dark"] &::before': {
    opacity: 0.56,
  },
  isolation: 'isolate',
  overflow: 'hidden',
  position: 'relative',
  '&::before': {
    backgroundPosition: 'right top',
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'contain',
    content: '""',
    height: 'min(25rem, 95%)',
    insetInlineEnd: 0,
    maskImage: 'radial-gradient(ellipse at 72% 25%, black 18%, transparent 70%)',
    opacity: 0.24,
    pointerEvents: 'none',
    position: 'absolute',
    top: 0,
    width: 'min(80%, 23rem)',
    zIndex: -1,
  },
  '& img': {
    width: 'min(100%, 10rem)',
    height: 'auto',
    borderRadius: '1rem',
    marginBottom: '1rem',
  },
  '@media (max-width: 660px)': {
    '& img': {
      display: 'block',
      width: 'min(10rem, 48%)',
    },
    '&::before': {
      aspectRatio: '3 / 4',
      height: 'auto',
      maxHeight: '15.5rem',
      top: 0,
      width: '57%',
      maskImage: 'radial-gradient(ellipse at 50% 42%, black 38%, transparent 74%)',
    },
  },
}) as typeof Box;

export const FeesGrid = styled(DetailBlock)({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '1rem',
  '@media (max-width: 660px)': { gridTemplateColumns: '1fr' },
});

export const Fee = styled('p')({
  '& strong': { fontSize: '2.5em', fontWeight: '760', lineHeight: '.9', color: brand.teal },
});

export const TopicList = styled('ul')({
  padding: 0,
  listStyle: 'none',
  maxWidth: '52rem',
  '& li': { borderTop: `1px solid ${brand.contentDivider}`, padding: '.95rem 0' },
  '& p': { marginTop: '.35rem' },
});

export const ApproachList = styled('ul')({ paddingLeft: '1.25rem', lineHeight: '1.7' });
export const DetailActions = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '.65rem',
});

export const PageLinkGrid = styled('ul')({
  padding: 0,
  listStyle: 'none',
  display: 'grid',
  gap: '1rem',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  maxWidth: '58rem',
  marginTop: 'clamp(1.7rem, 4vw, 3.4rem)',
  '@media (max-width: 660px)': { gridTemplateColumns: '1fr' },
  '& a': {
    display: 'grid',
    gridTemplateColumns: 'auto 1fr auto',
    alignItems: 'center',
    gap: '.8rem',
    borderRadius: '.75rem',
    background: brand.surface,
    border: `1px solid ${brand.border}`,
    padding: '1rem',
    height: '100%',
    textDecoration: 'none',
    fontWeight: '680',
    '&:hover': { background: brand.contentActionHover },
  },
  '& .page-link-description': {
    color: brand.muted,
    display: 'block',
    fontSize: '.9rem',
    fontWeight: 400,
    lineHeight: 1.5,
    marginTop: '.25rem',
  },
  '& .page-link-icon': {
    background: brand.tint,
    borderRadius: '.75rem',
    color: brand.teal,
    display: 'grid',
    height: '2.75rem',
    placeItems: 'center',
    width: '2.75rem',
  },
  '& a > svg:last-child': { color: brand.action, fontSize: '1.15rem' },
});

export const ContactAddress = styled('address')({
  display: 'grid',
  gap: '.85rem',
  fontStyle: 'normal',
  alignContent: 'start',
  '& > *': { display: 'flex', gap: '.7rem', alignItems: 'flex-start', width: 'fit-content' },
  '& svg': { width: '1.2rem', height: '1.2rem', flex: 'none', marginTop: '.15rem' },
});

export const PortalHeading = styled('div')({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'end',
  gap: '1rem',
  flexWrap: 'wrap',
  marginBottom: '1.25rem',
  '@media (max-width: 660px)': { paddingInline: '.5rem' },
});

export const TextLink = styled(Link)({
  color: brand.action,
  display: 'inline-block',
  marginTop: '1rem',
  textUnderlineOffset: '.2em',
  fontWeight: '650',
  '&:hover': { color: brand.linkHover },
});
