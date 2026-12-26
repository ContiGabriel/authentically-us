import { discoveryActionStyles } from '../../theme/discoveryActionStyles';
import { brand } from '../../theme/tokens';
import ButtonBase from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import { Link } from '@tanstack/react-router';

export const NavGroup = styled('div')({ position: 'relative' });

const linkStyle = {
  '&:hover': { color: brand.linkHover },
  color: brand.ink,
  fontSize: 'clamp(.875rem, 1.05vw, 1.03rem)',
  fontWeight: 630,
  textDecoration: 'none',
} as const;

const navLinkStyle = {
  ...linkStyle,
  '@media (max-width: 1280px)': {
    '&:hover, &[aria-current], &[aria-expanded="true"]': {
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
  '&[aria-current]::after': {
    '@media (max-width: 1280px)': { display: 'none' },
    background: brand.secondary,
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
  ...discoveryActionStyles,
  alignItems: 'center',
  borderRadius: '.75rem',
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
  '@media (min-width: 1281px)': {
    '&#resources-links': {
      maxHeight: 'calc(100dvh - 8rem)',
      overflowY: 'auto',
      whiteSpace: 'nowrap',
      width: 'max-content',
    },
  },
  '&[hidden]': { display: 'none' },
  '& a': {
    ...linkStyle,
    '@media (max-width: 1280px)': {
      '&:hover, &[aria-current="page"]': { background: brand.mobileMenuActive, color: brand.teal },
      alignItems: 'center',
      display: 'flex',
      fontSize: '.9rem',
      minHeight: '2.75rem',
      overflowWrap: 'anywhere',
    },
    '&:hover': { background: brand.menuItemHover },
    '&[aria-current="page"]': { color: brand.linkHover },
    borderRadius: '.6rem',
    display: 'block',
    padding: '.65rem .75rem',
  },
  background: brand.paper,
  border: `1px solid ${brand.menuBorder}`,
  borderRadius: '.8rem',
  boxShadow: `0 .7rem 1.6rem ${brand.menuShadow}`,
  left: 0,
  minWidth: '13rem',
  padding: '.35rem',
  position: 'absolute',
  top: '100%',
});
