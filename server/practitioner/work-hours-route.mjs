import { isManualWorkId, manualWorkActivities } from '../../src/services/manualWorkHours.ts';
import { londonDay } from '../appointment-availability.mjs';
import { validClinikoId } from '../discovery-booking-config.mjs';
import { validDate } from '../practitioner-store.mjs';
import { renderReport } from './placement-report.mjs';
import {
  addManualWorkEntry,
  confirmedWorkEntries,
  pendingWorkCount,
  reviewWorkEntry,
  workEntries,
} from './work-hours-store.mjs';
import { refreshWorkHours, syncWorkHours } from './work-hours-sync.mjs';

const validReportRange = (from, to) =>
  validDate(from) &&
  validDate(to) &&
  from >= '1970-01-01' &&
  from <= to &&
  to <= londonDay.format(new Date());
const validRange = (from, to) =>
  validReportRange(from, to) && Date.parse(to) - Date.parse(from) <= 366 * 86400000;
const validDurations = ({ adminMinutes, contactMinutes }) =>
  [contactMinutes, adminMinutes].every(
    value => Number.isInteger(value) && value >= 0 && value <= 1440,
  ) &&
  contactMinutes + adminMinutes > 0 &&
  contactMinutes + adminMinutes <= 1440;
const validManualDetails = ({ activity, date }) =>
  manualWorkActivities.includes(activity) &&
  validDate(date) &&
  date >= '1970-01-01' &&
  date <= londonDay.format(new Date());
const validWorkId = id => typeof id === 'string' && (validClinikoId.test(id) || isManualWorkId(id));

export const workHoursRoute = async ({
  account,
  authorise,
  config,
  input,
  post,
  reply,
  res,
  url,
}) => {
  if (account.role !== 'practitioner')
    return reply(403, { error: 'This page is available to regular practitioners.' });
  const id = account.id;
  if (post) {
    if (input?.action === 'add-manual') {
      if (typeof input.id !== 'string' || !isManualWorkId(input.id) || !validManualDetails(input))
        return reply(400, { error: 'Choose a valid work date and activity.' });
      if (!validDurations(input))
        return reply(400, {
          error: 'Enter valid contact and admin minutes totalling between 1 and 1440 minutes.',
        });
      const result = await addManualWorkEntry(id, input, authorise);
      if (result === 'forbidden') return reply(403, { error: 'Sign in to continue.' });
      if (result === 'changed')
        return reply(409, {
          error:
            'This manual entry reference has already been used. Refresh and check your saved work hours.',
        });
      return reply(200, { ok: true });
    }
    if (input?.action === 'refresh') {
      if (!validRange(input.from, input.to))
        return reply(400, { error: 'Choose a date range of up to one year.' });
      if (!(await authorise())) return reply(403, { error: 'Sign in to continue.' });
      return reply(200, { sync: await refreshWorkHours(id, config, input.from, input.to) });
    }
    if (
      !['confirm', 'not-worked'].includes(input?.action) ||
      !validWorkId(input.id) ||
      typeof input.revision !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(input.revision)
    )
      return reply(400, { error: 'Invalid work hours entry.' });
    if (
      (input.activity !== undefined || input.date !== undefined) &&
      (!isManualWorkId(input.id) || input.action !== 'confirm' || !validManualDetails(input))
    )
      return reply(400, { error: 'Choose a valid work date and activity.' });
    if (input.action === 'confirm' && !validDurations(input))
      return reply(400, {
        error: 'Enter valid contact and admin minutes totalling between 1 and 1440 minutes.',
      });
    const result = await reviewWorkEntry(id, input, authorise);
    if (result === 'forbidden') return reply(403, { error: 'Sign in to continue.' });
    if (result === 'missing') return reply(404, { error: 'Work hours entry not found.' });
    if (result === 'changed')
      return reply(409, {
        error: 'This work hours entry has changed. Refresh and review it again.',
      });
    return reply(200, { ok: true });
  }
  if (url.searchParams.get('view') === 'attention') {
    const sync = await syncWorkHours(id, config);
    return reply(200, { count: await pendingWorkCount(id), sync });
  }
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  if (url.searchParams.get('format') === 'pdf') {
    if (!validReportRange(from, to))
      return reply(400, { error: 'Choose valid report dates ending no later than today.' });
    const rows = (await confirmedWorkEntries(id, from, to)).map(row => ({
      ...row,
      activity: row.activity + (isManualWorkId(row.id) ? ' (manual)' : ''),
      minutes: row.contactMinutes + row.adminMinutes,
    }));
    const minutes = rows.reduce((total, row) => total + row.minutes, 0);
    const pdf = await renderReport(account.name, from, to, rows, minutes, 'work');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="work-hours-${from}-to-${to}.pdf"`);
    return res.writeHead(200).end(pdf);
  }
  if ((from !== null || to !== null) && !validRange(from, to))
    return reply(400, { error: 'Choose a date range of up to one year.' });
  const sync = await syncWorkHours(id, config);
  return reply(200, { rows: await workEntries(id, from ?? undefined, to ?? undefined), sync });
};
