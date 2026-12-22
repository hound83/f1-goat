// Run from the repository root with Node 20 or newer. No packages required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const archive = readFileSync(new URL('../docs/archive.json.gz', import.meta.url));
assert.equal(archive.readUInt32LE(4), 0, 'non-deterministic gzip timestamp');
const utf8 = gunzipSync(archive);
const text = new TextDecoder('utf-8', { fatal: true }).decode(utf8);
const {drivers, races} = JSON.parse(text);
assert.equal(drivers.length, 867);
assert.equal(races.length, 1172);
assert.equal(new Set(drivers.map(d => d.ref)).size, drivers.length);
assert.equal(new Set(races.map(([year, round]) => [year, round].join('/'))).size, races.length);
const names = new Set(drivers.map(d => d.name));
assert.equal(names.size, drivers.length);
assert.ok(names.has('Sergio Pérez'));
assert.ok(names.has('Kimi Räikkönen'));
const entries = races.flatMap(r => r[5]);
assert.equal(entries.length, 27745);
assert.equal(entries.filter(row => row[14] !== null).length, 27744);
for (const row of entries) {
  assert.equal(row.length, 15);
  assert.ok(names.has(row[0]), row[0]);
  assert.equal(row[4] === null, row[14] === null, row[0]);
}
const [only] = entries.filter(row => row[14] === null);
assert.equal(only[0], 'Lance Stroll');
assert.equal(races.find(([y, n]) => y === 2026 && n === 21)[5][0][14], 'Finished');
if (process.argv[2]) {
  const local = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  assert.deepEqual({drivers, races}, local);
}
console.log('Archive OK:', drivers.length, 'drivers,', races.length, 'GPs,', entries.length, 'entries');

