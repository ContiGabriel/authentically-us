import { brand } from '../../theme/tokens';
import { Dropdown, NavTrigger } from './menuStyles';
import { styled } from '@mui/material/styles';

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
