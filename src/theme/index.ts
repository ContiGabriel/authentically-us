import { baseStyles } from './baseStyles';
import { fontStyles } from './fontStyles';
import { brand, darkBrand, lightBrand, type BrandPalette } from './tokens';
import { createTheme } from '@mui/material/styles';
import type { PaletteOptions } from '@mui/material/styles';

const colourPalette = (colours: BrandPalette, dark: boolean): PaletteOptions => {
  const contrastText = dark ? colours.paper : colours.white;
  return {
    background: { default: colours.paper, paper: colours.surface },
    divider: colours.border,
    error: { main: colours.error, contrastText },
    info: { main: colours.info, contrastText },
    primary: { main: colours.action, contrastText },
    secondary: { main: colours.secondary, contrastText },
    success: { main: colours.success, contrastText },
    text: { primary: colours.ink, secondary: colours.muted },
    warning: { main: colours.warning, contrastText },
  };
};

export const theme = createTheme({
  colorSchemes: {
    light: { palette: colourPalette(lightBrand, false) },
    dark: { palette: colourPalette(darkBrand, true) },
  },
  cssVariables: { colorSchemeSelector: '[data-theme="%s"]' },
  components: {
    MuiButtonBase: {
      styleOverrides: {
        root: { '&.Mui-focusVisible': { outline: `3px solid ${brand.focus}`, outlineOffset: 3 } },
      },
    },
    MuiCssBaseline: {
      styleOverrides: () => [fontStyles, baseStyles],
    },
  },
  shape: { borderRadius: 12 },
  typography: { fontFamily: lightBrand.sans },
});
