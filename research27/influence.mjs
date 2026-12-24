// Remove one partner at a time by refitting synthetic networks of unequal depth.
// Constant qualifying gaps leave the background scale fixed for this comparison.
import {independentPeers} from '../docs/peers23.mjs';
import assert from 'node:assert/strict';
function compare(drop,scenario){
  const events=[],all=[];
  for(const [x,y,t] of [['focus','mate',1],['mate','third',-1],['mate','fourth',1],['fifth','mate',1],['third','fourth',-1],['fourth','fifth',-1],['focus','third',-1]]){
    if([x,y].includes(drop)&&[x,y].includes('mate'))continue;
    if(scenario%2&&x==='focus'&&y==='third')continue;
    for(let n=0;n<1+(scenario*7+x.length*3+y.length)%17;n++){
      const row=(ref,rField)=>({year:2001,round:events.length+1,start:true,finish:true,rField,ref,qopp:[]});
      const a=row(x,t*(n%4)*.5),b=row(y,0);
      a.peers=[b];b.peers=[a];all.push(a,b);
      events.push({year:2001,pairs:[[a,b,((n+scenario)%3?-1:1)*.5,1]]});
    }
  }
  independentPeers({all,events},{career:false,limit:30});
  return all[1];
}
for(let n=1;n<25;n++){
  const base=compare(null,n);
  const variants=['third','fourth','fifth'].map(ref=>[ref,compare(ref,n).otherLevel-base.otherLevel]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const [,count,,ref,delta]=base.support27;
  assert.equal(count,3);assert.equal(ref,variants[0][0]);
  assert.ok(Math.abs(delta-variants[0][1])<=.000501);
}
console.log('24 networks matched brute force deletion for all 3 alternative links.');

