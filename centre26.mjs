export const raceWidth=.75;
// Symmetric soft limit on deviations from a season median. Keep all valid weekends.
export function centre26(values,width=Infinity){
 const n=values.length;
 if(!n)return null;
 if(n<3||!Number.isFinite(width))return values.reduce((s,v)=>s+v,0)/n;
 const x=values.slice().sort((a,b)=>a-b);
 const mid=.5*(x[(n-1)>>1]+x[n>>1]);
 let s=0;
 for(const v of x){
  const u=Math.max(0,Math.abs(v-mid)-width);
  s+=u?mid+Math.sign(v-mid)*(width+.5*Math.tanh(2*u)):v;
 }
 return s/n;
}

// Apply only to the same observation patterns as the historical masking study.
// Partial pooling limits the impact of transferring modern relationships to older races.
export function adjustSparse26(rows){
  for(const e of rows){
    if(!e.terms24||e.indy||e.duelMode25!=='finish')continue;
    const [field,pace,duel,move]=e.terms24;
    if(move!=null||duel==null)continue;
    const fitted=pace==null?
      -.004948+.560765*field+.091371*duel:
      .041420+.358530*field+.393469*pace+.120542*duel;
    e.r0=e.baseRace=(e.r0+fitted)/2;
    e.sparse26=true;
  }
}
