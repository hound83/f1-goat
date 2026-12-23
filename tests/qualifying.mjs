import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {cleanQualifying} from '../docs/qualifying.mjs';

const data = JSON.parse(gunzipSync(readFileSync(new URL('../docs/archive.json.gz',import.meta.url))));
const names = new Map(data.drivers.map(d=>[d.name,d.ref]));
const seconds = s=>s ? s.split(':').reduce((n,x)=>60*n+Number(x),0) : null;
const make = (year,round,raw)=>raw.map(r=>({ref:names.get(r[0]),year,round,r,times:r.slice(7,10).map(seconds)}));
const known = new Map(), filtered = new Map();
for (const [year,round,,,,raw] of data.races) {
  const rows=make(year,round,raw);
  const reverse=make(year,round,raw).reverse();
  for (const group of [rows,reverse]) for (const row of group) cleanQualifying(row, group);
  assert.deepEqual(rows,reverse.reverse(), 'Volgorde mag de selectie niet beïnvloeden');
  for (const row of rows) {
    if (!row.qualNote) continue;
    const k=[year,round,row.ref].join('/');
    const orig=row.r.slice(7,10).map(seconds);
    assert.ok(year>=2006);
    assert.ok(row.times.every((v,i)=>v===orig[i] || v===null));
    if (row.qualSource) {
      assert.equal(row.ignoreQRank,true);
      assert.equal(new URL(row.qualSource).protocol,'https:');
      known.set(k,row);
    } else {
      assert.ok(!row.ignoreQRank);
      assert.equal(row.times.filter(Boolean).length,orig.filter(Boolean).length-1);
      assert.ok(row.times.some(Boolean));
      filtered.set(k,row);
    }
  }
}
assert.equal(known.size,30);
assert.equal(filtered.size,25);
assert.deepEqual(known.get('2023/2/max_verstappen').times,[88.761,null,null]);
assert.equal(known.get('2023/2/max_verstappen').r[8],'1:49.953');
assert.deepEqual(known.get('2022/17/max_verstappen').times,[113.057,112.723,null]);
assert.deepEqual(known.get('2016/3/hamilton').times,[null,null,null]);
assert.equal(known.get('2006/18/michael_schumacher').times[1],70.313);
assert.equal(known.get('2022/9/norris').times[0],94.066);
assert.ok(filtered.has('2023/9/perez'));
assert.ok(filtered.has('2024/22/hamilton'));

function sample(test,other,year=2020) {
  const rows=[test,...other].map((time,i)=>({ref:'d'+i,year,round:1,times:[90,time,null]}));
  for (const e of rows) cleanQualifying(e,rows);
  return rows[0];
}
const field=Array(6).fill(90);
assert.equal(sample(105,field).times[1],null);
assert.equal(sample(105,field.slice(1)).times[1],105); // Too few peers.
assert.equal(sample(105,field,2005).times[1],105); // Historical format.
assert.equal(sample(105,Array(6).fill(104)).times[1],105); // Collective slowdown.
assert.equal(sample(80,field).times[1],80); // Never reject fast times.
assert.equal(sample(95,[88,88.5,89,91,92,93]).times[1],95); // Dispersed peers.
assert.equal(sample(92,field).times[1],92); // Ordinary movement.
console.log('Kwalificatie 2.2 • '+known.size+' gedocumenteerde onderbrekingen, '+filtered.size+' afwijkende tijden met behoud van klassering.');

