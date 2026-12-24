// Check the direct-comparison exclusion with the 2.7 weighting active.
import assert from 'node:assert/strict';
import {independentPeers} from '../docs/peers23.mjs';
function estimate(limit,target,omit){
  const events=[],all=[];
  const observed=(a,b,q,r)=>{
    const driver=(ref,v)=>({ref,year:2021,round:events.length+1,start:true,finish:true,rField:v});
    const left=driver(a,r),right=driver(b,0);
    left.peers=[right];right.peers=[left];left.qopp=[[right,q]];right.qopp=[[left,-q]];
    all.push(left,right);
    events.push({year:2021,era:2021,pairs:[[left,right,q,1]]});
  };
  observed('lead','mate',target,target);
  if(omit!=='frequent')for(let i=0;i<30;i++)observed('mate','frequent',.2,.3);
  if(omit!=='other')for(let i=0;i<5;i++)observed('mate','other',-.2,-.4);
  return independentPeers({events,all},{limit,career:true}).all;
}
const a=estimate(30,2),b=estimate(30,-2),raw=estimate(Infinity,2);
assert.equal(a[0].support27,null);
const prior=a[1],reversed=b[1];
assert.deepEqual(prior.support27,reversed.support27);
for(const k of ['otherQ','otherLevel']){
  assert.ok(Number.isFinite(prior[k]));
  assert.ok(Math.abs(prior[k]-reversed[k])<1e-10);
}
// Each race and qualification counts once. With the new limit, the
// relative weight of the two links is (60/3):(10/(1+10/30)).
assert.deepEqual(raw[1].support27.slice(0,3),['frequent',2,86]);
assert.deepEqual(prior.support27.slice(0,3),['frequent',2,73]);
// Compare the rank-one sensitivity shortcut to rebuilding the entire
// network without each link. The qualification scale stays fixed here.
const changes=['frequent','other'].map(ref=>[ref,estimate(30,2,ref)[1].otherLevel-prior.otherLevel]);
const [who,delta]=changes.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];
assert.equal(prior.support27[3],who);
assert.ok(Math.abs(prior.support27[4]-delta)<=.000501);
assert.equal(prior.otherN,35);
console.log('Repeated pair influence and direct pair exclusion verified.');
