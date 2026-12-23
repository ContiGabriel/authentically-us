import { renderReport } from '../server/practitioner/placement-report.mjs';
import { lightBrand, printBrand } from '../src/theme/tokens.ts';
import { inflateSync } from 'node:zlib';
import { expect, test, vi } from 'vitest';

vi.mock('../server/business-details.mjs', () => ({
  readBusinessDetails: async () => ({
    details: {
      addressLine1: 'Example practice address',
      addressLine2: 'Worcester',
      email: 'practice@example.test',
      name: 'Example Practice',
      phone: '01905 123456',
    },
  }),
}));

const entry = {
  activity: 'Client contact',
  adminMinutes: 10,
  contactMinutes: 50,
  minutes: 60,
  starts: '2026-12-15T09:00:00Z',
};

const pageStreams = pdf =>
  [...pdf.toString('latin1').matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)]
    .map(([, stream]) => inflateSync(Buffer.from(stream, 'latin1')).toString('latin1'))
    .filter(stream => stream.includes('/DeviceRGB cs') && stream.includes('BT'));

const colourOperator = (hex, operator = 'scn') => {
  const rgb =
    hex.length === 4 ? [...hex.slice(1)].map(digit => digit.repeat(2)).join('') : hex.slice(1);
  return (
    rgb
      .match(/../g)
      .map(pair => Number.parseInt(pair, 16) / 255)
      .join(' ') + ` ${operator}`
  );
};

test.each(['work', 'placement'])(
  'renders the %s report with actual theme colours and readable white table headings',
  async type => {
    const pdf = await renderReport(
      'Example Practitioner',
      '2026-12-01',
      '2026-12-22',
      [entry],
      60,
      type,
    );
    const pages = pageStreams(pdf);
    expect(pages).toHaveLength(1);
    const [page] = pages;
    expect(printBrand.accent).toBe(lightBrand.action);
    for (const token of ['accent', 'ink', 'muted', 'summary', 'stripe', 'white']) {
      expect(page).toContain(colourOperator(printBrand[token]));
    }
    expect(page).toContain(colourOperator(printBrand.border, 'SCN'));
    expect(page).not.toContain(colourOperator(lightBrand.teal));
    expect(page).not.toContain(colourOperator(lightBrand.reportSurface));
  },
);

test('retains coloured headings and the footer border on continuation pages', async () => {
  const rows = Array.from({ length: 38 }, () => entry);
  const pdf = await renderReport(
    'Example Practitioner',
    '2026-12-01',
    '2026-12-22',
    rows,
    rows.length * entry.minutes,
    'work',
  );
  const pages = pageStreams(pdf);
  expect(pages.length).toBeGreaterThan(1);
  for (const page of pages) {
    expect(page).toContain(colourOperator(printBrand.accent));
    expect(page).toContain(colourOperator(printBrand.white));
    expect(page).toContain(colourOperator(printBrand.border, 'SCN'));
  }
  expect(pages.at(-1)).toContain(colourOperator(printBrand.summary));
});
