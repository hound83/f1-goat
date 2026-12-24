import {years,mean,rd,print} from './sample.mjs';
import {centre26} from '../docs/centre26.mjs';
for(const [lo,hi] of [[1950,1993],[1994,2013],[2014,2025]]){
 for(const i of [1,2]){
  const group=years.filter(s=>s.year>=lo&&s.year<=hi).map(s=>s.weekends.map(w=>w[i]).filter(x=>x!=null)).filter(v=>v.length>=4);
  for(const width of [Infinity,.5,.75,1,1.25,1.5,2]){
   const errors=[],sensitivity=[];
   for(const v of group){
    let high=0;
    for(const [j,x] of v.entries()){
     const other=v.filter((_,idx)=>idx!==j);
     const z=centre26(other,width);
     high=Math.max(high,Math.abs(centre26(v,width)-z));
     if(j>=3)errors.push(x-centre26(v.slice(0,j),width));
    }
    sensitivity.push(high);
   }
   print([lo,i,String(width),errors.length,rd(mean(errors.map(Math.abs)),5),rd(Math.sqrt(mean(errors.map(x=>x*x))),5),rd(mean(sensitivity),5)]);
  }
 }
}