// Changes the app's name, id and splash color in app.json.
// npm run rebrand -- --name "Riverton" --id com.yourcompany.riverton --color "#8B2E3F"
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

const USAGE = 'npm run rebrand -- --name "Riverton" --id com.yourcompany.riverton --color "#8B2E3F"';

function stop(message) {
  console.error(`${message}\n\nExample: ${USAGE}`);
  process.exit(1);
}

let options;
try {
  options = parseArgs({
    options: { name: { type: 'string' }, id: { type: 'string' }, color: { type: 'string' }, file: { type: 'string', default: 'app.json' } },
  }).values;
} catch (error) {
  stop(error.message);
}

const name = options.name?.trim();
const { id, color } = options;
if (!name && !id && !color) stop('Give at least one of --name, --id and --color.');
if (options.name !== undefined && (!name || name.length > 30)) stop('The name must have 1 to 30 characters.');
// Android allows underscores and Apple allows hyphens, so neither is used here.
if (id !== undefined && !/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/.test(id)) {
  stop('The id needs at least two parts, in small letters and digits, like com.yourcompany.riverton');
}
if (color !== undefined && !/^#[0-9a-fA-F]{6}$/.test(color)) stop('The color must look like #8B2E3F');

const file = resolve(options.file);
const config = JSON.parse(readFileSync(file, 'utf8'));
const { expo } = config;

if (name) {
  const letters = { ı: 'i', ø: 'o', ß: 'ss', æ: 'ae', œ: 'oe', ł: 'l', đ: 'd' };
  const slug = name
    .toLowerCase()
    .replace(/[ıøßæœłđ]/g, (letter) => letters[letter])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  // Links into the app use the scheme, which must start with a letter.
  const scheme = slug.replace(/-/g, '').replace(/^[0-9]+/, '');
  if (!scheme) stop('The name needs at least one letter from a to z. Set the name, slug and scheme in app.json by hand.');
  Object.assign(expo, { name, slug, scheme });
}
if (id) {
  expo.ios.bundleIdentifier = id;
  expo.android.package = id;
}
if (color) {
  expo.android.adaptiveIcon.backgroundColor = color;
  const splash = expo.plugins.find((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-splash-screen');
  if (splash) splash[1].backgroundColor = color;
}

writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
console.log(`${expo.name}, ${expo.ios.bundleIdentifier}, link scheme ${expo.scheme}://`);
if (color) console.log('Next: replace the pictures in assets/ and set the same color in the admin panel, under Settings.');
