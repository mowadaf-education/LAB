import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function collectTestFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTestFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.test.ts')) {
      results.push(fullPath);
    }
  }
  return results;
}

const testFiles = [
  ...collectTestFiles('src'),
  ...collectTestFiles('server'),
].sort();

if (testFiles.length === 0) {
  console.error('No *.test.ts files found.');
  process.exit(1);
}

const tsxBin = process.platform === 'win32'
  ? join('node_modules', '.bin', 'tsx.cmd')
  : join('node_modules', '.bin', 'tsx');

const result = spawnSync(tsxBin, ['--test', ...testFiles], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(result.status ?? 1);
