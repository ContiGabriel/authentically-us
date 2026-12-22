// @vitest-environment jsdom
import '../src/i18n';
import { BookingNeedsChecking } from '../src/components/booking/BookingNeedsChecking';
import { DiscoveryCallCard } from '../src/components/practitioner/DiscoveryCallCard';
import { SupervisionEntry } from '../src/components/practitioner/SupervisionEntry';
import { SupervisionYears } from '../src/components/practitioner/SupervisionYears';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import type { DiscoveryCall } from '../src/services/discoveryCalls';
import type { SupervisionAppointment } from '../src/services/practitionerPortal';

afterEach(cleanup);
const call: DiscoveryCall = {
  adminMinutes: 10,
  contactMinutes: 15,
  ends: '2026-12-23T09:25:00Z',
  id: '1',
  legacyAssignment: null,
  legacyPractitioner: null,
  patient: 'Example Client',
  practitioner: null,
  practitionerName: null,
  revision: 'fixture',
  starts: '2026-12-23T09:00:00Z',
  status: 'upcoming',
};
const callbacks = () => ({
  onAssign: vi.fn(),
  onClaim: vi.fn(),
  onDetails: vi.fn(),
  onUnassign: vi.fn(),
});
const supervision: SupervisionAppointment = {
  attendedAt: null,
  changes: [],
  contact: null,
  durationMinutes: 60,
  id: '1',
  starts: '2026-12-22T09:00',
  supervisor: 'Example Supervisor',
  telephone: null,
};

test('offers unassigned calls for claiming or assigning, but does not offer unassignment', async () => {
  const actions = callbacks();
  const user = userEvent.setup();
  render(<DiscoveryCallCard busy={false} accountId="2" row={call} {...actions} />);
  expect(screen.getByText('15 min call · 10 min admin')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Assign to me' }));
  expect(actions.onClaim).toHaveBeenCalledOnce();
  await user.click(screen.getByRole('button', { name: /Assignment options/ }));
  expect(screen.getByRole('menuitem', { name: 'Unassign' }).getAttribute('aria-disabled')).toBe(
    'true',
  );
  await user.click(screen.getByRole('menuitem', { name: 'Assign practitioner' }));
  expect(actions.onAssign).toHaveBeenCalledOnce();
});

test('offers call details to the assignee and prevents changing historical assignments', async () => {
  const actions = callbacks();
  const user = userEvent.setup();
  const row = { ...call, practitioner: '2', practitionerName: 'Example Practitioner' };
  const { rerender } = render(
    <DiscoveryCallCard accountId="2" busy={false} row={row} {...actions} />,
  );
  await user.click(screen.getByRole('button', { name: 'Call details' }));
  expect(actions.onDetails).toHaveBeenCalledOnce();
  await user.click(screen.getByRole('button', { name: /Assignment options/ }));
  await user.click(screen.getByRole('menuitem', { name: 'Unassign' }));
  expect(actions.onUnassign).toHaveBeenCalledOnce();
  rerender(
    <DiscoveryCallCard
      accountId="2"
      busy={false}
      row={{ ...row, status: 'attended' }}
      {...actions}
    />,
  );
  expect(screen.queryByRole('button', { name: /Assignment options/ })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Assign to me' })).toBeNull();
  rerender(
    <DiscoveryCallCard
      accountId="3"
      busy={false}
      row={{ ...row, status: 'attended' }}
      {...actions}
    />,
  );
  expect(screen.queryByRole('button', { name: 'Call details' })).toBeNull();
});

test('groups supervision by year with older records collapsed and confirmed records locked', async () => {
  const user = userEvent.setup();
  const rows = [
    { ...supervision, attendedAt: '2026-12-22T10:00:00Z' },
    { ...supervision, attendedAt: '2025-12-22T10:00:00Z', id: '2', starts: '2025-12-22T09:00' },
  ];
  render(<SupervisionYears busy={false} needsAttention={() => false} rows={rows} save={vi.fn()} />);
  expect(
    screen.getByRole('button', { name: /2026 1 appointment/ }).getAttribute('aria-expanded'),
  ).toBe('true');
  const previous = screen.getByRole('button', { name: /2025 1 appointment/ });
  expect(previous.getAttribute('aria-expanded')).toBe('false');
  await user.click(previous);
  expect(previous.getAttribute('aria-expanded')).toBe('true');
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Reschedule' })).toBeNull();
});

test('submits attendance with the original date and displays historic date changes', async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  const row = {
    ...supervision,
    changes: [
      { changedAt: '2026-12-20T10:00:00Z', from: '2026-12-21T09:00', to: supervision.starts },
    ],
  };
  render(<SupervisionEntry busy={false} needsAttention row={row} save={save} />);
  await user.click(screen.getByRole('checkbox', { name: 'Confirm I attended' }));
  expect(save).toHaveBeenCalledWith({ action: 'attend', id: row.id, previousStart: row.starts });
  await user.click(screen.getByRole('button', { name: 'Date change history' }));
  expect(screen.getByText(/21 December 2026 at 09:00/)).toBeTruthy();
});

test('retains the uncertain booking reference, allows retry and offers practice contact details', async () => {
  const user = userEvent.setup();
  const onRetry = vi.fn();
  const props = {
    busy: false,
    email: 'example@example.test',
    error: 'Please contact the practice.',
    onRetry,
    phone: '01905 123456',
    reference: 'fixture-booking-id',
  };
  const { rerender } = render(<BookingNeedsChecking {...props} />);
  expect(screen.getByText(props.reference)).toBeTruthy();
  expect(screen.getByRole('link', { name: props.email }).getAttribute('href')).toBe(
    'mailto:' + props.email,
  );
  expect(screen.getByRole('alert').textContent).toContain(props.error);
  await user.click(screen.getByRole('button', { name: /Check booking again/i }));
  expect(onRetry).toHaveBeenCalledOnce();
  rerender(<BookingNeedsChecking {...props} busy />);
  expect(
    (screen.getByRole('button', { name: /Checking your booking/i }) as HTMLButtonElement).disabled,
  ).toBe(true);
  expect(screen.getByText(props.reference)).toBeTruthy();
});
