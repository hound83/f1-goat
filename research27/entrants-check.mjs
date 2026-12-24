// Offline check against the archive that actually ships with 2.7.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {entrant27,chassis27} from '../docs/entrants27.mjs';
const a=JSON.parse(gunzipSync(readFileSync(new URL('../docs/archive.json.gz',import.meta.url))));
const codes=new Map(a.drivers.map(d=>[d.name,d.ref]));
const check=(year,round,team,ref)=>entrant27(year,round,team,ref);
assert.equal(check(1969,4,'Lotus-Ford','hill'),check(1969,4,'Lotus-Ford','rindt'));
assert.notEqual(check(1969,4,'Lotus-Ford','siffert'),check(1969,4,'Lotus-Ford','hill'));
for(const ref of ['hill','rindt','siffert'])assert.equal(chassis27(1969,4,'Lotus-Ford',ref),'lotus-49b');
assert.equal(check(1970,1,'March','stewart'),check(1970,1,'March','gavin'));
assert.notEqual(check(1970,1,'March','stewart'),check(1970,1,'March','amon'));
assert.equal(check(1970,1,'March','amon'),check(1970,1,'March','siffert'));
assert.notEqual(check(1970,1,'Team Lotus','hill'),check(1970,1,'Team Lotus','rindt'));
assert.notEqual(check(1982,7,'March','mass'),check(1982,7,'March','villota'));
assert.equal(check(1979,1,'Shadow','lammers'),check(1979,1,'Shadow','angelis'));
assert.equal(check(1976,4,'Tyrrell','scheckter'),check(1976,4,'Tyrrell','depailler'));
assert.equal(chassis27(1976,4,'Tyrrell','scheckter'),'tyrrell-007');
assert.equal(chassis27(1976,4,'Tyrrell','depailler'),'tyrrell-p34');
assert.equal(chassis27(2025,1,'Red Bull','max_verstappen'),'red-bull-rb21');
assert.equal(entrant27(2027,1,'Future','unknown'),'Future');
assert.equal(chassis27(2027,1,'Future','unknown'),null);
const totals={gps:0,startRows:0,types:0,oldStartRows:0,oldTypes:0,split:0,different:0};
for(const [year,round,name,,,raw] of a.races){
  if(name==='Indianapolis 500')continue;
  totals.gps++;
  const groups=new Map(),types=new Map();
  for(const [driver,team,,,status] of raw){
    const ref=codes.get(driver);
    const key=entrant27(year,round,team,ref),car=chassis27(year,round,team,ref);
    assert(key&&typeof key==='string');
    if(year>1982)assert.equal(key,team);
    if(status==null||['W','E','F'].includes(status))continue;
    totals.startRows++;totals.types+=+(car!=null);
    if(year<1982){totals.oldStartRows++;totals.oldTypes+=+(car!=null)}
    if(!groups.has(team))groups.set(team,new Set());
    if(!types.has(key))types.set(key,new Set());
    groups.get(team).add(key);
    if(car)types.get(key).add(car);
  }
  totals.split+=+[...groups.values()].some(xs=>xs.size>1);
  totals.different+=+[...types.values()].some(xs=>xs.size>1);
}
assert.deepEqual(totals,{gps:1161,startRows:25614,types:25046,oldStartRows:7540,oldTypes:7102,split:297,different:254});
console.log('Entrant and chassis checks passed.',totals);
