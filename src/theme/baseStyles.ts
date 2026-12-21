import { brand, brandVariables, darkBrand, lightBrand } from './tokens';
import type { CSSObject } from '@mui/material/styles';

export const baseStyles: CSSObject = {
  ':root': {
    ...brandVariables(lightBrand),
    fontFamily: brand.sans,
    color: brand.ink,
    background: brand.paper,
    fontSynthesis: 'none',
    scrollPaddingTop: 'clamp(5rem, 7vw, 6.75rem)',
  },
  '[data-theme="dark"]': brandVariables(darkBrand),
  ':root[data-larger-text]': { fontSize: '112.5%' },
  '[data-reduce-motion] *, [data-reduce-motion] *::before, [data-reduce-motion] *::after': {
    scrollBehavior: 'auto !important',
    animationDuration: '0.01ms !important',
    animationIterationCount: '1 !important',
    transitionDuration: '0.01ms !important',
    transitionDelay: '0ms !important',
  },
  '*, *::before, *::after': {
    boxSizing: 'border-box',
  },
  body: {
    letterSpacing: 'normal',
    lineHeight: 'normal',
    margin: '0',
  },
  'strong, b': {
    fontWeight: 'bolder',
  },
  a: {
    color: 'inherit',
  },
  button: {
    font: 'inherit',
  },
  'img, svg': {
    display: 'block',
  },
  'h1, h2, h3, p, figure, blockquote': {
    margin: '0',
  },
  'h1, h2, h3': {
    color: brand.teal,
    fontFamily: 'inherit',
    fontWeight: '760',
  },
  h2: {
    lineHeight: '1.13',
    letterSpacing: '-.045em',
  },
  p: {
    lineHeight: '1.5',
  },
  '[hidden]': {
    display: 'none !important',
  },
  ':focus-visible': {
    outline: `3px solid ${brand.focus}`,
    outlineOffset: '5px',
  },
  '.MuiInputBase-input::placeholder': {
    color: brand.muted,
    opacity: 1,
  },
  '.MuiOutlinedInput-root:not(.Mui-disabled):not(.Mui-error):not(.Mui-focused) .MuiOutlinedInput-notchedOutline, .MuiPickersOutlinedInput-root:not(.Mui-disabled):not(.Mui-error):not(.Mui-focused) .MuiPickersOutlinedInput-notchedOutline':
    {
      borderColor: brand.bookingControlBorder,
    },
  '@media (prefers-reduced-motion: reduce)': {
    '*, *::before, *::after': { scrollBehavior: 'auto !important' },
    '.MuiTouchRipple-root': { display: 'none' },
  },
  '[id]': {
    scrollMarginTop: '.5rem',
  },
};
