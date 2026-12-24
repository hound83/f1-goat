// node research27/pace-test.mjs
// Optional source validation:
// node research27/pace-test.mjs <CSV-folder> <sessions> <2.6-repo> --check
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {score,run,summarize} from '../tools/pace27.mjs';
import {slots,bad,prefix} from '../docs/paceRows27.mjs';
import {applyPace27,prefix27} from '../docs/pace27.mjs';
import {soften} from '../docs/performance25.mjs';
import {windows26} from '../docs/paired26.mjs';

for(const [start,tail] of [[1.75,1.25],[1.85,.5]]){
  let previous=-Infinity;
  for(let i=-500;i<=500;i++){
    const z=i/10,y=soften(z,start,tail);
    assert(y>previous&&Math.abs(y)<start+tail);
    assert(Math.abs(y+soften(-z,start,tail))<1e-10);
    if(Math.abs(z)<=start)assert.equal(y,z);
    previous=y;
  }
}
assert.equal(score([[0,1,false,false],[1,1,false,false],[3,12,false,true],[4,12,false,true]]),1);
assert.equal(score([[0,1,false,false],[1,1,false,false],[3,12,false,true],[4,12,false,true]],0),2);
const probe=summarize({pairs:[],coverage:{one:[['a',40,40]],two:[['b',90,100]],three:[['c',85,100]]}},[],
  {one:[['a',75,0,0,0,0,0,1]],two:[['b',100,0,0,0,0,0,1]],three:[['c',100,0,0,0,0,0,1]]});
assert.deepEqual(probe.bad.one.event,[40,75]);assert(!probe.bad.two);assert.deepEqual(probe.bad.three.c,[85,100]);
assert.deepEqual(bad['1985:15'].event,[40,75]);
assert.deepEqual(bad['2014:4'].event,[56,54]);
for(const [gp,a,b,n,last,gap,stop] of windows26){
  const [year,round]=gp.split(':').map(Number);
  const x={year,round,ref:a},y={year,round,ref:b};
  const u=prefix27(x,b,n,last,gap,stop),v=prefix27(y,a,n,last,-gap,stop);
  assert(u===-v&&x.strategic27?.[1]===n&&y.strategic27?.[1]===n);
  assert(prefix27(x,b,n,last,gap,stop+1)===gap);
}
const read=p=>JSON.parse(gunzipSync(readFileSync(new URL('../docs/'+p+'.json.gz',import.meta.url))));
const old=read('meting-25');
let tested=0,changed=0,total=0,recovered=0;
for(const [key,tuples] of Object.entries(slots)){
  const [year,round]=key.split(':').map(Number);
  for(const [a,b,gap,n,match,traffic,life] of tuples){
    assert(n>=8&&match<=n&&traffic<=n&&life<=n&&Number.isFinite(gap));
    const rows=[a,b].map(ref=>({ref,finish:true,entrant:'A',lap25:old[key][ref]}));
    const restored=rows[0].lap25?.[2]!==b;
    const before=rows.map(e=>e.lap25.slice());
    applyPace27(rows,year,round);
    assert.deepEqual([old[key][a],old[key][b]],before);
    const [x,y]=rows.map(e=>e.lap25[1]);
    if(x===null){assert(y===null);continue;}
    assert(x===-y&&x===gap);
    if(restored){
      assert.equal(n,life);
      assert.equal(rows[0].lap25[2],b);assert.equal(rows[1].lap25[2],a);
      assert.equal(rows[0].strategic27[0],-rows[1].strategic27[0]);
      recovered++;
    }
    total+=n;tested++;if(x!==before[0][1])changed++;
  }
}
assert.equal(recovered,3);
console.log({tested,changed,total,recovered,partial:Object.keys(prefix).length});

function compare(pairs,base,lo,hi){
  const rows=pairs.filter(([key,a,b])=>[a,b].every(d=>base[key].some(x=>x[0]===d&&x[2]&&x[3]&&x[5]!=null)))
    .sort(([x],[y])=>+x.split(':')[0]-y.split(':')[0]||+x.split(':')[1]-y.split(':')[1]);
  const med=xs=>{const a=xs.sort((x,y)=>x-y);return (a[a.length>>1]+a[(a.length-1)>>1])/2};
  for(let mode=0;mode<=1;mode++){
    let count=0,correct=0,error=0,now=0,total=0,hard=0,soft=0;
    for(let year=lo;year<=hi;year++){
      const prev={};
      const gaps=rows.filter(([k])=>+k.slice(0,4)>=year-3&&+k.slice(0,4)<year).map(x=>Math.abs(score(x[3],mode)));
      const scale=gaps.length>=90?med(gaps):.4;
      for(const [key,a,b,samples] of rows){
        if(+key.slice(0,4)!==year)continue;
        const id=a+'/'+b,raw=score(samples,0),adjusted=score(samples,mode);
        const delta=base[key].find(x=>x[0]===b)[7]-base[key].find(x=>x[0]===a)[7];
        now+=.5+.5*Math.sign(adjusted*delta);total++;
        if(prev[id]!=null){
          const x=prev[id]/scale;
          const sq=z=>(1/(1+Math.exp(-.701659*z))-(.5+.5*Math.sign(raw)))**2;
          hard+=sq(Math.max(-2.5,Math.min(x,2.5)));
          soft+=sq(soften(x,1.75,1.25));
          correct+=.5+.5*Math.sign(prev[id]*raw);count++;
          error+=Math.abs(prev[id]-raw);
        }
        prev[id]=adjusted;
      }
    }
    console.log({lo,hi,mode,count,next:correct/count,mae:error/count,sameGP:now/total,hard:hard/count,soft:soft/count});
  }
}

if(process.argv.length>2){
  assert(process.argv.includes('--check')&&process.argv[4],'Include the released 2.6 folder and --check');
  const raw=run(),base={};
  const source=resolve(process.argv[4],'docs');
  const {prepare}=await import(pathToFileURL(resolve(source,'model.mjs')).href);
  const read=n=>JSON.parse(gunzipSync(readFileSync(resolve(source,n+'.json.gz'))));
  const json=n=>JSON.parse(readFileSync(resolve(source,n+'.json')));
  const ctx=prepare({...read('archive'),incidents:json('incidenten'),facts25:json('feiten26'),
    measurements25:read('meting-25'),context24:read('context-26')},true);
  for(const gp of ctx.events)base[gp.year+':'+gp.round]=gp.rows.map(e=>[e.ref,e.r[5],+e.finish,+!e.duelBlocked,+!!e.pField,e.lap25?.[1]??null,e.lap25?.[2]??null,e.pos]);
  compare(raw.pairs,base,1994,2013);
  compare(raw.pairs,base,2014,2025);
}
