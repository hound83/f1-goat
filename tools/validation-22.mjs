import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {prepare,compute} from '../docs/model.mjs';
import {predict} from '../docs/fit.mjs';
import {lists,strongest} from '../docs/ranking.mjs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url));
const data=JSON.parse(gunzipSync(read('docs/archive.json.gz')));
data.incidents=JSON.parse(read('docs/incidenten.json'));
const sum=xs=>xs.reduce((a,b)=>a+b,0),mean=xs=>sum(xs)/xs.length;
const log=console.log;

const src=read('tests/fixtures/model-v21.mjs').toString('utf8');
const code=src.replace('diffs.get(era).push(Math.abs(q))','if(!hide(year,round))diffs.get(era).push(Math.abs(q))').replace('for(const [a,b,q,w] of g.pairs) {','for(const [a,b,q,w] of g.pairs) {if(hide(g.year,g.round))continue;').replace('if(b===a||b.metric==null) continue;','if(b===a||b.metric==null||hide(b.rows[0].year,b.rows[0].round)) continue;')+'\nexport {prepare,setCars};export let hide=()=>false;export function setHoldout(f){hide=f}';
if((code.match(/hide\(/g)||[]).length!==3)throw Error('check holdout');
const old=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
function records(events){
 return events.filter(g=>g.era!=='Indy'&&g.finishCars.length>1&&g.finishCars.some(c=>c[0].pos===1)).map(g=>{
   const f=g.finishCars.map(u=>({team:u[0].entrant,w:mean(u.map(e=>e.oppSpeed)),win:u.some(e=>e.pos===1),shared:u.some(e=>e.shared),rank:u[0].pos})).sort((a,b)=>a.rank-b.rank);
   return {y:g.year,r:g.round,f};
 });
}
function oldFit(){
 let ys=new Map(),res=[];
 for(let [y,r] of data.races)ys.set(y,Math.max(ys.get(y)||0,r));
 for(let k=0;k<5;k++){
  const h=(y,r)=>Math.floor(5*(r-1)/ys.get(y))===k;
  old.setHoldout(h);let m=old.prepare(data,true);old.setCars(m.events);
  res.push(...records(m.events.filter(g=>h(g.year,g.round))));
 }
 return res;
}
const load=()=>({current:records(predict(prepare(data,true),{blocked:true}).events),old:oldFit()});
const runs=load();
function setup(res){
 return res.map(({y,r,f})=>{
  const ts=[...new Set(f.map(z=>z.team))].map(team=>{let cars=f.filter(z=>z.team===team);return {cars,w:sum(cars.map(z=>z.w)),win:cars.some(z=>z.win)}});
  let s=sum(f.map(z=>z.w)),l=0;
  for(let i=0;i<f.length-1;i++){l-=Math.log(f[i].w/s);s-=f[i].w}
  return {y,r,f,ts,l:l/(f.length-1)}
 });
}
function assess(set,a=1,b=null){
 let m=[];for(let {y,r,f,ts,l} of set){let p=[],t=[];
 if(b==null){let total=sum(f.map(z=>z.w**a));for(let team of ts){let q=team.cars.map(z=>z.w**a/total);p.push(...q);t.push(sum(q))}}
 else{let total=sum(ts.map(z=>z.w**a));for(let team of ts){let tp=team.w**a/total;t.push(tp);let d=sum(team.cars.map(z=>z.w**b));for(let car of team.cars)p.push(tp*car.w**b/d)}}
 const hit=arr=>arr[0]===Math.max(...arr)?1/arr.filter(v=>v===arr[0]).length:0;
 const two=ts[0].cars.length===2&&!ts[0].cars.some(z=>z.shared);
 m.push({y,r,loss:-Math.log(p[0]),tloss:-Math.log(t[0]),iloss:-Math.log(p[0]/t[0]),brier:sum(p.map((v,i)=>(v-Number(i===0))**2)),fav:Math.max(...p),hit:hit(p),tfav:Math.max(...t),thit:hit(t),two,ifav:Math.max(...p.slice(0,2))/t[0],ihit:hit(p.slice(0,2)),order:l+Math.log(f[0].w/sum(f.map(z=>z.w))/p[0])/(f.length-1)})
 }
 return m;
}
const cur=setup(runs.current),before=setup(runs.old);
import assert from 'node:assert/strict';
import {compute as previous} from '../tests/fixtures/model-v21.mjs';
import {firstChances} from '../docs/model.mjs';
const a=assess(before),b=[...assess(cur.filter(e=>e.y<1982),1.35,2),...assess(cur.filter(e=>e.y>=1982),1.35,1.55)];
for(const r of cur){
  const v=firstChances(r.f.map(e=>e.w),r.f.map(e=>e.team),r.y);
  assert.ok(Math.abs(sum(v)-1)<1e-8);
  assert.ok(Math.abs(b.find(z=>z.y===r.y&&z.r===r.r).loss+Math.log(v[0]))<1e-8);
}
const fmt=(x,n=3)=>x.toFixed(n).replace('.',','),pct=x=>fmt(100*x,1)+'%';
const card=rows=>[fmt(mean(rows.map(o=>o.loss))),fmt(mean(rows.map(o=>o.brier))),fmt(mean(rows.map(o=>o.order))),pct(mean(rows.map(o=>o.fav))),pct(mean(rows.map(o=>o.hit)))];
const report=['# Controle van F1 GOAT 2.2','','De toets laat telkens een aaneengesloten vijfde van ieder seizoen weg uit de schatting van rijder, team, rondetempo en vorm. Dezelfde uitslagen en finishers worden beoordeeld in beide versies. De kalibratie en modelkeuze zijn ontwikkeld met dit archief. Dit is een retrospectieve controle, geen onafhankelijke voorspelling van toekomstige races.','','## De uitslag van de test','','Log loss meet hoe klein het model de kans op de echte winnaar maakt. Brier telt de gekwadrateerde kansfouten over alle finishers op. Volgorde is de gemiddelde log loss per beslissende plaats tot en met de voorlaatste, eerst per GP en dan over de GP’s. Voor alle drie geldt dat lager beter is. De laatste kolommen vergelijken de gemiddelde winstkans van de modelfavoriet met het aandeel echt gewonnen races.','','| Periode | GP’s | Versie | Log loss | Brier | Volgorde | Kans favoriet | Wint |','|---|---:|---|---:|---:|---:|---:|---:|'];
const table=arr=>report.push('| '+arr.join(' | ')+' |');
assert.equal(b.length,1161);
for(const [lo,hi] of [[1950,2026],[1950,1981],[1982,2026],[1982,1993],[1994,2005],[2006,2013],[2014,2020],[2021,2026],[2022,2024],[2014,2026]]){
 for(const [label,all] of [['2.1',a],['2.2',b]]){
  const set=all.filter(o=>o.y>=lo&&o.y<=hi);
  assert.ok(set.length&&set.every(e=>Number.isFinite(e.loss+e.brier+e.order)));
  table([lo+'–'+hi,set.length,label,...card(set)]);
 }
}
assert.ok(['loss','order','brier'].every(k=>mean(b.map(t=>t[k]))<mean(a.map(t=>t[k]))));
report.push('','## Wie wint bij verwachte dominantie?','','De teamfavoriet heeft de grootste totale winstkans. De interne favoriet is de coureur met het grootste aandeel in de kans van het winnende team. De onderlinge test vereist precies twee gefinishte auto’s zonder gedeelde rit. De grensgroepen volgen uit de geschatte kansen, niet uit de werkelijke uitslag.','','| Tijdvak | Vergelijking | GP’s | Verwacht | Werkelijk |','|---|---|---:|---:|---:|');
for(const [lo,hi] of [[1950,1981],[1982,2013],[2014,2026],[1982,2026]]){
 for(const [name,key,select] of [['Team','t',o=>true],['Team vanaf 60%','t',o=>o.tfav>=.60],['Rijder binnen team','i',o=>o.two],['Rijder vanaf 75%','i',o=>o.two&&o.ifav>=.75]]){
  const set=b.filter(o=>o.y>=lo&&o.y<=hi&&select(o));
  table([lo+'–'+hi,name,set.length,pct(mean(set.map(o=>o[key+'fav']))),pct(mean(set.map(o=>o[key+'hit'])))]);
 }
}
report.push('','## Dezelfde selectie, andere cijfers','','De standaardlijst gebruikt de beste vijf losse jaren en 65% race. De rangorde is een uitkomst van deze keuzes. De vijf jaar mogen ook binnen zeven actieve seizoenen vallen in de afzonderlijke controle op het profiel.','','| Coureur | 2.1 | 2.2 | Plaats 2.1 | Plaats 2.2 | Jaren in volgorde van score |','|---|---:|---:|---:|---:|---|');
const first=lists(data,previous(data),{modern:false});
const model=compute({...data,fit:JSON.parse(gunzipSync(read('docs/fit-22.json.gz')))});
const now=lists(data,model,{modern:false});
for(const r of now.goat){
 const t=first.byRef.get(r.ref);
 table([r.ref==='fangio'?'Juan Manuel Fangio':r.name,fmt(t.peak/1000),fmt(r.value/1000),t.goat||'–',r.pos,r.selected.map(e=>e.year).join(', ')]);
}
report.push('','## Grenzen van de controle','','Dezelfde coureurs en teams keren terug in meerdere jaren. Een seizoen met veel GP’s weegt zwaarder mee in deze tabellen. De periodes overlappen en kunnen niet worden opgeteld. Indianapolis blijft apart. De test gaat over de klassering van echte finishers. Een fictieve vervanger, het aandeel van een coureur in een titel of een GOAT-positie is hiermee niet rechtstreeks gevalideerd. Bekijk ook de uitsplitsingen per tijdvak. Een vooruitgang over het hele archief kan samengaan met achteruitgang in een korter tijdvak.','','[Lees de methode en aannames](methode-22.md).','');
const out=report.join('\n');
if(process.argv.includes('--check'))assert.equal(read('docs/validatie-22.md').toString('utf8').replaceAll('\r',''),out);
else fs.writeFileSync(new URL('../docs/validatie-22.md',import.meta.url),out);
log('Verified 1,161 races and',now.goat.length,'drivers in the standard GOAT selection');
