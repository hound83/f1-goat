import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {independentPeers,otherThan,peerPanel} from '../docs/peers23.mjs';
import {prepare} from '../docs/model.mjs';

function testCase({head=.25,older=.17,externalRace=1,block=false}={}){
  const events=[],all=[];
  function add(year,a,b,q,r,blocked=false){
    const row=(ref,rField)=>({year,ref,rField,finish:true,duelBlocked:blocked});
    const x=row(a,r),y=row(b,0);
    x.peers=[y];y.peers=[x];x.qopp=[[y,q]];y.qopp=[[x,-q]];
    all.push(x,y);events.push({year,era:year,pairs:[[x,y,q,1]]});
  }
  add(2024,'a','b',head,head);
  add(2020,'a','b',older,older);
  add(2024,'a','c',.1,externalRace,block);
  add(2023,'a','c',-.18,-.2);
  add(2025,'c','b',.2,.3);
  add(2010,'b','d',.5,.4);
  add(2024,'e','f',.1,.4);
  return independentPeers({events,all}).all;
}
const close=(a,b)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-10);
const base=testCase(),changed=testCase({head:-8,older:-9});
for(const k of ['otherQ','otherLevel'])for(const i of [0,1])close(base[i][k],changed[i][k]);
const raceOnly=testCase({externalRace:-1.5});
close(base[0].otherQ,raceOnly[0].otherQ);
assert.ok(Math.abs(base[0].otherLevel-raceOnly[0].otherLevel)>.01);
close(testCase({block:true})[0].otherLevel,testCase({block:true,externalRace:-2})[0].otherLevel);
assert.equal(base[0].otherN,2);
assert.equal(base[1].otherN,1);
assert.equal(base.at(-1).otherLevel,null);
assert.equal(base.at(-1).otherQ,null);
assert.equal(otherThan(base[0],'other'),null);
close(otherThan(base[0],'b'),base[0].otherLevel);
assert.equal(base[0].peerGap,.25);
assert.equal(base[1].peerGap,-.25);

const read=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const data=JSON.parse(gunzipSync(read('archive.json.gz')));
const ctx=independentPeers(prepare(data,true));
for(const e of ctx.all){
  for(const field of ['otherLevel','otherQ','peerGap'])assert.ok(e[field]==null||Number.isFinite(e[field]));
  if(!e.peers.length)assert.equal(e.otherLevel,null);
}
const p=ctx.all.find(e=>e.ref==='perez'&&e.year===2023);
assert.ok(p.otherN>0&&Number.isFinite(p.otherLevel));
const html=peerPanel({entries:ctx.all,drivers:data.drivers},'max_verstappen',2024);
for(const word of ['Pérez','Hadjar','Tsunoda','vóór 2024','na 2024'])assert.ok(html.includes(word),word);
assert.doesNotMatch(html,/undefined|NaN|Infinity/);
console.log('Outside-pair checks passed for',ctx.all.length,'entries.');
