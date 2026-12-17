import { brand } from './tokens';
import { styled } from '@mui/material/styles';
import type { CSSObject } from '@mui/material/styles';

const portalPageSx: CSSObject = {
  maxWidth: '96rem',
  marginInline: 'auto',
  padding: 'clamp(3.25rem, 6vw, 5.75rem) clamp(1.25rem, 5.05vw, 4.85rem)',
  '& h1': { fontSize: 'clamp(2.6rem, 6.3vw, 5.2rem)', letterSpacing: '-.063em', lineHeight: 1.05 },
  '& h2': { fontSize: 'clamp(1.55rem, 2.8vw, 2.45rem)' },
  '& p': { maxWidth: '38rem', fontSize: 'clamp(1rem, 1.3vw, 1.18rem)', marginTop: '.8rem' },
};

const portalCardSx: CSSObject = {
  padding: 'clamp(1.15rem, 2.8vw, 2.65rem)',
  background: brand.supportSage,
  borderRadius: '1.4rem',
  '&:nth-of-type(2)': { background: brand.supportBlue },
  '@media (max-width: 660px)': { borderRadius: '1rem' },
};

export const PortalPage = styled('section')(portalPageSx);
export const BookingDemoPage = styled('article')(portalPageSx);
export const PortalCard = styled('section')(portalCardSx);
export const PortalForm = styled('form')(portalCardSx);

export const customBookingSx: CSSObject = {
  maxWidth: '68rem',
  '&:has(> header)': { padding: 0, overflow: 'hidden' },
  '& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root': {
    minHeight: '3rem',
    borderRadius: '.55rem',
    background: brand.white,
    color: brand.ink,
  },
  '& .MuiOutlinedInput-input, & .MuiPickersInputBase-sectionsContainer': { paddingBlock: '.7rem' },
  '& :is(.MuiOutlinedInput-root, .MuiPickersOutlinedInput-root):not(.Mui-error) :is(.MuiOutlinedInput-notchedOutline, .MuiPickersOutlinedInput-notchedOutline)':
    {
      borderColor: brand.bookingControlBorder,
    },
  '& :is(.MuiOutlinedInput-root, .MuiPickersOutlinedInput-root):not(.Mui-error):is(:hover, .Mui-focused) :is(.MuiOutlinedInput-notchedOutline, .MuiPickersOutlinedInput-notchedOutline)':
    {
      borderColor: brand.action,
    },
  '& fieldset:disabled :is(.MuiOutlinedInput-root, .MuiPickersOutlinedInput-root)': {
    opacity: '.65',
  },
  '& .MuiButton-contained': {
    minHeight: '3.4rem',
    paddingInline: '1.35rem',
    borderRadius: '100vw',
    fontSize: '1rem',
    fontWeight: '750',
    textTransform: 'none',
    boxShadow: 'none',
  },
};

export const bookingHeaderSx: CSSObject = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '.6rem .85rem',
  padding: 'clamp(1.15rem, 3vw, 2rem)',
  background: brand.tint,
  borderBottom: `1px solid ${brand.border}`,
};

export const bookingBodySx: CSSObject = {
  padding: 'clamp(1.15rem, 3vw, 2rem)',
  '& > form:first-of-type': { marginTop: 0 },
};

export const bookingFormSx: CSSObject = {
  display: 'grid',
  gap: '.85rem',
  marginTop: '1rem',
  '& > fieldset': { minWidth: 0, margin: 0, padding: 0, border: 0 },
};

export const bookingSearchSx: CSSObject = {
  display: 'grid',
  gap: '.85rem 1rem',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
  '@media (max-width: 600px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
};

export const bookingConfirmSx: CSSObject = {
  ...bookingFormSx,
  marginTop: '1.65rem',
  paddingTop: '1.5rem',
  borderTop: `1px solid ${brand.border}`,
  gap: '1.4rem',
};

export const bookingSlotsSx: CSSObject = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 5.5rem), 1fr))',
  gap: '.55rem',
  '& legend': { marginBottom: '.75rem', color: brand.teal, fontSize: '1.15rem', fontWeight: '760' },
  '& legend span': {
    display: 'block',
    marginTop: '.16rem',
    color: brand.muted,
    fontSize: '.9rem',
    fontWeight: '540',
  },
};

export const bookingSlotSx: CSSObject = {
  position: 'relative',
  '& input': { position: 'absolute', width: '1px', height: '1px', opacity: 0 },
  '& span': {
    display: 'grid',
    minHeight: '2.75rem',
    placeItems: 'center',
    border: `1px solid ${brand.bookingControlBorder}`,
    borderRadius: '.65rem',
    background: brand.white,
    color: brand.ink,
    fontWeight: '700',
    cursor: 'pointer',
  },
  '&:hover input:not(:disabled, :checked) + span': {
    background: brand.tint,
    borderColor: brand.action,
  },
  '& input:checked + span': {
    borderColor: brand.action,
    background: brand.action,
    color: brand.white,
  },
  '& input:focus-visible + span': { outline: `3px solid ${brand.focus}`, outlineOffset: '2px' },
  '& input:disabled + span': { opacity: '.65', cursor: 'default' },
};

export const bookingDetailsSx: CSSObject = {
  '& legend': { marginBottom: '.75rem', color: brand.teal, fontSize: '1.15rem', fontWeight: '760' },
};

export const bookingDetailsFieldsSx: CSSObject = {
  display: 'grid',
  gap: '.85rem 1rem',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  '@media (max-width: 600px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
};

export const bookingFieldSx: CSSObject = {
  display: 'grid',
  gap: '.3rem',
  '& label': { color: brand.ink, fontSize: '1rem', fontWeight: '650', lineHeight: '1.4' },
};

export const bookingReviewSx: CSSObject = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '.9rem 1.2rem',
  padding: '1rem',
  borderRadius: '.8rem',
  background: brand.tint,
};

export const bookingControlLabelSx: CSSObject = {
  color: brand.ink,
  fontSize: '1rem',
  fontWeight: '650',
  lineHeight: '1.4',
};
