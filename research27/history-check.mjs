// Run from the repository root with node research27/history-check.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {history27} from '../docs/history27.mjs';
const unpack=name=>JSON.parse(gunzipSync(readFileSync(new URL('../docs/'+name+'.json.gz',import.meta.url))));
const {drivers,races}=unpack('archive'),measured=unpack('meting-25');
const byName=new Map(drivers.map(d=>[d.name,d.ref]));
const range=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const counts={gp:0,leaderOnly:0,fullDistance:0,leaders:0,knownLeaders:0,changes:0,profiles:0,passages:0,progress:0,comparisons:0};
for(const [year,round,name,,,raw] of races){
  const gp=history27(year,round);
  if(year>1981||name==='Indianapolis 500'){assert.equal(gp,null);continue;}
  counts.gp++;
  assert.match(gp.url,/^https:\/\/www\.statsf1\.com\/(fr|en|es|de|pt|it)\/\d{4}\/[a-z0-9-]+\/tour-par-tour\.aspx$/);
  assert.equal(gp.distance,+raw.find(r=>+r[4]===1)[5]);
  assert.equal(gp.complete,gp.distance===gp.laps);
  assert.equal(history27(year,round,'unknown'),null);
  counts.fullDistance+=+gp.complete;
  counts.leaderOnly+=+gp.leaderOnly;
  counts.changes+=gp.changes;
  counts.leaders+=gp.laps;
  let net=0,eligible=0,led=0;
  for(const name of new Set(raw.map(x=>x[0]))){
    const row=history27(year,round,byName.get(name));
    if(!row)continue;
    counts.profiles++;
    counts.passages+=row.n;
    assert.ok(range(row.n,1,gp.laps));
    assert.ok(range(row.led,0,row.n));
    led+=row.led;
    if(gp.leaderOnly){
      assert.deepEqual([row.first,row.best,row.last,row.progress],[null,null,null,null]);
      assert.equal(row.n,row.led);
    }else{
      assert.ok(row.best>0&&row.best<=row.first&&row.best<=row.last);
      assert.equal(row.best===1,row.led>0);
    }
    if(row.progress!=null){
      assert.ok(row.complete&&row.peers>=3);
      assert.ok(range(row.progress,1-row.peers,row.peers-1));
      net+=row.progress;
      eligible++;
    }
  }
  assert.equal(net,0);
  assert.equal(eligible,gp.peers);
  assert.ok(led<=gp.laps);
  counts.knownLeaders+=led;
  counts.progress+=eligible;
  if(eligible)counts.comparisons++;
}
console.log(counts);
assert.equal(counts.gp,346);
assert.equal(history27(1969,4,'stewart').led,74);
assert.equal(history27(1965,5,'clark').progress,null);
assert.equal(history27(1950,6,'fangio').best,null);
assert.equal(history27(1972,11,'beltoise'),null);

// Proxy test. Remove the pit history and use only passage order at lap 1 and at the finish.
// The target here is the pre-existing movement feature, NOT a measure of driver ability.
const train=[],test=[];
for(const [year,round,,,,raw] of races){
  if(year<1994||year>2025)continue;
  const times=measured[year+':'+round];
  if(!times)continue;
  const rows=raw.filter(r=>r[10]?.[0]>0 && r[10].length===r[5] && r[10].every(x=>x>0)
      && +r[4]===r[10].at(-1) && /^(Finished|\+\d+ Laps?)$/.test(r[14]));
  if(rows.length<3)continue;
  for(const r of rows){
    const y=times[byName.get(r[0])]?.[3];
    if(!Number.isFinite(y))continue;
    const gain=rows.filter(x=>x[10][0]<r[10][0]).length-rows.filter(x=>+x[4]<+r[4]).length;
    (year<=2013?train:test).push({year,gain,y,pos:+r[4]});
  }
}
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const b=sum(train,r=>r.gain*r.y)/sum(train,r=>r.gain**2);
const rd=v=>Number(v.toFixed(5));
function stats(rows){
  const error=f=>rd(sum(rows,r=>Math.abs(r.y-f(r)))/rows.length);
  const both=rows.filter(r=>r.gain&&r.y);
  return {n:rows.length,neutral:error(()=>0),proxy:error(r=>b*r.gain),
          nonzero:both.length,aligned:rd(both.filter(r=>r.gain*r.y>0).length/both.length)};
}
console.log({training:train.length,slope:rd(b),holdout:stats(test),podiums:stats(test.filter(r=>r.pos<=3))});

