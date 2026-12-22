import { ManualWorkEntryDialog } from '../src/components/practitioner/ManualWorkEntryDialog';
import {
  groupWorkEntries,
  weekStart,
  workTotals,
} from '../src/components/practitioner/workHoursGrouping';
// @vitest-environment jsdom
import {
  WorkHistory,
  WorkHoursSummary,
  WorkWeeks,
} from '../src/components/practitioner/WorkHoursGroups';
import { WorkHoursReportDialog } from '../src/components/practitioner/WorkHoursReportDialog';
import { WorkHoursReviewDialog } from '../src/components/practitioner/WorkHoursReviewDialog';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import type { WorkEntry } from '../src/services/practitionerPortal';

afterEach(cleanup);
const entry: WorkEntry = {
  activity: 'Client contact',
  adminMinutes: 10,
  changes: [],
  contactMinutes: 50,
  date: '2026-06-01',
  id: '1',
  importedAt: '2026-06-01T12:00:00Z',
  originalAdminMinutes: 10,
  originalContactMinutes: 50,
  reviewedAt: '2026-06-01T12:00:00Z',
  revision: 'fixture',
  sourceAttended: true,
  starts: '2026-06-01T10:00:00Z',
  status: 'confirmed',
};
const rows: WorkEntry[] = [
  entry,
  {
    ...entry,
    activity: 'Discovery call',
    adminMinutes: 10,
    contactMinutes: 15,
    date: '2026-06-07',
    id: '2',
    status: 'pending',
  },
  { ...entry, date: '2026-06-08', id: '3', status: 'not-worked' },
];

test('groups by Monday-based weeks and totals only confirmed work', () => {
  expect(weekStart('2026-06-07')).toBe('2026-06-01');
  expect(weekStart('2026-06-08')).toBe('2026-06-08');
  expect(
    groupWorkEntries(rows, row => weekStart(row.date)).map(([key, entries]) => [
      key,
      entries.length,
    ]),
  ).toEqual([
    ['2026-06-08', 1],
    ['2026-06-01', 2],
  ]);
  expect(workTotals(rows)).toEqual({ admin: 10, contact: 50, discovery: 0, sessions: 1 });
  render(<WorkHoursSummary rows={rows} />);
  expect(screen.getByText('1 h')).toBeTruthy();
});

test('history opens from year to month to week to individual records', async () => {
  const user = userEvent.setup();
  const review = vi.fn();
  render(<WorkHistory rows={rows} review={review} />);
  await user.click(screen.getByRole('button', { name: /2026/ }));
  await user.click(await screen.findByRole('button', { name: /June/ }));
  await user.click(await screen.findByRole('button', { name: /1.*7 Jun/ }));
  await user.click(await screen.findByRole('button', { name: 'Review' }));
  expect(review).toHaveBeenCalledWith(rows[1]);
});

test('review allows correcting contact and admin minutes or marking as not worked', async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<WorkHoursReviewDialog busy={false} row={rows[1]} close={vi.fn()} save={save} />);
  const contact = screen.getByRole('spinbutton', { name: 'Contact minutes' });
  await user.clear(contact);
  await user.type(contact, '20');
  await user.click(screen.getByRole('button', { name: 'Confirm worked' }));
  expect(save).toHaveBeenCalledWith({
    action: 'confirm',
    adminMinutes: 10,
    contactMinutes: 20,
    id: rows[1].id,
    revision: rows[1].revision,
  });
  await user.click(screen.getByRole('button', { name: 'Not worked' }));
  expect(save).toHaveBeenCalledWith({
    action: 'not-worked',
    id: rows[1].id,
    revision: rows[1].revision,
  });
});

test('weekly list exposes non-worked entries without counting their time', async () => {
  render(<WorkWeeks rows={[rows[2]]} expandFirst review={vi.fn()} />);
  expect(screen.getByText('Not counted')).toBeTruthy();
  expect(screen.getByText('0 min confirmed')).toBeTruthy();
});

test('adds a manual entry only after valid actual hours are entered', async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<ManualWorkEntryDialog busy={false} save={save} close={vi.fn()} />);
  const confirm = screen.getByRole('button', { name: 'Add confirmed entry' }) as HTMLButtonElement;
  expect(confirm.disabled).toBe(true);
  await user.click(screen.getByRole('combobox', { name: 'Activity' }));
  await user.click(screen.getByRole('option', { name: 'Training / CPD' }));
  const minutes = screen.getByRole('spinbutton', { name: 'Admin minutes' });
  await user.clear(minutes);
  await user.type(minutes, '75');
  expect(screen.getByText('Total worked: 1 h 15 min')).toBeTruthy();
  await user.click(confirm);
  expect(save).toHaveBeenCalledWith({
    activity: 'Training / CPD',
    adminMinutes: 75,
    contactMinutes: 0,
    date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    id: expect.stringMatching(/^m[a-f0-9]{19}$/),
  });
});

test('manual records can correct their activity while retaining the original audit history', async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  const manual: WorkEntry = {
    ...entry,
    activity: 'Administration',
    adminMinutes: 30,
    changes: [
      {
        at: '2026-06-02T10:00:00Z',
        from: null,
        to: {
          activity: 'Administration',
          adminMinutes: 30,
          contactMinutes: 0,
          date: '2026-06-01',
          status: 'confirmed',
        },
      },
    ],
    contactMinutes: 0,
    id: 'm1234567890abcdef123',
    originalAdminMinutes: 30,
    originalContactMinutes: 0,
  };
  render(<WorkHoursReviewDialog row={manual} busy={false} save={save} close={vi.fn()} />);
  expect(screen.getByText(/Manual entry added/)).toBeTruthy();
  await user.click(screen.getByRole('combobox', { name: 'Activity' }));
  await user.click(screen.getByRole('option', { name: 'Team meeting' }));
  await user.click(screen.getByRole('button', { name: 'Confirm worked' }));
  expect(save).toHaveBeenCalledWith({
    action: 'confirm',
    activity: 'Team meeting',
    adminMinutes: 30,
    contactMinutes: 0,
    date: manual.date,
    id: manual.id,
    revision: manual.revision,
  });
});

test('downloads the selected date range as a PDF and handles a failed download in the dialog', async () => {
  const user = userEvent.setup();
  const close = vi.fn();
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ error: 'Please sign in again.' }, { status: 401 }))
    .mockResolvedValueOnce(
      new Response('%PDF-test', { headers: { 'Content-Type': 'application/pdf' } }),
    );
  const createObjectURL = vi.fn(() => 'blob:fixture');
  const revokeObjectURL = vi.fn();
  const OriginalURL = URL;
  vi.stubGlobal(
    'URL',
    class extends OriginalURL {
      static createObjectURL = createObjectURL;
      static revokeObjectURL = revokeObjectURL;
    },
  );
  let filename = '';
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    filename = this.download;
  });
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <WorkHoursReportDialog close={close} earliestDate="2024-01-01" />
    </QueryClientProvider>,
  );
  await user.click(screen.getByRole('button', { name: 'All time' }));
  await user.click(screen.getByRole('button', { name: 'Download PDF' }));
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.getByRole('alert').textContent).toContain('Please sign in again.');
  expect(close).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Download PDF' }));
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('from=2024-01-01'));
  expect(filename).toMatch(/^work-hours-2024-01-01-to-\d{4}-\d{2}-\d{2}\.pdf$/);
  expect(createObjectURL).toHaveBeenCalledOnce();
  client.clear();
});
