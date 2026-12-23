import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pack,inspect} from '../tools/metingen25.mjs';
import {timing} from '../research25/bouw.mjs';

const data=JSON.parse(gunzipSync(readFileSync(new URL('../docs/meting-25.json.gz',import.meta.url))));
assert.deepEqual(inspect(data),{events:620,driversAtEvents:12110,pace:11911,duels:5559,moves:11992});

// Eight comparable laps remain after lap 1, lap 2, the stop and its outlap.
// A huge difference on those four laps cannot alter the accepted comparison.
const test='2099:1',cars={},team={};
for(let i=0;i<8;i++){
  const ref='c'+i;
  cars[ref]=Array.from({length:13},()=>90000+i*500);
  (team[i>>1]??=[]).push(ref);
}
const input={times:{[test]:cars},teams:{[test]:team},pit:{[test]:{c0:[6]}}};
for(const i of [1,2,6,7])cars.c0[i]=300000;
let {cleaned,alleduels}=timing(input);
assert.equal(cleaned[test].c0[1],8);
assert.equal(alleduels.length,4);
const moves={[test+':c0']:{value:0,share:1,external:0}};
const rows=pack(cleaned,alleduels,moves)[test];
assert.equal(rows.c0[1],+(200*500/180500).toFixed(5));
assert.equal(rows.c1[1],-rows.c0[1]);
assert.equal(rows.c1[2],'c0');
assert.deepEqual(rows.c0.slice(3),[0,1,0]);
assert.deepEqual(rows.c1.slice(3),[null,null,null]);
assert.throws(()=>pack(cleaned,[...alleduels,alleduels[0]],moves));
cars.c0[3]=-1;
assert.equal(timing(input).alleduels.length,3);
assert.equal(timing(input).cleaned[test].c0,undefined);
console.log('Controle van 2.5-metingen geslaagd');

