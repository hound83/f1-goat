// Run from the repository root with Node.js 20+.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { compute } from '../tests/fixtures/model-v21.mjs';
import { lists, combine, weights } from '../tests/fixtures/ranking-v21.mjs';
import { standing, compareWK } from '../docs/wk.mjs';
import { compute as compute20 } from '../tests/fixtures/model-v20.mjs';
import { lists as lists20 } from '../tests/fixtures/ranking-v20.mjs';
const file = name => new URL('../docs/' + name, import.meta.url);
const data = JSON.parse(gunzipSync(readFileSync(file('archive.json.gz'))));
data.incidents = JSON.parse(readFileSync(file('incidenten.json')));
const model = compute(data, true);
const old = compute20(data, true);
const make = (modern, n = 5, m = model) => (m === old ? lists20 : lists)(data, m, {modern, n});
const broad = make(false), recent = make(true), oldBroad = make(false, 5, old), oldRecent = make(true, 5, old);
const single = (m, id, year) => m.seasons.find(s => s.ref === id && s.year === year && !s.indy);
const dominant = m => m.seasons.filter(s => s.valid && s.wins * 2 >= s.starts);
const numerical = v => Math.round(v).toLocaleString('nl-NL');
const decimal = (x, d = 2) => x.toLocaleString('nl-NL', { minimumFractionDigits:d, maximumFractionDigits:d });
const grade = x => x == null ? '—' : decimal(x / 1000);
const names = new Map(data.drivers.map(d => [d.ref, d.name]));
const place = (b, r) => b.goat.find(d => d.ref === r);
const avg = rows => rows.reduce((a, b) => a + b, 0) / rows.length;
const med = rows => {
  const values = rows.slice().sort((x, y) => x - y), i = Math.floor(values.length / 2);
  return values.length % 2 ? values[i] : (values[i] + values[i-1]) / 2;
};
const examples = [['fangio',1954],['fangio',1955],['fangio',1956],['hamilton',2019],['max_verstappen',2023],['michael_schumacher',2004]];
const tests = [{resultShare:0}, {seasonScale:'local'}, {seasonScale:'pooled'}];

const off = compute(data, false);
const unadjusted = make(true, 5, off);
const { entries, seasons } = model;
const key = s => `${s.year}-${s.ref}`;
const score = s => combine(s, weights(false));
const strength = (m, top) => dominant(m).filter(s => (s.carRank === 1) === top);
const groupScore = (m, top) => avg(strength(m, top).map(score));
const strengthGap = m => groupScore(m, false) - groupScore(m, true);
const allTitleYears = m => m.seasons.filter(s => !s.indy && standing(s.ref, s.year)?.champion);
const modernTitles = allTitleYears(model).filter(s => s.year >= 1982);
const wk = compareWK('max_verstappen', 2023);
assert.deepEqual(wk.trials.map(t => [t.points,t.rivalPoints]), [[591,263],[353,298]]);
assert.equal(entries.length, data.races.reduce((a,g) => a+g[5].length,0));
assert.deepEqual(entries.filter(x => x.status == null).map(e => [e.ref,e.year,e.round]), [['stroll',2025,9]]);
assert.equal(data.drivers.length, broad.all.length);
assert.equal(new Set(broad.all.map(x => x.ref)).size, broad.all.length);
assert.equal(data.drivers.length, new Set(entries.map(o => o.ref)).size);
assert.equal(modernTitles.length, 45);
assert(!broad.byRef.get('nannini').ok);

for (const [i,e] of entries.entries()) {
  assert.ok(e.win > 0 && e.win <= 1 && e.car >= 1);
  assert.ok(e.expectedPoints == null || e.expectedPoints >= 0 && e.expectedPoints <= 25);
  if (!e.incidentApplied && !e.spinApplied) {
    assert.equal(e.race, off.entries[i].race);
    assert.equal(e.score, off.entries[i].score);
  }
}
for (const o of [...entries, ...seasons]) {
  for (const k of ['race','quali','pace','control','score','modern'])
    assert.ok(o[k] == null || Number.isFinite(o[k]) && o[k] >= 0 && o[k] <= 10000);
  if (o.year >= 1982) assert.equal(o.modern, o.score);
}
for (const n of [0,5,10,15]) {
  const full = make(false,n), modern = make(true,n);
  for (const d of [...full.goat, ...modern.goat]) assert.ok(d.wins>=5 && d.usable.length>=(n||5) && !d.indyOnly);
  for (const d of modern.all) {
    const other = full.byRef.get(d.ref);
    const yrValues = a => a.map(s=>[s.year,s.value]);
    assert.deepEqual(yrValues(d.all), yrValues(other.all.filter(s => s.year>=1982)));
    if (other.first>=1982) {
      assert.equal(d.peak,other.peak);
      assert.deepEqual(yrValues(d.selected),yrValues(other.selected));
    }
  }
}

const cases = (m, b=make(false, 5, m)) => {
  const fangio = place(b, 'fangio');
  assert.deepEqual(dominant(m).map(key).sort(), dominant(old).map(key).sort());
  return {
    result: [`P${fangio.pos} · ${grade(fangio.value)}`, ...examples.map(([id,y]) => grade(score(single(m,id,y))))],
    gap: strengthGap(m), strong: groupScore(m,true), rest: groupScore(m,false)
  };
};
const current = cases(model, broad), before = cases(old, oldBroad);
const [noResult, local, pooled] = tests.map(option => cases(compute(data,true,option)));
const neutral = broad.all.filter(d=>d.neutral).length;
const titlesLow = modernTitles.filter(s=>score(s)<7500).length;
assert.deepEqual(weights(true),[65,35,0,0]);
assert.deepEqual(weights(true),weights(false));
const previous = old.seasons.filter(s => s.year>=1982 && standing(s.ref,s.year)?.champion);
const yearNames = d => d.selected.map(s=>s.year).join(', ');
const out=[], p=str=>out.push(str,'');
function table(head,body) {
  const row=xs=>'| '+xs.join(' | ')+' |';
  p([row(head),row(head.map(()=> '---')),...body.map(row)].join('\n'));
}
const pairing = (board,ref) => {
  const entry = place(board,ref);
  return entry ? `P${entry.pos} · ${grade(entry.value)}` : '—';
};
const arr = d => d.selected.map(y=>y.year);
const f = place(broad,'fangio');
const first = place(recent,'michael_schumacher'), second = place(recent,'max_verstappen');
p('# Controle van F1 GOAT 2.1');
p(`**Modern filtert vanaf 1982.** Een race of seizoen dat in beide lijsten voorkomt, krijgt steeds hetzelfde cijfer. Voor coureurs die hun hele loopbaan vanaf 1982 reden, blijven ook de gekozen jaren gelijk. Wie al vóór 1982 reed, kan door het filter een goed jaar verliezen. De plaats kan veranderen als er andere coureurs meedoen.`);
p(`De standaardinstelling vergelijkt de vijf beste bruikbare jaren van coureurs met minstens vijf zeges binnen het tijdperk. Eigen fouten en spins tellen mee. De race telt voor 65% en de kwalificatie voor 35%. [Lees de berekening](model-uitleg.md).`);
table(['Coureur','Beste jaren in beide lijsten, van hoog naar laag','Cijfer'],[first,second].map(d=>[d.name,yearNames(d),grade(d.value)]));
p('## Waarom stijgt Fangio?');
p(`Fangio gaat van **${before.result[0]}** naar **${current.result[0]}**. De oude referentiegroep rond 1954 hield slechts 53% van de individuele finishmetingen over. Rond 2001 was dat 99%. Nu bepalen alle individuele finishmetingen rond het seizoen de referentiewaarde. Ook wordt de spreiding van de seizoensgemiddelden minder afhankelijk van de lengte van de kalender.`);
p(`Zijn vijf beste jaren zijn nu ${yearNames(f)}. Zijn titeljaar 1956 valt in beide versies buiten de selectie. [Fangio per seizoen](fangio.md) en [de oorzaken in versie 2.0](dominantie.md) laten zien wat de gedeelde auto’s, de spreiding en de selectie van finishers deden.`);
assert(!arr(f).includes(1956) && !arr(place(oldBroad,'fangio')).includes(1956));
p('## Hoe scoorden dominante seizoenen?');
const groups = [
  ['Alle dominante seizoenen',()=>true],
  ['1950–1959',s=>s.year<1960],
  ['1960–1981',s=>s.year>=1960 && s.year<1982],
  ['1982–2026',s=>s.year>=1982],
  ['Elke start in de sterkst geschatte auto',s=>s.carRank===1],
  ['Overige dominante jaren',s=>s.carRank>1]
];
p(`We vergelijken voor beide versies dezelfde ${dominant(model).length} bruikbare seizoenen waarin een rijder minstens de helft van zijn starts won. Elk rijderseizoen telt even zwaar. Beide kolommen gebruiken Alle tijden. De laatste twee regels delen dezelfde groep opnieuw in op geschatte autokracht.`);
table(['Groep','Aantal','Gemiddeld in 2.0','Gemiddeld in 2.1'],groups.map(([label,fn])=>{
  const c=dominant(model).filter(fn), b=dominant(old).filter(fn);
  assert.deepEqual(c.map(key).sort(),b.map(key).sort());
  return [label,c.length,grade(avg(b.map(score))),grade(avg(c.map(score)))];
}));
p(`Vooral de jaren vijftig stijgen. De groep met de sterkste auto scoort in 2.1 gemiddeld ${grade(current.gap)} punt lager dan de overige dominante jaren. In 2.0 was dat ${grade(before.gap)} punt. Die rijders wonnen ook minder vaak van hun teamgenoot. Dit zijn kleine groepen met uiteenlopende tegenstanders. De tabel kan niet bepalen hoeveel van het verschil terecht is.`);
p(`Een vijfde van de vergelijking met het hele veld beloont nu de behaalde positie rechtstreeks. De rest vergelijkt met de verwachting voor de auto. Zonder die directe bijdrage zou de kloof in versie 2.1 ${grade(noResult.gap)} punt zijn. Het gemiddelde van de groep met de sterkste auto verandert door deze keuze van ${grade(noResult.strong)} naar ${grade(current.strong)}. De overige dominante jaren gaan van ${grade(noResult.rest)} naar ${grade(current.rest)}. Er is geen vaste bonus voor een kampioen.`);
p('## Hoe afhankelijk is de uitkomst van onze keuzes?');
p('De eerste rij toont de GOAT-positie en het cijfer over de vijf beste jaren. De andere rijen zijn seizoenscijfers. Steeds gaat het om Alle tijden.');
const labels=['Fangio over vijf jaar', ...examples.map(([id,y])=>names.get(id)+' '+y)];
table(['Vergelijking','2.0','2.1','2.1 zonder direct aandeel','2.1 lokaal','2.1 gedeelde schaal'],labels.map((label,i)=>[label,...[before,current,noResult,local,pooled].map(test=>test.result[i])]));
p(`**Zonder direct aandeel** beoordeelt het resultaat tegenover het veld uitsluitend aan de hand van de verwachting voor de auto. **Lokaal** herstelt voor het raceonderdeel zowel het referentiegemiddelde als de spreiding uit de omliggende rijderseizoenen. **Gedeelde schaal** gebruikt alle losse finishes in het tijdvak als referentie en een gemeenschappelijke verhouding tussen de spreiding van races en van seizoenen. Versie 2.1 gebruikt ook die losse finishes en neemt voor de spreiding het midden tussen de lokale en de gedeelde schaal.`);
p(`Fangio’s plaats hangt vooral af van de referentiegroep en de schaal. De ene uiterste keuze levert ${local.result[0]} op en de andere ${pooled.result[0]}. De standaard is een compromis. Deze varianten geven geen statistisch betrouwbaarheidsinterval en zijn geen onafhankelijke toets op nieuwe races.`);
p('## Veranderingen in de top tien');
p('Per rij staan de positie en het cijfer in de betreffende versie. In 2.0 telden voor Modern ook tempo en positiebehoud mee. De bron van de oude cijfers is de ongewijzigde berekening van versie 2.0.');
const named = [...new Set([broad,recent,oldBroad,oldRecent].flatMap(b=>b.goat.slice(0,10).map(d=>d.ref)))];
table(['Coureur','Alle tijden 2.0','Alle tijden 2.1','Modern 2.0','Modern 2.1'],named.map(id=>[names.get(id), ...[oldBroad,broad,oldRecent,recent].map(b=>pairing(b,id))]));
p('Een streepje betekent dat de coureur buiten die lijst valt. De rangorde gebruikt de ongeronde scores. Een klein verschil in de uitkomst zegt weinig over de werkelijke krachtsverhouding.');
p('## Kampioenen en teamgenoten');
const h=single(model,'hamilton',2019), b=single(model,'bottas',2019);
const max=single(model,'max_verstappen',2023),per=single(model,'perez',2023);
p(`Van de ${modernTitles.length} moderne kampioensjaren scoren er ${titlesLow} onder 7,5. Versie 2.0 telde er met de toenmalige moderne weging ${previous.filter(s=>s.modern<7500).length}. De mediaan van de moderne kampioensjaren is nu ${grade(med(modernTitles.map(score)))}. De mediaan van alle bruikbare moderne rijderseizoenen is ${grade(med(seasons.filter(s=>s.validModern).map(score)))}.`);
p(`**Mercedes 2019.** Hamilton won ${h.wins} GP’s tegen ${b.wins} voor Bottas en ${h.duelWins} van de ${h.duels} onderlinge raceduels. De racecijfers zijn ${grade(h.race)} en ${grade(b.race)}. Hamilton scoort ${grade(h.quali)} in de kwalificatie en ${grade(score(h))} over het seizoen. Zijn negende plaats in Duitsland en zevende plaats in Brazilië tellen mee. Bottas viel beide keren uit.`);
p(`**Red Bull 2023.** Verstappen won ${max.duelWins} van de ${max.duels} onderlinge raceduels en scoorde ${grade(score(max))}. Pérez kreeg ${grade(score(per))}. Bij gelijkblijvende uitslagen van de anderen zou Pérez zonder Verstappen kampioen zijn geworden.`);
table(['Zonder','Coureur','GP-zeges','Punten','Hamilton','Marge'],wk.trials.map(t=>[names.get(t.omitted),names.get(t.ref),t.newWins,t.points,t.rivalPoints,'+'+t.margin]));
p('De [WK-simulatie](wk-uitleg.md) herberekent ook sprintpunten en snelste ronden. Tactiek en verkeer blijven buiten beschouwing. De simulatie beïnvloedt de rating niet.');
p('## Andere controles');
p(`Alle ${broad.all.length} coureurs hebben een profiel. Voor ${broad.all.length-neutral} is er ten minste één bruikbaar signaal. Bij ${neutral} staat alleen een neutrale startwaarde. De ${numerical(data.races.length)} WK-races omvatten ${numerical(entries.length)} regels, waarvan één losse kwalificatie voor Lance Stroll in Spanje 2025.`);
p('**Late jaren.** Voor deze proef wisselt alleen de selectie. De scores, auto en het netwerk van teamgenoten staan vast. Voor de kolom *Zonder topjaar* tellen de jaren op plek twee tot en met zes.');
const cuts=[['michael_schumacher',2006],['alonso',2018],['hamilton',2021]];
table(['Modern','Tot en met','Beste vijf tot dan','Beste vijf nu','Zonder topjaar','Loopbaan tot dan','Loopbaan nu'],cuts.map(([ref,year])=>{
  const earlier=make(true,5,{...model,seasons:seasons.filter(d=>d.ref!==ref||d.year<=year)});
  const d=place(recent,ref),before=place(earlier,ref);
  return [d.name,year,grade(before.value),grade(d.value),grade(d.alternative),grade(before.career),grade(d.career)];
}));
p(`Lange loopbanen bieden meer kansen op vijf topjaren. Beperken we de selectie tot vijf van zeven opeenvolgende actieve jaren, dan halen ${first.name} en ${second.name} respectievelijk ${grade(first.withinSeven)} en ${grade(second.withinSeven)}.`);
p(`**Korte carrières.** Bij Alle tijden hebben ${broad.short.length} coureurs vijf of meer zeges en drie of vier bruikbare seizoenen. Hun beste drie jaren staan apart. Nannini heeft één zege en houdt een zichtbaar profiel met loopbaancijfer ${grade(broad.byRef.get('nannini').career)}.`);
const vegas=entries.find(x=>x.ref==='max_verstappen'&&x.year===2026&&x.round===21);
const laps=data.races.find(x=>x[0]===2026&&x[1]===21)[5][vegas.idx][10];
p(`**Las Vegas 2026.** Verstappen passeerde ${laps.filter(x=>x===1).length} van de ${laps.length} keer als eerste de streep. Zijn racecijfer is ${grade(vegas.race)}, zijn weekendcijfer ${grade(score(vegas))}. De schatting mist aanvallen binnen dezelfde ronde, tactiek en energiebesparing. Het model bewijst geen precieze rangorde van auto’s op dit circuit.`);
const moved=recent.goat.map(d=>({name:d.name,diff:d.value-place(unadjusted,d.ref).value})).sort((a,b)=>Math.abs(b.diff)-Math.abs(a.diff))[0];
p(`**Incidenten.** De schakelaar raakt ${entries.filter(o=>o.incidentApplied).length} vastgelegde fouten en ${entries.filter(o=>o.spinApplied).length} regels met een spin. De overige GP-beoordelingen blijven gelijk. De grootste absolute verschuiving in Modern is ${grade(Math.abs(moved.diff))} punt voor ${moved.name}. De lijst van beoordeelde incidenten is onvolledig en de bronstatus van een spin is geen sluitend schuldbewijs.`);
p('## Herhalen');
p('Voer vanuit de hoofdmap met Node.js 20 of hoger `node tools/validation.mjs --check` uit. Zonder de optie schrijft het commando dit rapport opnieuw. Het gebruikt hetzelfde racearchief en dezelfde incidenten voor beide versies. De [oude berekening](../tests/fixtures/model-v20.mjs) en [oude selectie](../tests/fixtures/ranking-v20.mjs) staan apart vastgelegd.');
const result=out.join('\n');
if(process.argv.includes('--check')) assert.equal(readFileSync(file('validatie.md'),'utf8').replace(/\r\n/g,'\n').trimEnd(),result.trimEnd());
else writeFileSync(file('validatie.md'),result);
console.log('GOAT 2.1 validation OK',broad.all.length,modernTitles.length,dominant(model).length);
