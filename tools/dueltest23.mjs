// Time-ordered point-share diagnostic. Only scoring a pair's later joint finishes.
// All estimates use earlier seasons or the first half of the same GP calendar.
import {readFileSync,writeFileSync} from 'node:fs';
import {event23} from '../docs/events23.mjs';
import {gunzipSync} from 'node:zlib';
const data=JSON.parse(gunzipSync(readFileSync(new URL('../docs/archive.json.gz',import.meta.url))));
const target=new URL('../docs/dueltest-23.md',import.meta.url);
const points=[25,18,15,12,10,8,6,4,2,1];
const by=(pool,id,row)=>{if(!pool.has(id))pool.set(id,[]);pool.get(id).push(row)};
const sum=xs=>xs.reduce((s,n)=>s+n,0);
const names=new Map(data.drivers.map(d=>[d.name,d.ref]));
const years=new Map();
for(const [y,round,title,,,raw] of data.races){
  if(y<1958||title==='Indianapolis 500')continue;
  const teams=new Map(),duels=[];
  for(const r of raw)if(r[4]!=null&&!['F','W','E'].includes(r[4]))by(teams,r[1],r);
  for(const [team,drivers] of teams){
    if(drivers.length!==2||drivers[0][2]===drivers[1][2])continue;
    const [l,r]=drivers.sort((a,b)=>a[0]<b[0]?-1:1);
    const a=names.get(l[0]),b=names.get(r[0]),u=+l[4],v=+r[4];
    if(!a||!b||a===b||!(u>0&&v>0)||u===v||!(l[11]?.[0]>=2&&r[11]?.[0]>=2))continue;
    if([a,b].some(ref=>{const z=event23(y,round,ref);return z?.exclude||z?.duelOnly}))continue;
    duels.push({a,b,u,v,win:+(u<v),key:team+'/'+a+'/'+b});
  }
  by(years,y,{round,duels});
}
const sigmoid=x=>1/(1+Math.exp(-x));
const rows=[];
for(const [y,calendar] of years){
  if(y<1967)continue;
  const before=new Map(),earlier=new Map();
  for(let n=y-9;n<y;n++){
    const w=2**((n-y)/3);
    for(const g of years.get(n)||[])for(const {a,b,win} of g.duels){
      by(earlier,a,{mate:b,won:win,w});by(earlier,b,{mate:a,won:1-win,w});
    }
  }
  function ability(driver,exclude){
    let won=2,lost=2;
    for(const t of earlier.get(driver)||[])if(t.mate!==exclude){
      won+=t.w*t.won;lost+=t.w*(1-t.won);
    }
    return Math.log(won/lost);
  }
  const split=Math.floor(calendar.length/2);
  for(const g of calendar.slice(0,split))for(const d of g.duels)by(before,d.key,d);
  for(const [key,first] of before){
    if(first.length<3)continue;
    const {a,b}=first[0],n=first.length;
    const prior=ability(a,b)-ability(b,a),p=sigmoid(prior);
    let total=0,excess=0;
    for(const {u,v} of first){
      const x=points[u-1]||0,z=points[v-1]||0;
      total+=x+z;
      excess+=x-(p*Math.max(x,z)+(1-p)*Math.min(x,z));
    }
    if(!total)continue;
    const base=[prior, sum(first.map(d=>2*d.win-1))/n,
      sum(first.map(d=>d.v-d.u))/(5*n)];
    const share=excess/total,margin=2*excess/n;
    for(const g of calendar.slice(split))for(const d of g.duels)if(d.key===key)
      rows.push({year:y,id:y+'/'+key,outcome:d.win,features:[base,[...base,3*share],[...base,margin/5]]});
  }
}
// Logistic ridge with a fixed penalty and no intercept. Exchanging the drivers
// negates all features. Fit coordinate-wise with one Newton step at a time.
const product=(x,b)=>sum(x.map((v,i)=>v*b[i]));
function estimate(training,index){
  const b=Array(index?4:3).fill(0);
  const x=training.map(z=>z.features[index]),eta=training.map(()=>0);
  for(let iter=0;iter<100;iter++){
    let max=0;
    for(let k=0;k<b.length;k++){
      let grad=-4*b[k],hess=4;
      for(let j=0;j<x.length;j++){
        const p=sigmoid(eta[j]),q=x[j][k];
        grad+=q*(training[j].outcome-p);hess+=p*(1-p)*q*q;
      }
      const step=grad/hess;
      max=Math.max(max,Math.abs(step));b[k]+=step;
      for(let j=0;j<x.length;j++)eta[j]+=x[j][k]*step;
    }
    if(max<1e-8)break;
  }
  return b;
}
const results=[];
for(const y of [...years.keys()].filter(y=>y>=1982)){
  const train=rows.filter(z=>z.year<y);
  const params=[0,1,2].map(i=>estimate(train,i));
  for(const z of rows.filter(z=>z.year===y)){
    const loss=params.map((b,i)=>Math.log1p(Math.exp((1-2*z.outcome)*product(z.features[i],b))));
    results.push({...z,loss});
  }
}
function summary(xs){
  const l=[0,1,2].map(i=>sum(xs.map(x=>x.loss[i]))/xs.length);
  return [new Set(xs.map(x=>x.id)).size,xs.length,...l.map(fmt)].join(' | ');
}
function fmt(v){return v.toFixed(5).replace('.',',')}
const clusters=new Map();
for(const z of results)by(clusters,z.year,z);
const pool=[...clusters.values()].map(xs=>[xs.length,...[1,2].map(k=>sum(xs.map(x=>x.loss[k]-x.loss[0])))]);
function interval(k){
  let seed=2305;
  const values=[];
  for(let run=0;run<10000;run++){
    let v=0,n=0;
    for(let i=0;i<pool.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const row=pool[Math.floor(pool.length*seed/4294967296)];
      n+=row[0];v+=row[k];
    }
    values.push(v/n);
  }
  values.sort((a,b)=>a-b);
  return [sum(pool.map(x=>x[k]))/results.length,values[249],values[9749]];
}
const intervals=[interval(1),interval(2)];
const report=[
  '# Helpt het puntenaandeel bij het voorspellen van een teamduel?','',
  'We voorspellen op basis van de eerste seizoenshelft wie bij een volgende gezamenlijke finish vóór de ander eindigt. De twee uitbreidingen met punten verbeteren de gemiddelde voorspelling in deze proef niet. Een lagere log loss is beter.','',
  '| Tijdvak | Duoseizoenen | Duels | Basis | Met puntenaandeel | Met puntenmarge |',
  '|---|---:|---:|---:|---:|---:|',
  ...[[1982,2026],[1982,1993],[1994,2005],[2006,2013],[2014,2020],[2021,2026]].map(([a,b])=>
    '| '+a+'–'+b+' | '+summary(results.filter(r=>r.year>=a&&r.year<=b))+' |'),
  '','## Hoe groot is het verschil?','',
  'Een positief verschil betekent dat de variant slechter voorspelde. Voor de intervallen trekken we 10.000 keer hele seizoenen met teruglegging. De geschatte kansen blijven vast en in elke trekking vergelijken we dezelfde duels.','',
  '| Extra informatie | Verschil met basis | 2,5% | 97,5% |',
  '|---|---:|---:|---:|',
  ...intervals.map((a,i)=>'| '+(i?'Puntenmarge':'Puntenaandeel')+' | '+a.map(fmt).join(' | ')+' |'),
  '','## Opzet','',
  '1. Gebruik teams met twee verschillende starters die beiden finishen. Laat bekende verstoorde duels uit [de bronregels](events23.mjs) weg. Halveer de GP-kalender per seizoen en rond het aantal eerdere GP’s omlaag. De eerste helft bevat minstens drie gezamenlijke finishes met samen minstens één punt. De tweede helft bevat alleen nieuwe duels van hetzelfde duo bij hetzelfde team.',
  '2. Schat het eerdere niveau van elke rijder met de gewogen verhouding tussen gewonnen en verloren duels met andere teamgenoten in de negen eerdere kalenderjaren. De gewichten halveren elke drie jaar. Tel twee fictieve zeges en twee nederlagen per rijder bij de aantallen op. Het verschil tussen de logaritmen van beide verhoudingen bepaalt de uitgangskans via de logistische functie.',
  '3. Gebruik voor de basis die eerdere niveauverschillen, het saldo van de onderlinge zeges per gezamenlijk gefinishte GP en het gemiddelde verschil in finishpositie gedeeld door vijf. Schat de logistische regressie elk jaar opnieuw op uitsluitend eerdere seizoenen vanaf 1967. De vaste kwadratische straf is tweemaal de som van de gekwadrateerde coëfficiënten. De eerste negen archiefjaren vanaf 1958 dienen als voorgeschiedenis.',
  '4. Verdeel per GP in de eerste helft de punten voor de twee bereikte posities volgens de uitgangskans. Bij een kans van 60% en een P1 en P2 verwacht je bijvoorbeeld 0,6 × 25 + 0,4 × 18 punten voor de eerste rijder. Voor het extra aandeel nemen we de werkelijk behaalde punten min deze verwachting, gedeeld door de gezamenlijke punten en vermenigvuldigd met drie. De tweede variant gebruikt in plaats daarvan de afwijking in onderlinge puntenmarge per GP gedeeld door vijf.',
  '','De GP-schaal begint bij 25–18–15 en loopt door tot één punt voor P10. Deze toets houdt de twee bereikte plaatsen vast. Het profiel van een coureur stelt een andere vraag door een gemiddelde vervanger tegen het hele veld te laten rijden. Deze terugtest toetst alleen de extra voorspelwaarde van twee samenvattingen uit de eerste seizoenshelft. Ze kan geen uitsluitsel geven over individuele rijkwaliteit of de effecten van uitval.',
  '','Voer `node tools/dueltest23.mjs --check` uit om de berekeningen en de tabel te controleren.',''
].join('\n');
if(process.argv.includes('--check')){
  if(readFileSync(target,'utf8').replaceAll('\r','')!==report)throw Error('Duel report differs');
}else writeFileSync(target,report);
console.log(report.split('\n').slice(5,7).join('\n'));
