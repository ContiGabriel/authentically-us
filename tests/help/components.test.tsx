// @vitest-environment jsdom
import { AccountAccessHelp } from '../../src/components/help/AccountAccessHelp';
import { ContextualHelpPanel } from '../../src/components/help/ContextualHelpPanel';
import { HelpPageButton } from '../../src/components/help/HelpPageButton';
import { PortalHelpProvider } from '../../src/components/help/PortalHelpProvider';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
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
    matches: query.includes('min-width: 1200px'),
    media: query,
    onchange: null,
    removeEventListener: vi.fn(),
    removeListener: vi.fn(),
  }));
});
afterEach(cleanup);

const fixtureRouter = (role: HelpRole) => {
  const Fixture = () => {
    const [draft, setDraft] = useState('');
    return (
      <>
        <h1>Example portal page</h1>
        <label htmlFor="draft">Working draft</label>
        <input id="draft" value={draft} onChange={event => setDraft(event.target.value)} />
        <HelpPageButton topic={role === 'student' ? 'placement' : 'supervision'} />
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
    component: Fixture,
    getParentRoute: () => root,
    path: '/practitioner',
  });
  const help = createRoute({
    component: () => <h1>Full help centre</h1>,
    getParentRoute: () => root,
    path: '/practitioner/help',
  });
  return createRouter({
    history: createMemoryHistory({ initialEntries: ['/practitioner'] }),
    routeTree: root.addChildren([portal, help]),
  });
};

describe('Contextual help panel', () => {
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
  test('shows recovery and rate-limit information without requiring a session', async () => {
    const user = userEvent.setup();
    render(<AccountAccessHelp view="sign-in" />);
    await user.click(screen.getByRole('button', { name: /Trouble signing in/ }));
    await user.click(screen.getByRole('button', { name: /Too many sign-in attempts/ }));
    expect(await screen.findByText(/Stop trying to sign in for up to 15 minutes/)).toBeTruthy();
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
