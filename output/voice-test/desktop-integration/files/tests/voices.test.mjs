// Every voiced story line must still exist, word for word, in the script.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const voices = read('src/story/voices.js');
const script = read('src/story/script.js') + read('src/story/highlands.js');

test('voice clips exist on disk', () => {
  const files = [...voices.matchAll(/from '\.\.\/\.\.\/(assets\/voice\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(files.length > 0);
  for (const f of files) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
});

test('voiced lines match the script word for word', () => {
  const lines = [...voices.matchAll(/^\s+(['"])(.+)\1: \w+,$/gm)].map((m) => m[2]);
  assert.ok(lines.length > 0);
  for (const line of lines) assert.ok(script.includes(line), line);
});
