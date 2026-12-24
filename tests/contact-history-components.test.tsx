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
const secondPending = {
  ...pending,
  id: 'second',
  message: 'Another new message',
  name: 'Second Enquiry',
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
      <StaffContactInbox
        busy={false}
        markHandled={markHandled}
        messages={[pending, secondPending]}
      />
    </QueryClientProvider>,
  );
  expect(screen.getByRole('button', { name: /Open message from New Enquiry/ })).toBeTruthy();
  expect(load).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: /Open message from Second Enquiry/ }));
  const details = screen.getByRole('article', { name: 'Message details' });
  expect(within(details).getByText('Another new message')).toBeTruthy();
  expect(within(details).getByRole('link', { name: 'Reply by email' }).getAttribute('href')).toBe(
    'mailto:new@example.test',
  );
  await user.click(within(details).getByRole('button', { name: 'Mark as handled' }));
  expect(markHandled).toHaveBeenCalledWith('second');
  await user.click(within(details).getByRole('button', { name: 'Back to messages' }));
  expect(screen.getByRole('button', { name: /Open message from New Enquiry/ })).toBeTruthy();
  await user.click(screen.getByRole('tab', { name: 'Handled' }));
  await user.click(
    await screen.findByRole('button', { name: /Open message from Handled Enquiry/ }),
  );
  const historyDetails = screen.getByRole('article', { name: 'Message details' });
  expect(within(historyDetails).getByText(/Example Practitioner/)).toBeTruthy();
  expect(within(historyDetails).getByText(/Handled 2 Dec 2026/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Open message from New Enquiry/ })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Mark as handled' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(
    await screen.findByRole('button', { name: /Open message from Older Enquiry/ }),
  ).toBeTruthy();
  expect(load).toHaveBeenLastCalledWith(2, expect.any(AbortSignal));
  await user.click(screen.getByRole('button', { name: 'Previous' }));
  expect(
    await screen.findByRole('button', { name: /Open message from Handled Enquiry/ }),
  ).toBeTruthy();
  await user.click(screen.getByRole('tab', { name: /Awaiting reply/ }));
  expect(screen.getByRole('button', { name: /Open message from New Enquiry/ })).toBeTruthy();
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
  const confirm = await screen.findByRole('button', { name: 'Confirm and save' });
  expect((confirm as HTMLButtonElement).disabled).toBe(true);
  await user.type(screen.getByLabelText('Your password'), 'fixture-password');
  await user.type(screen.getByLabelText('Authenticator code'), '123456');
  await user.click(confirm);
  expect(
    await screen.findByText('Retention settings saved. 2 handled messages deleted.'),
  ).toBeTruthy();
  expect(fetch.mock.calls[1][0]).toBe('/api/admin/contact-retention');
  expect(JSON.parse(fetch.mock.calls[1][1]?.body as string)).toEqual({
    days: 30,
    factor: '123456',
    password: 'fixture-password',
    revision: 'default',
  });
  cache.clear();
});
