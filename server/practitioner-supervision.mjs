import { londonDay } from './appointment-availability.mjs';
import { database, transaction } from './database.mjs';
import { validDate } from './practitioner-store.mjs';
import { randomUUID } from 'node:crypto';

const day = 86_400_000;
const londonTime = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  hourCycle: 'h23',
  minute: '2-digit',
  timeZone: 'Europe/London',
});
const validStart = value =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) &&
  validDate(value.slice(0, 10));

const csvCell = value => {
  const text = String(value ?? '');
  const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
};

export const supervision = async ({ id, input, reply, res, url }) => {
  if (input === undefined) {
    const [rows] = await database().execute(
      `SELECT s.id, s.supervisor, s.contact, d.telephone, d.duration_minutes AS durationMinutes,
        s.original_start AS originalStart, s.starts, s.created_at AS createdAt,
        s.attended_at AS attendedAt, s.changes FROM practitioner_supervision s
        LEFT JOIN practitioner_supervision_details d ON d.appointment=s.id
        WHERE s.practitioner=? ORDER BY s.starts DESC, s.id`,
      [id],
    );
    if (url.searchParams.get('format') !== 'csv') return reply(200, { rows });
    const csv = [
      [
        'Supervisor',
        'Contact',
        'Original (UK time)',
        'Scheduled (UK time)',
        'Recorded (UTC)',
        'Attendance confirmed (UTC)',
        'Date change history',
        'Telephone',
        'Scheduled duration (minutes)',
      ],
      ...rows.map(row => [
        row.supervisor,
        row.contact,
        row.originalStart,
        row.starts,
        row.createdAt,
        row.attendedAt,
        JSON.stringify(row.changes),
        row.telephone,
        row.durationMinutes,
      ]),
    ]
      .map(row => row.map(csvCell).join(','))
      .join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="supervision-record.csv"');
    return res.writeHead(200).end(csv);
  }

  const now = new Date();
  const timestamp = now.toISOString();
  const currentSlot = londonDay.format(now) + 'T' + londonTime.format(now);
  if (input?.action === 'schedule') {
    const { repeat, starts, until } = input;
    const supervisor = typeof input.supervisor === 'string' ? input.supervisor.trim() : '';
    const contact = typeof input.contact === 'string' ? input.contact.trim() : '';
    const telephone = typeof input.telephone === 'string' ? input.telephone.trim() : '';
    const duration =
      typeof input.durationMinutes === 'number' || typeof input.durationMinutes === 'string'
        ? Number(input.durationMinutes)
        : NaN;
    if (
      !validStart(starts) ||
      !supervisor ||
      supervisor.length > 160 ||
      contact.length > 254 ||
      !['once', 'weekly', 'fortnightly', 'four-weekly'].includes(repeat)
    )
      return reply(400, { error: 'Enter a supervisor, start date and time, and repeat option.' });
    if (!Number.isInteger(duration) || duration < 1 || duration > 480)
      return reply(400, { error: 'Enter a session duration between 1 and 480 minutes.' });
    if (
      telephone &&
      (telephone.length > 40 || !/[0-9]/.test(telephone) || /[\r\n]/.test(telephone))
    )
      return reply(400, { error: 'Enter a valid telephone number of up to 40 characters.' });
    const first = Date.parse(starts.slice(0, 10));
    const last = repeat === 'once' ? first : Date.parse(until);
    if (repeat !== 'once' && (!validDate(until) || last < first || last - first > 366 * day))
      return reply(400, {
        error: 'Choose a repeat end date within one year of the first appointment.',
      });
    const interval = { fortnightly: 14, 'four-weekly': 28, once: 7, weekly: 7 }[repeat] * day;
    await transaction(async connection => {
      for (let date = first; date <= last; date += interval) {
        const slot = new Date(date).toISOString().slice(0, 10) + starts.slice(10);
        const appointment = randomUUID();
        const attendedAt =
          input.confirmPastAttendance === true && slot < currentSlot ? timestamp : null;
        await connection.execute(
          `INSERT INTO practitioner_supervision
            (id, practitioner, supervisor, contact, original_start, starts, created_at, attended_at, changes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, JSON_ARRAY())`,
          [appointment, id, supervisor, contact || null, slot, slot, timestamp, attendedAt],
        );
        await connection.execute(
          'INSERT INTO practitioner_supervision_details (appointment, telephone, duration_minutes) VALUES (?, ?, ?)',
          [appointment, telephone || null, duration],
        );
      }
    });
    return reply(200, { ok: true });
  }

  if (
    typeof input?.id !== 'string' ||
    !/^[a-f0-9-]{36}$/.test(input.id) ||
    !validStart(input.previousStart)
  )
    return reply(400, { error: 'Select a supervision appointment.' });
  const key = [id, input.id, input.previousStart];
  let result;
  if (
    input.action === 'reschedule' &&
    validStart(input.starts) &&
    input.starts !== input.previousStart
  ) {
    [result] = await database().execute(
      `UPDATE practitioner_supervision
        SET changes=JSON_ARRAY_APPEND(changes, '$', JSON_OBJECT('from', starts, 'to', ?, 'changedAt', ?)),
          starts=? WHERE practitioner=? AND id=? AND starts=? AND attended_at IS NULL`,
      [input.starts, timestamp, input.starts, ...key],
    );
  } else if (input.action === 'attend') {
    if (input.previousStart >= currentSlot)
      return reply(400, { error: 'Confirm attendance after the scheduled start time.' });
    [result] = await database().execute(
      `UPDATE practitioner_supervision SET attended_at=?
        WHERE practitioner=? AND id=? AND starts=? AND attended_at IS NULL`,
      [timestamp, ...key],
    );
  } else {
    return reply(400, { error: 'Choose a different date or confirm attendance.' });
  }
  return result.affectedRows
    ? reply(200, { ok: true })
    : reply(409, {
        error: 'This appointment has changed or is already confirmed. Refresh the record.',
      });
};
