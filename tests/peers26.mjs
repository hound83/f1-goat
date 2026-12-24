import assert from 'node:assert/strict';
import {experienceByYear,independentPeers} from '../docs/peers23.mjs';

const close=(a,b)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-10,a+' ≠ '+b);
const row=(ref,round,start=true)=>({ref,round,start});
const calendar=year=>[row('vet',1),row('vet',2),
  ...(year===2000?[row('rookie',1),row('rookie',1),row('rookie',2,false),row('returner',1),row('returner',2)]:[]),
  ...(year===2001?[row('rookie',1),row('new',2)]:[]),
  ...(year===2003?[row('returner',1),row('starter',1)]:[])];
const seasons=new Map(Array.from({length:18},(_,i)=>[2000+i,calendar(2000+i)]));
const exp=experienceByYear(seasons);
const diff=(y,a,b)=>exp.get(y).get(a)-exp.get(y).get(b);
close(diff(2000,'rookie','vet'),0);
close(diff(2001,'rookie','new'),1-1/1.5);
close(diff(2001,'vet','rookie'),1/1.5-.5);
close(diff(2003,'returner','starter'),1-.5-.3);
// The driver with no rivals is at their year's mean.
close(exp.get(2017).get('vet'),0);
const previousOnly=experienceByYear(new Map([...seasons].slice(0,4)));
assert.deepEqual(exp.get(2003),previousOnly.get(2003));
assert.deepEqual(exp,experienceByYear(new Map([...seasons].reverse())));
const late=new Map([...seasons].map(([y,rows])=>[y,rows.concat(y===2017?[row('debut',1)]:[])]));
const last=experienceByYear(late).get(2017);
close(last.get('vet')-last.get('debut'),1-1/18-.4);
close(2*last.get('vet')+last.get('debut'),0);

// The experience correction is not a score for a driver without outside
// evidence. Reversing all direct results must leave each estimate unchanged.
function sample(direct){
  const events=[],all=[];
  const add=(y,r,left,right,delta)=>{
    const driver=(ref,v)=>({ref,year:y,round:r,start:true,finish:true,rField:v});
    const a=driver(left,delta),b=driver(right,0);
    a.peers=[b];b.peers=[a];a.qopp=[[b,delta]];b.qopp=[[a,-delta]];
    all.push(a,b);
    events.push({year:y,era:y,pairs:[[a,b,delta,1]]});
  };
  add(2000,1,'v','t',.4);
  add(2001,1,'v','new',direct);
  add(2002,1,'v','new',2*direct);
  add(2003,1,'new','w',.1);
  add(2004,1,'solo','w',-.1);
  return independentPeers({events,all}).all;
}
const a=sample(2),b=sample(-2);
for(const metric of ['otherLevel','otherQ']){
  for(const i of [2,3,4,5])close(a[i][metric],b[i][metric]);
  assert.equal(a[8][metric],null);
}
console.log('Career experience, comeback, career length and pair exclusion verified.');
