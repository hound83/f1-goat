import {margin28} from './margin28.mjs?v=28';
// A field-only pace channel, and exactly one duel channel. Fallback to
// positions only when no eligible paired lap sample exists.
import {otherThan} from './peers23.mjs?v=27';
import {windows26} from './paired26.mjs?v=27';
import {cutoff26} from './window26.mjs?v=27';
import {prefix27} from './pace27.mjs?v=27';
const perDriver=new Map();
for(const [gp,a,b,n,last,gap,stop] of windows26){
  perDriver.set(gp+':'+a,[b,n,last,gap,stop]);
  perDriver.set(gp+':'+b,[a,n,last,-gap,stop]);
}
export function partialEvidence26(e){
  const window=perDriver.get(e.year+':'+e.round+':'+e.ref);
  if(!window||e.peers?.length!==1)return null;
  const [mate,n,last,gap,stop]=window,m=e.peers[0];
  if(m.ref!==mate||m.entrant!==e.entrant||m.shared||e.shared||n<8||last>=stop-3||
    e.lap25?.[2]!==m.ref||m.lap25?.[2]!==e.ref)return null;
  const cuts=[e,m].map(x=>cutoff26(x)??Infinity);
  if(Math.min(...cuts)!==stop)return null;
  const affected=cuts[0]===stop?e:m;
  const issue=affected.cut26;
  const reason=issue?.note??'Na de laatste geregistreerde ronde volgde uitval door een ongeval, spin of botsing. De laatste drie voltooide ronden blijven uit voorzorg buiten het duel.';
  const source=issue?.url??'https://github.com/TracingInsights/RaceData/tree/main/data';
  const weighted=prefix27(e,mate,n,last,gap,stop);
  return {mate,n,last,gap:weighted,stop,reason,source};
}
const cap=(v,t)=>Math.max(-t,Math.min(t,v));
// A continuous, strictly monotone tail. The derivative is one at the join.
export function soften(x,start,tail){
 const d=Math.abs(x)-start;
 return d<=0?x:Math.sign(x)*(start+tail*d/(tail+d));
}
const timedDelta=(gap,scale)=>.701659*soften(gap/scale,1.75,1.25);
const sum=a=>a.reduce((s,n)=>s+n,0);
const mean=a=>a.length?sum(a)/a.length:null;
const rank=(x,n)=>Math.log((n+.5-x)/(x-.5));
const clamp=(x,n)=>Math.min(n,Math.max(1,x));

export function paceScales25(ctx){
  const years=new Map(),scale=new Map();
  for(const g of ctx.events){
    if(!years.has(g.year))years.set(g.year,[]);
    for(const [a,b] of g.pairs){
      if(a.finish&&b.finish&&!a.duelBlocked&&!b.duelBlocked&&a.lap25?.[2]===b.ref&&Number.isFinite(a.lap25[1]))
        years.get(g.year).push(Math.abs(a.lap25[1]));
    }
  }
  for(const y of years.keys()){
    const gaps=[1,2,3].flatMap(d=>years.get(y-d)||[]).sort((a,b)=>a-b);
    const n=gaps.length;
    scale.set(y,n>=90?(gaps[(n-1)>>1]+gaps[n>>1])/2||.4:.4);
  }
  return scale;
}
export function duel25(e,mates,medianGap){
  // A clean prefix is visible on both sides. A DNF never becomes a
  // finish, an extra race observation, or a head-to-head finish victory.
  e.partial26=partialEvidence26(e);
  if(!mates.length&&e.partial26&&e.finish&&!e.duelBlocked&&!e.excluded23){
    const prior=otherThan(e.peers[0],e.ref);
    const delta=timedDelta(e.partial26.gap,medianGap);
    e.duelMode25='partial';
    return (prior==null ? .7:1)*delta+.68*(prior??0);
  }
  let timed=false;
  const values=mates.map(m=>{
    const prior=otherThan(m,e.ref);
    const measured=e.lap25?.[2]===m.ref&&Number.isFinite(e.lap25[1]);
    timed ||= measured;
    // RMS matching on the 1994–2013 training data, frozen before scoring.
    const delta=measured ? timedDelta(e.lap25[1],medianGap):(margin28(e,m)??cap(.76*(e.rField-m.rField),1.85));
    return (prior==null ? .7:1)*delta+.68*(prior??0);
  });
  e.duelMode25=timed?'tempo':values.length?'finish':null;
  return mean(values);
}
export function raceValue25(field,pace,duel,move,share){
  const moveWeight=15*(1-Math.max(0,Math.min(1,share??0)));
  const parts=[[field,30],[pace,25],[duel,15],[move,moveWeight]];
  let sumWeights=0,total=0;
  for(const [x,w]of parts)if(x!=null){sumWeights+=w;total+=w*x}
  // A missing teammate is neutral. Fewer data on pace or progress reduce precision.
  const possible=55+(duel==null?0:15)+moveWeight;
  return [sumWeights?total/Math.sqrt(sumWeights*possible):null,sumWeights];
}
export function attach25(ctx,context){
  for(const g of ctx.events){
    const packet=context?.[g.year+'-'+g.round];
    if(context&&!packet)throw Error('Ontbrekende racegegevens '+g.year+'/'+g.round);
    for(const e of g.rows){
      if(!e.finish||e.excluded23||e.shared)continue;
      const sim=packet?.cars[e.ref];
      if(context&&(!sim||sim[2]!==e.pos||sim[3]!==0))throw Error('Simulatie ontbreekt '+e.year+'/'+e.round+'/'+e.ref);
      const average=sim?.[5],strong=sim?.[6];
      e.average24=average?.[6]??e.expected23;e.strong24=strong?.[6]??null;
      const n=g.finishCars.length;
      const actual=rank(e.finishRank,n),baseline=rank(clamp(average?.[2]??e.car,n),n);
      e.field24=cap(.32*actual+.63*(actual-baseline),2.65);
      const pace=e.p0==null?null:cap(e.p0,2.35)/(1+.18*Math.abs(e.p12-e.p13));
      const duel=e.duel23==null?null:e.duelMode25==='finish'?cap(e.duel23,2):soften(e.duel23,1.85,.5);
      const share=e.lap25?.[4]??null;
      const move=e.lap25?.[e.duelBlocked?5:3]??null;
      e.control24=share;
      const [value,weight]=raceValue25(e.field24,pace,duel,move,share);
      e.terms24=[e.field24,pace,duel,move,null,weight];
      e.r0=e.baseRace=value;
    }
  }
}
// Descriptive points only. Never feed these back into a season rating.
export function summary25(rows){
  const a=rows.filter(e=>e.field24!=null);
  const n=a.length,total=k=>sum(a.map(e=>e[k]??0));
  const pts=total('points23'),expected=total('average24'),strong=total('strong24'),space=25*n-expected;
  return {n,pts,expected,strong,aboveStrong:pts-strong,fraction:space>0?(pts-expected)/space:null,
    reliability:n?Math.min(1,expected/(2*n))*space/(space+25):0,duels:a.filter(e=>e.duel23!=null).length};
}
