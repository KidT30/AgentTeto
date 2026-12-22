import { deepStrictEqual, strictEqual } from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { extname } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Import inside the test so a missing entry point fails the smoke assertion path.
test('reports the initialized project name, version and status', async () => {
  const { getProjectStatus } = await import('../src/index.ts');
  deepStrictEqual(getProjectStatus(), {
    name: 'Autonomous Life Framework',
    version: '0.1.0',
    status: 'Initialized',
  });
});

const entryPoint = new URL(`../src/index${extname(import.meta.filename)}`, import.meta.url);

test('running the entry point prints the expected banner and exits', () => {
  const stdout = execFileSync(process.execPath, [fileURLToPath(entryPoint)], {
    encoding: 'utf8',
    timeout: 5000,
  });
  strictEqual(stdout, 'Autonomous Life Framework\nVersion: 0.1.0\nStatus: Initialized\n');
});

test('importing the entry point is silent and exits', () => {
  const stdout = execFileSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(entryPoint.href)})`],
    { encoding: 'utf8', timeout: 5000 },
  );
  strictEqual(stdout, '');
});
