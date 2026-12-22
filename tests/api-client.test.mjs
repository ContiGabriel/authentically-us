import { ApiError, request } from '../src/services/apiClient.ts';
import { practitionerPortal } from '../src/services/practitionerPortal.ts';
import { describe, expect, test, vi } from 'vitest';

describe('API client and portal requests', () => {
  test('returns JSON for a successful read and forwards cancellation signals', async () => {
    const controller = new AbortController();
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ ok: true }));
    await expect(request('/api/test', { signal: controller.signal })).resolves.toEqual({
      ok: true,
    });
    expect(fetch).toHaveBeenCalledWith('/api/test', { signal: controller.signal });
  });

  test('sends JSON for write operations', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ ok: true }));
    await practitionerPortal.updateSupervision({
      action: 'attend',
      id: 'fixture',
      previousStart: '2026-12-20T09:00',
    });
    expect(fetch).toHaveBeenCalledWith(
      '/api/practitioner/supervision',
      expect.objectContaining({
        body: JSON.stringify({
          action: 'attend',
          id: 'fixture',
          previousStart: '2026-12-20T09:00',
        }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      }),
    );
  });

  test('preserves server error codes for safe booking reconciliation', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json(
        {
          code: 'booking_needs_review',
          error: 'Booking needs review',
        },
        { status: 502 },
      ),
    );
    await expect(request('/api/test')).rejects.toMatchObject({
      code: 'booking_needs_review',
      message: 'Booking needs review',
      status: 502,
    });
  });

  test('returns a meaningful fallback if an error response is not JSON', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html>Gateway error</html>', { status: 502 }),
    );
    await expect(request('/api/test', { fallback: 'Unable to load the diary.' })).rejects.toThrow(
      ApiError,
    );
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html>Gateway error</html>', { status: 502 }),
    );
    await expect(
      request('/api/test', { fallback: 'Unable to load the diary.' }),
    ).rejects.toMatchObject({
      message: 'Unable to load the diary.',
      status: 502,
    });
  });

  test('does not treat a malformed success response as successful', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('invalid JSON', { status: 200 }));
    await expect(request('/api/test')).rejects.toBeInstanceOf(SyntaxError);
  });

  test('builds placement reports with the selected date range', () => {
    const url = new URL(
      practitionerPortal.pdf({ from: '2026-01-01', to: '2026-12-31' }),
      'https://example.test',
    );
    expect(url.pathname).toBe('/api/practitioner/hours');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      format: 'pdf',
      from: '2026-01-01',
      to: '2026-12-31',
    });
  });
});
