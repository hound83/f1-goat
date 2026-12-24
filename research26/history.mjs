// Recreate missing measurements on the SAME race incl. shared starting conditions and frozen car estimate.
import {data,baseline,years,mean,rd,print} from './sample.mjs';
import {compute} from '../docs/model.mjs';
import {raceValue25} from '../docs/performance25.mjs';
const clone={...data,measurements25:{}};
const limited=compute(clone);
const ms=[];
for (const [i,row] of baseline.entries.entries()){
 const old=limited.entries[i];
 if(!row.terms24||!old.terms24||row.year<1994||row.year>2025||row.partial26)continue;
 const [field,pace,duel,move]=row.terms24;
 if(pace==null||move==null) continue;
 const classicDuel=old.terms24[2];
 const real=raceValue25(field,pace,duel,move,row.control24)[0];
 for(const withPace of [true,false]){
  const fallback=raceValue25(field,withPace?pace:null,classicDuel,null,null)[0];
  ms.push({y:row.year,ref:row.ref,gp:row.round,real,field,withPace,duel:classicDuel,pace:withPace?pace:null,fallback});
 }
}
function solve(rows,features){
 const n=features.length;
 const a=features.map(k=>[...features,'real'].map(j=>mean(rows.map(x=>(k==='int'?1:x[k])*(j==='int'?1:x[j])))));
 for(let j=0;j<n;j++){
   const scale=a[j][j];
   for(let c=0;c<=n;c++)a[j][c]/=scale;
   for(let i=0;i<n;i++)if(i!==j){
     const x=a[i][j];
     for(let c=0;c<=n;c++)a[i][c]-=a[j][c]*x;
   }
 }
 const coef=a.map(v=>rd(v[n],6));
 return {coef,f:x=>features.reduce((s,k,j)=>s+coef[j]*(k==='int'?1:x[k]),0)};
}
for(const withPace of [false,true]){
 for(const hasDuel of [false,true]){
  const sample=ms.filter(x=>x.withPace===withPace&&(x.duel!=null)===hasDuel);
  const train=sample.filter(x=>x.y<=2013),test=sample.filter(x=>x.y>=2014);
  const features=['int','field',...(withPace?['pace']:[]),...(hasDuel?['duel']:[])];
  const err=(t,f)=>[rd(mean(t.map(x=>Math.abs(x.real-f(x))))),rd(Math.sqrt(mean(t.map(x=>(x.real-f(x))**2))))];
  const base=x=>x.fallback,{coef,f}=solve(train,features),blend=x=>(f(x)+base(x))/2;
  print({withPace,hasDuel,n:train.length,test:test.length,coef,raw:err(test,base),adj:err(test,f),half:err(test,blend),top:err(test.filter(x=>x.field>=1.5),base),topAdj:err(test.filter(x=>x.field>=1.5),blend)});
 }
}
