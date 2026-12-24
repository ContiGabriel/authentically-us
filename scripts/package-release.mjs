import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = fileURLToPath(new URL('releases/', root));
const name = `authentically-us-${new Date().toISOString().replace(/[:.]/g, '-')}.tar.gz`;
export const archive = resolve(output, name);
// The server imports a small number of shared TypeScript files and the PDF logo from src.
const files = [
  'dist',
  'server',
  'src',
  'scripts',
  'deploy',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
];
await stat(new URL('dist/index.html', root));
await mkdir(output, { recursive: true });
const result = spawnSync(
  'tar',
  [
    '-czf',
    // GNU tar treats the colon in a Windows drive letter as a remote host separator.
    'releases/' + name,
    '--exclude=*.local',
    '--exclude=.env*',
    '--exclude=*.env',
    '--exclude=*.cnf',
    '--exclude=*.pem',
    '--exclude=*.key',
    ...files,
  ],
  { cwd: root, stdio: 'inherit' },
);
if (result.error) throw result.error;
if (result.status !== 0) throw new Error('Could not create the deployment archive.');
const digest = createHash('sha256')
  .update(await readFile(archive))
  .digest('hex');
await writeFile(archive + '.sha256', `${digest}  ${name}\n`);
console.log(`Release ready: ${archive}`);
console.log(`Checksum: ${archive}.sha256`);
