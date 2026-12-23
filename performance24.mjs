// Scoring inputs are numerical evidence only. Machine-extracted tags never enter a score.
import {seasonDuel} from './duel24.mjs?v=24';
const cap=(v,t)=>Math.max(-t,Math.min(t,v));
const sum=a=>a.reduce((s,n)=>s+n,0);
const mean=a=>a.length?sum(a)/a.length:null;
const rank=(x,n)=>Math.log((n+.5-x)/(x-.5));
const clamp=(x,n)=>Math.min(n,Math.max(1,x));

function trajectory(g,e,expected) {
  const x=e.r[10];
  if(!x||x.length<14||e.duelBlocked)return {};
  const field=g.rows.filter(a=>a.finish&&a.r[10]?.length>=x.length*.8);
  if(field.length<6||field.length<.8*g.finishCars.length)return {};
  const observed=x.map((p,i)=>p>0?1+field.filter(a=>a.r[10][i]>0&&a.r[10][i]<p).length:null);
  const pts=observed.filter(p=>p!=null);
  if(pts.length<.85*x.length)return {};
  // All cars on track count for an actual lap in the lead. Relative positions
  // for starts and recoveries exclude retirements. A pass cannot be inferred.
  const share=x.filter(p=>p===1).length/pts.length;
  const start=e.r[3]>0&&observed[0]&&field.every(a=>a.r[3]>0&&a.r[10][0]>0)?
    1+field.filter(a=>a.r[3]<e.r[3]).length-observed[0]:null;
  let recovery=0,previous=0;
  // Suppress a single pit lap or missing sample. Only recoveries that last
  // through the closing laps count, without credit for repeatedly losing a spot.
  const final=mean(pts.slice(-3));
  for(let i=1;i<pts.length-3;i++) {
    const low=Math.min(pts[i-1],pts[i],pts[i+1]);
    previous=Math.max(previous,low);
  }
  recovery=Math.max(0,Math.round(previous-final));
  const n=field.length;
  const held=mean(pts.map(p=>rank(p,n)));
  const control=cap(.42*held+.38*(held-rank(clamp(expected,n),n))+.55*share,2.4);
  // A driver maintaining the lead has no passing opportunity. Redistribute
  // that weight instead of inventing a zero or an automatic maximum.
  const moves=e.swing==null?null:cap(e.swing*(g.difficulty||1)/3,1.9);
  const travel=moves==null&&start==null||((start??0)===0&&!moves&&!recovery&&share>.8)?null:
    cap(.85*(moves??0)+.32*cap(start??0,5)+.095*Math.min(10,recovery),2.5);
  return {travel,control,recovery,start,share};
}
function weighted(values){
  let s=0,w=0;
  for(const [a,b] of values)if(b!=null){s+=a*b;w+=a}
  return {value:w?s/w:null,weight:w};
}
export function attach24(ctx,context){
  for(const g of ctx.events){
    const packet=context[g.year+'-'+g.round];
    if(!packet)throw Error('Ontbrekende racegegevens '+g.year+'-'+g.round);
    // A documented exchange of finishing places makes the intrateam result
    // unusable. Ignore no other episode based only on a report keyword.
    const orders=new Set(packet.notes.filter(n=>n.phase==='race'&&n.kind==='team_order')
      .map(n=>g.rows.find(a=>a.ref===n.driver)?.entrant).filter(Boolean));
    for(const e of g.rows){
      if(orders.has(e.entrant)){
        e.duelFiltered=e.duel!=null;e.duel23=null;e.duelBlocked=true;e.mateExpected23=null;
      }
      if(e.field23==null)continue;
      const sim=packet.cars[e.ref];
      if(!sim||sim[2]!==e.pos||sim[3]!==0)throw Error('Simulatie ontbreekt '+e.year+'/'+e.round+'/'+e.ref);
      const [,grid,,,fitted,average,strong]=sim;
      e.average24=average[6];e.strong24=strong[6];e.var24=strong[7];
      const n=g.finishCars.length;
      const actual=rank(e.finishRank,n),baseline=rank(clamp(average[2],n),n);
      // The reference uses the same grid and opponents. Wins retain
      // absolute value even for a car starting on pole.
      e.field24=cap(.32*actual+.63*(actual-baseline),2.65);
      const t=trajectory(g,e,average[2]);
      e.recovery24=t.recovery??null;e.start24=t.start??null;e.control24=t.share??null;
      // Use both stint lengths. A large difference reduces confidence.
      const pace=e.p0==null||e.duelBlocked?null:cap(e.p0,2.35)/(1+.18*Math.abs(e.p12-e.p13));
      const duel=e.duel23==null?null:cap(e.duel23,2);
      const measured=weighted([[30,e.field24],[25,pace],[15,duel],[15,t.travel],[15,t.control]]);
      const factor=Math.sqrt(measured.weight/100);
      e.terms24=[e.field24,pace,duel,t.travel??null,t.control??null,measured.weight];
      e.r0=e.baseRace=measured.value*factor;
      e.duelWeight24=duel==null?0:15*factor/measured.weight;
      e.execution23=pace;
    }
  }
}

function potential24(n,pts,expected,strong,variance){
  const space=25*n-expected;
  const fraction=n&&space>1e-6?(pts-expected)/space:null;
  const rel=fraction==null?0:Math.min(1,expected/(2*n))*space/(space+25);
  // D is a mean difference per race, scaled by RMS simulated dispersion
  // and a fixed 5-point floor. It is not a significance test.
  const d=n?(pts-strong)/n/Math.sqrt(25+variance/n):0;
  const value=.5*cap(2.4*(fraction??0),2.4)+.5*cap(1.8*d,2.4);
  return {fraction,reliability:rel,value,aboveStrong:pts-strong};
}
export function season24(rows){
  const sample=rows.filter(e=>e.field24!=null);
  const n=sample.length,duel=seasonDuel(sample);
  const total=k=>sum(sample.map(e=>e[k]));
  const pts=total('points23'),expected=total('average24'),strong=total('strong24'),variance=total('var24');
  const potential=potential24(n,pts,expected,strong,variance);
  for(const e of sample){
    const change=duel&&e.duelWeight24?duel.weight*(duel.value-e.terms24[2])*e.duelWeight24:0;
    e.without23=.80*(e.r0+change)+.20*e.field24;
    e.annual23=e.without23+.20*potential.reliability*(potential.value-e.field24);
  }
  return {n,pts,expected,strong,variance,...potential,pace:sample.filter(e=>e.execution23!=null).length,
    duels:duel?.n??0,duelWins:duel?.wins??0};
}
export function redraw24(weekends,draw){
  let base=0,total=0,n=0,pts=0,expected=0,strong=0,variance=0,field=0;
  for(const [r,score,,standalone,f,a,b,c,v] of weekends){
    const k=draw[r]||0;
    if(!k||score==null)continue;
    total+=k;base+=k*(standalone??score);
    if(f==null)continue;
    n+=k;field+=k*f;pts+=k*a;expected+=k*b;strong+=k*c;variance+=k*v;
  }
  if(!total)return null;
  const p=potential24(n,pts,expected,strong,variance);
  return (base+.20*p.reliability*(n*p.value-field))/total;
}

// The source and session are human-checked. This affects the scored
// comparison, leaving the frozen car fit and the recorded grid untouched.
export function reviewedSessions24(ctx,context){
  for(const g of ctx.events){
    const packet=context[g.year+'-'+g.round];
    if(!packet)throw Error('Geen verslag beschikbaar voor '+g.year+'-'+g.round);
    for(const n of packet.notes){
      if(n.phase!=='qualifying')continue;
      const who=g.rows.find(e=>e.ref===n.driver);
      if(!who||who.ignoreQRank)continue;
      const affected=g.rows.filter(a=>a.entrant===who.entrant);
      if(n.kind==='weather'&&g.year<=2005){
        for(const e of affected){
          e.qField=null;e.proxy=null;e.hasQ=false;e.ignoreQRank=true;e.qopp=[];
          e.qualNote='Door de wisselende regen tijdens de individuele ronden is dit kwalificatieduel niet vergelijkbaar. De kwalificatie en het onderlinge raceduel vervallen.';
          e.qualSource=n.url;
        }
      } else if(n.kind==='technical'&&packet.notes.some(a=>a.kind==='session_gap'&&a.driver===who.ref)){
        for(const e of affected){
          const q2=e.times[1];
          if(!q2)continue;
          e.qopp=e.qopp.filter(([p])=>p.times[1]>0).map(([p])=>[p,200*(p.times[1]-q2)/(p.times[1]+q2)]);
          e.hasQ=e.qopp.length>0;e.qField=null;e.proxy=null;
          e.qualNote='Door een gemeld technisch probleem in Q3 vergelijken we de tijden uit Q2. De eindpositie in de kwalificatie vervalt.';
          e.qualSource=n.url;
        }
      } else if(n.kind==='red_flag'&&affected.every(e=>e.times[1]&&!e.times[2])){
        for(const e of affected){
          e.qField=null;e.proxy=null;
          e.qualNote='Beide rijders konden na de rode vlag geen tijd meer verbeteren. Het onderlinge verschil in Q2 telt, de eindpositie vervalt.';
          e.qualSource=n.url;
        }
      }
    }
  }
}
