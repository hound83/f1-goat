// The pre-aggregation scale retains the pre-grade distance from the local baseline.
// A single fixed mapping is used for individual channels and every combination.
export function indexScore(z,reliability=1){
  if(z==null)return null;
  const v=Math.abs(z)<=2?z:Math.sign(z)*(2+Math.tanh(Math.abs(z)-2));
  return Math.round(5000+v*reliability*5000/3);
}
export function seasonal25(z,n,channel){
  if(z==null||!n)return null;
  return indexScore(z,n/(n+(channel==='quali'?2.2:2)));
}
export function weight25(n){
  return n>0?Math.min(1,(n/(n+2))/(24/26)):0;
}
export function deduction25(measured,faults){
  return measured&&faults?Math.round(1000*faults/(measured+faults+2)):0;
}
// Phi approximation to ~1e-7. The input is a model index, not a probability.
export function grade26(value){
  if(value==null)return null;
  const z=(value-5000)*3/5000;
  if(!z)return 5500;
  const t=1/(1+.2316419*Math.abs(z));
  const tail=Math.exp(-.5*z*z)/Math.sqrt(2*Math.PI)*t*
    (.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
  return 1000+9000*(z>0?1-tail:tail);
}
export function weighted26({race,quali},w=[75,25]){
  const a=race==null?0:w[0], b=quali==null?0:w[1];
  if(!a&&!b)return null;
  if(!a)return grade26(quali);
  if(!b)return grade26(race);
  return grade26((a*race+b*quali)/(a+b));
}
export function grades25(rows,season){
  for(const x of rows){
    if(season){
      x.measured25=x.nRace;
      x.weight25=weight25(x.nRace);
      const loss=Math.min(x.race??0,deduction25(x.nRace,x.faults25));
      x.deduction25=loss/1000;
      if(x.race!=null)x.race-=loss;
    }
    x.pre25={race:x.race,quali:x.quali};
    x.score=weighted26(x.pre25);
    for(const k of ['race','quali','pace','control'])x[k]=grade26(x[k]);
  }
}
