// @vitest-environment jsdom
import '../src/i18n';
import { HelpPageButton } from '../src/components/help/HelpPageButton';
import { PortalFrame } from '../src/components/layout/PortalFrame';
import { PsychologyTodaySeal } from '../src/components/layout/PsychologyTodaySeal';
import { ResourceMenu } from '../src/components/layout/ResourceMenu';
import { SiteLayout } from '../src/components/layout/SiteLayout';
import { PracticeLocationMap } from '../src/components/PracticeLocationMap';
import { CookiePreferencesContext } from '../src/components/privacy/CookiePreferencesContext';
import { resourceGuidePaths } from '../src/routes/resourceGuides';
import { routePaths } from '../src/routes/routePaths';
import { defaultBusinessDetails } from '../src/services/businessDetails';
import { theme } from '../src/theme';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollTo = vi.fn();
  window.scrollTo = vi.fn();
  window.matchMedia = vi.fn().mockImplementation(query => ({
    addEventListener: vi.fn(),
    addListener: vi.fn(),
    dispatchEvent: vi.fn(),
    matches: false,
    media: query,
    onchange: null,
    removeEventListener: vi.fn(),
    removeListener: vi.fn(),
  }));
});
afterEach(cleanup);

test.each([false, true])('resource menu groups and active guide (compact: %s)', async compact => {
  const user = userEvent.setup();
  const matchMedia = window.matchMedia;
  window.matchMedia = query => ({ ...matchMedia(query), matches: compact });
  const path = '/resources/parent-wellbeing';
  const root = createRootRoute({
    component: () => <ResourceMenu path={path} onSelect={vi.fn()} />,
  });
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [path] }),
    routeTree: root.addChildren(
      resourceGuidePaths.map(guide => createRoute({ getParentRoute: () => root, path: guide })),
    ),
  });
  render(<RouterProvider router={router} />);
  expect(
    (await screen.findByRole('link', { name: 'Parent wellbeing' })).getAttribute('aria-current'),
  ).toBe('page');
  expect(screen.getByRole('link', { name: 'All resources' })).toBeTruthy();
  if (!compact) {
    expect(screen.getAllByRole('group')).toHaveLength(4);
    expect(screen.getAllByRole('link')).toHaveLength(13);
    return;
  }
  expect(
    screen.getByRole('button', { name: 'Communication and family' }).getAttribute('aria-expanded'),
  ).toBe('true');
  await user.click(screen.getByRole('button', { name: 'Everyday tasks and money' }));
  expect(screen.getByRole('link', { name: 'Managing money' })).toBeTruthy();
  expect(screen.queryByRole('link', { name: 'Parent wellbeing' })).toBeNull();
});

test('keeps portal help available during navigation to the public site and resets it on return', async () => {
  let finishHome: () => void = () => undefined;
  const homeReady = new Promise<void>(resolve => {
    finishHome = resolve;
  });
  const root = createRootRoute({ component: SiteLayout });
  const portal = createRoute({
    component: () => (
      <PortalFrame
        heading={<h1 id="portal-title">Practitioner portal</h1>}
        labelledBy="portal-title"
      >
        <HelpPageButton topic="supervision" />
      </PortalFrame>
    ),
    getParentRoute: () => root,
    path: routePaths.practitioner,
  });
  const home = createRoute({
    component: () => (
      <>
        <h1>Public homepage</h1>
        <PracticeLocationMap details={defaultBusinessDetails} />
      </>
    ),
    getParentRoute: () => root,
    loader: () => homeReady,
    path: routePaths.home,
  });
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [routePaths.practitioner] }),
    routeTree: root.addChildren([portal, home]),
  });
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(['session'], { role: null });
  client.setQueryData(['business-details'], { details: defaultBusinessDetails });
  client.setQueryData(['booking', 'config'], { bookingEnabled: false, configured: false });
  const user = userEvent.setup();
  const error = vi.spyOn(console, 'error');
  const warn = vi.spyOn(console, 'warn');
  try {
    render(
      <ThemeProvider defaultMode="light" theme={theme}>
        <QueryClientProvider client={client}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ThemeProvider>,
    );
    const helpButton = await screen.findByRole('button', { name: 'Help with this page' });
    await user.click(helpButton);
    expect(helpButton.getAttribute('aria-expanded')).toBe('true');
    await user.click(screen.getByRole('link', { name: 'Authentically Us CIC home' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(routePaths.home));
    expect(screen.getByRole('heading', { name: 'Practitioner portal' })).toBeTruthy();
    await act(async () => finishHome());
    expect(await screen.findByRole('heading', { name: 'Public homepage' })).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Sarah Conti’s Psychology Today profile' }),
    ).toBeTruthy();
    expect(screen.queryByTitle('Sarah Conti’s Psychology Today profile')).toBeNull();
    expect(screen.queryByTitle('Map showing the practice location')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Allow optional content' }));
    expect(await screen.findByTitle('Sarah Conti’s Psychology Today profile')).toBeTruthy();
    expect(screen.getByTitle('Map showing the practice location')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Cookie settings' }));
    await user.click(screen.getByRole('button', { name: 'Essential only' }));
    await waitFor(() =>
      expect(screen.queryByTitle('Sarah Conti’s Psychology Today profile')).toBeNull(),
    );
    expect(screen.queryByTitle('Map showing the practice location')).toBeNull();
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Cookie settings' })).toBeNull(),
    );
    await act(async () => router.navigate({ to: routePaths.practitioner }));
    expect(
      screen.getByRole('button', { name: 'Help with this page' }).getAttribute('aria-expanded'),
    ).toBe('false');
    expect(error.mock.calls.flat().map(String).join(' ')).not.toContain(
      'Portal help requires its provider',
    );
    expect(warn.mock.calls.flat().map(String).join(' ')).not.toContain(
      'Portal help requires its provider',
    );
  } finally {
    finishHome();
    client.clear();
  }
});

test.each([
  { badge: 12, mode: 'light' },
  { badge: 18, mode: 'dark' },
] as const)(
  'allows the verification script in the isolated $mode theme seal',
  async ({ badge, mode }) => {
    render(
      <ThemeProvider defaultMode={mode} modeStorageKey={`seal-test-${mode}`} theme={theme}>
        <CookiePreferencesContext
          value={{
            allow: () => undefined,
            choices: { maps: false, verification: true },
            openSettings: () => undefined,
          }}
        >
          <PsychologyTodaySeal />
        </CookiePreferencesContext>
      </ThemeProvider>,
    );
    const frame = await screen.findByTitle('Sarah Conti’s Psychology Today profile');
    const source = frame.getAttribute('srcdoc');
    expect(source).toContain(`data-badge="${badge}"`);
    expect(source).toContain(
      'https://d3mmydk2yvkj9n.cloudfront.net/prod/verified-seal/latest/verified-seal-cb.min.js',
    );
    expect(frame.getAttribute('sandbox')).toBe(
      'allow-scripts allow-top-navigation-by-user-activation',
    );
  },
);
