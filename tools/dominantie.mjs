// Analyse van de vastgezette v2.0-code. Uitvoeren vanaf de hoofdmap met Node.js 20+.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { compute, prepare, setCars, evaluate, seasonRows } from '../tests/fixtures/model-v20.mjs';
import { lists } from '../tests/fixtures/ranking-v20.mjs';

const file = name => new URL('../docs/' + name, import.meta.url);
const data = JSON.parse(gunzipSync(readFileSync(file('archive.json.gz'))));
data.incidents = JSON.parse(readFileSync(file('incidenten.json')));
const model = compute(data, true);
const board = lists(data, model, { modern: false, n: 5 });
const raw = prepare(data, true);
setCars(raw.events);
evaluate(raw);
const rawSeasons = seasonRows(raw.all, raw.events);
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
const fmt = (v, d = 2) => v.toFixed(d).replace('.', ',');
const pct = v => fmt(100 * v, 0) + '%';
const grade = v => fmt(v / 1000);
const ranks = model.seasons.filter(s => s.valid);
const score = rows => grade(mean(rows.map(y => y.score)));
const yearRank = s => 1 + ranks.filter(o => o.year === s.year && o.score > s.score).length;
const dominance = p => ranks.filter(y => 100 * y.wins >= p * y.starts);
const dominant = dominance(50);
const split = rows => [rows.filter(y => y.carRank === 1), rows.filter(y => y.carRank > 1)];
const [strong, other] = split(dominant);
const hero = board.byRef.get('fangio');
const teamWins = rows => pct(mean(rows.map(y => y.duelWins / y.duels)));
const winRate = rows => pct(mean(rows.map(y => y.wins / y.starts)));

const wins = model.entries.filter(e => !e.indy && e.pos === 1 && e.finish);
const teammatePairs = raw.all.filter(e => !e.indy && e.pos === 1 && e.finish)
  .map(e => [e, e.peers.find(p => p.finish && p.pos === 2)]).filter(([, p]) => p);
const gpKey = e => [e.year, e.round, e.idx].join('/');
const byGp = new Map(model.entries.map(e => [gpKey(e), e]));
const reference = year => {
  const within = row => !row.indy && Math.abs(row.year - year) <= 3;
  const gp = raw.all.filter(e => within(e) && e.baseRace != null);
  const years = rawSeasons.filter(s => within(s) && s.counts.baseRace >= 3);
  const m = years.map(y => y.baseRace);
  const covered = years.reduce((n, y) => n + y.counts.baseRace, 0);
  return { covered, n: gp.length, average: mean(m), spread: sd(m),
    perYear: covered / years.length, gpMean: mean(gp.map(e => e.baseRace)),
    selectedMean: years.reduce((n, y) => n + y.baseRace * y.counts.baseRace, 0) / covered };
};
const sample = (ref, year) => {
  const rows = raw.all.filter(e => !e.indy && e.year === year && e.ref === ref && e.r0 != null);
  assert.equal(new Set(rows.map(r => r.round)).size, rows.length);
  const r = reference(year);
  const convert = value => {
    const z = (value - r.average) / r.spread;
    const clipped = Math.abs(z) <= 2 ? z : Math.sign(z) * (2 + Math.tanh(Math.abs(z) - 2));
    return Math.round(5000 + clipped * 5000 / 3);
  };
  const full = mean(rows.map(e => e.r0));
  const measured = ranks.find(s => s.ref === ref && s.year === year);
  assert(rows.length - 1 >= Math.max(3, measured.calendar * .45));
  assert.equal(convert(full), measured.race);
  const reduced = rows.map(o => convert(mean(rows.filter(x => x !== o).map(e => e.r0))));
  return { value: fmt(full), grade: grade(measured.race),
    range: grade(Math.min(...reduced)) + '–' + grade(Math.max(...reduced)) };
};
const fangio = sample('fangio', 1954);
const schumacher = sample('michael_schumacher', 2001);
const hamilton = sample('hamilton', 2019);
assert.equal(dominant.length, 33);
assert(dominant.every(y => yearRank(y) <= 3 && y.duels > 0));
assert(wins.every(e => e.race > 5000));
assert(teammatePairs.every(([w, p]) => byGp.get(gpKey(w)).race > byGp.get(gpKey(p)).race));
assert.equal(hero.goat, 11);
assert(!hero.selected.some(s => s.year === 1956));

const diagnosis = `# Strafte versie 2.0 dominante seizoenen te hard af?

**Iedere gemeten zege scoorde boven het gemiddelde. De vergelijking tussen generaties was scheef.** Vooral in de jaren vijftig vielen veel incidentele deelnemers weg uit de groep waarmee een prestatie werd vergeleken. Ook schommelden seizoensgemiddelden sterker op korte kalenders.

We herhalen hier de berekening van **v2.0 voor Alle tijden** met incidenten aan, 65% race en 35% kwalificatie. De uitkomsten zijn een nulmeting. De [controle van v2.1](validatie.md) laat zien wat de wijzigingen doen.

## Wat leverde een overwinning op?

Alle ${wins.length.toLocaleString('nl-NL')} overwinningen met een individuele racemeting kregen een racecijfer boven de 5, het referentiegemiddelde. Bij alle ${teammatePairs.length} vergelijkbare dubbelzeges kreeg de winnaar ook een hoger racecijfer dan de teamgenoot op P2. Vier zeges zonder individuele racemeting vallen buiten deze toets. Drie waren gedeeld. In Duitsland 1953 hadden winnaar Farina (Ferrari) en uitvaller Claes (Connaught) in het archief hetzelfde startnummer. Versie 2.0 zag die twee inschrijvingen ten onrechte als één auto. Indianapolis valt buiten de hele analyse.

We noemen een seizoen hier dominant als een rijder minstens de helft van zijn starts won en zijn seizoen aan de eisen voor de seizoenslijst voldeed. Dat gebeurde ${dominant.length} keer. ${dominant.filter(s => yearRank(s) === 1).length} keer had die rijder het hoogste totaalcijfer van het jaar. Alle ${dominant.length} eindigden bij de eerste drie.

| Autokracht volgens het model | Seizoenen | Aandeel zeges | Teamduels gewonnen | Seizoenscijfer |
|---|---:|---:|---:|---:|
| Bij elke start het sterkste team | ${strong.length} | ${winRate(strong)} | ${teamWins(strong)} | ${score(strong)} |
| Overige dominante jaren | ${other.length} | ${winRate(other)} | ${teamWins(other)} | ${score(other)} |

De eerste groep scoort lager bij een vergelijkbaar winstpercentage. Daar staat tegenover dat de tweede groep de eigen teamgenoot vaker versloeg. De auto en de sterkte van de teamgenoot zijn zelf schattingen uit grotendeels dezelfde uitslagen. Dit verschil bewijst dus geen automatische straf voor een sterke auto.

De grootte van de kloof hangt ook af van waar je de grens trekt. ${[40, 60].map(p => {
    const [a, b] = split(dominance(p));
    return 'Bij minstens ' + p + '% zeges is het verschil ' + fmt((mean(b.map(s => s.score)) - mean(a.map(s => s.score))) / 1000) + ' punt (' + (a.length + b.length) + ' seizoenen).';
  }).join(' ')}

## Waarom stond Fangio elfde?

Van zijn zeven bruikbare seizoenen eindigde Fangio vijf keer op de eerste en twee keer op de tweede plaats in de jaarlijst. Toch stond hij over zijn vijf beste jaren pas op plek ${hero.goat}. Zijn lage cijfer voor [1956](fangio.md) viel buiten die selectie. In 1954 won hij zes van zijn acht starts en kreeg hij voor het raceonderdeel ${fangio.grade}.

Versie 2.0 vergeleek elk seizoen met de drie jaren ervoor, hetzelfde jaar en de drie jaren erna. Een coureur telde voor de referentie alleen mee in de jaren waarin hij minstens drie individuele finishmetingen had. In de jaren vijftig viel zo bijna de helft van de metingen af.

| Periode | Finishes in de seizoensvergelijking | Finishes per opgenomen seizoen | Spreiding van de seizoensgemiddelden |
|---|---:|---:|---:|
${[1954, 2001, 2019].map(y => {
    const r = reference(y);
    return '| ' + (y-3) + '–' + (y+3) + ' | ' + r.covered.toLocaleString('nl-NL') + ' van ' + r.n.toLocaleString('nl-NL') + ' (' + pct(r.covered / r.n) + ') | ' + fmt(r.perYear, 1) + ' | ' + fmt(r.spread) + ' |';
  }).join('\n')}

Neem Fangio in 1954 en Schumacher in 2001. Vóór omzetting naar een rapportcijfer haalden ze op de interne raceschaal respectievelijk ${fangio.value} en ${schumacher.value}. De losse finishes van alle rijders rond beide seizoenen hadden bijna hetzelfde gemiddelde (${fmt(reference(1954).gpMean)} en ${fmt(reference(2001).gpMean)}). **Door de grens van drie finishes steeg dat gemiddelde rond Fangio naar ${fmt(reference(1954).selectedMean)}. Rond Schumacher bleef het ${fmt(reference(2001).selectedMean)}.**

Vervolgens telde ieder opgenomen seizoen één keer mee, ongeacht het aantal finishes. Zo werd de norm voor Fangio ${fmt(reference(1954).average)} en voor Schumacher ${fmt(reference(2001).average)}. Ook de spreiding was voor Fangio ruim twee keer zo groot. Daardoor stak hij veel minder ver boven de norm uit. Zijn racecijfer werd ${fangio.grade}, dat van Schumacher ${schumacher.grade}. De ruwe getallen zijn geen bewijs dat de ene coureur beter was dan de andere.

## Hoe zwaar telt één uitslag?

We laten om de beurt één race weg uit het seizoensgemiddelde, zonder de auto of de tegenstand opnieuw te schatten. Voor Fangio in 1954 is het bereik dan ${fangio.range}. Voor Schumacher in 2001 is het bereik ${schumacher.range}. Hamilton in 2019 krijgt ${hamilton.grade} met alle races en ${hamilton.range} na weglating van één race. Deze proef laat zien hoeveel één resultaat kan uitmaken. Het bereik is geen statistisch betrouwbaarheidsinterval.

Een eerlijkere vergelijking vraagt om een referentiegroep die ook op korte kalenders het hele veld vertegenwoordigt. Alleen kampioenen of winnaars extra punten geven lost dit probleem niet op.

<details>
<summary>Definities en herhaling</summary>

De percentages en rapportcijfers in de eerste tabel zijn gemiddelden per rijderseizoen. Elk seizoen telt één keer mee. De overwinningen volgen het archief, inclusief gedeelde zeges. Het teamduel gebruikt de directe vergelijking van v2.0 als beide rijders finishten. Bij meer dan twee inschrijvingen gebruikte v2.0 voor deze telling de eerste vergelijkbare teamgenoot. Het team met de hoogste geschatte autokracht is per start bepaald. Het kan een gedeelde eerste plaats hebben.

De spreiding is de populatiestandaardafwijking van de ruwe seizoensgemiddelden in het betreffende zevenjaarsvenster. Voor deze referentie gebruikt v2.0 uitsluitend individuele finishmetingen. Spins en eigen fouten tellen wel mee voor de coureur zelf. De weglatingsproef houdt de referentiegroep, teamduels en alle losse racebeoordelingen vast. De drie onderzochte seizoenen blijven ook na weglating boven de grens voor volledige weging.

Voer vanuit de hoofdmap met Node.js 20 of hoger \`node tools/dominantie.mjs --check\` uit. Het script gebruikt de vastgezette [rekenregels](../tests/fixtures/model-v20.mjs) en [rangschikking](../tests/fixtures/ranking-v20.mjs). Zonder de optie schrijft het de analyse opnieuw.

</details>
`;
const target = file('dominantie.md');
if (process.argv.includes('--check')) assert.equal(readFileSync(target, 'utf8').replaceAll('\r\n', '\n'), diagnosis);
else writeFileSync(target, diagnosis);
console.log('Dominantie v2.0 OK', wins.length, teammatePairs.length, dominant.length);

