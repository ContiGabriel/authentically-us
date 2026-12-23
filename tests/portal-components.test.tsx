// @vitest-environment jsdom
import '../src/i18n';
import { BookingContactFields } from '../src/components/booking/BookingContactFields';
import { DisplayPreferencesDialog } from '../src/components/layout/DisplayPreferencesDialog';
import { HoursEntries } from '../src/components/placement/HoursEntries';
import { PlacementStudentCard } from '../src/components/placement/PlacementStudentCard';
import { AppointmentSchedule } from '../src/components/practitioner/AppointmentSchedule';
import { useOneTimeLink } from '../src/components/practitioner/useOneTimeLink';
import { defaultBusinessDetails } from '../src/services/businessDetails';
import { theme } from '../src/theme';
import {
  AccessibilityPreferences,
  useAccessibilityPreferences,
} from '../src/theme/AccessibilityPreferences';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { act, cleanup, render, renderHook, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  Element.prototype.scrollTo = vi.fn();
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
afterEach(() => {
  cleanup();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('One-time account recovery links', () => {
  test('removes invitation secrets from the browser address and clears the form on back navigation', () => {
    window.history.replaceState(null, '', '/practitioner#invite=fixture-invitation-token');
    const { result } = renderHook(() => useOneTimeLink('invite'));
    expect(result.current[0]).toEqual({ key: 'invite', token: 'fixture-invitation-token' });
    expect(window.location.hash).toBe('');
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    expect(result.current[0]).toBeNull();
  });

  test('recognises authenticator resets and clears the token when restored from browser history', () => {
    window.history.replaceState(null, '', '/sign-in#reset-authenticator=fixture-reset-token');
    const { result } = renderHook(() => useOneTimeLink('recovery'));
    expect(result.current[0]).toEqual({ key: 'reset-authenticator', token: 'fixture-reset-token' });
    expect(window.location.hash).toBe('');
    act(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
    expect(result.current[0]).toBeNull();
  });
});

describe('Booking contact details', () => {
  test('opens privacy policy in a dialog without changing consent, contact fields or location', async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['business-details'], {
      details: defaultBusinessDetails,
      revision: 'fixture',
    });
    const root = createRootRoute({ component: Outlet });
    const booking = createRoute({
      component: () => <BookingContactFields busy={false} />,
      getParentRoute: () => root,
      path: '/',
    });
    const router = createRouter({
      history: createMemoryHistory({ initialEntries: ['/'] }),
      routeTree: root.addChildren([booking]),
    });
    render(
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );
    await user.type(await screen.findByRole('textbox', { name: 'First name' }), 'Alex');
    const consent = screen.getByRole('checkbox', {
      name: /I've read the privacy policy/,
    }) as HTMLInputElement;
    expect(consent.checked).toBe(false);
    await user.click(screen.getByRole('button', { name: 'privacy policy' }));
    const dialog = await screen.findByRole('dialog', { name: 'Privacy Policy' });
    expect(
      within(dialog).getByRole('heading', { name: /Contact details and session records/i }),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: /Return to booking/i }));
    expect(
      ((await screen.findByRole('textbox', { name: 'First name' })) as HTMLInputElement).value,
    ).toBe('Alex');
    expect(consent.checked).toBe(false);
    expect(router.state.location.pathname).toBe('/');
    await user.click(consent);
    expect(consent.checked).toBe(true);
    client.clear();
  });
});

describe('Practitioner and student record presentation', () => {
  test('displays a student’s approved progress and pending approval badge', async () => {
    const onReview = vi.fn();
    const user = userEvent.setup();
    render(
      <PlacementStudentCard
        needsReview
        onReview={onReview}
        selected={false}
        student={{
          active: 1,
          approvedMinutes: 60,
          disabled: 0,
          id: 'fixture',
          name: 'Example Student',
          placementStart: '2026-01-01',
          targetMinutes: 120,
        }}
      />,
    );
    expect(screen.getByText('1 h approved')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('50');
    expect(screen.getByText('Hours awaiting review')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Review hours' }));
    expect(onReview).toHaveBeenCalledOnce();
  });

  test('offers removal only when authorised and shows the credited administration time', async () => {
    const row = {
      activity: 'Client contact',
      adminMinutes: 10,
      appointment: 'fixture',
      contactMinutes: 50,
      minutes: 60,
      starts: '2026-12-20T10:00:00Z',
    };
    const remove = vi.fn();
    const { rerender } = render(<HoursEntries rows={[row]} />);
    expect(screen.queryByRole('button', { name: 'Remove approval' })).toBeNull();
    expect(screen.getByText('50 min client contact + 10 min admin')).toBeTruthy();
    expect(screen.getByText('1 h')).toBeTruthy();
    rerender(<HoursEntries remove={remove} rows={[row]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove approval' }));
    expect(remove).toHaveBeenCalledWith('fixture');
    rerender(<HoursEntries rows={[]} />);
    expect(screen.getByText('No approved hours in this period.')).toBeTruthy();
  });

  test('shows the next appointment and its correct business, followed by later dates', () => {
    const rows = [
      {
        business: 'Room 1',
        ends: '2027-01-10T10:50:00Z',
        id: '1',
        patient: 'Example Patient',
        starts: '2027-01-10T10:00:00Z',
      },
      {
        business: null,
        ends: '2027-01-11T11:50:00Z',
        id: '2',
        patient: 'Another Patient',
        starts: '2027-01-11T11:00:00Z',
      },
    ];
    const { rerender } = render(<AppointmentSchedule firstPage rows={rows} />);
    expect(screen.getByRole('heading', { name: 'Next appointment' })).toBeTruthy();
    expect(screen.getByText('Room 1')).toBeTruthy();
    expect(screen.getByText('Location unavailable')).toBeTruthy();
    expect(screen.getByText('Another Patient')).toBeTruthy();
    rerender(<AppointmentSchedule firstPage={false} rows={[]} />);
    expect(screen.getByRole('heading', { name: 'No appointments on this page' })).toBeTruthy();
  });
});

test('persists optional accessibility preferences and restores them on another visit', () => {
  const { result, unmount } = renderHook(() => useAccessibilityPreferences(), {
    wrapper: AccessibilityPreferences,
  });
  expect(result.current.largerText).toBe(false);
  act(() => {
    result.current.setLargerText(true);
    result.current.setPaused(true);
  });
  expect(document.documentElement.hasAttribute('data-larger-text')).toBe(true);
  expect(document.documentElement.hasAttribute('data-reduce-motion')).toBe(true);
  unmount();
  const restored = renderHook(() => useAccessibilityPreferences(), {
    wrapper: AccessibilityPreferences,
  });
  expect(restored.result.current.largerText).toBe(true);
  expect(restored.result.current.paused).toBe(true);
});

test('accessibility settings apply the chosen theme and reading preferences immediately', async () => {
  const user = userEvent.setup();
  const close = vi.fn();
  render(
    <ThemeProvider defaultMode="light" theme={theme} modeStorageKey="test-accessibility-theme">
      <AccessibilityPreferences>
        <DisplayPreferencesDialog open onClose={close} />
      </AccessibilityPreferences>
    </ThemeProvider>,
  );
  const dialog = screen.getByRole('dialog', { name: 'Accessibility settings' });
  const light = within(dialog).getByRole('radio', { name: 'Light' }) as HTMLInputElement;
  const dark = within(dialog).getByRole('radio', { name: 'Dark' }) as HTMLInputElement;
  expect(light.checked).toBe(true);
  await user.click(dark);
  expect(dark.checked).toBe(true);
  expect(light.checked).toBe(false);
  expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  await user.click(within(dialog).getByRole('switch', { name: 'Larger text' }));
  expect(document.documentElement.hasAttribute('data-larger-text')).toBe(true);
  await user.click(within(dialog).getByRole('switch', { name: 'Reduce motion' }));
  expect(document.documentElement.hasAttribute('data-reduce-motion')).toBe(true);
  await user.click(within(dialog).getByRole('button', { name: 'Done' }));
  expect(close).toHaveBeenCalledOnce();
});
