import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { basename } from 'node:path';

const args = process.argv.slice(2);
const dryRun = args.length === 1 && args[0] === '--dry-run';

const run = (command, argumentsList) => {
  const result = spawnSync(command, argumentsList, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + ' failed. Publishing stopped.');
};

const remote = 'root@77.68.5.243';
const sshOptions = ['-o', 'StrictHostKeyChecking=yes'];
if (existsSync('releases/fasthosts_known_hosts'))
  sshOptions.push('-o', 'UserKnownHostsFile=releases/fasthosts_known_hosts');

if (args[0] === 'maintenance') {
  const action = args[1];
  if (args.length !== 2 || !['on', 'off', 'status'].includes(action))
    throw new Error('Usage: pnpm run maintenance on|off|status');
  run('ssh', [...sshOptions, '-t', remote, 'authentically-us-maintenance ' + action]);
  process.exit(0);
}
if (args.length && !dryRun) throw new Error('Expected no arguments or --dry-run.');

const pnpm = process.env.npm_execpath;
const runPnpm = options =>
  pnpm.endsWith('.exe') ? run(pnpm, options) : run(process.execPath, [pnpm, ...options]);
runPnpm(['lint:check']);
runPnpm(['audit', '--prod', '--audit-level=high']);
runPnpm(['test:coverage']);
const { archive } = await import('../scripts/package-release.mjs');
if (dryRun) {
  console.log('Dry run complete. Release prepared locally for ' + remote);
} else {
  run('scp', [...sshOptions, archive, archive + '.sha256', 'deploy/deploy.sh', remote + ':~/']);
  run('ssh', [...sshOptions, '-t', remote, 'bash ~/deploy.sh ~/' + basename(archive)]);
}
