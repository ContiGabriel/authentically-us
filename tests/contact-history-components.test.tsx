// @vitest-environment jsdom
import '../src/i18n';
import { ContactRetentionSettings } from '../src/components/staff/ContactRetentionSettings';
import { StaffContactInbox } from '../src/components/staff/StaffContactInbox';
import staffService from '../src/services/staffService';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';

afterEach(cleanup);
const queryClient = () =>
  new QueryClient({ defaultOptions: { mutations: { retry: false }, queries: { retry: false } } });
const pending = {
  email: 'new@example.test',
  id: 'pending',
  message: 'A new message',
  name: 'New Enquiry',
  received: '2026-12-01T10:00:00Z',
};
const handled = {
  email: 'handled@example.test',
  handled: '2026-12-02T10:00:00Z',
  handledBy: 'Example Practitioner',
  id: 'handled',
  message: 'A completed message',
  name: 'Handled Enquiry',
  received: '2026-12-01T10:00:00Z',
};

test('shows pending messages separately from handled history and supports history pagination', async () => {
  const user = userEvent.setup();
  const cache = queryClient();
  const markHandled = vi.fn();
  const load = vi
    .spyOn(staffService, 'getHandledMessages')
    .mockImplementation(async page =>
      page === 1
        ? { hasNext: true, messages: [handled] }
        : { hasNext: false, messages: [{ ...handled, id: 'older', name: 'Older Enquiry' }] },
    );
  render(
    <QueryClientProvider client={cache}>
      <StaffContactInbox busy={false} markHandled={markHandled} messages={[pending]} />
    </QueryClientProvider>,
  );
  expect(screen.getByText('New Enquiry')).toBeTruthy();
  expect(load).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Mark as handled' }));
  expect(markHandled).toHaveBeenCalledWith('pending');
  await user.click(screen.getByRole('tab', { name: 'Handled' }));
  expect(await screen.findByText('Handled Enquiry')).toBeTruthy();
  expect(screen.getByText(/Example Practitioner/)).toBeTruthy();
  expect(screen.getByText(/Handled 2 Dec 2026/)).toBeTruthy();
  expect(screen.queryByText('New Enquiry')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Mark as handled' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByText('Older Enquiry')).toBeTruthy();
  expect(load).toHaveBeenLastCalledWith(2, expect.any(AbortSignal));
  await user.click(screen.getByRole('button', { name: 'Previous' }));
  expect(await screen.findByText('Handled Enquiry')).toBeTruthy();
  await user.click(screen.getByRole('tab', { name: 'Awaiting reply' }));
  expect(screen.getByText('New Enquiry')).toBeTruthy();
  cache.clear();
});

test('retention stays disabled by default and saving a destructive policy requires confirmation', async () => {
  const user = userEvent.setup();
  const cache = queryClient();
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ days: null, revision: 'default' }))
    .mockResolvedValueOnce(Response.json({ days: 30, deleted: 2, revision: 'saved' }));
  render(
    <QueryClientProvider client={cache}>
      <ContactRetentionSettings />
    </QueryClientProvider>,
  );
  const toggle = (await screen.findByRole('switch', {
    name: 'Automatically delete handled messages',
  })) as HTMLInputElement;
  expect(toggle.checked).toBe(false);
  expect(screen.getByText('Handled messages are kept indefinitely.')).toBeTruthy();
  await user.click(toggle);
  const days = screen.getByRole('spinbutton', { name: 'Retention period (days)' });
  await user.clear(days);
  await user.type(days, '30');
  await user.click(screen.getByRole('button', { name: 'Save retention settings' }));
  const dialog = await screen.findByRole('dialog', { name: 'Confirm automatic deletion' });
  expect(dialog.textContent).toContain('30 days');
  expect(fetch).toHaveBeenCalledTimes(1);
  await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(fetch).toHaveBeenCalledTimes(1);
  await user.click(screen.getByRole('button', { name: 'Save retention settings' }));
  await user.click(await screen.findByRole('button', { name: 'Confirm and save' }));
  expect(
    await screen.findByText('Retention settings saved. 2 handled messages deleted.'),
  ).toBeTruthy();
  expect(fetch.mock.calls[1][0]).toBe('/api/admin/contact-retention');
  expect(JSON.parse(fetch.mock.calls[1][1]?.body as string)).toEqual({
    days: 30,
    revision: 'default',
  });
  cache.clear();
});
