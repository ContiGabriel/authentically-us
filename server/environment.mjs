import { loadEnvFile } from 'node:process';

try {
  loadEnvFile(new URL('../.env.cliniko.local', import.meta.url));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
