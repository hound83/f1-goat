import {firstChances} from './model.mjs?v=30';
import {raceValue25} from './performance25.mjs?v=28';
import {alphabet,moves,tail} from './drive30data.mjs?v=30';

import {pace30} from './drive30pace.mjs?v=30';
export function paceSample30(k){
  const packed=pace30[k];
  if(!packed)return null;
  const out=[];
  for(let i=0;i<packed.length;){
    if(packed[i]==='.'){out.push(null);i++;continue}
    let n=0;
    for(let j=0;j<4;j++)n=64*n+alphabet.indexOf(packed[i++]);
    out.push((n-2**23)/1e5);
  }
  return out;
}
export function normalizePace30(values){
  const a=values.filter(Number.isFinite).sort((a,b)=>a-b),n=a.length;
  if(n<6)return null;
  const center=(a[n>>1]+a[(n-1)>>1])/2;
  const deviations=a.map(v=>Math.abs(v-center)).sort((a,b)=>b-a);
  // One extreme value cannot set the scale. Never cap the observed
  // difference itself while computing the ranking within a GP.
  const scale=Math.max(.35,Math.sqrt(deviations.reduce((s,d)=>s+Math.min(d,deviations[1])**2,0)/n));
  return values.map(x=>x==null?null:Math.max(-3,Math.min(3,(x-center)/scale)));
}

// Estimated on 1994–2013 only. See research30/drive.mjs for the replay.
export const progressSlope=.09430, missingFactor=.94311;

// Drivers without a reference grid remain on the existing car estimate.
// E[rank] is one plus the sum of each opponent's chance to finish ahead.
// Condition on the winner exactly as in tools/sim24.mjs. Never use the
// numerical classification slots (which can include lapped retirements).
export function grid30(g){
  const cars=g.finishCars,grid=cars.map(c=>c[0].r[3]),known=grid.filter(x=>x>0);
  if(!known.length||known.length!==new Set(known).size||cars.some((c,i)=>
    c.length!==1||c[0].shared||!Number.isInteger(grid[i])||grid[i]<0))return;
  const last=Math.max(...g.rows.map(e=>e.r[3]||0))+1;
  const slots=grid.map(x=>x||last);
  const teams=cars.map(c=>c[0].entrant);
  for(let i=0;i<cars.length;i++){
    const e=cars[i][0];
    if(e.r0==null)continue;
    const strengths=cars.map(([f],j)=>j===i?e.speed:f.oppSpeed);
    const win=firstChances(strengths,teams,g.year).map((w,j)=>w**.7*slots[j]**(-.805));
    const rate=strengths.map((v,j)=>v**.546*slots[j]**(-.593));
    const total=win.reduce((a,b)=>a+b,0);
    let place=1;
    for(let j=0;j<cars.length;j++)if(i!==j){
      place+=win[j]/total+(1-(win[i]+win[j])/total)*rate[j]/(rate[i]+rate[j]);
    }
    const start=1+slots.filter(x=>x<slots[i]).length+.5*(slots.filter(x=>x===slots[i]).length-1);
    e.tmpGrid30={place,start};
  }
}

// Same ceiling, now differentiating extreme results on both sides.
export function softLimit30(x,limit){
  const u=Math.abs(x)-(limit-.5);
  return u<=0?x:Math.sign(x)*(limit-.5+.5*Math.tanh(2*u));
}
export function netMove30(move,opportunity,slope=progressSlope){
  if(move==null||opportunity==null)return move;
  // Remove only same-direction overlap. A driver who holds position
  // cannot be charged for failing to pass when there was no chance.
  const overlap=Math.max(0,Math.sign(move)*slope*opportunity);
  return Math.sign(move)*Math.max(0,Math.abs(move)-overlap)||0;
}
const rank=(x,n)=>Math.log((n+.5-x)/(x-.5));
const round=v=>Math.round(v*100000)/100000;
export function drive30(ctx,context,options={}){
  for(const g of ctx.events){
    if(g.era==='Indy')continue;
    const k=g.year+':'+g.round,packed=moves[k];
    grid30(g);
    const sample=paceSample30(k),normalized=sample&&normalizePace30(sample);
    let at=0;
    for(const [idx,e] of g.rows.entries()){
      const offset=at,has=packed&&packed[at]!=='.';
      at+=has?4:1;
      if(e.r0==null||!e.terms24||e.shared||e.excluded23||!e.finish)continue;
      const [,previousPace,d,m]=e.terms24,n=e.fieldSize,gr=e.tmpGrid30;
      let p=previousPace,paceRank=null;
      if(p!=null&&normalized?.[idx]!=null&&e.lap25?.[0]!=null&&e.pField!=null&&e.p0!=null){
        e.p0+=normalized[idx]-e.pField;
        p=softLimit30(e.p0,2.35);
        paceRank=1+sample.filter(v=>v!=null&&v>sample[idx]).length;
      }
      const expected=gr?.place??e.car;
      const raw=.95*rank(e.finishRank,n)-.63*rank(Math.max(1,Math.min(n,expected)),n);
      const field=softLimit30(raw,2.65);
      const extended=m!=null&&!e.duelBlocked?tail[k+':'+e.ref]??m:m;
      const filtered=m==null?null:softLimit30(extended,2.5);
      const available=gr?gr.start-gr.place:null;
      const move=netMove30(filtered,available,options.progressSlope30);
      const shrink=d==null&&p!=null&&m!=null&&gr!=null;
      const factor=shrink?(options.missingFactor30??missingFactor):1;
      const [rawValue,weight]=raceValue25(field,p,d,move,e.control24);
      let value=rawValue*factor;
      if(e.sparse26){
        // Keep the 2.6 partially pooled estimate, using the new field term.
        const fitted=p==null?-.004948+.560765*field+.091371*d:
          .041420+.358530*field+.393469*p+.120542*d;
        value=(value+fitted)/2;
      }
      const counts=has&&m!=null&&!e.duelBlocked?
        [...packed.slice(offset,offset+4)].map(ch=>alphabet.indexOf(ch)):null;
      e.drive30={expected:round(expected),start:gr?.start??null,
        filtered:filtered==null?null:round(filtered),factor,counts,
        oldField:e.terms24[0],oldPace:previousPace,oldMove:m,previous:e.r0,paceRank};
      e.terms24=[field,p,d,move,null,weight];
      e.r0=e.baseRace=value;
    }
  }
  return ctx;
}
const fmt=(x,n=1)=>Number(x).toFixed(n).replace('.',',');
export function drivePanel30(e){
  const meta=e.drive30;
  if(!meta)return '';
  const [field,pace,duel,move,,total]=e.terms24;
  const w=15*(1-(e.control24??0));
  const parts=[['Uitslag',field,30],['Tempo',pace,25],['Teamduel',duel,15],['Opmars',move,w]]
    .filter(([,v,weight])=>v!=null&&weight>0);
  const included=parts.map(([name,,weight])=>name+' '+fmt(100*weight/total,0)+'%').join(' · ');
  const {start,expected,counts,filtered,factor}=meta;
  const grid=start!=null?'met startpositie':'zonder betrouwbare startvolgorde';
  const overlap=move!=null&&w>0&&Math.abs(filtered-move)>.0001;
  return `<div class="rp-note"><b>Raceberekening 3.0</b>
    <p>Een gemiddelde coureur in deze auto komt ${grid} uit op P${fmt(expected)} binnen de groep finishers. De werkelijke plaats in die groep was P${e.finishRank}.</p>
    ${meta.paceRank?`<p>Op de geselecteerde ronden lag deze coureur qua tempo op plaats ${meta.paceRank} van de gemeten coureurs, vóór correctie voor de auto.</p>`:''}
    ${counts?`<p>Na de eerste ronde registreert het model op de baan ${counts[0]} gewonnen en ${counts[1]} verloren plaatsen. Rond pitstops waren dat er ${counts[2]} en ${counts[3]}. Die laatste tellen niet mee als inhaalacties. De meting is een benadering op basis van doorkomsten.</p>`:''}
    ${overlap?`<p>De startplek bood al ruimte voor deze positieverandering. Daarom telt alleen het deel boven de gebruikelijke verandering mee.</p>`:''}
    <p class="rp-muted">Verdeling vóór correcties op ontbrekende gegevens<br>${included}</p>
    ${factor<1?`<p>Het teamduel ontbreekt. De resterende metingen zijn volledig genoeg voor de getoetste correctie. Die verkleint de afstand tot nul vóór het schalen met ${fmt(100*(1-factor))}%.</p>`:''}
    </div>`;
}
