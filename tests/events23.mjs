import assert from 'node:assert/strict';
import { event23, seasonNotes } from '../docs/events23.mjs';

assert.equal(event23(2023, 16, 'max_verstappen'), null);
assert.equal(event23(2024, 16, 'perez'), null);
assert.equal(event23(2024, 16, 'max_verstappen').kind, 'technical');
assert.equal(event23(2024, 16, 'max_verstappen').exclude, true);
assert.equal(event23(2021, 10, 'perez').exclude, true);
assert.equal(event23(2021, 10, 'hamilton').duelOnly, true);
assert.equal(event23(2021, 10, 'bottas').exclude, false);
assert.equal(event23(2021, 10, 'leclerc'), null);
assert.equal(event23(1989, 15, 'prost').exclude, false);
assert.equal(event23(1990, 15, 'senna').duelOnly, false);
for (const ref of ['bottas', 'hamilton']) {
  assert.equal(event23(2018, 16, ref).exclude, true);
  assert.equal(event23(2018, 16, ref).duelOnly, false);
  assert.equal(event23(2018, 11, ref).duelOnly, true);
}
for (const ref of ['max_verstappen', 'perez']) {
  assert.match(seasonNotes(ref, 2023), /Singapore/);
  assert.match(seasonNotes(ref, 2023), /Suzuka/);
  assert.match(seasonNotes(ref, 2023), /Newey/);
  assert.match(seasonNotes(ref, 2024), /Marko/);
  assert.doesNotMatch(seasonNotes(ref, 2023), /buiten de beoordeling/);
}
assert.equal(seasonNotes('alonso', 2023), '');
assert.doesNotMatch(seasonNotes('perez', 2024), /Monza/);
assert.match(seasonNotes('max_verstappen', 2024), /Monza/);

const refs = new Set(["fangio","collins","senna","prost","coulthard","hakkinen","damon_hill","ralf_schumacher","irvine","michael_schumacher","salo","barrichello","massa","alonso","rosberg","hamilton","bottas","leclerc","perez","ricciardo","norris","ocon","sainz","max_verstappen","gasly","tsunoda","russell","latifi","vettel","stroll","raikkonen","giovinazzi","mazepin","mick_schumacher","piastri"]);
const count = {excluded: 0, duelOnly: 0, context: 0};
const races = new Set();
for (let year = 1950; year <= 2026; year++) {
  for (let round = 1; round <= 24; round++) {
    for (const ref of refs) {
      const record = event23(year, round, ref);
      if (!record) continue;
      assert.ok(record.reason.length);
      assert.ok(record.url.startsWith('https://'));
      assert.ok(!(record.exclude && record.duelOnly));
      races.add(year + '-' + round);
      count[record.exclude ? 'excluded' : record.duelOnly ? 'duelOnly' : 'context']++;
    }
  }
}
assert.equal(races.size, 31);
assert.deepEqual(count, {excluded: 47, duelOnly: 20, context: 7});
console.log('Incidenten en toelichtingen 2.3 gecontroleerd.');
