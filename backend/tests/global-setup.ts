import './setup';
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export default function resetTestSchema() {
  // Recreate the test file and discard any journal left by an interrupted run.
  const file = resolve(__dirname, '../prisma/test.db');
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    rmSync(file + suffix, { force: true });
  }
  writeFileSync(file, '', { flag: 'wx' });
  execFileSync(process.execPath, [
    require.resolve('prisma/build/index.js'),
    'db', 'push', '--skip-generate',
  ], { cwd: resolve(__dirname, '..'), stdio: 'inherit' });
}
