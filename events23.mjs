// Registry of sourced race facts. The affected channel is derived from the type.
const records = [
  [1956,8,"Monza","fangio collins","review","Collins gaf zijn auto aan Fangio. De gedeelde finish krijgt geen individuele meting.","https://www.formula1.com/es-ES/latest/article/from-lending-vital-equipment-to-intervening-at-accident-scenes-8-of-the.6woBiRNImYM09TIbc6Jitj"],
  [1989,15,"Suzuka","senna prost","review","Senna en Prost botsten bij de chicane. De latere diskwalificatie en de vraag naar schuld staan los van elkaar.","https://www.formula1.com/en/latest/article/from-monza-mayhem-to-suzuka-showdowns-10-dramatic-rivalry-flashpoints-in-f1-history.3tetZNSgL2jM1F3THX3k1M"],
  [1990,15,"Suzuka","senna prost","review","Senna en Prost raakten elkaar bij de start. Een verondersteld motief levert geen aparte correctie op.","https://www.formula1.com/en/latest/article/from-monza-mayhem-to-suzuka-showdowns-10-dramatic-rivalry-flashpoints-in-f1-history.3tetZNSgL2jM1F3THX3k1M"],
  [1998,1,"Melbourne","coulthard hakkinen","decisive_order","Coulthard liet Häkkinen de leiding terugnemen na een misverstand over een pitstop.","https://www.formula1.com/es-ES/latest/article/memorable-melbourne-moments.3gJ2WqNL3j6l1MSCwok4q4"],
  [1998,13,"Spa","damon_hill ralf_schumacher","order","Jordan droeg Ralf Schumacher op achter Hill te blijven.","https://www.autosport.com/f1/news/times-f1-team-mates-were-not-equal-car-changes-and-team-orders/10590243/"],
  [1999,7,"Magny-Cours","irvine michael_schumacher","order","Irvine liet Schumacher op verzoek van Ferrari voorbij.","https://www.formula1.com/en/latest/article/1999-oral-history-part-3-stewart-spring-a-surprise-schumacher-returns-and.6N2mWADjGWFHQHB75kl23B"],
  [1999,10,"Hockenheim","irvine salo","decisive_order","Salo stond de leiding af aan Irvine.","https://autosport.nl/klasse/nieuws/29970/formule-1-ferrari-feest-op-hockenheim"],
  [1999,15,"Sepang","irvine michael_schumacher","decisive_order","Schumacher hielp Irvine op verzoek van Ferrari aan de overwinning.","https://www.formula1.com/en/latest/article/1999-oral-history-part-3-stewart-spring-a-surprise-schumacher-returns-and.6N2mWADjGWFHQHB75kl23B"],
  [2002,6,"Oostenrijk","barrichello michael_schumacher","decisive_order","Barrichello gaf vlak voor de finish de zege aan Schumacher.","https://www.autosport.com/f1/news/times-f1-team-mates-were-not-equal-car-changes-and-team-orders/10590243/"],
  [2010,11,"Hockenheim","massa alonso","decisive_order","Massa liet Alonso na de radioboodschap van Ferrari passeren.","https://www.autosport.com/f1/news/times-f1-team-mates-were-not-equal-car-changes-and-team-orders/10590243/"],
  [2013,2,"Sepang","rosberg hamilton","order","Mercedes vroeg Rosberg achter Hamilton te blijven.","https://www.formula1.com/nl-NL/latest/article/f1-mercedes-rosberg-hamilton-dramatic-moments.7yhFHvaNn4XdokW3njUaE2"],
  [2014,19,"Abu Dhabi","rosberg","technical","Een probleem met het energieterugwinsysteem beperkte Rosberg.","https://www.formula1.com/en/latest/article/race-brilliant-hamilton-claims-world-title-with-abu-dhabi-victory.4jEFIUu6r09AcrYuPuqXg1"],
  [2016,6,"Monaco","rosberg hamilton","order","Rosberg liet Hamilton op verzoek van het team passeren.","https://www.formula1.com/en/latest/article/f1-monaco-rosberg-moving-aside-hamilton-tough-wolff.2GzTVW02DADbGnJWR76XkR"],
  [2017,11,"Hongarije","hamilton bottas","decisive_order","Bottas liet Hamilton de Ferrari’s aanvallen. Hamilton gaf P3 bij de finish terug.","https://www.formula1.com/nl-NL/latest/article/race-vettel-wins-as-ferrari-prove-unstoppable-in-hungary.29Bp6mUF6EYqw6SouuGAEm"],
  [2018,11,"Hockenheim","hamilton bottas","order","Bottas kreeg na de herstart opdracht zijn positie achter Hamilton te behouden.","https://www.formula1.com/en/latest/article/no-plan-for-me-to-play-support-role-bottas.7j6Zgdel2MUQEC8k4QIeoK"],
  [2018,16,"Sotsji","hamilton bottas","decisive_order","Bottas liet Hamilton op verzoek van Mercedes de leiding overnemen.","https://www.formula1.com/en/latest/article/what-the-teams-said-race-day-in-russia-2018.4qiL4LIWC4ucOcgMWo82Ei"],
  [2019,2,"Bahrein","leclerc","technical","Leclerc verloor de leiding door vermogensverlies.","https://www.formula1.com/nl-NL/latest/article/report-bahrain-grand-prix-2019-hamilton-leclerc.XaZcYj1U3innMvc5zJZqK"],
  [2019,6,"Monaco","bottas","damage","Na contact in de pitstraat moest Bottas opnieuw binnenkomen voor een bandenwissel.","https://www.formula1.com/it-IT/latest/article/bottas-both-lucky-and-unlucky-to-finish-third-after-verstappen-pit-tangle.1te4Ij3U1f1OQSu3hMrx7n"],
  [2021,4,"Barcelona","bottas hamilton","order","Bottas kreeg de opdracht om Hamilton niet op te houden in zijn jacht op Verstappen.","https://www.formula1.com/en/latest/article/bottas-admits-he-could-have-completed-team-ordered-swap-with-hamilton-sooner.2R7WtuKElmTct3B0rQk6FC"],
  [2021,9,"Oostenrijk","bottas hamilton","order","Mercedes wisselde de auto’s toen Hamilton schade had en Norris naderde.","https://www.formula1.com/en/latest/article/verstappen-waltzes-to-second-win-in-a-row-at-red-bull-ring-as-bottas-beats.31KpLIZDzipY9FhputWqf7"],
  [2021,10,"Silverstone","bottas hamilton","order","Mercedes liet Hamilton vóór Bottas rijden om Leclerc aan te vallen.","https://www.formula1.com/en/latest/article/hamilton-overcomes-first-lap-collision-with-verstappen-to-hunt-down-leclerc.AgFOAxlzlpWSTiHS0Hsbe"],
  [2021,10,"Silverstone","perez","decisive_order","Pérez gaf een puntenpositie op om de snelste ronde te proberen.","https://www.formula1.com/nl-NL/latest/article/perez-laments-weekend-to-forget-at-silverstone-and-says-fastest-lap-bid-cost.44N7fTZLDuGQXWQMswFjSX"],
  [2021,12,"Spa","ricciardo norris alonso ocon leclerc sainz perez max_verstappen gasly tsunoda hamilton bottas russell latifi vettel stroll raikkonen giovinazzi mazepin mick_schumacher","neutral","Er werd uitsluitend achter de safetycar gereden. De kwalificatie blijft bruikbaar.","https://www.formula1.com/nl-NL/latest/article/verstappen-takes-victory-in-severely-shortened-rain-affected-belgian-gp-as.4AqGhiKQfFaqr7KZjyDjPZ"],
  [2021,13,"Zandvoort","bottas hamilton","order","Bottas hield Verstappen op en maakte vervolgens ruimte voor Hamilton.","https://www.formula1.com/nl-NL/latest/article/verstappen-sends-home-fans-wild-with-victory-over-hamilton-in-the-dutch.5x4cEJF9B4DaIz2H6dVQrd"],
  [2021,19,"São Paulo","bottas hamilton","order","Bottas liet de opkomende Hamilton in de openingsfase voorbij.","https://www.formula1.com/en/latest/article/hamilton-takes-victory-in-brazil-after-stunning-drive-from-p10-and-pass-on.6svQJahOZ1FjwZHX0Zm3Bx"],
  [2021,22,"Abu Dhabi","perez","review","Pérez verdedigde tegen Hamilton en hielp Verstappen dichterbij te komen.","https://www.formula1.com/en/latest/article/must-see-perez-holds-up-hamilton-in-epic-battle-to-play-verstappen-back-into.7uK1OGMecfK4x02MCQegcv"],
  [2022,6,"Barcelona","perez max_verstappen","decisive_order","Pérez liet Verstappen op verzoek van Red Bull de leiding overnemen.","https://www.formula1.com/en/latest/article/perez-says-he-and-red-bull-have-cleared-the-air-over-barcelona-team-orders.2HEh7R8ztvpVjXKc6lQD4t"],
  [2022,10,"Silverstone","max_verstappen","damage","Een brokstuk beschadigde de vloer van Verstappens auto.","https://www.formula1.com/it-IT/latest/article/verstappen-reveals-part-of-floor-was-completely-destroyed-by-debris-after.d6CvA4vD6cW9QskPADpst"],
  [2024,5,"Shanghai","piastri","damage","Na een aanrijding reed Piastri met schade aan de diffuser.","https://www.formula1.com/it-IT/latest/article/piastri-admits-spending-much-of-chinese-gp-in-damage-limitation-mode-after.5844zqk2426WiWa2VaxakT"],
  [2024,13,"Hongarije","piastri norris","decisive_order","Norris gaf Piastri op verzoek van McLaren de eerste plaats terug.","https://www.formula1.com/nl-NL/latest/article/piastri-wins-hungarian-grand-prix-as-norris-belatedly-hands-back-lead-in.70F4mNzYrbmvNYaj8KXm18"],
  [2024,16,"Monza","max_verstappen","technical","Verstappen meldde dat hij door een motorprobleem het grootste deel van de race niet over vol vermogen beschikte.","https://www.formula1.com/en/latest/article/verstappen-insists-red-bull-have-to-change-the-whole-car-to-bounce-back.1wQWnkKDF6HSnvpzAgvgQI"],
  [2025,16,"Monza","piastri norris","decisive_order","Piastri liet Norris na een vertraagde pitstop op verzoek van McLaren terug naar P2.","https://www.formula1.com/en/latest/article/its-the-most-fair-way-norris-gives-his-take-on-late-race-position-swap-with.2vzk7zYudmbEqNC1eE0ADb"]
];

const lookup = new Map();
for (const [year, round, circuit, refs, kind, reason, url] of records) {
  for (const ref of refs.split(' ')) {
    const key = [year, round, ref].join('/');
    if (lookup.has(key)) throw new Error('Dubbele incidentregel ' + key);
    lookup.set(key, Object.freeze({year, round, circuit, kind, reason, url, exclude: ['neutral','technical','damage','decisive_order'].includes(kind), duelOnly: kind==='order'}));
  }
}

export function event23(year, round, ref) {
  return lookup.get([year, round, ref].join('/')) ?? null;
}

const history = {
  2023: [
    ['Singapore', 'Beide rijders meldden op vrijdag balansproblemen. Pérez beschreef een onrustige achterkant.', 'https://news.verstappen.com/nl/article/13011'],
    ['Suzuka', 'Een week later was Verstappen juist tevreden over de balans in snelle bochten.', 'https://news.verstappen.com/en/article/5251'],
    ['Terugblik', 'Adrian Newey zag eind 2023 de eerste tekenen dat de auto moeilijker te rijden werd. Volgens hem kon Verstappen dat aanvankelijk beter opvangen dan Pérez.', 'https://www.formula1.com/en/latest/article/newey-considers-if-lack-of-experience-at-red-bull-contributed-to-recent-car.63B4wB6BZK35hqwjiIZcCN']
  ],
  2024: [
    ['Zomerstop', 'Helmut Marko koppelde het verschil tussen de rijders mede aan de lastige bestuurbaarheid van de Red Bull.', 'https://www.formula1.com/en/latest/article/we-believe-we-can-turn-it-round-marko-explains-why-red-bull-have-stuck-with.2IEAYjDucoTRTqINJirm2l'],
    ['Terugblik', 'Volgens Adrian Newey kreeg ook Verstappen in 2024 steeds meer last van de balansproblemen.', 'https://www.formula1.com/en/latest/article/newey-considers-if-lack-of-experience-at-red-bull-contributed-to-recent-car.63B4wB6BZK35hqwjiIZcCN']
  ]
};

function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function seasonNotes(ref, year) {
  const personal = ['max_verstappen', 'perez'].includes(ref) ? history[year] ?? [] : [];
  const notes = personal.map(([place, reason, url]) => [place, reason, url, 'Alleen context']);
  for (const e of lookup.values()) {
    if (e.year !== Number(year) || e !== event23(year, e.round, ref)) continue;
    notes.push([e.circuit, e.reason, e.url, e.exclude ? 'Race buiten de beoordeling' : e.duelOnly ? 'Geen onderling raceduel' : 'Alleen context']);
  }
  if (!notes.length) return '';
  return '<details class="fold"><summary>Toelichting en bronnen</summary>' + notes.map(([label, reason, url, effect]) =>
    '<p><b>' + escapeText(label) + '</b> · ' + escapeText(reason) + ' <em>' + effect + '.</em> <a href="' + escapeText(url) + '" target="_blank" rel="noopener noreferrer">Bron ↗</a></p>'
  ).join('') + '</details>';
}
