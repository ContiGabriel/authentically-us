import routes from '../src/routes/site-routes.json' with { type: 'json' };
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readdir, unlink, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { test } from 'vitest';

test('Production serves all website routes and built assets', async () => {
  const fixtureName = 'test-asset.en-GB-' + randomUUID() + '.js';
  const fixture = new URL('../dist/assets/' + fixtureName, import.meta.url);
  await writeFile(fixture, 'export {};', { flag: 'wx' });
  const listener = createServer();
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const port = listener.address().port;
  await new Promise(resolve => listener.close(resolve));

  const server = spawn(process.execPath, ['server/index.mjs'], {
    env: { ...process.env, HOST: '127.0.0.1', NODE_ENV: 'test', PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    await Promise.race([
      once(server.stdout, 'data'),
      once(server, 'exit').then(() => {
        throw new Error('Production server exited.');
      }),
    ]);
    const origin = 'http://127.0.0.1:' + port;
    const assets = new Set();
    const publicUrls = [];
    const descriptions = new Set();
    const titles = new Set();
    for (const path of Object.keys(routes)) {
      const response = await fetch(origin + path);
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(response.headers.get('x-frame-options'), 'DENY');
      assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
      assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/);
      assert.match(response.headers.get('content-security-policy'), /script-src 'self'/);
      assert.ok(!response.headers.get('content-security-policy').includes("'unsafe-eval'"));
      const html = await response.text();
      if (
        !html.includes('<meta name="robots" content="noindex"') &&
        !response.redirected &&
        path !== '/book-a-discovery-call'
      ) {
        publicUrls.push('https://authenticallyus.co.uk' + path);
        const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
        const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
        assert.ok(description && title, path);
        descriptions.add(description);
        titles.add(title);
      }
      if (
        /^\/(?:admin|practitioner)(?:\/|$)/.test(path) ||
        ['/sign-in', '/booking-confirmation'].includes(path)
      ) {
        assert.match(html, /<meta name="robots" content="noindex"/, path);
        assert.match(response.headers.get('cache-control'), /no-store/);
      }
      for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) assets.add(match[1]);
    }
    assert.equal(descriptions.size, publicUrls.length);
    assert.equal(titles.size, publicUrls.length);
    const sitemap = await fetch(origin + '/sitemap.xml');
    assert.equal(sitemap.status, 200);
    assert.match(sitemap.headers.get('content-type'), /^application\/xml/);
    const xml = await sitemap.text();
    assert.deepEqual(
      [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]),
      publicUrls,
    );
    const robots = await fetch(origin + '/robots.txt');
    assert.equal(robots.status, 200);
    assert.match(robots.headers.get('content-type'), /^text\/plain/);
    assert.match(await robots.text(), /Sitemap: https:\/\/authenticallyus.co.uk\/sitemap.xml/);
    assert.ok([...assets].some(asset => asset.endsWith('.js')));
    for (const asset of await readdir(new URL('../dist/assets/', import.meta.url))) {
      assets.add('/assets/' + asset);
    }
    for (const asset of assets) {
      const response = await fetch(origin + asset);
      assert.equal(response.status, 200, asset);
      assert.ok((await response.arrayBuffer()).byteLength, asset);
    }
    const traversal = await fetch('http://127.0.0.1:' + port + '/assets/%2e%2e%2findex.html');
    assert.equal(traversal.status, 404);
    const unknownApi = await fetch(origin + '/api/unknown');
    assert.equal(unknownApi.status, 404);
    assert.match(unknownApi.headers.get('cache-control'), /no-store/);
  } finally {
    server.kill();
    await unlink(fixture);
  }
});
