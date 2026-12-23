import {compute} from '../docs/model.mjs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const file=f=>new URL('../docs/'+f,import.meta.url);
const read=f=>JSON.parse(gunzipSync(readFileSync(file(f+'.json.gz'))));
const data={...read('archive'),incidents:JSON.parse(readFileSync(file('incidenten.json'))),
  fit:read('fit-23'),context24:read('context-24')};
const {seasons}=compute(data);
const rows=seasons.map(({weekends,raceScale,qualiScale,util,...s})=>s);
if(process.argv.includes('--check'))assert.deepEqual(read('start-24'),JSON.parse(JSON.stringify(rows)));
else writeFileSync(file('start-24.json.gz'),gzipSync(JSON.stringify(rows),{level:9}));
console.log('2.4 preview',rows.length);
