// Season diagnostics, all expressed in GP results. Nothing here changes the rating.
const grouped = (xs, fn) => {
  const groups = new Map();
  for (const x of xs) {
    const k = fn(x);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(x);
  }
  return groups;
};
const cache = new WeakMap();
const teamOf = e => e.entrant ?? e.team;
const nameOf = e => e.ref === 'fangio' ? 'Juan Manuel Fangio' : e.name;
const esc = s => String(s ?? '').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
const count = (rows, key) => rows.filter(r=>r[key]).length;
const sum = (rows, key) => rows.reduce((acc,r)=>acc+r[key],0);
const validP = x => Number.isFinite(x) && x >= 0 && x <= 1;
const decimal = x => x.toFixed(1).replace('.',',');
const wins = x => x === 1 ? '1 zege' : x + ' zeges';
const groupsOf = n => n === 1 ? '1 GP' : n + ' GP’s';
const estimate = n => n > 0 && n < .05 ? '&lt; 0,1' : decimal(n);
const chance = n => n < .001 ? 'minder dan 0,1%' : n > .999 ? 'meer dan 99,9%' : decimal(n*100)+'%';

// Exact conditional distribution for the number of wins. Conditional on the
// fitted GP probabilities AND the actual finishers. No draws of driver ability.
export function winDistribution(probs, actual) {
  if (!probs.every(validP) || !Number.isInteger(actual) || actual < 0 || actual > probs.length) return null;
  const mass = [1];
  for (const p of probs) {
    for (let k=mass.length;k>0;k--) mass[k] = (mass[k] ?? 0)*(1-p) + mass[k-1]*p;
    mass[0] *= 1-p;
  }
  function quantile(target) {
    let cdf=0;
    for (let i=0;i<mass.length;i++) if ((cdf += mass[i]) >= target) return i;
    return mass.length-1;
  }
  return {zero:mass[0],lo:quantile(.05), hi:quantile(.95), tail:Math.min(1,mass.slice(actual).reduce((a,b)=>a+b,0))};
}

// Keep only unambiguous original classifications for the deletion and
// second-car tests. Historical shared entries, Indy and ties stay separate.
function calendar(model,year) {
  if (!cache.has(model)) cache.set(model,grouped(model.entries.filter(e=>!e.indy), e=>e.year));
  const rows = cache.get(model).get(year) ?? [];
  const races = [...grouped(rows,e=>e.round)].sort(([a],[b])=>a-b).map(([round,list])=>{
    const starts = list.filter(e=>e.start);
    const order = starts.filter(e=>e.pos>0).sort((a,b)=>a.pos-b.pos);
    const clean = order[0]?.pos===1 && !starts.some(e=>e.shared) &&
      new Set(order.map(e=>e.pos)).size===order.length;
    return {round,starts,order,clean};
  });
  return {rows,races};
}
export function seasonStats(model,ref,year) {
  const {rows,races} = calendar(model,+year);
  const own = rows.filter(e=>e.ref===ref && e.start);
  if (!own.length) return null;
  const sample = own.filter(e=>e.finish && !e.shared && e.fieldSize>=2 && e.carN>0 &&
    validP(e.win) && validP(e.win75) && validP(e.win90));
  const teams = new Map(), shifted = [];
  let dropped = 0, skipped = 0;
  for (const {round,order,starts,clean} of races) {
    if (!clean) { skipped++; continue; }
    const winner = order.find(e=>e.ref!==ref);
    if (winner) {
      shifted.push(winner);
      if (order[0].ref===ref) dropped++;
    } else skipped++;
    const driver = starts.find(e=>e.ref===ref);
    if (!driver) continue;
    const team = teamOf(driver);
    const entrants=grouped(starts,teamOf);
    if (entrants.get(team).length!==2) continue;
    const ours = order.filter(e=>teamOf(e)===team);
    // Compare the second classified car of each entrant, also when the
    // selected driver retired. A retirement does not remove a team start.
    const positions = grouped(order,teamOf);
    const second = order.find(e=>positions.get(teamOf(e))[1]===e);
    const paired = ours.length===2 && ours.every(e=>e.finish && !e.shared && e.carN>0 && validP(e.winPair));
    if (!teams.has(team)) teams.set(team,[]);
    teams.get(team).push({
      round, best:!!second && teamOf(second)===team, double:ours[1]?.pos<=3, sweep:ours[1]?.pos===2,
      won:driver.pos===1, pair:paired?driver.winPair:null, actualTeam:paired?driver.teamWin:null, pairWon:paired && ours[0].pos===1
    });
  }
  const leaders = [...grouped(shifted,e=>e.ref).values()].map(g=>({name:nameOf(g[0]),ref:g[0].ref,n:g.length}))
    .sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name,'nl'));
  const actual = sample.filter(e=>e.pos===1).length;
  return {driver:nameOf(own[0]),starts:new Set(own.map(e=>e.round)).size, teams, skipped, dropped,
    nGP:shifted.length, leaders, n:sample.length, actual,
    expected:[sum(sample,'win'),sum(sample,'win75'),sum(sample,'win90')],
    interval:winDistribution(sample.map(e=>e.win90),actual)};
}

function driverTest(s) {
  if (s.n<3) return '<p>Voor de vergelijking met een vervanger zijn minstens drie bruikbare finishes nodig.</p>';
  const labels=['Gemiddelde rijder','Sterke rijder (P75)','Toprijder (P90)'];
  const {lo,hi,tail}=s.interval;
  const span = lo===hi ? wins(lo) : lo+' tot '+wins(hi);
  const event = s.actual > 0 ? 'De kans op minstens '+wins(s.actual)+' is <b>'+chance(tail)+'</b>.' :
    'De kans op nul zeges is <b>'+chance(s.interval.zero)+'</b>.';
  return `<h3>Een andere rijder in deze auto</h3>
    <p>In ${s.n} vergelijkbare finishes behaalde ${esc(s.driver)} <b>${wins(s.actual)}</b>. Hoe vaak zou een vervanger winnen tegen dezelfde tegenstanders?</p>
    <dl class="cx-bench">${s.expected.map((x,i)=>`<div><dt>${labels[i]}</dt><dd>${estimate(x)}</dd></div>`).join('')}</dl>
    <p class="cx-note">Verwachte zeges over deze finishes. Wie vaker start in dit seizoen, weegt zwaarder bij het bepalen van het veldniveau. P75 en P90 liggen op de grens van de beste 25% en 10%.</p>
    <details><summary>Hoe uitzonderlijk was dit aantal?</summary>
      <p>De toprijder komt in deze proef uit op <b>${span}</b> (5e tot 95e percentiel). ${event}</p>
      <p>We combineren alle winstkansen exact, alsof de races onafhankelijk zijn. De finishers liggen vast. De spreiding komt alleen door toeval bij vaste winstkansen. Onzekerheid over de auto, de vorm van de rijders en het risico op uitval blijven buiten beeld.</p>
    </details>`;
}

function teamTest(team,events,driver) {
  const best = events.filter(e=>e.best);
  const last = best.at(-1);
  const after = last ? events.filter(e=>e.round>last.round) : [];
  const chart = events.length>=4 ? `<div class="cx-strip" role="img" aria-label="Beste tweede auto in ${last?'GP '+best.map(e=>e.round).join(', '):'geen enkele GP'}">
    ${events.map(e=>`<span class="${e.best?'cx-best':''}" title="GP ${e.round}"></span>`).join('')}</div>
    <div class="cx-axis"><span>GP ${events[0].round}</span><span>GP ${events.at(-1).round}</span></div>` : '';
  const trend = after.length >= 3 && count(after,'won') ?
    `Na GP ${last.round} lukte dat geen enkele keer meer. ${esc(driver)} won nog ${count(after,'won')} van die ${groupsOf(after.length)}.` : '';
  const pair = events.filter(e=>e.pair!==null);
  const teamChance = pair.length>=3 ? `<p>Het team won ${count(pair,'pairWon')} van de ${groupsOf(pair.length)} waarin beide auto’s een bruikbare finish hadden. Met twee gemiddelde rijders verwacht het model <b>${estimate(2*sum(pair,'pair'))}</b> teamzeges.${pair.every(e=>validP(e.actualTeam))?` Met het werkelijke duo is de schatting <b>${estimate(sum(pair,'actualTeam'))}</b>.`:``} Beide schattingen gebruiken dezelfde GP’s.</p>` : '';
  return `<h3>${esc(team)} met twee auto’s</h3>
    <p>${esc(team)} had in <b>${best.length} van de ${groupsOf(events.length)}</b> de hoogst geklasseerde tweede auto. ${trend}</p>
    ${chart}
    <p>Beide auto’s stonden ${count(events,'double')} keer op het podium, waarvan ${count(events,'sweep')} keer op P1 en P2.</p>
    ${teamChance}`;
}

function noDriver(s) {
  if (!s.nGP || !s.dropped) return '';
  const leaders = s.leaders.slice(0,3);
  const tie = s.leaders.filter(e=>e.n===leaders.at(-1).n).length-leaders.filter(e=>e.n===leaders.at(-1).n).length;
  return `<details><summary>Wie wint er zonder ${esc(s.driver)}?</summary>
    <p>Schuif de overige rijders één plaats op als ze achter ${esc(s.driver)} eindigden. In ${s.dropped} van de ${groupsOf(s.nGP)} verandert de winnaar.</p>
    <ul>${leaders.map(e=>`<li>${esc(e.name)} · <b>${wins(e.n)}</b></li>`).join('')}</ul>
    ${tie?`<p>Nog ${tie} ${tie===1?'rijder heeft':'rijders hebben'} evenveel zeges als ${esc(leaders.at(-1).name)}.</p>`:''}
    <p class="cx-note">De volgorde blijft verder gelijk. Er komt geen vervanger. Sprints en Indianapolis zijn uitgesloten.${s.skipped?' We laten ook '+groupsOf(s.skipped)+' met een onduidelijke of gedeelde uitslag weg.':''}</p>
  </details>`;
}

export function seasonContext(model,ref,year) {
  const s = seasonStats(model,ref,year);
  if (!s) return '';
  const coverage = [...s.teams.values()].reduce((n,g)=>n+g.length,0);
  return `<details class="fold cx"><summary>Hoe sterk was de auto?</summary><div class="cx-body">
    ${[...s.teams].map(([team,events])=>teamTest(team,events,s.driver)).join('')}
    ${coverage?`<details><summary>Wat zegt de tweede auto?</summary>
        <p>Laat bij elk team de hoogst geklasseerde auto weg. Wie staat dan vooraan? Hoge balken in de grafiek geven aan wanneer de tweede auto vooraan staat. Uitval van een auto telt hier wel mee. De uitkomst hangt ook af van de rijders en betrouwbaarheid.</p>
        <p>We gebruiken ${coverage} van de ${s.starts} ${s.starts===1?'start':'starts'}. Het eigen team moet met twee auto’s gestart zijn. Bij gedeelde auto’s of een onduidelijke uitslag vervalt de GP. Bij historische races is de constructeur een benadering voor het team.</p>
      </details>`:'<p>Geen vergelijkbare starts met twee auto’s van hetzelfde team.</p>'}
    ${driverTest(s)}${noDriver(s)}
    <p class="cx-note">Deze vergelijkingen leveren geen extra punten op.</p>
    </div></details>`;
}
