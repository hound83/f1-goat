import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {prepare,compute,firstChances} from '../docs/model.mjs';
import {predict} from '../docs/fit.mjs';
import {lists,strongest} from '../docs/ranking.mjs';
const path=f=>new URL('../docs/'+f,import.meta.url);
const data=JSON.parse(gunzipSync(readFileSync(path('archive.json.gz'))));
data.incidents=JSON.parse(readFileSync(path('incidenten.json')));
function output(file,body){
  const gz=file.endsWith('.gz');
  if(process.argv.includes('--check')){
    const prior=readFileSync(path(file));
    if((gz?gunzipSync(prior):prior).toString().replaceAll('\r','')!==body)throw Error('Controle mislukt voor '+file);
  }else writeFileSync(path(file),gz?gzipSync(body,{level:9}):body);
  console.log(file);
}
const sum=xs=>xs.reduce((a,b)=>a+b,0),mean=xs=>sum(xs)/xs.length;
function records(events){
 return events.filter(g=>g.era!=='Indy'&&g.finishCars.length>1&&g.finishCars.some(c=>c[0].pos===1)).map(g=>{
   const f=g.finishCars.map(u=>({team:u[0].entrant,w:mean(u.map(e=>e.oppSpeed)),win:u.some(e=>e.pos===1),shared:u.some(e=>e.shared),rank:u[0].pos})).sort((a,b)=>a.rank-b.rank);
   return {y:g.year,r:g.round,f};
 });
}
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

function backtest(data){
 const rows=setup(records(predict(prepare(data,true),{blocked:true}).events));
 const tested=[...assess(rows.filter(x=>x.y<1982),1.35,2),...assess(rows.filter(x=>x.y>=1982),1.35,1.55)];
 for(const row of rows){
   const ps=firstChances(row.f.map(e=>e.w),row.f.map(e=>e.team),row.y);
   if(Math.abs(sum(ps)-1)>1e-8||Math.abs(tested.find(z=>z.y===row.y&&z.r===row.r).loss+Math.log(ps[0]))>1e-8)throw Error('Kansen komen niet overeen');
 }
 return [tested,assess(rows)];
}
function describe([rows,base]){
 const fmt=(n,d=3)=>n.toFixed(d).replace('.',',');
 const out=['# Hoe goed werken de winkansen in versie 2.3?','','Per seizoen laten we in vijf stappen steeds een aaneengesloten deel weg. Van elke GP kennen we de deelnemers die de finish haalden. De test gaat over de winnaar binnen die groep. Indianapolis en wedstrijden zonder vergelijkbare eerste plaats blijven buiten beschouwing.','','| Periode | GP’s | Log loss | Brier | Kans favoriet | Favoriet won |','|---|---:|---:|---:|---:|---:|'];
 const add=(name,x)=>{
   const m=key=>mean(x.map(e=>e[key]));
   out.push('| '+[name,x.length,fmt(m('loss')),fmt(m('brier')),fmt(100*m('fav'),1)+'%',fmt(100*m('hit'),1)+'%'].join(' | ')+' |');
 };
 add('Zonder kalibratie',base);add('Met kalibratie',rows);
 for(const [a,b] of [[1950,1981],[1982,1993],[1994,2005],[2006,2013],[2014,2020],[2021,2026]])add(a+'–'+b,rows.filter(e=>e.y>=a&&e.y<=b));
 out.push('','Een lagere log loss en Brier-score zijn beter. De log loss bestraft een erg lage kans voor de werkelijke winnaar. De Brier-score telt de gekwadrateerde fouten voor het hele veld op. Bij gedeeld favoriet verdelen we de treffer over de favorieten.','','## Hoe lees je dit?','','Zonder kalibratie krijgt iedere auto een kans naar rato van de geschatte sterkte. De tweede berekening verdeelt eerst de winkans over de teams en daarna binnen het team. De exponent voor teams is 1,35. Binnen het team gebruiken we 2,00 tot en met 1981 en 1,55 daarna. De waarden zijn overgenomen uit 2.2. De tijdvakken waarmee deze keuze is gemaakt komen terug in de toets. Het is dus geen onafhankelijke proef op volledig nieuwe seizoenen.','','De toets zegt iets over de winkansen van de werkelijke deelnemers. Een vervanger is hypothetisch. De proef valideert evenmin de rangorde van de beste coureurs of de gekozen verdeling tussen race en kwalificatie. Zie ook [de aparte toets van het puntenaandeel](dueltest-23.md).','','Herhaal de berekening met `node tools/backtest23.mjs --check`.','');
 return out.join('\n');
}
output('terugtest-23.md',describe(backtest(data)));
