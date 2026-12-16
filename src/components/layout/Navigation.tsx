import { brand } from '../../theme/tokens';
import { Button, ButtonBase } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link } from '@tanstack/react-router';

export const HeaderSurface = styled('div', { shouldForwardProp: prop => prop !== 'scrolled' })<{
  scrolled: boolean;
}>(({ scrolled }) => ({
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  backdropFilter: 'blur(16px)',
  backgroundColor: scrolled ? 'rgba(250, 248, 245, .94)' : brand.paper,
  borderBottom: `1px solid ${scrolled ? '#0b35371c' : 'transparent'}`,
  boxShadow: scrolled ? '0 .45rem 1.5rem #0b353715' : 'none',
  position: 'sticky',
  top: 0,
  transition: 'background-color .2s ease, box-shadow .2s ease, border-color .2s ease',
  zIndex: 1100,
}));

export const HeaderFrame = styled('header')({
  '@media (max-width: 1280px)': { height: '5.1rem', paddingInlineEnd: '1rem' },
  '@media (max-width: 660px)': { height: '4.8rem' },
  alignItems: 'center',
  display: 'flex',
  gap: '2vw',
  height: 'clamp(5rem, 7vw, 6.75rem)',
  justifyContent: 'space-between',
  marginInline: 'auto',
  maxWidth: '96rem',
  paddingInline: 'clamp(1rem, 5vw, 4.8rem) clamp(1rem, 1.35vw, 1.3rem)',
  paddingRight: 0,
  position: 'relative',
  zIndex: 3,
});

export const BrandLink = styled(Link)({
  '& img': {
    '@media (max-width: 1280px)': { width: 'clamp(3.5rem, 5.1vw, 4.2rem)' },
    '@media (max-width: 660px)': { width: 'clamp(2.65rem, 12vw, 3.6rem)' },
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
  '@media (max-width: 660px)': { fontSize: 'clamp(1.25rem, 5.2vw, 1.75rem)' },
  '& span': { color: '#648338' },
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
    '&:hover, &[aria-expanded="true"]': { background: '#e0eadc' },
    '& .MuiSvgIcon-root': { fontSize: '1.2rem' },
    background: brand.tint,
    borderRadius: '.75rem',
    color: brand.teal,
    display: 'inline-flex',
    flexShrink: 0,
    fontSize: '.875rem',
    fontWeight: 700,
    gap: '.4rem',
    lineHeight: 1.25,
    minHeight: '2.75rem',
    minWidth: '2.75rem',
    paddingInline: '.75rem',
    textTransform: 'none',
  },
  display: 'none',
});

export const PrimaryNav = styled('nav', { shouldForwardProp: prop => prop !== 'open' })<{
  open: boolean;
}>(({ open }) => ({
  '@media (max-width: 1280px)': {
    alignItems: 'stretch',
    background: brand.paper,
    border: '1px solid #0b353730',
    borderRadius: '1rem',
    boxShadow: '0 .8rem 1.6rem #0b353725',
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
  gap: '.75rem',
  justifyContent: 'space-between',
}));

export const NavGroup = styled('div')({ position: 'relative' });

const linkStyle = {
  '&:hover': { color: '#315f43' },
  color: brand.ink,
  fontSize: 'clamp(.875rem, 1.05vw, 1.03rem)',
  fontWeight: 630,
  textDecoration: 'none',
} as const;

const navLinkStyle = {
  ...linkStyle,
  '@media (max-width: 1280px)': {
    '&:hover, &[aria-current="page"], &[aria-expanded="true"]': {
      background: brand.tint,
      color: brand.teal,
    },
    '&[aria-expanded] > svg:last-child': { marginInlineStart: 'auto' },
    '&[aria-expanded="true"] > svg:last-child': { transform: 'rotate(180deg)' },
    borderRadius: '.65rem',
    fontSize: '.95rem',
    justifyContent: 'flex-start',
    minHeight: '2.75rem',
    padding: '.55rem .75rem',
    textAlign: 'start',
    whiteSpace: 'normal',
    width: '100%',
  },
  '&[aria-current="page"]::after': {
    '@media (max-width: 1280px)': { display: 'none' },
    background: '#9ab74d',
    borderRadius: '1rem',
    content: '""',
    height: '.22rem',
    inset: 'auto -.2rem -.23rem',
    position: 'absolute',
  },
  alignItems: 'center',
  background: 'transparent',
  border: 0,
  cursor: 'pointer',
  display: 'inline-flex',
  gap: '.4rem',
  padding: '.55rem .2rem',
  position: 'relative',
  whiteSpace: 'nowrap',
} as const;

export const NavLink = styled(Link)(navLinkStyle);

export const BookingNavLink = styled(Link, {
  shouldForwardProp: prop => prop !== 'mobile',
})<{ mobile?: boolean }>(({ mobile }) => ({
  '@media (max-width: 1280px)': {
    display: mobile ? 'inline-flex' : 'none',
    marginBlockEnd: '.4rem',
  },
  '&:hover': { backgroundColor: brand.teal, color: '#fff' },
  alignItems: 'center',
  backgroundColor: brand.action,
  borderRadius: '.75rem',
  color: '#fff',
  display: mobile ? 'none' : 'inline-flex',
  flexShrink: 0,
  fontSize: '.9rem',
  fontWeight: 700,
  justifyContent: 'center',
  minHeight: '2.75rem',
  paddingInline: '.95rem',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
}));
export const NavTrigger = styled(ButtonBase)(navLinkStyle);

export const Dropdown = styled('div')({
  '@media (max-width: 1280px)': {
    background: brand.tint,
    border: 0,
    borderInlineStart: `2px solid ${brand.sage}`,
    borderRadius: '.2rem .65rem .65rem .2rem',
    boxShadow: 'none',
    margin: '.2rem .55rem .45rem',
    minWidth: 0,
    padding: '.25rem .4rem',
    position: 'static',
  },
  '&[hidden]': { display: 'none' },
  '& a': {
    ...linkStyle,
    '@media (max-width: 1280px)': {
      '&:hover, &[aria-current="page"]': { background: '#dfeadb', color: brand.teal },
      alignItems: 'center',
      display: 'flex',
      fontSize: '.9rem',
      minHeight: '2.75rem',
      overflowWrap: 'anywhere',
    },
    '&:hover': { background: '#edf2e3' },
    '&[aria-current="page"]': { color: '#315f43' },
    borderRadius: '.6rem',
    display: 'block',
    padding: '.65rem .75rem',
  },
  background: brand.paper,
  border: '1px solid #0b353724',
  borderRadius: '.8rem',
  boxShadow: '0 .7rem 1.6rem #0b35371a',
  left: 0,
  minWidth: '13rem',
  padding: '.35rem',
  position: 'absolute',
  top: '100%',
});

export const AccountTrigger = styled(NavTrigger)({
  '@media (max-width: 1280px)': {
    borderRadius: '50%',
    justifyContent: 'center',
    marginInlineStart: '.55rem',
    padding: 0,
    width: '2.75rem',
  },
  '&:focus-visible': { outline: `2px solid ${brand.focus}`, outlineOffset: 3 },
  '&:hover, &[aria-expanded="true"]': {
    background: '#cee1d3',
    boxShadow: '0 0 0 3px #dceade',
    color: brand.teal,
  },
  alignItems: 'center',
  background: 'linear-gradient(145deg, #f0f6ed, #d7e8dc)',
  border: '1px solid #a9c6b2',
  borderRadius: '50%',
  boxShadow: 'inset 0 0 0 2px #ffffff9c',
  color: brand.teal,
  display: 'inline-flex',
  flexShrink: 0,
  fontSize: '.9rem',
  fontWeight: 700,
  height: '2.75rem',
  justifyContent: 'center',
  padding: 0,
  width: '2.75rem',
});

export const AccountDropdown = styled(Dropdown)({
  '@media (max-width: 1280px)': { marginTop: '.4rem', minWidth: 0 },
  '& [role="alert"]': { color: '#8d3430', fontSize: '.875rem', padding: '.4rem .75rem' },
  '& a, & button': {
    '&:focus-visible': { outline: `2px solid ${brand.focus}`, outlineOffset: -2 },
    '&:hover': { background: '#edf2e3' },
    alignItems: 'center',
    display: 'flex',
    gap: '.65rem',
    minHeight: '2.75rem',
  },
  '& button': {
    background: 'transparent',
    border: 0,
    borderRadius: '.6rem',
    color: brand.teal,
    cursor: 'pointer',
    fontWeight: 630,
    padding: '.65rem .75rem',
    textAlign: 'left',
    width: '100%',
  },
  '& button svg, & a svg': { color: brand.muted },
  background: brand.surface,
  boxShadow: '0 .65rem 1.8rem #0b35371f',
  left: 'auto',
  minWidth: '14rem',
  right: 0,
  top: 'calc(100% + .5rem)',
});

export const AccountDot = styled('span')({
  background: '#45804f',
  borderRadius: '50%',
  height: '.5rem',
  width: '.5rem',
});

export const AccountStatus = styled('span')({
  alignItems: 'center',
  color: '#315e45',
  display: 'flex',
  fontSize: '.85rem',
  fontWeight: 750,
  gap: '.5rem',
  padding: '.65rem .75rem',
});
