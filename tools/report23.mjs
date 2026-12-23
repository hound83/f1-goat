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
// Baseline calculated with the archived 2.2 site at f18ecd6. Only for the comparison table.
const previous=[["max_verstappen",2022,30,8398.75],["max_verstappen",2023,7,9044.75],["max_verstappen",2024,18,8707.6],["max_verstappen",2025,5,9148.9],["perez",2023,844,4596.6],["perez",2024,1013,4137.55],["hamilton",2019,166,6874.1],["hamilton",2020,85,7566.4],["bottas",2019,472,5554.05],["michael_schumacher",1994,3,9362.05],["michael_schumacher",2002,52,7993.35],["michael_schumacher",2004,20,8666.3],["clark",1965,4,9236.75],["ascari",1952,1,9464.1],["fangio",1957,8,9032.55],["vettel",2013,28,8447.1],["alonso",2012,51,7999.1],["senna",1988,42,8217.85],["rindt",1970,6,9113.8]];
const pick=rows=>rows.map(({ref,year,indy,neutral,starts,wins,nRace,nQuali,valid,calendar,race,quali})=>({ref,year,indy,neutral,starts,wins,nRace,nQuali,valid,calendar,race,quali}));
const grade=x=>(x/1000).toFixed(2).replace('.',',');
const allYears=m=>strongest(m,false,'seasons').map(e=>[e.ref,e.year,e.pos,e.value]);
function report(data,m,tests){
 const years=allYears(m),list=lists(data,m,{modern:false}),modern=lists(data,m,{modern:true});
 const drivers=new Map(data.drivers.map(d=>[d.ref,d.name]));
 drivers.set('fangio','Juan Manuel Fangio');
 const key=(a,b)=>a+'/'+b;
 const find=(r,y,rows=years)=>rows.find(z=>z[0]===r&&z[1]===y);
 const blocks=['# F1 GOAT 2.3 in cijfers','','[Open de ranglijst](https://hound83.github.io/f1-goat/?v=2.3#goat) · [Berekening](methode-23.md) · [Winkansen](terugtest-23.md) · [Puntenaandeel](dueltest-23.md)','','De tabel gebruikt de standaardinstelling met de vijf beste bruikbare jaren, 75% race en 25% kwalificatie. Het cijfer is een schatting. Kleine verschillen kunnen veranderen bij een andere weging.','','| Plek | Coureur | Cijfer | Gekozen seizoenen |','|---:|---|---:|---|'];
 for(const d of list.goat.slice(0,12))blocks.push('| '+[d.pos,drivers.get(d.ref),grade(d.value),d.selected.map(s=>s.year).join(', ')].join(' | ')+' |');
 blocks.push('','## Hoe veranderen individuele seizoenen?','','De seizoenslijst bevat elk bruikbaar jaar, ook van rijders met een te korte loopbaan voor de GOAT-lijst. In beide versies staat de periode op Alle tijden. De laatste kolom laat per seizoen zien hoeveel van de ruimte boven de verwachte GP-punten is benut. Een negatieve waarde betekent minder punten dan de vervanger.','','| Coureur en jaar | Plek 2.2 | Plek 2.3 | Cijfer 2.2 | Cijfer 2.3 | Benut |','|---|---:|---:|---:|---:|---:|');
 for(const [r,y,p,x] of previous){
   const [, ,pos,val]=find(r,y),u=m.seasons.find(e=>e.ref===r&&e.year===y&&!e.indy).util;
   blocks.push('| '+['['+drivers.get(r)+' '+y+'](https://hound83.github.io/f1-goat/?v=2.3#coureur?id='+r+'&jaar='+y+')',p,pos,grade(x),grade(val),u.fraction==null?'–':(100*u.fraction).toFixed(1).replace('.',',')+'%'].join(' | ')+' |');
 }
 blocks.push('','De vergelijking gebruikt de gepubliceerde [2.2-broncode](https://github.com/hound83/f1-goat/tree/f18ecd6e871b4c2c89a75512a07f664135466b9f/docs) met dezelfde uitslagen. De gewijzigde weging, de behandeling van meetproblemen en de nieuwe schaal werken samen. De hele wijziging aan één oorzaak toeschrijven zou misleidend zijn.','','## Wat gebeurt er als één onderdeel wegvalt?','','We vervangen telkens één deel van het racecijfer door de vergelijking met het veld. De andere onderdelen en de schatting van de auto blijven staan. De schaal wordt opnieuw berekend. De tabel toont de plaats op de seizoenslijst en het cijfer. De invloed van de teamgenoot op de autoschatting blijft ook bij het weglaten van het directe duel bestaan.','','| Seizoen | Standaard | Zonder benutting | Zonder duel | Zonder uitvoering |','|---|---:|---:|---:|---:|');
 for(const [r,y] of previous){
   const vals=[years,...tests].map(t=>{const [,,p,s]=find(r,y,t);return p+' ('+grade(s)+')'});
   blocks.push('| '+[drivers.get(r)+' '+y,...vals].join(' | ')+' |');
 }
 const rating=new Map(list.all.flatMap(d=>d.all.map(s=>[key(d.ref,s.year),s.value])));
 const diffs=modern.all.flatMap(d=>d.all.filter(s=>s.value!==rating.get(key(d.ref,s.year))));
 if(diffs.length)throw Error('Filter wijzigt seizoensscores');
 const lite=lists(data,{seasons:pick(m.seasons)},{modern:false});
 if(JSON.stringify(lite.goat.map(d=>[d.ref,d.value]))!==JSON.stringify(list.goat.map(d=>[d.ref,d.value])))throw Error('Startlijst wijkt af');
 blocks.push('','## Technische controles','',
  '- Alle tijden bevat '+list.all.length+' profielen. Hiervan hebben '+list.all.filter(d=>d.neutral).length+' alleen een startwaarde. Er kwalificeren zich '+list.goat.length+' coureurs. Modern bevat '+modern.goat.length+' GOAT-kandidaten.',
  '- Voor alle overlappende seizoenen is het cijfer in Modern identiek aan dat in Alle tijden.',
  '- De snel geladen ranglijst heeft dezelfde volgorde en dezelfde cijfers als de volledige berekening.',
  '- De toets op de winkansen en de toets van het puntenaandeel staan apart. De weging is een inhoudelijke keuze. De tests bewijzen geen historisch juiste rangorde.','',
  'Herhaal deze controle met `node tools/report23.mjs --check`.','');
 return blocks.join('\n');
}
data.fit=JSON.parse(gunzipSync(readFileSync(path('fit-23.json.gz'))));
const m=compute(data);
const tests=[{potential:false},{duel:false},{execution:false}].map(opts=>allYears(compute(data,true,opts)));
output('validatie-23.md', report(data,m,tests));
output('start-23.json.gz', JSON.stringify(pick(m.seasons)));
