import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {inputs} from '../research30/data.mjs';
import {compute30} from '../docs/model30.mjs';
import {duels30,band30,testsHTML,checkRows} from '../docs/lab30.mjs';
import {season29,race29,perfect29} from '../docs/scale30.mjs';
import {strongest,lists} from '../docs/ranking.mjs';
import {probe} from '../docs/probe30.mjs';
const read=k=>readFileSync(new URL('../docs/'+k,import.meta.url));
const m=compute30(inputs()),pairs=duels30(m);
const pack=JSON.parse(gunzipSync(read('compare30.json.gz')));
assert.equal(pack.races.length,m.entries.length);
assert.equal(pack.seasons.length,m.seasons.length);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
for(const kind of ['drive','seasons']){
 const all=strongest(m,false,kind),modern=strongest(m,true,kind);
 const g=kind==='drive'?race29:season29;
 assert(Math.abs(mean(all.map(x=>g(x.value)))-5000)<1e-6);
 assert.deepEqual(all.filter(x=>x.year>=1982).map(x=>x.value),modern.map(x=>x.value));
}
assert.equal(lists(m,m,{modern:false}).all.length,867);
const perfect={calendar:21,starts:21,wins:21,poles:21,fastestPaces:21,cleanWins:21,duels:20,duelWins:20,faults:0};
assert(perfect29(perfect)&&season29(9500,perfect)===10000);
for(const value of [race29,season29]){
 assert.equal(value(null),null);
 for(let i=1001;i<10000;i++)assert(value(i)>=value(i-1));
}
const duels=pairs.get('perez').filter(e=>e.other==='max_verstappen'&&e.win!==null);
assert.equal(duels.length,64);assert.equal(duels.filter(e=>e.win).length,4);
const y=m.seasons.find(x=>x.ref==='max_verstappen'&&x.year===2024);
const b=band30(y);assert.ok(b[0]<b[1]);assert.deepEqual(b,band30(y));
const tests=JSON.parse(read('backtest30.json')),cars=JSON.parse(read('car30.json'));
assert.ok(testsHTML(tests,cars).includes('95%'));assert(checkRows(tests.rows,id=>id,'perez').includes('14/14'));
const p=probe(inputs(),{year:2024,ref:y.ref,peerOptions:{omit:'hulkenberg/kevin_magnussen'}});
assert(Number.isFinite(p.value)&&p.rank>0);
console.log('Lab passed. 2024 indirect link masked',p.value,p.rank,'sampling interval',b);
