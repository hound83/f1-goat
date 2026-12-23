// Integer units: 1000 = one grade point. Season performance and the
// relative amount of evidence have separate scales.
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
// One grade point times the observed rate, regularised with two
// observations. A fault never creates a measured race or a positive score.
export function deduction25(measured,faults){
  return measured&&faults?Math.round(1000*faults/(measured+faults+2)):0;
}
export function percent25(value,sorted){
  if(value==null||!sorted?.length)return null;
  const bound=right=>{
    let lo=0,hi=sorted.length;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(sorted[mid]<value||(right&&sorted[mid]===value))lo=mid+1;else hi=mid;
    }
    return lo;
  };
  const p=(bound(false)+bound(true))/(2*sorted.length);
  return p>=.5?10000-4500*Math.sqrt(2*(1-p)):1000+4500*Math.sqrt(2*p);
}
export const mix25=(r,q)=>r==null?q:q==null?r:(3*r+q)/4;
export function grades25(rows,season){
  const pool=rows.filter(x=>season?x.valid:!x.indy);
  const keys=['race','quali','pace','control','score'];
  for(const x of rows){
    if(season){
      x.measured25=x.nRace;
      x.weight25=weight25(x.nRace);
      const loss=Math.min(x.race??0,deduction25(x.nRace,x.faults25));
      x.deduction25=loss/1000;
      if(x.race!=null)x.race-=loss;
    }
    x.pre25={race:x.race,quali:x.quali};
    x.score=mix25(x.race,x.quali);
  }
  let scale;
  for(const k of keys){
    const sample=pool.filter(x=>season||k!=='score'||(x.race!=null&&x.quali!=null))
      .map(x=>x[k]).filter(Number.isFinite).sort((a,b)=>a-b);
    for(const x of rows){
      if(!season&&k==='score'&&(x.race==null||x.quali==null))x.score=x.race??x.quali;
      else x[k]=percent25(x[k],sample);
    }
    if(k==='score')scale=sample;
  }
  return scale;
}

