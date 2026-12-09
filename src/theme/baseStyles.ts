import { brand } from './tokens';
import type { CSSObject } from '@mui/material/styles';

export const baseStyles: CSSObject = {
  ':root': {
    fontFamily: brand.sans,
    color: brand.ink,
    background: brand.paper,
    fontSynthesis: 'none',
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
  '[id]': {
    scrollMarginTop: 'clamp(5rem, 7vw, 6.75rem)',
  },
};
