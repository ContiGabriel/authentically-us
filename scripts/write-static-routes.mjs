import { pageMetadata } from '../src/routes/searchMetadata.ts';
import { defaultBusinessDetails } from '../src/services/businessDetails.ts';
import { writeMaintenancePage } from './write-maintenance-page.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const dist = new URL('../dist/', import.meta.url);
await writeMaintenancePage(dist);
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
const siteOrigin = 'https://authenticallyus.co.uk';
const sitemapUrls = [];

const escapeHtml = text =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

for (const [path, titleKey] of Object.entries(routes)) {
  const directory = new URL(`.${path}/`, dist);
  const [section, key] = titleKey.split('.');
  const metadata = pageMetadata(
    path,
    defaultBusinessDetails.name,
    translations[section][key],
    translations.siteLayout.description,
  );
  const head = `<title>${escapeHtml(metadata.title)}</title>`;
  const robots =
    [
      '/admin',
      '/practitioner',
      '/sign-in',
      '/client-portal',
      '/booking-confirmation',
      '/blank',
    ].includes(path) ||
    path.startsWith('/admin/') ||
    path.startsWith('/practitioner/')
      ? '<meta name="robots" content="noindex" />'
      : '';
  if (!robots && path !== '/book-a-discovery-call')
    sitemapUrls.push(`  <url><loc>${escapeHtml(siteOrigin + path)}</loc></url>`);
  const heroPreload =
    path === '/'
      ? `\n    <link rel="preload" as="image" href="${escapeHtml(hero.src)}" imagesrcset="${escapeHtml(hero.srcSet)}" imagesizes="${escapeHtml(sizes)}" fetchpriority="high">`
      : '';
  await mkdir(directory, { recursive: true });
  const html = entry
    .replace(/<title>[^<]*<\/title>/, () => head + robots + heroPreload)
    .replace(
      /(<meta name="description" content=")[^"]*/,
      (_, prefix) => prefix + escapeHtml(metadata.description),
    );
  await writeFile(new URL('index.html', directory), html);
}

await writeFile(
  new URL('sitemap.xml', dist),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls,
    '</urlset>',
    '',
  ].join('\n'),
);
await writeFile(
  new URL('robots.txt', dist),
  `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`,
);
