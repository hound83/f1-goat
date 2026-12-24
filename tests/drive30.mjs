import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {softLimit30,netMove30,grid30,normalizePace30,paceSample30,drive30,drivePanel30} from '../docs/drive30.mjs';
import {moves,tail} from '../docs/drive30data.mjs';
import {pace30} from '../docs/drive30pace.mjs';
assert.equal(drivePanel30({}),'');
assert.equal(netMove30(null,4),null);
assert.equal(netMove30(2,null),2);
assert.equal(netMove30(0,20),0);
assert.equal(netMove30(-1,4),-1);
assert.equal(netMove30(.1,6),0);
assert.equal(netMove30(.5,2),-netMove30(-.5,-2));
assert.equal(normalizePace30([1,2,null]),null);
for(const ceiling of [2.35,2.5,2.65]){
  let last=-Infinity;
  for(let i=-500;i<=500;i++){
    const x=i/100,v=softLimit30(x,ceiling);
    assert(v>last&&Math.abs(v)<=ceiling&&v===-softLimit30(-x,ceiling));
    last=v;
  }
}
function race(grid){
  const rows=grid.map((x,i)=>({r:[null,null,null,x],r0:0,car:2,finish:true,ref:'a'+i,
    entrant:'t'+i,oppSpeed:1,speed:1,fieldSize:3,finishRank:i+1,terms24:[0,null,null,null,null,30]}));
  return {year:2020,round:99,finishCars:rows.map(x=>[x]),rows};
}
const a=race([1,2,3]);grid30(a);
const [a1,a2,a3]=a.rows.map(e=>e.tmpGrid30.place);
assert(a1<a2&&a2<a3&&Math.abs(a1+a2+a3-6)<1e-8);
const b=race([1,1,2]);grid30(b);
assert(!b.rows[0].tmpGrid30);
const c=race([2,0,1]);grid30(c);
assert.equal(c.rows[1].tmpGrid30.start,3);
const rev=race([3,2,1]);grid30(rev);
assert(Math.abs(rev.rows[0].tmpGrid30.place-a3)<1e-10);
const d=race([1,2,3]);
d.rows[1].r0=null;d.rows[2].excluded23=true;
drive30({events:[d]});
assert.equal(d.rows[1].r0,null);
assert.equal(d.rows[2].r0,0);
assert.equal(d.rows[1].drive30,undefined);
assert.equal(d.rows[2].drive30,undefined);
assert.equal(d.rows[0].drive30.factor,1);
assert(drivePanel30(d.rows[0]).includes('Raceberekening'));
assert.equal(Object.keys(moves).length,620);
assert.equal(Object.keys(pace30).length,620);
assert.equal(Object.keys(tail).length,106);
const unzip=n=>JSON.parse(gunzipSync(readFileSync(new URL('../docs/'+n+'.json.gz',import.meta.url))));
const model=unzip('archive-27'),packet=unzip('meting-25');
const byName=new Map(model.drivers.map(d=>[d.name,d.ref]));
const median=a=>{const x=a.slice().sort((i,j)=>i-j);return (x[(x.length-1)>>1]+x[x.length>>1])/2};
function old(values){
  const m=median(values),s=Math.max(.35,1.4826*median(values.map(v=>Math.abs(v-m))));
  return values.map(v=>Math.max(-3,Math.min(3,(v-m)/s)));
}
let speedCount=0;
function check(lo,hi){
  let n=0,all=0;
  const variants=[old,normalizePace30];
  const stats=variants.map(()=>({change:0,first:0,ties:0}));
  for(const [year,round,,,,rows] of model.races){
    if(year<lo||year>hi)continue;
    const k=year+':'+round,packed=paceSample30(k);
    if(!packed)continue;
    assert.equal(packed.length,rows.length);
    const vals=packed.filter(Number.isFinite),original=old(vals);
    let at=0;
    for(const [i,row] of rows.entries()){
      const ref=byName.get(row[0]),record=packet[k]?.[ref]?.[0];
      if(packed[i]==null){assert(record==null);continue}
      // Five-decimal storage and the original normalization rounded independently.
      assert(Math.abs(record-original[at++])<.0002);
    }
    speedCount+=vals.length;
    if(vals.length<7)continue;
    n++;
    for(const [v,fn] of variants.entries()){
      const baseline=fn(vals);
      const st=stats[v];
      const top=Math.max(...baseline);
      st.ties+=+(baseline.filter(x=>x===top).length>1);
      for(let j=0;j<vals.length;j++){
        const remaining=vals.toSpliced(j,1);
        const expected=baseline.toSpliced(j,1),reduced=fn(remaining);
        const leader=Math.max(...remaining);
        for(let i=0;i<reduced.length;i++){
          const error=Math.abs(expected[i]-reduced[i]);
          st.change+=error;
          if(v===0)all++;
          if(remaining[i]===leader){st.first+=error;st.best=(st.best??0)+1}
        }
      }
    }
  }
  console.log(lo,hi,n,'GPs',all,'observations',stats.map(s=>({ties:s.ties,mean:s.change/all,top:s.first/s.best})));
  assert(stats[1].ties<stats[0].ties&&stats[1].change<stats[0].change&&
    stats[1].first/stats[1].best<stats[0].first/stats[0].best);
}
check(1994,2013);
check(2014,2026);
assert.equal(speedCount,11911);
console.log('Racechecks 3.0 OK');
