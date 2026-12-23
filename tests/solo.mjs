import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {soloPanel,soloTeams,soloHighlights} from '../docs/solo.mjs';
const data=JSON.parse(gunzipSync(readFileSync(new URL('../docs/archive.json.gz',import.meta.url))));
const tests=[
 [2023,'max_verstappen',1,535,118],[2023,'perez',5,319,-147],
 [2024,'max_verstappen',4,396,-59],[2024,'perez',4,183,-308],
 [2019,'hamilton',3,436,-121],[2019,'bottas',3,385,-195],
 [2013,'vettel',2,397,-3],[1988,'prost',1,350,80],[1988,'senna',1,301,12]
];
for(const [year,ref,rank,pts,margin] of tests){
 const x=soloTeams(data,ref,year)[0].rows.find(r=>r.ref===ref);
 assert.deepEqual([x.rank,x.points,x.margin],[rank,pts,margin]);
 assert.doesNotMatch(soloPanel(data,ref,year),/undefined|NaN/);
}
const rb=soloTeams(data,'max_verstappen',2023)[0];
assert.deepEqual(rb.rows.map(r=>r.rivalPoints),[239,271]);
assert.equal(soloTeams(data,'max_verstappen',2019)[0].rows.length,3);
const all=Array.from({length:45},(_,i)=>soloHighlights(data,1982+i)).flat();
assert.equal(all.length,180);
assert.equal(all.filter(t=>t.rows[0].held).length,43);
assert.equal(all.flatMap(t=>t.rows).length,405);
assert.equal(all.flatMap(t=>t.rows).filter(r=>r.held).length,52);
assert.equal(all.filter(t=>t.rows.filter(r=>r.held).length===2).length,9);
assert.equal(soloPanel(data,'absent',2023),'');
console.log('Solo constructor comparisons verified, including 180 top-four team seasons.');
