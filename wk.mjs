import snapshot from './wk-data.mjs';

// Each driver is looked up by their stable driverRef, never by display name.
const [refs, years] = snapshot;
const ids = new Map(refs.map((ref, id) => [ref, id]));
const index = new Map(Object.entries(years).map(([y, [, lines]]) =>
    [Number(y), new Map(lines.map(row => [row[0], row]))]));
const format = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 2 });
const fmt = n => format.format(n);
const delta = n => (n > 0 ? '+' : '') + fmt(n);
const escape = txt => String(txt).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
const pos = n => !n ? 'DSQ' : (n < 0 ? '=P' : 'P') + Math.abs(n);
const cache = new WeakMap();

export function standing(ref, year) {
    const row = index.get(+year)?.get(ids.get(ref));
    if (!row) return null;
    return {pos: row[2] || null, points: row[1], wins: row[3], champion: row[2] === 1};
}

// The two scenarios use the same outside driver and the same points rules.
export function compareWK(ref, year) {
    const grid = index.get(+year);
    const row = grid?.get(ids.get(ref));
    if (!row || row.length < 15) return null;
    const mate = grid.get(row[4]), rival = grid.get(row[6]);
    const maximum = years[year][0];
    const trial = (driver, omit, start) => {
        const points = driver[1] + row[start];
        const rivalPoints = rival[1] + row[start+1];
        return {
            ref: refs[driver[0]], omitted: refs[omit[0]],
            original: driver[1], position: driver[2], wins: driver[3],
            points, gain: row[start], newPosition: row[start+3],
            newWins: driver[3] + row[start+2], rivalPoints, rivalGain: row[start+1],
            margin: points - rivalPoints, share: 100 * (points - rivalPoints) / maximum
        };
    };
    return {
        joint: row[5], rival: refs[rival[0]], rivalPoints: rival[1], maximum,
        trials: [trial(row, mate, 7), trial(mate, row, 11)]
    };
}

export function expectation(entries, ref, year) {
    if (!Array.isArray(entries) || +year < 1961) return null;
    const sample = entries.filter(e => e.ref === ref && e.year === +year && e.finish &&
        Number.isFinite(e.win) && e.carN > 0 && !e.indy);
    if (!sample.length) return null;
    // Use fixed 1x GP points to keep special half/double rounds, sprints and
    // bonuses out of both sides of this comparison. No dropped scores.
    const scale = year <= 1990 ? [9,6,4,3,2,1] : year <= 2002 ? [10,6,4,3,2,1] :
        year <= 2009 ? [10,8,6,5,4,3,2,1] : [25,18,15,12,10,8,6,4,2,1];
    const complete = sample.every(e => Number.isFinite(e.expectedPoints));
    return {
        n: sample.length,
        actualWins: sample.filter(e => +e.pos === 1).length,
        expectedWins: sample.reduce((s,e) => s + e.win, 0),
        actualPoints: sample.reduce((s,e) => s + (scale[+e.pos-1] || 0), 0),
        expectedPoints: complete ? sample.reduce((s,e) => s + e.expectedPoints, 0) : null
    };
}

function reference(entries, ref, year) {
    const r = expectation(entries, ref, year);
    if (!r) return '';
    const pts = r.expectedPoints == null ? '' :
        ` Het verschil in GP-punten is <b>${delta(r.actualPoints-r.expectedPoints)}</b> (${r.actualPoints} behaald, ${fmt(r.expectedPoints)} verwacht).`;
    return `<p class="wk-benchmark"><b>${r.actualWins} van ${r.n} meetellende races gewonnen.</b> In dezelfde auto verwacht het model ${fmt(r.expectedWins)} overwinningen voor een gemiddelde rijder.${pts}</p>`;
}

export function renderWK(data, ref, year, entries) {
    const record = standing(ref, year);
    if (!record) return '';
    if (!cache.has(data)) cache.set(data, new Map(data.drivers.map(d => [d.ref, d.name])));
    const names = cache.get(data);
    const label = id => escape(names.get(id) ?? id);
    const link = id => names.has(id)
        ? `<button type="button" class="wk-link" data-driver="${escape(id)}">${label(id)}</button>`
        : label(id);
    const bench = reference(entries, ref, year);
    const title = `<div class="wk-t"><h3>WK ${Number(year)} · ${pos(record.pos)}</h3>
        <span>${fmt(record.points)} punten · ${record.wins} ${record.wins === 1 ? 'zege' : 'zeges'}</span></div>`;
    const wk = compareWK(ref, year);
    if (!wk) return `<section class="wk">${title}
        <p>Geen vergelijkbare tweede rijder gevonden voor de simulatie.</p></section>`;
    const [a, b] = wk.trials;
    const count = wk.joint === 1 ? '1 gedeelde GP' : wk.joint + ' gedeelde GP’s';
    const heading = year < 1982 ? 'Zonder de andere rijder' : 'Zonder teamgenoot';
    const stat = x => `<div class="wk-case">
        <div class="wk-name">${x.ref === ref ? label(ref) : link(x.ref)}</div>
        <div class="wk-sub">Zonder ${label(x.omitted)}</div>
        <div class="wk-result"><b>${fmt(x.points)}</b> <span>${delta(x.gain)} pt</span></div>
        <div>${pos(x.newPosition)} · ${x.newWins} ${x.newWins === 1 ? 'zege' : 'zeges'}</div>
        <div class="wk-gap">Verschil <b>${delta(x.margin)} pt</b></div>
        <div class="wk-sub">${fmt(x.rivalPoints)} pt voor de rivaal (${delta(x.rivalGain)})</div>
    </div>`;
    return `<section class="wk" aria-label="Kampioenschap en simulatie">${title}
        <h4>${heading}</h4>
        <p>In beide proeven vergelijken we met ${link(wk.rival)}, de beste rijder van een andere constructeur (${fmt(wk.rivalPoints)} pt).</p>
        <div class="wk-grid">${stat(a)}${stat(b)}</div>
        ${bench}
        <details><summary>Berekening en werkelijke verschillen</summary>
          ${bench ? '<p>De autoverwachting gebruikt alleen bevestigde finishes met andere races als referentie. Beide puntentotalen in die vergelijking gebruiken de gewone GP-schaal, zonder bonus, sprint, schrapresultaten of vermenigvuldiging. De twee simulaties hierboven volgen wel het WK-systeem van dat jaar.</p>' : ''}
          <p>Met alle deelnemers had ${label(ref)} een verschil van ${delta(a.original - b.original)} pt met ${label(b.ref)} (${fmt(b.original)} pt) en ${delta(a.original - wk.rivalPoints)} pt met ${label(wk.rival)}.</p>
          <p>De twee gesimuleerde verschillen met ${label(wk.rival)} zijn ${delta(a.share)}% en ${delta(b.share)}% van het seizoensmaximum van ${fmt(wk.maximum)} punten.</p>
          <p>We schrappen telkens één rijder uit het hele seizoen en schuiven de anderen door. De volgorde en straffen blijven gelijk. De uitkomst telt niet mee voor de rating. Bij gelijke punten toont =P de gedeelde plaats vóór de tiebreak.</p>
          <p>Vergelijking met de rijder die het vaakst voor dezelfde constructeur stond ingeschreven (${count}). Dezelfde constructeur kan verschillende teams omvatten.${year < 1991 ? ' Schrapresultaten zijn opnieuw berekend.' : ''}${year < 1961 ? ' Bij gedeelde uitslagen blijft de hele race ongewijzigd. Oude snelsterondebonussen blijven bij de oorspronkelijke rijders.' : ''}${year >= 2019 && year <= 2024 ? ' Vrijgekomen snelsterondepunten gaan volgens de gemeten tijden naar de nieuwe snelste rijder als die in de top tien staat.' : ''}${year >= 2021 ? ' Sprintpunten tellen mee.' : ''}</p>
        </details>
    </section>`;
}

