// Static race panel. The simulated field is conditional on finishing.
const h = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
const decimal = n => n.toFixed(1).replace('.',',');
const chance = n => n < .001 ? '&lt; 0,1%' : n > .999 && n < 1 ? '&gt; 99,9%' : decimal(n*100)+'%';
const valid = s => Array.isArray(s) && Number.isFinite(s[0]) && Number.isFinite(s[2]);
export const pitLane = (report,ref) => report?.notes?.some(n=>n.driver===ref && n.kind==='pit_lane_start');

export function simulation(report,e) {
  const car=report?.cars?.[e.ref];
  if (!car || !e.finish || e.shared) return '';
  const [,grid,,flag,,average,strong]=car;
  if (flag===2 || !valid(average) || !valid(strong)) return '';
  const useGrid=report.mode==='grid'||report.mode==='rear';
  const pit=pitLane(report,e.ref);
  const from=!useGrid?'zonder startpositie':pit?'vanuit de pitstraat':
    grid>0?'vanaf P'+Number(grid):'vanaf de achterhoede';
  const caveats=[];
  if (!useGrid) caveats.push('Voor deze race ontbreekt een eenduidige startvolgorde.');
  if (useGrid && pit && grid>0) caveats.push(`P${Number(grid)} uit het archief benadert de start uit de pitstraat.`);
  if (report.mode==='rear') caveats.push('Een startplek met code nul is achteraan gezet.');
  if (useGrid && e.year<1982) caveats.push('Het effect van de startplek is geschat op latere seizoenen.');
  if (flag===1) caveats.push('Deze finish telt niet mee voor het racecijfer.');
  function row(label,s) {
    return `<tr><th scope="row">${label}</th><td>P${decimal(s[2])}</td><td>${chance(s[0])}</td></tr>`;
  }
  return `<section class="rp-sim">
    <h3>Dezelfde auto ${from}</h3>
    <table aria-label="Gemiddelde finishplaats en winkans per vervanger">
      <thead><tr><th scope="col">Vervanger</th><th scope="col">Gem. plek</th><th scope="col">Winkans</th></tr></thead>
      <tbody>${row('Gemiddeld',average)}${row('Sterk',strong)}</tbody>
    </table>
    ${caveats.length?`<p>${caveats.join(' ')}</p>`:''}
    <details class="rp-more"><summary>Hoe werkt de simulatie?</summary>
      <p>We wisselen alleen de coureur in deze auto. De eerste vervanger rijdt op het gemiddelde niveau van dat seizoen. De tweede is sterker dan ongeveer 90% van het veld.</p>
      <p>De plek is het gemiddelde van 10.000 simulaties per vervanger met alleen de finishers. Weer, pitstops en incidenten worden niet nagespeeld.</p>
      ${average[0]===0||strong[0]===0?'<p>Ook bij nul gesimuleerde zeges kan winst mogelijk zijn.</p>':''}
    </details>
  </section>`;
}

const phase = {qualifying:'Kwalificatie',grid:'Start',race:'Race'};
function link(url,label) {
  try {
    const target=new URL(url);
    if(target.protocol!=='https:')return '';
    const site=target.hostname.replace(/^(www\.|api\.)/,'');
    const name=({'formula1.com':'Formula 1','fia.com':'FIA','autosport.com':'Autosport',
      'grandprix.com':'GrandPrix.com','statsf1.com':'StatsF1 (FR)',
      'formulaonehistory.com':'Formula One History','motorsportmagazine.com':'Motor Sport','en.wikipedia.org':'Wikipedia','nl.wikipedia.org':'Wikipedia',
      'f1.fandom.com':'F1 Wiki'})[site]||site;
    return `<a href="${h(target.href)}" target="_blank" rel="noopener noreferrer" title="${h(name)}">${h(label||name)} <span aria-hidden="true">↗</span></a>`;
  } catch { return ''; }
}
function noteRow(n) {
  return `<li><b>${h(phase[n.phase]||'Weekend')}</b><div>${h(n.note)} ${link(n.url)}</div></li>`;
}
const list = notes => `<ul class="rp-stories">${notes.map(noteRow).join('')}</ul>`;

export function raceReport(report,ref) {
  if (!report) return '';
  const notes=report.notes||[];
  const own=notes.filter(n=>n.driver===ref).sort((a,b)=>Number(b.phase==='race')-Number(a.phase==='race'));
  const other=notes.filter(n=>n.driver!==ref).sort((a,b)=>Number(b.phase==='race')-Number(a.phase==='race'));
  const shown=own.slice(0,3);
  const rest=own.slice(3);
  // Give at least one incident from the wider field room alongside this driver.
  const room=Math.max(1,3-shown.length);
  shown.push(...other.slice(0,room));
  rest.push(...other.slice(room));
  const title=report.coverage==='uitslag'?'Uitslag':report.coverage==='verslag'?'Raceverslag':
      report.coverage==='kort'?'Kort overzicht':'Racepagina';
  const main=link(report.url,title), second=report.second!==report.url?link(report.second,report.status==='results'?'Andere uitslag':null):'';
  const topics=[['Kwalificatie',report.qual],['Race',report.tags]].filter(([,words])=>words?.length);
  if (!notes.length&&!main&&!second) return '';
  return `<section class="rp-panel rp-report">
    <div class="rp-flex"><h3>${notes.length?'Wat er gebeurde':'Bronnen bij deze GP'}</h3>
      <div class="rp-refs">${main}${second}</div>
    </div>
    ${report.survey27?`<details class="rp-more"><summary>Broncontrole van deze GP</summary><p>We hebben de racepagina en ${report.survey27.refs} bronvermeldingen gescreend. Voor ${report.survey27.direct} vermeldingen leverde de gekoppelde pagina leesbare regels op. Ook korte fragmenten tellen mee. Een tekstsignaal leidt pas na controle tot een aanpassing.</p><div class="rp-refs"><a href="./bronnen27.html#${Number(report.year)}-${Number(report.round)}">Bekijk alle vermeldingen</a>${(report.survey27.extra||[]).map(([url,label])=>link(url,label)).join('')}${link('https://github.com/hound83/f1-goat/blob/main/research27/bronnen.md','Bronnenonderzoek')}</div></details>`:''}
    ${notes.length?list(shown):''}
    ${rest.length?`<details class="rp-more"><summary>Nog ${rest.length} ${rest.length===1?'gebeurtenis':'gebeurtenissen'} in deze GP</summary>${list(rest)}</details>`:''}
    ${notes.length?'<p class="rp-muted">Een bronnotitie geeft geen bonus. Als een vergelijking vervalt, lees je dat bij de beoordeling.</p>':''}
    ${topics.length?`<details class="rp-more"><summary>Zoekhulp bij het verslag</summary>
      <p>Deze automatisch gevonden trefwoorden kunnen ook over andere coureurs gaan.</p>
      ${topics.map(([label,words])=>`<p><b>${label}</b> · ${words.map(h).join(' · ')}</p>`).join('')}</details>`:''}
  </section>`;
}
