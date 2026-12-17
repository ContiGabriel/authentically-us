import { brand } from './tokens';
import type { CSSObject } from '@mui/material/styles';

export const accountPageSx: CSSObject = {
  maxWidth: '81rem',
  padding: 'clamp(2.5rem, 6vw, 6rem) clamp(1rem, 4vw, 3.5rem)',
};

export const accountCardSx: CSSObject = {
  padding: 'clamp(1.25rem, 3vw, 2.25rem)',
  border: `1px solid ${brand.border}`,
  borderRadius: '1.35rem',
  background: brand.surface,
  boxShadow: `0 .35rem 1.25rem ${brand.panelShadow}`,
  '& h1': {
    fontSize: 'clamp(2.5rem, 5.3vw, 4.5rem)',
    lineHeight: '1.02',
    letterSpacing: '-.064em',
    margin: '.75rem 0 1rem',
  },
  '& h2': { fontSize: 'clamp(1.35rem, 2.25vw, 1.8rem)' },
  '& p:not([role="alert"])': { color: brand.muted },
};

export const accountIconSx: CSSObject = {
  display: 'inline-grid',
  flex: 'none',
  width: '2.75rem',
  height: '2.75rem',
  placeItems: 'center',
  borderRadius: '.8rem',
  background: brand.accountSuccessSurface,
  color: brand.teal,
};

export const accountAlertSx: CSSObject = {
  marginBlock: '.5rem',
  padding: '.75rem',
  borderRadius: '.6rem',
  background: brand.accountErrorSurface,
  color: brand.accountErrorText,
};

export const appointmentsListSx: CSSObject = {
  '& ul': { margin: 0, padding: 0, listStyle: 'none' },
  '& li': {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    gap: '1rem',
    padding: '1.2rem 0',
    borderTop: `1px solid ${brand.border}`,
  },
  '& li:last-child': { paddingBottom: 0 },
};
