import { router } from './routes/router';
import { theme } from './theme';
import { AccessibilityPreferences } from './theme/AccessibilityPreferences';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './i18n';
import { RouterProvider } from '@tanstack/react-router';
import { createRoot } from 'react-dom/client';

const queryClient = new QueryClient();
const rootElement = document.getElementById('root');

if (!rootElement) throw new Error('Missing root element');

const root = createRoot(rootElement);
root.render(
  <ThemeProvider theme={theme} defaultMode="light" modeStorageKey="authentically-us-theme">
    <CssBaseline />
    <AccessibilityPreferences>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </AccessibilityPreferences>
  </ThemeProvider>,
);
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
