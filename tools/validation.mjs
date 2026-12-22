// Usage: node tools/validation.mjs [--check]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { compute } from '../docs/model.mjs';
import { lists, ranked, former } from '../docs/ranking.mjs';
import { standing, compareWK } from '../docs/wk.mjs';
const file = name => new URL('../docs/'+name,import.meta.url);
const gz=file('archive.json.gz');
const data=JSON.parse(existsSync(gz)?gunzipSync(readFileSync(gz)):readFileSync(file('data.json')));
data.incidents=JSON.parse(readFileSync(file('incidenten.json')));
const model=compute(data), off=compute(data,false);
const {entries,seasons}=model;
const make=(modern,n=5,m=model)=>lists(data,m,{modern,n});
const broad=make(false), recent=make(true), noAdjust=make(true,5,off);
const sourceNames=new Map(data.drivers.map(d=>[d.ref,d.name]));
const legacy=ranked(data.drivers.filter(d=>d.eligible).map(d=>({ref:d.ref,value:former(d)})));
const old=new Map(legacy.map(d=>[d.ref,d.pos]));
const n=x=>Math.round(x).toLocaleString('nl-NL');
const decimal=(x,d=2)=>x.toFixed(d).replace('.',',');
const grade=x=>x==null?'—':decimal(x/1000);
const place=(b,r)=>b.goat.find(d=>d.ref===r);
const modernRow=(ref,y)=>seasons.find(d=>d.ref===ref&&d.year===y&&!d.indy);
const out=[], p=str=>out.push(str,'');
function table(head,body) {
  const row=xs=>'| '+xs.join(' | ')+' |';
  p([row(head),row(head.map(()=> '---')),...body.map(row)].join('\n'));
}
const relaxed=entries.filter(d=>d.incidentApplied||d.spinApplied);
const total=data.races.reduce((a,g)=>a+g[5].length,0);
assert.equal(total,entries.length);
assert.deepEqual(entries.filter(x=>x.status==null).map(e=>[e.ref,e.year,e.round]),[['stroll',2025,9]]);
assert.equal(data.drivers.length,broad.all.length);
assert.equal(new Set(broad.all.map(x=>x.ref)).size,broad.all.length);
assert.equal(data.drivers.length,new Set(entries.map(o=>o.ref)).size);
for(const [i,e] of entries.entries()){
  assert.ok(e.win>0&&e.win<=1&&e.car>=1);
  assert.ok(e.expectedPoints==null||e.expectedPoints>=0&&e.expectedPoints<=25);
  if(!e.incidentApplied&&!e.spinApplied) {
    assert.equal(e.race,off.entries[i].race);
    assert.equal(e.modern,off.entries[i].modern);
  }
}
for(const o of [...entries,...seasons])for(const k of ['race','quali','pace','control','score','modern']){
  assert.ok(o[k]==null||Number.isFinite(o[k])&&o[k]>=0&&o[k]<=10000);
}
for(const modern of [true,false]) for(const years of [0,5,10,15]){
  const b=make(modern,years);
  for(const d of b.goat)assert.ok(d.wins>=5&&d.usable.length>=(years||5)&&!d.indyOnly);
}
assert.ok(!broad.byRef.get('nannini').ok);
const champion=seasons.filter(o=>!o.indy&&standing(o.ref,o.year)?.champion);
const modernTitles=champion.filter(o=>o.year>=1982).sort((a,b)=>a.modern-b.modern);
const titlesLow=modernTitles.filter(o=>o.modern<7500);
const titleNames=modernTitles.slice(0,3).map(o=>sourceNames.get(o.ref)+' '+o.year+' ('+grade(o.modern)+')');
const wk=compareWK('max_verstappen',2023);
assert.deepEqual(wk.trials.map(t=>[t.points,t.rivalPoints]),[[591,263],[353,298]]);
const unseen=broad.all.filter(d=>d.neutral).length;
p('# Controle van de tweede GOAT-index');
p('De berekening omvat **'+broad.all.length+' coureurs** in '+n(data.races.length)+' WK-races. Voor '+(broad.all.length-unseen)+' coureurs is er ten minste één bruikbaar signaal. De overige '+unseen+' hebben alleen de neutrale startwaarde 5.000. Die zegt niets over hun bewezen niveau. Van de '+n(entries.length)+' regels mist er één een bronstatus voor de race. Dat is de losse kwalificatie van Lance Stroll in Spanje 2025.');
p('De meeste discussie verdient de waardering van kampioensjaren. **'+titlesLow.length+' van de '+modernTitles.length+' moderne titelseizoenen scoren onder 7,5.** De kracht van de auto, de teamduels en de beoordeling van uitval hebben veel invloed. Er geldt geen minimumcijfer voor een kampioen.');
p('## Wie staat bovenaan?');
p('Vijf beste bruikbare seizoenen, incidenten aan en minstens vijf GP-zeges binnen het tijdperk. De oude kolommen geven de plaats in de oorspronkelijke lijst met '+legacy.length+' namen. Een verschuiving kan dus ook door de toelatingseisen komen. Cijfers zijn afgerond op twee decimalen.');
table(['P','Modern vanaf 1982','Cijfer','P in 0.4','Alle tijden','Cijfer','P in 0.4'],recent.goat.slice(0,10).map((d,i)=>{
  const t=broad.goat[i];
  return [i+1,d.name,grade(d.value),old.get(d.ref),t.name,grade(t.value),old.get(t.ref)];
}));
p('### Verschuivingen bij hetzelfde deelnemersveld');
p('We rangschikken alleen coureurs met een positie in beide versies opnieuw. De drie grootste stijgers en dalers per tijdperk volgen hieronder. Versie 0.4 gebruikte de hele loopbaan, ook voor coureurs die vóór 1982 debuteerden.');
for(const [label,b] of [['Modern',recent],['Alle tijden',broad]]){
  const before=ranked(b.goat.filter(d=>old.has(d.ref)).map(d=>({...d,value:d.previous})));
  const shifts=before.map(d=>({name:d.name,was:d.pos,now:place(b,d.ref).pos})).sort((a,b)=>(b.was-b.now)-(a.was-a.now));
  const names=a=>a.map(x=>x.name+' '+x.was+' → '+x.now).join(', ');
  p('**'+label+' · '+before.length+' coureurs.** Omhoog gingen '+names(shifts.slice(0,3))+'. Omlaag gingen '+names(shifts.slice(-3).reverse())+'.');
}
p('## De invloed van late jaren en uitschieters');
p('Voor deze proef veranderen alleen de gekozen jaren. De scores per jaar, de sterkte van de auto en het netwerk van teamgenoten blijven vast. De kolom zonder topjaar gebruikt de nummers twee tot en met zes.');
const cuts=[['michael_schumacher',2006],['alonso',2018],['hamilton',2021]];
table(['Modern','Tot en met','Beste 5 toen','Beste 5 nu','Zonder topjaar','Carrière toen','Carrière nu'],cuts.map(([ref,year])=>{
  const earlier=make(true,5,{...model,seasons:seasons.filter(d=>d.ref!==ref||d.year<=year)});
  const d=place(recent,ref),before=place(earlier,ref);
  return [d.name,year,grade(before.value),grade(d.value),grade(d.alternative),grade(before.career),grade(d.career)];
}));
const gap=recent.goat.slice(0,2).map(d=>d.name+' '+grade(d.withinSeven));
p('Lange carrières bieden meer kansen op vijf topjaren. Bij maximaal zeven actieve seizoenen waarbinnen er vijf worden gekozen, halen de twee koplopers respectievelijk '+gap.join(' en ')+'. Dit is een gevoeligheidsproef en geen betrouwbaarheidsinterval.');
const nan=broad.byRef.get('nannini');
p('**Alessandro Nannini** stond in versie 0.4 op P'+old.get('nannini')+'. Zijn bruikbare jaren zijn '+nan.usable.map(x=>x.year+' ('+grade(x.value)+')').join(', ')+'. Met één zege komt hij niet op de GOAT-lijst. Zijn carrièrerating van '+grade(nan.value)+' blijft doorzoekbaar.');
p('**Korte carrières.** Bij Alle tijden hebben '+broad.short.length+' coureurs voldoende zeges en drie of vier bruikbare seizoenen. We tonen hun drie beste jaren afzonderlijk. Een directe plaats tussen vijfjaarsgemiddelden zou een andere steekproef belonen.');
table(['Coureur','Zeges','Bruikbare jaren','Beste drie'],broad.short.map(d=>[d.name,d.wins,d.usable.length,grade(d.value)]));
p('## Kampioenen en teamgenoten');
const h=modernRow('hamilton',2019),b=modernRow('bottas',2019);
const samples=seasons.filter(o=>o.validModern).map(o=>o.modern).sort((a,b)=>a-b);
const pct=f=>grade(samples[Math.floor((samples.length-1)*f)]);
p('De '+samples.length+' bruikbare moderne rijderseizoenen hebben een mediaan van '+pct(.5)+'. De middelste 80% ligt tussen '+pct(.1)+' en '+pct(.9)+'. Een 7,5 ligt daarmee ruim in de beste 10%.');
p('De mediaan van de moderne titelseizoenen is '+grade(modernTitles[Math.floor(modernTitles.length/2)].modern)+'. De laagste cijfers zijn '+titleNames.join(', ')+'. Op de historische 65/35-schaal blijven '+champion.filter(o=>o.score<7500).length+' van de '+champion.length+' titels onder 7,5. De schaal vergelijkt met tijdgenoten. Tussen 5 en 6 betekent hier rond of boven het veldgemiddelde.');
p('In 2019 won Hamilton '+h.wins+' GP’s tegen '+b.wins+' voor Bottas. Van hun '+h.duels+' gezamenlijke finishes won Hamilton er '+h.duelWins+'. De racecomponent geeft '+grade(h.race)+' tegenover '+grade(b.race)+'. Hamilton krijgt voor het seizoen '+grade(h.modern)+'. Zijn P9 in Duitsland en P7 in Brazilië tellen mee. Bottas viel beide keren uit. Zijn eigen fout in Duitsland telt mee als de incidenten aanstaan.');
p('### Red Bull 2023');
const max=modernRow('max_verstappen',2023),per=modernRow('perez',2023);
p('Verstappen won '+max.duelWins+' van de '+max.duels+' onderlinge raceduels en scoorde '+grade(max.modern)+' voor het seizoen. Pérez kreeg '+grade(per.modern)+'. De onderstaande simulatie laat zien dat Pérez bij gelijkblijvende uitslagen van de overige deelnemers ook kampioen was geworden zonder Verstappen.');
table(['Zonder','Coureur','GP-zeges','Punten','Hamilton','Marge'],wk.trials.map(t=>[sourceNames.get(t.omitted),sourceNames.get(t.ref),t.newWins,t.points,t.rivalPoints,'+'+t.margin]));
p('De volgorde van de overige deelnemers blijft gelijk. Sprints en snelste ronden zijn opnieuw verwerkt. Deze [WK-simulatie](wk-uitleg.md) verandert de ratings niet en voorspelt geen alternatieve racestrategie.');
p('## Wat kan het model missen?');
const vegas=entries.find(x=>x.ref==='max_verstappen'&&x.year===2026&&x.round===21);
const laps=data.races.find(x=>x[0]===2026&&x[1]===21)[5][vegas.idx][10];
p('**Las Vegas 2026.** Verstappen passeerde '+laps.filter(x=>x===1).length+' van de '+laps.length+' keer als eerste de streep. Zijn racecomponent is '+grade(vegas.race)+', het cijfer voor het hele weekend '+grade(vegas.modern)+'. Het tempo van '+grade(vegas.pace)+' komt uit twee snelle reeksen. De meting van positiebehoud ('+grade(vegas.control)+') mist aanvallen en tegenaanvallen binnen dezelfde ronde. De winstkans van '+decimal(100*vegas.win,1)+'% geldt voor een gemiddelde rijder in de geschatte auto onder de finishers. Die schatting bewijst geen precieze rangorde van auto’s op dit circuit.');
const moved=recent.goat.map(d=>({name:d.name,diff:d.value-place(noAdjust,d.ref).value})).sort((a,b)=>Math.abs(b.diff)-Math.abs(a.diff))[0];
p('**Incidenten.** De schakelaar raakt '+relaxed.filter(o=>o.incidentApplied).length+' vastgelegde fouten en '+relaxed.filter(o=>o.spinApplied).length+' regels met een spin. De overige GP-beoordelingen blijven gelijk. De grootste absolute verschuiving van een moderne GOAT-score is '+n(Math.abs(moved.diff))+' punten voor '+moved.name+'. De selectie van handmatig gecontroleerde incidenten is onvolledig en de bronstatus van een spin is geen sluitend schuldbewijs.');
p('**Onzekerheid.** De historische constructeur kan verschillende inschrijvers omvatten. Materiaal, vorm en aanpassingsvermogen zijn niet volledig te scheiden. De teamsterkte gebruikt naburige races en het netwerk ook latere jaren. De kansen onderschatten het aandeel winnaars van het sterkst geschatte team in recente jaren. Deze controle gebruikt hetzelfde archief als de schatting. Zie de [methode](model-uitleg.md) voor de aannames.');
p('## Herhalen');
p('Voer vanuit de hoofdmap met Node.js 20 of hoger `node tools/validation.mjs --check` uit om de berekeningen en de tekst te controleren. Zonder de optie schrijft het commando dit rapport opnieuw. Het gebruikt het gepubliceerde archief, de incidenten en dezelfde modules als de site.');
const result=out.join('\n');
if(process.argv.includes('--check'))assert.equal(readFileSync(file('validatie.md'),'utf8').replace(/\r\n/g,'\n').trimEnd(),result.trimEnd());
else writeFileSync(file('validatie.md'),result);
console.log('GOAT validation OK',broad.all.length,modernTitles.length);
