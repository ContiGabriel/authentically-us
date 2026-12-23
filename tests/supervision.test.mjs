import { database, transaction } from '../server/database.mjs';
import { supervision } from '../server/practitioner-supervision.mjs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../server/database.mjs', () => ({ database: vi.fn(), transaction: vi.fn() }));

const accountId = '123';
const recordId = '12345678-1234-1234-1234-123456789abc';
const validSchedule = {
  action: 'schedule',
  confirmPastAttendance: true,
  contact: 'supervisor@example.test',
  durationMinutes: 60,
  repeat: 'weekly',
  starts: '2026-12-15T09:00',
  supervisor: 'Example Supervisor',
  telephone: '01234 567890',
  until: '2026-12-29',
};
const execute = vi.fn();

const call = (input, url = '/api/practitioner/supervision') =>
  supervision({
    id: accountId,
    input,
    reply: (status, body) => ({ body, status }),
    res: { setHeader: vi.fn(), writeHead: vi.fn() },
    url: new URL(url, 'http://localhost'),
  });

beforeEach(() => {
  vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
  execute.mockReset().mockResolvedValue([{ affectedRows: 1 }]);
  vi.mocked(database).mockReturnValue({ execute });
  vi.mocked(transaction).mockImplementation(action => action({ execute }));
});
afterEach(() => vi.useRealTimers());

describe('Supervision schedule and attendance audit', () => {
  test.each([
    [{ supervisor: '' }, /supervisor/],
    [{ starts: '2026-02-30T09:00' }, /start date/],
    [{ repeat: 'daily' }, /repeat option/],
    [{ durationMinutes: 0 }, /duration/],
    [{ durationMinutes: 481 }, /duration/],
    [{ durationMinutes: 1.5 }, /duration/],
    [{ telephone: 'not-a-number' }, /telephone/],
    [{ until: '2026-12-14' }, /repeat end date/],
    [{ until: '2028-12-15' }, /repeat end date/],
  ])('rejects invalid schedule %j before writing records', async (patch, error) => {
    expect(await call({ ...validSchedule, ...patch })).toMatchObject({
      body: { error: expect.stringMatching(error) },
      status: 400,
    });
    expect(execute).not.toHaveBeenCalled();
  });

  test('creates recurring sessions and confirms only past sessions when requested', async () => {
    expect(await call(validSchedule)).toEqual({ body: { ok: true }, status: 200 });
    const inserts = execute.mock.calls.filter(([sql]) =>
      sql.includes('INSERT INTO practitioner_supervision\n'),
    );
    expect(inserts).toHaveLength(3);
    expect(inserts.map(([, values]) => values[5])).toEqual([
      '2026-12-15T09:00',
      '2026-12-22T09:00',
      '2026-12-29T09:00',
    ]);
    expect(inserts.map(([, values]) => Boolean(values[7]))).toEqual([true, true, false]);
    const details = execute.mock.calls.filter(([sql]) =>
      sql.includes('INSERT INTO practitioner_supervision_details'),
    );
    expect(details).toHaveLength(3);
    expect(details[0][1].slice(1)).toEqual([validSchedule.telephone, 60]);
  });

  test('does not automatically confirm a one-off past session when the option is unchecked', async () => {
    await call({ ...validSchedule, confirmPastAttendance: false, repeat: 'once' });
    expect(execute.mock.calls[0][1][7]).toBeNull();
    expect(execute).toHaveBeenCalledTimes(2);
  });

  test('allows attendance only after the scheduled time and locks confirmed or changed records', async () => {
    expect(
      await call({ action: 'attend', id: recordId, previousStart: '2026-12-23T10:00' }),
    ).toMatchObject({ status: 400 });
    expect(execute).not.toHaveBeenCalled();
    expect(
      await call({ action: 'attend', id: recordId, previousStart: '2026-12-22T09:00' }),
    ).toMatchObject({ status: 200 });
    expect(execute.mock.calls[0][0]).toContain('attended_at IS NULL');
    expect(execute.mock.calls[0][1].slice(1)).toEqual([accountId, recordId, '2026-12-22T09:00']);
    execute.mockResolvedValueOnce([{ affectedRows: 0 }]);
    expect(
      await call({ action: 'attend', id: recordId, previousStart: '2026-12-22T09:00' }),
    ).toMatchObject({ status: 409 });
  });

  test('rescheduling a record appends audit history and requires a changed date', async () => {
    const original = { action: 'reschedule', id: recordId, previousStart: '2026-12-23T09:00' };
    expect(await call({ ...original, starts: original.previousStart })).toMatchObject({
      status: 400,
    });
    expect(await call({ ...original, starts: '2026-12-24T10:00' })).toMatchObject({ status: 200 });
    expect(execute.mock.calls[0][0]).toContain('JSON_ARRAY_APPEND');
    expect(execute.mock.calls[0][1]).toEqual([
      '2026-12-24T10:00',
      '2026-12-22T12:00:00.000Z',
      '2026-12-24T10:00',
      accountId,
      recordId,
      original.previousStart,
    ]);
  });

  test('lists records only for the signed-in practitioner', async () => {
    const rows = [{ id: recordId, supervisor: 'Example Supervisor' }];
    execute.mockResolvedValueOnce([rows]);
    expect(await call(undefined)).toEqual({ body: { rows }, status: 200 });
    expect(execute.mock.calls[0][0]).toContain('WHERE s.practitioner=?');
    expect(execute.mock.calls[0][1]).toEqual([accountId]);
  });

  test('escapes CSV cells, protects against spreadsheet formulas, and includes audit details', async () => {
    execute.mockResolvedValueOnce([
      [
        {
          attendedAt: '2026-12-22T12:00:00Z',
          changes: [{ from: '2026-12-15T09:00', to: '2026-12-16T09:00' }],
          contact: 'name "quoted"',
          durationMinutes: 60,
          originalStart: '2026-12-15T09:00',
          starts: '2026-12-16T09:00',
          supervisor: '=formula()',
          telephone: '+441234567890',
        },
      ],
    ]);
    const end = vi.fn();
    const res = { setHeader: vi.fn(), writeHead: vi.fn(() => ({ end })) };
    await supervision({
      id: accountId,
      reply: vi.fn(),
      res,
      url: new URL('http://localhost/api/practitioner/supervision?format=csv'),
    });
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'text/csv; charset=utf-8');
    expect(res.writeHead).toHaveBeenCalledWith(200);
    const csv = end.mock.calls[0][0];
    expect(csv).toContain('Date change history');
    expect(csv).toContain('Scheduled duration (minutes)');
    expect(csv).toContain('"\'=formula()"');
    expect(csv).toContain('name ""quoted""');
    expect(csv).toContain("'+441234567890");
  });
});
