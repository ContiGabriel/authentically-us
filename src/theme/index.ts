import { baseStyles } from './baseStyles';
import { fontStyles } from './fontStyles';
import { brand } from './tokens';
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  components: {
    MuiCssBaseline: {
      styleOverrides: () => [fontStyles, baseStyles],
    },
  },
  palette: {
    background: { default: brand.paper },
    primary: { main: brand.primary },
    secondary: { main: brand.secondary },
    text: { primary: brand.ink },
  },
  shape: { borderRadius: 12 },
  typography: { fontFamily: brand.sans },
});
