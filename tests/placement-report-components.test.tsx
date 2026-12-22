import { recentRange } from '../src/components/placement/hours';
// @vitest-environment jsdom
import { PlacementReview } from '../src/components/placement/PlacementReview';
import { downloadPdf } from '../src/services/downloadPdf';
import { practitionerPortal } from '../src/services/practitionerPortal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

vi.mock('../src/services/downloadPdf', () => ({ downloadPdf: vi.fn() }));
const student = {
  active: 1,
  approvedMinutes: 60,
  disabled: 0,
  id: '22',
  name: 'Example Student',
  placementStart: '2026-01-01',
  targetMinutes: 6000,
};
const other = { ...student, id: '23', name: 'Other Student' };
const client = () =>
  new QueryClient({ defaultOptions: { mutations: { retry: false }, queries: { retry: false } } });
beforeEach(() => {
  vi.spyOn(practitionerPortal, 'placementOverview').mockResolvedValue({
    students: [student, other],
  });
  vi.spyOn(practitionerPortal, 'placementTasks').mockResolvedValue({
    studentCount: 0,
    studentIds: [],
  });
  vi.spyOn(practitionerPortal, 'review').mockResolvedValue({
    candidates: [],
    hasNext: false,
    minutes: 60,
    rows: [],
  });
  vi.mocked(downloadPdf).mockReset().mockResolvedValue(undefined);
});
afterEach(cleanup);
const select = async (name: string) => {
  const user = userEvent.setup();
  const heading = await screen.findByRole('heading', { name });
  const card = heading.closest('.MuiPaper-root');
  if (!card) throw new Error('Student card unavailable.');
  await user.click(within(card as HTMLElement).getByRole('button', { name: 'Review hours' }));
  await screen.findByRole('heading', { name: `Review hours for ${name}` });
  return user;
};

test('administrator downloads the report for the selected student and applied dates', async () => {
  const query = client();
  render(
    <QueryClientProvider client={query}>
      <PlacementReview isAdmin />
    </QueryClientProvider>,
  );
  const user = await select('Other Student');
  await user.click(screen.getByRole('button', { name: 'Download PDF' }));
  await waitFor(() => expect(downloadPdf).toHaveBeenCalledOnce());
  const range = recentRange();
  expect(downloadPdf).toHaveBeenCalledWith(
    practitionerPortal.placementReviewPdf(other.id, range),
    `placement-hours-Other-Student-${range.from}-to-${range.to}.pdf`,
  );
  query.clear();
});

test('regular reviewers can review and approve but do not see an administrator-only download', async () => {
  const query = client();
  render(
    <QueryClientProvider client={query}>
      <PlacementReview />
    </QueryClientProvider>,
  );
  await select('Example Student');
  expect(screen.queryByRole('button', { name: 'Download PDF' })).toBeNull();
  expect(downloadPdf).not.toHaveBeenCalled();
  query.clear();
});

test('displays download errors within the student review page', async () => {
  const query = client();
  vi.mocked(downloadPdf).mockRejectedValueOnce(new Error('Please sign in again.'));
  render(
    <QueryClientProvider client={query}>
      <PlacementReview isAdmin />
    </QueryClientProvider>,
  );
  const user = await select('Example Student');
  await user.click(screen.getByRole('button', { name: 'Download PDF' }));
  expect((await screen.findByRole('alert')).textContent).toContain('Please sign in again.');
  query.clear();
});
