// @vitest-environment jsdom
import '../../src/i18n';
import { AccountAccessHelp } from '../../src/components/help/AccountAccessHelp';
import { ContextualHelpPanel } from '../../src/components/help/ContextualHelpPanel';
import { HelpPageButton } from '../../src/components/help/HelpPageButton';
import { PortalHelpProvider } from '../../src/components/help/PortalHelpProvider';
import { SignIn } from '../../src/components/SignIn';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { HelpRole } from '../../src/components/help/helpTypes';

beforeEach(() => {
  Element.prototype.scrollTo = vi.fn();
  window.scrollTo = vi.fn();
  window.matchMedia = vi.fn().mockImplementation(query => ({
    addEventListener: vi.fn(),
    addListener: vi.fn(),
    dispatchEvent: vi.fn(),
    matches: query.includes('min-width: 1200px') || query.includes('min-width: 900px'),
    media: query,
    onchange: null,
    removeEventListener: vi.fn(),
    removeListener: vi.fn(),
  }));
});
afterEach(cleanup);

const fixtureRouter = (role: HelpRole) => {
  const Fixture = ({ topic }: { topic: string }) => {
    const [draft, setDraft] = useState('');
    return (
      <>
        <h1>Example portal page</h1>
        <label htmlFor="draft">Working draft</label>
        <input id="draft" value={draft} onChange={event => setDraft(event.target.value)} />
        <Link to="/practitioner/inbox">Contact inbox</Link>
        <HelpPageButton topic={topic} />
        <ContextualHelpPanel docked destinations={{}} path="/practitioner/help" role={role} />
      </>
    );
  };
  const root = createRootRoute({
    component: () => (
      <PortalHelpProvider>
        <Outlet />
      </PortalHelpProvider>
    ),
  });
  const portal = createRoute({
    component: () => <Fixture topic={role === 'student' ? 'placement' : 'supervision'} />,
    getParentRoute: () => root,
    path: '/practitioner',
  });
  const inbox = createRoute({
    component: () => <Fixture topic="inbox" />,
    getParentRoute: () => root,
    path: '/practitioner/inbox',
  });
  const help = createRoute({
    component: () => <h1>Full help centre</h1>,
    getParentRoute: () => root,
    path: '/practitioner/help',
  });
  return createRouter({
    history: createMemoryHistory({ initialEntries: ['/practitioner'] }),
    routeTree: root.addChildren([portal, inbox, help]),
  });
};

describe('Contextual help panel', () => {
  test('follows navigation only while the panel is open', async () => {
    const user = userEvent.setup();
    const router = fixtureRouter('practitioner');
    render(<RouterProvider router={router} />);
    await user.click(await screen.findByRole('button', { name: 'Help with this page' }));
    await user.click(screen.getByRole('link', { name: 'Contact inbox' }));
    expect(
      await screen.findByRole('heading', { name: 'Respond to contact messages' }),
    ).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Close help panel' }));
    await router.navigate({ to: '/practitioner' });
    expect(screen.queryByRole('complementary', { name: 'Help' })).toBeNull();
  });
  test('searches a pasted error and opens the exact answer without changing the working page or draft', async () => {
    const user = userEvent.setup();
    const router = fixtureRouter('practitioner');
    render(<RouterProvider router={router} />);
    const draft = await screen.findByRole('textbox', { name: 'Working draft' });
    await user.type(draft, 'Unsubmitted details');
    await user.click(screen.getByRole('button', { name: 'Help with this page' }));
    const panel = await screen.findByRole('complementary', { name: 'Help' });
    expect(
      within(panel).getByRole('heading', { name: 'Schedule and record supervision' }),
    ).toBeTruthy();
    await user.click(within(panel).getByRole('button', { name: 'Back to help guides' }));
    await user.type(
      within(panel).getByRole('searchbox', { name: 'Search help' }),
      'The destination calendar has an overlapping booking or unavailable block',
    );
    const result = await within(panel).findByRole('button', {
      name: /destination calendar has an overlapping booking/,
    });
    await user.click(result);
    const answer = await within(panel).findByRole('button', {
      name: /destination calendar has an overlapping booking/,
    });
    expect(answer.getAttribute('aria-expanded')).toBe('true');
    expect(
      within(panel).getByText(/Check the destination practitioner’s Cliniko diary/),
    ).toBeTruthy();
    expect(router.state.location.pathname).toBe('/practitioner');
    expect((draft as HTMLInputElement).value).toBe('Unsubmitted details');
    await user.click(within(panel).getByRole('button', { name: 'Close help panel' }));
    expect(screen.queryByRole('complementary', { name: 'Help' })).toBeNull();
    expect((draft as HTMLInputElement).value).toBe('Unsubmitted details');
  });

  test('students receive student-specific troubleshooting and cannot find administrator topics', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={fixtureRouter('student')} />);
    await user.click(await screen.findByRole('button', { name: 'Help with this page' }));
    const panel = await screen.findByRole('complementary', { name: 'Help' });
    expect(
      within(panel).getByRole('heading', { name: 'Track placement hours and download a report' }),
    ).toBeTruthy();
    await user.click(within(panel).getByRole('button', { name: 'Back to help guides' }));
    await user.type(
      within(panel).getByRole('searchbox', { name: 'Search help' }),
      'Cliniko rejected the API key',
    );
    expect(await within(panel).findByText('No matching guides')).toBeTruthy();
    await user.click(within(panel).getByRole('button', { name: 'Show all topics' }));
    expect(within(panel).getByRole('button', { name: /Track placement hours/ })).toBeTruthy();
  });
});

describe('Help before signing in', () => {
  const renderSignIn = () => {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
    client.setQueryData(['session'], { role: null });
    render(
      <QueryClientProvider client={client}>
        <SignIn />
      </QueryClientProvider>,
    );
    return client;
  };

  test('opens desktop help beside the sign-in form and expands only one answer at a time', async () => {
    const user = userEvent.setup();
    const client = renderSignIn();
    const email = await screen.findByRole('textbox', { name: /Email/ });
    await user.type(email, 'alex@example.test');
    const trigger = screen.getByRole('button', { name: /Trouble signing in/ });
    await user.click(trigger);
    const panel = screen.getByRole('complementary', { name: 'Trouble signing in?' });
    const content = within(panel).getByRole('region', { name: 'Sign-in help topics' });
    const attempts = within(content).getByRole('button', { name: /Too many sign-in attempts/ });
    const password = within(content).getByRole('button', { name: /I forgot my password/ });
    await user.click(attempts);
    expect(attempts.getAttribute('aria-expanded')).toBe('true');
    expect(
      await within(content).findByText(/Stop trying to sign in for up to 15 minutes/),
    ).toBeTruthy();
    await user.click(password);
    expect(attempts.getAttribute('aria-expanded')).toBe('false');
    expect(password.getAttribute('aria-expanded')).toBe('true');
    await user.click(password);
    expect(password.getAttribute('aria-expanded')).toBe('false');
    await user.click(within(panel).getByRole('button', { name: 'Close sign-in help' }));
    expect(screen.queryByRole('complementary', { name: 'Trouble signing in?' })).toBeNull();
    expect((email as HTMLInputElement).value).toBe('alex@example.test');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    client.clear();
  });

  test('opens a scrollable drawer on mobile and closes it without submitting the form', async () => {
    vi.mocked(window.matchMedia).mockImplementation(query => ({
      addEventListener: vi.fn(),
      addListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches: false,
      media: query,
      onchange: null,
      removeEventListener: vi.fn(),
      removeListener: vi.fn(),
    }));
    const user = userEvent.setup();
    const client = renderSignIn();
    await user.click(await screen.findByRole('button', { name: /Trouble signing in/ }));
    const dialog = screen.getByRole('dialog', { name: 'Trouble signing in?' });
    expect(within(dialog).getByRole('region', { name: 'Sign-in help topics' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Trouble signing in?' })).toBeNull();
    expect(screen.getByRole('button', { name: /^Sign in$/i })).toBeTruthy();
    client.clear();
  });

  test('offers the relevant password-reset instructions', async () => {
    const user = userEvent.setup();
    render(<AccountAccessHelp view="password-reset" />);
    await user.click(screen.getByRole('button', { name: /Trouble resetting your password/ }));
    await user.click(screen.getByRole('button', { name: /The passwords must match/ }));
    expect(
      await screen.findByText(/Enter the same new password in both password fields/),
    ).toBeTruthy();
  });
});
