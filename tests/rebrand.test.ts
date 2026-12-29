import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(__dirname, '..');

function rebrand(...args: string[]) {
  const file = join(mkdtempSync(join(tmpdir(), 'rebrand-')), 'app.json');
  copyFileSync(join(root, 'app.json'), file);
  const run = spawnSync(process.execPath, [join(root, 'scripts/rebrand.mjs'), '--file', file, ...args], { encoding: 'utf8' });
  return { ...run, expo: JSON.parse(readFileSync(file, 'utf8')).expo };
}

test('changes the name, id and color everywhere they appear', () => {
  const { status, expo } = rebrand('--name', 'Şile Rehberi', '--id', 'com.acme.sile', '--color', '#8B2E3F');
  expect(status).toBe(0);
  expect(expo).toMatchObject({ name: 'Şile Rehberi', slug: 'sile-rehberi', scheme: 'silerehberi' });
  expect([expo.ios.bundleIdentifier, expo.android.package]).toEqual(['com.acme.sile', 'com.acme.sile']);
  expect(expo.android.adaptiveIcon.backgroundColor).toBe('#8B2E3F');
  expect(JSON.stringify(expo.plugins)).toContain('"backgroundColor":"#8B2E3F"');
  expect(JSON.stringify(expo).toLowerCase()).not.toContain('larkhaven');
});

test('changes only what it is given', () => {
  const { expo } = rebrand('--color', '#123456');
  expect(expo.name).toBe('Larkhaven');
  expect(expo.ios.bundleIdentifier).toBe('com.example.larkhaven');
});

test.each([[], ['--id', 'riverton'], ['--id', 'com.my-town.app'], ['--color', 'red'], ['--name', ' '], ['--nmae', 'x']])(
  'refuses %s and leaves the file alone',
  (...args) => {
    const { status, expo } = rebrand(...(args as string[]));
    expect(status).toBe(1);
    expect(expo.name).toBe('Larkhaven');
  },
);
