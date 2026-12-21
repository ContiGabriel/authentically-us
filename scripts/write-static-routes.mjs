import { defaultBusinessDetails } from '../src/services/businessDetails.ts';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const dist = new URL('../dist/', import.meta.url);
const entry = await readFile(new URL('index.html', dist), 'utf8');
const routes = JSON.parse(
  await readFile(new URL('../src/routes/site-routes.json', import.meta.url), 'utf8'),
);
const translations = JSON.parse(
  await readFile(new URL('../src/i18n/en-GB.json', import.meta.url), 'utf8'),
);
const { photos, sizes } = JSON.parse(
  await readFile(new URL('../src/hero-images.json', import.meta.url), 'utf8'),
);
const hero = photos[0];

const escapeHtml = text =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

for (const [path, titleKey] of Object.entries(routes)) {
  const directory = new URL(`.${path}/`, dist);
  const [section, key] = titleKey.split('.');
  const title = translations[section][key];
  const safeTitle = escapeHtml(title);
  const businessName = escapeHtml(defaultBusinessDetails.name);
  const head =
    path === '/'
      ? `<title>${businessName} | ${safeTitle}</title>`
      : `<title>${safeTitle} | ${businessName}</title>`;
  const robots =
    ['/admin', '/practitioner', '/sign-in', '/client-portal', '/booking-confirmation'].includes(
      path,
    ) ||
    path.startsWith('/admin/') ||
    path.startsWith('/practitioner/')
      ? '<meta name="robots" content="noindex" />'
      : '';
  const heroPreload =
    path === '/'
      ? `\n    <link rel="preload" as="image" href="${escapeHtml(hero.src)}" imagesrcset="${escapeHtml(hero.srcSet)}" imagesizes="${escapeHtml(sizes)}" fetchpriority="high">`
      : '';
  await mkdir(directory, { recursive: true });
  const html = entry
    .replace(/<title>[^<]*<\/title>/, () => head + robots + heroPreload)
    .replace(
      /(<meta name="description" content=")[^"]*/,
      (_, prefix) => prefix + escapeHtml(translations.siteLayout.description),
    );
  await writeFile(new URL('index.html', directory), html);
}
