import { brand } from './tokens';

export const discoveryActionStyles = {
  '&:hover, &:focus-visible': {
    backgroundColor: brand.discoveryHover,
    color: brand.white,
  },
  backgroundColor: brand.primary,
  color: brand.white,
} as const;
