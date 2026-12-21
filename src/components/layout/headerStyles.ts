import { brand } from '../../theme/tokens';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import { Link } from '@tanstack/react-router';

export const compactHeaderMedia = '@media (max-width: 1280px)';

export const HeaderSurface = styled('div', { shouldForwardProp: prop => prop !== 'scrolled' })<{
  scrolled: boolean;
}>(({ scrolled }) => ({
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  backdropFilter: 'blur(16px)',
  backgroundColor: scrolled ? brand.headerSurface : brand.paper,
  borderBottom: `1px solid ${scrolled ? brand.headerDivider : 'transparent'}`,
  boxShadow: scrolled ? `0 .45rem 1.5rem ${brand.headerShadow}` : 'none',
  position: 'sticky',
  top: 0,
  transition: 'background-color .2s ease, box-shadow .2s ease, border-color .2s ease',
  zIndex: 1100,
}));

export const HeaderFrame = styled('header')({
  '@media (max-width: 1280px)': { height: '5.1rem', paddingInlineEnd: '1rem' },
  '@media (max-width: 360px)': { paddingInline: '.65rem' },
  '@media (max-width: 660px)': { height: '4.8rem' },
  alignItems: 'center',
  display: 'flex',
  gap: 'clamp(.5rem, 1vw, 1rem)',
  height: 'clamp(5rem, 7vw, 6.75rem)',
  justifyContent: 'space-between',
  marginInline: 'auto',
  maxWidth: '96rem',
  paddingInline: 'clamp(1rem, 2vw, 3rem)',
  position: 'relative',
  zIndex: 3,
});

export const BrandLink = styled(Link)({
  '& img': {
    '@media (max-width: 1280px)': { width: 'clamp(3.5rem, 5.1vw, 4.2rem)' },
    '@media (max-width: 360px)': { width: '36px' },
    '@media (max-width: 660px)': { width: 'clamp(2.65rem, 12vw, 3.6rem)' },
    '@media (min-width: 1281px) and (max-width: 1750px)': { width: '3.6rem' },
    height: 'auto',
    width: 'clamp(3.9rem, 5.1vw, 4.9rem)',
  },
  alignItems: 'center',
  color: brand.teal,
  display: 'inline-flex',
  flex: 'none',
  gap: 'clamp(.5rem, 1.05vw, 1rem)',
  textDecoration: 'none',
});

export const BrandName = styled('span')({
  '@media (max-width: 1280px)': { fontSize: 'clamp(1.52rem, 2.55vw, 2.1rem)' },
  '@media (max-width: 360px)': { fontSize: 'clamp(1rem, 5vw, 1.2rem)' },
  '@media (max-width: 660px)': { fontSize: 'clamp(1.25rem, 5.2vw, 1.75rem)' },
  '@media (min-width: 1281px) and (max-width: 1750px)': {
    fontSize: 'clamp(1.65rem, 2.2vw, 2.3rem)',
  },
  '& span': { color: brand.wordmarkAccent },
  display: 'block',
  fontSize: 'clamp(1.7rem, 2.8vw, 2.7rem)',
  fontWeight: 760,
  letterSpacing: '-.065em',
  lineHeight: 1,
  whiteSpace: 'nowrap',
});

export const Tagline = styled('span')({
  '@media (max-width: 1280px)': { maxWidth: '10.4rem', paddingLeft: '.75rem' },
  '@media (max-width: 660px)': { display: 'none' },
  '@media (min-width: 1281px) and (max-width: 1500px)': { display: 'none' },
  '@media (min-width: 1281px) and (max-width: 1750px)': {
    fontSize: '.68rem',
    maxWidth: '8rem',
    paddingLeft: '.65rem',
  },
  borderLeft: `1px solid ${brand.teal}`,
  fontSize: 'clamp(.68rem, .85vw, .82rem)',
  fontWeight: 760,
  letterSpacing: '.15em',
  lineHeight: 1.55,
  maxWidth: '14.8rem',
  paddingLeft: '1.45rem',
  textTransform: 'uppercase',
});

export const MobileToggle = styled(Button)({
  '@media (max-width: 1280px)': {
    '&:hover, &[aria-expanded="true"]': { background: brand.menuToggleHover },
    '& .MuiSvgIcon-root': { fontSize: '1.5rem' },
    background: 'transparent',
    borderRadius: '.75rem',
    color: brand.teal,
    display: 'inline-flex',
    flexShrink: 0,
    minHeight: '2.75rem',
    minWidth: '2.75rem',
    padding: 0,
  },
  display: 'none',
});

export const HeaderControls = styled('div')({
  alignItems: 'center',
  display: 'flex',
  flexShrink: 0,
  gap: '.35rem',
});

export const PrimaryNav = styled('nav', { shouldForwardProp: prop => prop !== 'open' })<{
  open: boolean;
}>(({ open }) => ({
  '@media (max-width: 1280px)': {
    alignItems: 'stretch',
    background: brand.paper,
    border: `1px solid ${brand.mobileMenuBorder}`,
    borderRadius: '1rem',
    boxShadow: `0 .8rem 1.6rem ${brand.mobileMenuShadow}`,
    display: open ? 'flex' : 'none',
    flexDirection: 'column',
    gap: '.125rem',
    inset: 'calc(100% - .2rem) 1rem auto',
    maxHeight: 'calc(100dvh - 100% - .8rem)',
    overflowY: 'auto',
    padding: '.55rem',
    position: 'absolute',
  },
  alignItems: 'center',
  display: 'flex',
  flex: 1,
  gap: 'clamp(.35rem, .65vw, .75rem)',
  justifyContent: 'space-between',
}));
