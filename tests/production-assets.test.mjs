import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { test } from 'node:test';

test('Production serves every asset referenced by the built home page', async () => {
  const listener = createServer();
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const port = listener.address().port;
  await new Promise(resolve => listener.close(resolve));

  const server = spawn(process.execPath, ['server/index.mjs'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    await Promise.race([
      once(server.stdout, 'data'),
      once(server, 'exit').then(() => {
        throw new Error('Production server exited.');
      }),
    ]);
    const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match => match[1]);
    assert.ok(assets.some(asset => asset.includes('api-errors.')));
    for (const asset of assets) {
      const response = await fetch('http://127.0.0.1:' + port + asset);
      assert.equal(response.status, 200, asset);
      assert.ok((await response.arrayBuffer()).byteLength, asset);
    }
    const traversal = await fetch('http://127.0.0.1:' + port + '/assets/%2e%2e%2findex.html');
    assert.equal(traversal.status, 404);
  } finally {
    server.kill();
  }
});
