import {drivePanel30} from './drive30.mjs?v=30';
import {race29,format29} from './scale30.mjs?v=30';
import {distance28} from './starts28.mjs?v=28';
import {context28} from './context28.mjs?v=28';
import {details27} from './insight27.mjs?v=27';
import {pitLane, raceReport, simulation} from './report24.mjs?v=27';
import {event23} from './events23.mjs?v=27';
// Race detail for the v3.0 explorer. All driver navigation is delegated by the shell.
import {combine, weights} from './ranking.mjs?v=27';
const h = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
const ok = Number.isFinite;
const fmt = (n,dec=2) => ok(n) ? n.toFixed(dec).replace('.',',') : '–';
const grade = n => format29(race29(n));
const pos = n => +n > 0 ? 'P'+(+n) : '–';
const finish = (t,e) => e?.tookPart28&&t==="W"?"Uit": pos(t) !== '–' ? pos(t) : ({R:'Uit',D:'DSQ',E:'EX',W:'DNS',F:'DNQ',N:'NC'})[t] || '–';
const usable = arr => Array.isArray(arr) && arr.some(p => +p > 0);
const pad2 = n => String(n).padStart(2,'0');
function source(url, label='Bron') {
  try {
    const link=new URL(url);
    if(link.protocol==='https:')return '<a href="'+h(link.href)+'" target="_blank" rel="noopener noreferrer">'+h(label)+' ↗</a>';
  } catch { /* No outbound link for invalid input. */ }
  return '';
}
function incidentInfo(event, e) {
  const fact=e.reason25 || event?.note;
  if(!fact&&!e.incidentApplied)return '';
  const effect=e.incidentApplied?'Deze eigen fout leidde tot uitval. De aftrek telt alleen in het seizoen.':
    e.excluded23?(/geen beoordeling|geen racecijfer/i.test(fact)?'':'De race valt buiten de beoordeling.'):
    e.duelBlocked?'Het onderlinge raceduel vervalt.':'';
  return '<aside class="rp-note"><b>Race</b> '+h(fact)+' '+h(effect)+' '+source(e.source25||event?.url)+(e.second27?' · '+source(e.second27,'Tweede bron'):'')+'</aside>';
}

function partialInfo(e,items){
  const pair=e.partial26;
  if(!pair)return '';
  const teammate=items.find(x=>x.entry.ref===pair.mate);
  const title=e.duelMode25==='partial'?'Teamduel vóór de verstoring':'Rondetijden vóór de verstoring';
  const mate=teammate?member(teammate):'de teamgenoot';
  const difference=Math.abs(pair.gap)<.005?'vrijwel even snel als':`${fmt(Math.abs(pair.gap))}% ${pair.gap>0?'sneller':'langzamer'} dan`;
  const effect=e.duelMode25==='partial'?'Alleen dit deel telt mee in het teamduel.':'Dit verschil is ter informatie. Deze deelname krijgt daardoor geen extra racecijfer.';
  return `<aside class="rp-note rp-partial"><b>${title}</b>${e.reason25===pair.reason?'':h(pair.reason)} Op ${pair.n} vergelijkbare ronden tot en met ronde ${pair.last} was ${h(e.name)} ${difference} ${mate}. ${effect} ${source(pair.source)}</aside>`;
}
function related(items,idx,incidents) {
  const people=items.filter(({entry:e},j)=>j!==idx && (incidents.some(t=>t.ref===e.ref)||e.reason25||e.qualNote||e.partial26));
  if(!people.length)return '';
  return '<div class="rp-other"><span>Ook toegelicht</span>'+people.map(({row:r,entry:e})=>
    '<button type="button" data-select="'+h(e.ref)+'">'+h(r[0])+'</button>').join('')+'</div>';
}

// Same assessment in every calendar view. Additional timing only explains the race.
const outcome = t => pos(t) !== '–' ? pos(t) : ({
  R:'Uitgevallen', D:'Gediskwalificeerd', E:'Uitgesloten', W:'Niet gestart',
  F:'Niet gekwalificeerd', N:'Niet geklasseerd'
})[t] || 'Geen uitslag';
const grid = (r,e) => ['pre','reserve'].includes(e.entry28)?'-':r[3]===0 && e.start ? 'Pitstraat' : pos(r[3]);
const qualified = (e,w) => ok(e.quali) && w[1]>0;
const raced = (e,w) => ok(e.race) && w[0]>0;
const measuredLabel = (e,w) => !ok(combine(e,w)) || (raced(e,w) && qualified(e,w)) ? '' : '<small>'+(raced(e,w)?'Race':'Kwalificatie')+'</small>';
const marks = (e,w) => !ok(combine(e,w)) ? 'Geen cijfer' :
  (raced(e,w) && qualified(e,w)) ? 'Weekend' : raced(e,w) ? 'Alleen race' : 'Alleen kwalificatie';
const member = x => `<button type="button" data-select="${h(x.entry.ref)}">${h(x.row[0])}</button>`;
function heading(e,r,shared,report) {
  if(shared)return e.pos===1?'Gedeelde overwinning':'Gedeelde auto of dubbele deelname';
  if(e.entry28==='reserve')return 'Geen geldige starttoelating';
  if(e.entry28==='pre')return 'Uitgesloten vóór de start';
  if(e.tookPart28&&e.status==="W")return "Teruggetrokken na de start";
  if(!e.finish)return e.pos ? `Geklasseerd op ${pos(e.pos)}` : outcome(e.status);
  if(pitLane(report,e.ref))return `Vanuit de pitstraat naar ${pos(e.pos)}`;
  if(e.pos===1)return r[3]===1?'Gewonnen vanaf pole':r[3]>1?`Gewonnen vanaf ${pos(r[3])}`:'De race gewonnen';
  if(!r[3])return r[3]===0?`Vanuit de pitstraat naar ${pos(e.pos)}`:`Finish op ${pos(e.pos)}`;
  if(e.pos===r[3])return `Gestart en gefinisht op ${pos(e.pos)}`;
  return `Van ${pos(r[3])} op de grid naar ${pos(e.pos)} aan de finish`;
}
function analyse(items,idx,event,w,report) {
  const {row:r,entry:e}=items[idx];
  const duplicate=items.filter(x=>x.entry.start&&x.entry.ref===e.ref);
  const sharedBy=items.filter(({row:t,entry:x})=>x.start&&x.ref!==e.ref&&r[2]!=null&&r[2]===t[2]&&r[1]===t[1]);
  const shared=e.shared;
  const n=e.fieldSize??items.filter(x=>x.entry.finish).length;
  const other=e.teammate && items.find(x=>x.entry.ref===e.teammate);
  const peer=other?.entry;
  const reasons=[];
  const ev=event23(e.year,e.round,e.ref);
  if(ev&&!e.reason25&&!event)reasons.push(h(ev.reason)+(ev.exclude?' De finish telt niet mee in het racecijfer.':ev.duelOnly?' Het onderlinge raceduel vervalt.':'')+' <a target="_blank" rel="noopener noreferrer" href="'+h(ev.url)+'">Bron ↗</a>');
  if(e.duelBlocked&&!ev&&!e.reason25&&report?.notes?.some(n=>n.phase==='race'&&n.kind==='team_order'))reasons.push('Een teamorder maakt het onderlinge raceduel onbruikbaar.');
  if(shared){
    if(sharedBy.length)reasons.push(`Auto #${h(r[2])} werd gedeeld met ${sharedBy.map(member).join(' en ')}.`);
    if(duplicate.length>1)reasons.push(`De uitslag vermeldt ${duplicate.map(x=>`auto #${h(x.row[2])} (${h(outcome(x.row[4]))})`).join(' en ')}.`);
    reasons.push('Het aandeel van elke coureur is onzeker. De race krijgt daarom geen individueel cijfer.');
  } else if(!e.finish) {
    if(e.tookPart28&&!e.start)reasons.push("Geen toegelaten start.");
    else if(!e.start)reasons.push(e.status==null?'Er is alleen een kwalificatie geregistreerd.':'Er is geen racestart geregistreerd.');
    else if(e.incidentApplied)reasons.push('De race krijgt geen finishcijfer.');
    else if(e.reason25||event?.note)reasons.push('Deze uitval geeft geen aparte aftrek.');
    else if(e.pos)reasons.push('Een plek in de uitslag is hier geen bevestigde finish. De race telt daardoor niet mee in het cijfer.');
    else reasons.push('Er is geen bruikbare finish. Dit levert geen straf op in de beoordeling.');
  } else {
    if(!report?.cars?.[e.ref] && (!e.carN || !ok(e.car) || n<2))reasons.push('Er zijn te weinig vergelijkbare resultaten voor een zinvolle verwachting van de auto.');
    if(e.recovery24>=5)reasons.push('Onder de finishers won deze rijder na de eerste ronde ongeveer '+Number(e.recovery24)+' plaatsen terug. Pitstops kunnen hierin meespelen.');
    const laps=r[10];
    if(e.pos===1 && Array.isArray(laps)&&laps.length===r[5]&&laps.length>=5&&laps.every(p=>p>0)){
      const leads=laps.filter(p=>p===1).length;
      if(leads===laps.length)reasons.push('Bij elke doorkomst lag de winnaar aan de leiding.');
      else if(leads>=laps.length*.7)reasons.push(`De winnaar lag bij ${leads} van de ${laps.length} doorkomsten aan de leiding.`);
      else if(laps.at(-1)===1&&leads===1)reasons.push('Pas bij de laatste doorkomst lag de winnaar op kop.');
    }
    const sharing=new Set(items.filter(x=>x.entry.shared&&x.entry.pos&&/^(Finished|\+\d+ Laps?)$/.test(x.row[14])).map(x=>x.entry.pos)).size;
    if(sharing)reasons.push(sharing===1?`Eén van de ${n} gefinishte auto’s had meerdere coureurs. Deze auto telt één keer als tegenstander.`:`Bij ${sharing} van de ${n} gefinishte auto’s wisselden de coureurs elkaar af. Elk van die auto’s telt één keer als tegenstander.`);
    if(peer?.finish && e.terms24?.[2]!=null&&!e.partial26){
      if(e.duelMode25==='tempo'){
        const speed=ok(e.gap26)?(Math.abs(e.gap26)<.005?'vrijwel even snel':`${fmt(Math.abs(e.gap26))}% ${e.gap26>0?'sneller':'langzamer'}`):null;
        reasons.push(speed?`Op vergelijkbare ronden was ${h(r[0])} ${speed} ${Math.abs(e.gap26)<.005?'als':'dan'} de teamgenoot.`:'Voor het teamduel tellen de rondetijden op vergelijkbare ronden.');
      }
      else if(e.finish28?.length)reasons.push('Een gecontroleerde finishmarge vervangt het verschil in plaatsen waar beide tijden bekend zijn.');
      else if(e.duelMode25==='finish')reasons.push('Voor het teamduel tellen de finishplaatsen. Er zijn te weinig vergelijkbare rondetijden.');
      const team=items.filter(x=>x.entry.team===e.team&&!x.entry.shared);
      if(team.length===2 && e.year>=1982)reasons.push(`Teamgenoot ${member(other)} eindigde op ${pos(peer.pos)}.`);
      else reasons.push(`Bij dezelfde constructeur eindigde ${member(other)} op ${pos(peer.pos)}.`);
    } else if(e.race!=null&&e.terms24?.[2]==null&&!sharing)reasons.push('Er was geen bruikbaar teamduel. Het racecijfer gebruikt de andere beschikbare onderdelen.');
  }
  if(e.finish&&e.excluded23&&!ev&&!event&&!e.reason25)reasons.push('Deze finish valt buiten de beoordeling omdat de race niet goed te vergelijken is.');
  if(raced(e,w)&&qualified(e,w)){
    const gap=race29(e.race)-race29(e.quali);
    if(Math.abs(gap)<400)reasons.push('De race en kwalificatie leverden bijna hetzelfde cijfer op.');
    else {
      const high=gap>0?'De race':'De kwalificatie', low=gap>0?'de kwalificatie':'de race';
      const emphasis=w[0]===w[1]?'':(w[0]>w[1])===(gap>0)?' en woog ook zwaarder':', maar woog minder zwaar';
      reasons.push(`${high} scoorde hoger dan ${low}${emphasis}.`);
    }
  } else if(!raced(e,w)&&!qualified(e,w))reasons.push('Met de gekozen weging is er te weinig informatie voor een cijfer.');
  else if(!raced(e,w)&&!w[0])reasons.push('Met deze weging telt alleen de kwalificatie.');
  else if(!qualified(e,w))reasons.push(w[1]?'De kwalificatiescore ontbreekt. Alleen de race telt.':'Met deze weging telt alleen de race.');
  if(!ok(e.quali)&&!e.qualNote&&e.start)reasons.push('Er zijn geen bruikbare kwalificatiegegevens voor deze rijder.');
  if(e.qualProxy&&qualified(e,w))reasons.push('Het kwalificatiecijfer is een schatting zonder gemeten rondetijd.');
  const score=combine(e,w);
  return `<div class="rp-panel rp-feature">
    <div class="rp-summary"><div class="rp-byline">
      <button type="button" class="rp-name" data-driver="${h(e.ref)}">${h(r[0])} ↗</button>
      <span>${h(r[1])}</span></div>
      <div class="rp-scores">
        ${raced(e,w)&&qualified(e,w)?'<div class="rp-grade rp-race-grade"><small>Race</small><strong>'+grade(e.race)+'</strong></div>':''}
        <div class="rp-grade"><small>${marks(e,w)}</small>${ok(score)?`<strong>${grade(score)}</strong>`:''}</div>
      </div>
    </div>
    <div class="rp-verdict"><div><h3>${heading(e,r,shared,report)}</h3><p>${reasons.join(' ')}</p></div>
      ${simulation(report,e)}</div>
    ${e.qualNote?`<aside class="rp-note"><b>Kwalificatie</b> ${h(e.qualNote)} ${source(e.qualSource)}</aside>`:''}
    ${incidentInfo(event,e)}${partialInfo(e,items)}
  </div>`;
}
function breakdown(e,w) {
  const values = [['Race',e.race,w[0]],['Kwalificatie',e.quali,w[1]]];
  const total = values.reduce((n,[,v,w])=>n+(ok(v)?w:0),0);
  if(!total)return '<p class="rp-muted">Geen meting met de gekozen weging.</p>';
  return '<div class="rp-bars">'+values.map(([k,v,w])=>'<div><span>'+k+'</span><span class="rp-track">'+
    (ok(v)?'<i style="width:'+Math.min(100,Math.max(0,race29(v)/100))+'%"></i>':'')+'</span><b>'+grade(v)+'</b><small>'+
    (ok(v)?fmt(100*w/total,0)+'%':'–')+'</small></div>').join('')+
    '</div><p class="rp-muted">De gewichten gelden vóór de omzetting naar een cijfer. Alleen gemeten onderdelen tellen mee.</p>';
}
function timing(row) {
  const cells=[row[12],row[13]].map((t,i)=>{
    if(!t || !ok(t[2]))return '';
    return '<div><dt>Beste '+(i?10:5)+' ronden</dt><dd>R'+(+t[0])+'–'+(+t[1])+
      ' · '+(t[2]>0?'+':'')+fmt(t[2]/1000,3)+' s</dd></div>';
  }).join('');
  if(!cells)return '';
  return '<dl class="rp-times">'+cells+'</dl><p class="rp-muted">Tijdwinst (+) of verlies (−) tegenover de snelste andere auto per ronde. De referentie kan wisselen.</p>';
}
function makePlot(items,idx,vegas) {
  const series=items.map(({entry:e,row:r},i)=>({id:i,name:r[0],ref:e.ref,team:r[1],laps:r[10]})).filter(x=>usable(x.laps));
  const main=series.find(s=>s.id===idx);
  if(!main)return '<p class="rp-nochart">Voor deze deelname zijn geen rondeposities beschikbaar.</p>';
  const others=series.filter(s=>s.id!==idx);
  const preferred = (vegas && main.ref==='max_verstappen' && others.find(o=>o.ref==='russell')) ||
    others.find(o=>o.ref===items[idx].entry.teammate) || others.find(o=>o.team===main.team) || others[0];
  const count=Math.max(...series.map(s=>s.laps.length));
  const initial=vegas ? Math.min(10,count) : Math.min(count,main.laps.length);
  return '<section class="rp-chart" data-main="'+idx+'" data-series="'+h(JSON.stringify(series))+'">'+
    '<div class="rp-flex"><h3>Positie per ronde</h3>'+
    (others.length?'<label>Vergelijk met <select class="rp-rival">'+others.map(o=>'<option value="'+o.id+'"'+(o===preferred?' selected':'')+'>'+h(o.name)+'</option>').join('')+'</select></label>':'')+'</div>'+
    '<div class="rp-legend"><span>Ronde <b class="rp-lap">'+initial+'</b></span>'+
    '<span class="rp-a">'+h(main.name)+' <b></b></span><span class="rp-b"></span></div>'+
    '<div class="rp-plot"></div><input class="rp-range" type="range" min="1" max="'+count+'" step="1" value="'+initial+'" aria-label="Kies een ronde">'+
    '<div class="rp-flex"><p class="rp-muted">Posities bij de doorkomst. De officiële uitslag kan door straffen afwijken.</p>'+
    '<label><input type="checkbox" class="rp-all"> Hele veld</label></div>'+
    (vegas && main.ref==='max_verstappen'?vegasInfo():'')+'</section>';
}
function vegasInfo(){
  return '<aside class="rp-note rp-vegas"><b>Las Vegas · tussen twee doorkomsten</b> '+
    'Verstappen won met 0,639 seconde voorsprong op Norris. In ronde 10 passeerde Russell hem op de Strip. Verstappen spaarde energie in de slipstream en pakte de leiding in bocht 17 terug. De grafiek toont bij beide doorkomsten P1. '+
    'In ronde 28 en 31 wachtte hij met de tegenaanval tot na de streep. '+
    source('https://www.planetf1.com/f1-data/max-verstappen-deployment-f1-2026-las-vegas-grand-prix','Telemetrie')+' · '+
    source('https://www.formula1.com/en/results/2026/races/1300/las-vegas/race-result','Uitslag')+
    '<div class="rp-jump">'+[10,28,31,37,43].map(n=>'<button type="button" data-lap="'+n+'">R'+n+'</button>').join('')+'</div></aside>';
}
function raceTable(items,idx,w,report) {
  return '<div class="rp-scroll"><table class="rp-results"><thead><tr><th>Finish</th><th>Coureur</th><th class="rp-wide">Kwali</th><th>Start</th><th class="rp-wide">Ronden</th><th>Cijfer</th></tr></thead><tbody>'+
    items.map(({row:r,entry:e},i)=>'<tr'+(idx===i?' class="rp-current"':'')+'><td>'+finish(r[4],e)+'</td>'+
      '<td><button type="button" data-select="'+h(e.ref)+'"'+(idx===i?' aria-current="true"':'')+'>'+h(r[0])+'</button><small>'+h(r[1])+(r[2]!=null?' · #'+h(r[2]):'')+'</small></td>'+
      '<td class="rp-wide">'+pos(r[6])+'</td><td>'+(pitLane(report,e.ref)||r[3]===0&&e.start?'Pit':pos(r[3]))+'</td>'+
      '<td class="rp-wide">'+h(distance28(e)??r[5]??'–')+'</td><td>'+ grade(combine(e,w))+measuredLabel(e,w)+'</td></tr>').join('')+
    '</tbody></table></div>';
}

function details(items,idx,times,w,report) {
  const {row:r,entry:e}=items[idx];
  const fields=[['Kwalificatie',pos(r[6])],['Start',pitLane(report,e.ref)?'Pitstraat':grid(r,e)],['Uitslag',finish(r[4],e)],['Ronden',distance28(e)??r[5]??'–']];
  const estimate=e.carN>0&&ok(e.car)&&!e.shared&&e.start&&(e.fieldSize??items.filter(x=>x.entry.finish).length)>1;
  const chance=ok(e.win)?(e.win>0&&e.win<.001?'&lt; 0,1':fmt(e.win*100,1))+'%':'';
  const car=estimate?
    `<p>Zonder rekening te houden met de startplek verwachten we voor een gemiddelde coureur in deze auto P${fmt(e.car,1)}${chance?', met een winstkans van '+chance:''}.</p>
     <p class="rp-muted">Deze aparte schatting gebruikt ${h(e.carN)} andere ${e.carN===1?'GP':'GP’s'} van deze constructeur en vergelijkt alleen met de finishers. Het model kent het exacte potentieel van deze auto op dit circuit niet.</p>`:
    `<p>De aparte schatting zonder startpositie ontbreekt voor deze deelname.</p>`;
  const terms=e.terms24;
  const duel=e.duelMode25==='partial'?'teamduel op ronden vóór de verstoring':e.duelMode25==='tempo'?'teamduel op rondetijden':e.finish28?.length?'teamduel met finishmarge':'teamduel op finishplaatsen';
  const context=['uitslag tegenover de verwachting','tempo tegenover het veld',duel,'opmars']
    .filter((label,i)=>terms?.[i]!=null&&(i!==3||e.control24!==1));
  return `<details class="rp-panel rp-detail">
    <summary>Hoe ontstaat het cijfer?</summary>
    ${e.drive30?drivePanel30(e):""}
    <div class="rp-split">
      <section><h3>Dit telt mee</h3>${breakdown(e,w)}</section>
      <section><h3>Zonder startpositie</h3>${car}</section>
    </div>
    <dl class="rp-facts">${fields.map(([k,v])=>`<div><dt>${k}</dt><dd>${h(v)}</dd></div>`).join('')}</dl>
    ${times.length?`<p class="rp-muted">${times.join(' &nbsp; · &nbsp; ')}</p>`:''}
    ${timing(r)}
    ${e.sparse26?'<p class="rp-muted">Voor het teamduel is de uitslag bekend, maar ontbreken positiewisselingen. De schatting is deels afgeleid uit races die we met dezelfde beperkte gegevens opnieuw hebben beoordeeld.</p>':''}
    ${context.length?`<p class="rp-muted"><b>In de racebeoordeling</b> · ${context.join(' · ')}. ${context.includes('opmars')?'De opmars telt minder zwaar naarmate de coureur langer op kop reed.':''}</p>`:''}
  </details>`;
}
export function renderRace(data,race,entries,ref,modern,custom=null){
  const [year,round,name,date,circuit,rows]=race;
  const items=rows.map((row,i)=>({row:entries[i]?.ref==='fangio'?['Juan Manuel Fangio',...row.slice(1)]:row,entry:entries[i] || {}}));
  const idx=Math.max(0,items.findIndex(v=>v.entry.ref===ref));
  const {row:r,entry:e}=items[idx];
  const report=data.context24?.[year+'-'+round];
  const incidents=(data.incidents||[]).filter(a=>a.year===year && a.round===round);
  const event=incidents.find(a=>a.ref===e.ref);
  const vegas=year===2026&&round===21;
  const [rw,qw]=custom||weights(false);
  const w=[rw,qw,0,0];
  const time=new Date(date+'T00:00:00Z');
  const sessionLabels=r[8]||r[9]?['Q1','Q2','Q3']:['Kwalificatietijd'];
  const times=sessionLabels.map((s,i)=>r[7+i]?s+' '+h(r[7+i]):'').filter(Boolean);
  const drivers=[...new Map(items.map(x=>[x.entry.ref,x.row[0]])).entries()];
  return `<article class="rp-root">
    <div class="rp-head rp-flex"><div>
      <div class="rp-meta">${h(year)} &nbsp; / &nbsp; GP ${pad2(round)}</div><h2>${h(name)}</h2>
      <p>${h(circuit)} · ${h(ok(time.getTime())?time.toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):date)}</p>
    </div>
    <select class="rp-switch" aria-label="Kies een coureur uit deze race">
      <option value="" selected disabled>Wissel coureur</option>
      ${drivers.map(([id,n])=>`<option value="${h(id)}"${id===e.ref?' disabled':''}>${h(n)}</option>`).join('')}
    </select></div>
    ${analyse(items,idx,event,w,report)}
    ${details(items,idx,times,w,report)}
    ${context28(e,items)}
    ${details27(e)}
    ${raceReport(report,e.ref)}
    ${makePlot(items,idx,vegas)}
    <details class="rp-panel rp-detail">
      <summary>Volledige uitslag en beoordelingen</summary>
      <p class="rp-muted">Kies een coureur om het weekend te bekijken. Bij een onvolledige meting staat onder het cijfer welk deel meetelt.</p>
      ${related(items,idx,incidents)}${raceTable(items,idx,w,report)}
      <p class="rp-muted">Uit = uitgevallen · DSQ = gediskwalificeerd · DNS = niet gestart · DNQ = niet gekwalificeerd · NC = niet geklasseerd · EX = uitgesloten.</p>
    </details>
  </article>`;
}

export function initRace(el){
  const picker=el.querySelector('.rp-switch');
  if(picker&&!picker.dataset.ready){
    picker.dataset.ready='true';
    picker.addEventListener('change',()=>{
      const buttons=[...el.querySelectorAll('.rp-results [data-select]')];
      buttons.find(x=>x.dataset.select===picker.value)?.click();
    });
  }
  const root=el.querySelector('.rp-chart');
  if(!root || root.dataset.ready)return;
  root.dataset.ready='true';
  const all=JSON.parse(root.dataset.series);
  const a=all.find(s=>s.id===+root.dataset.main);
  const get=sel=>root.querySelector(sel);
  const box=get('.rp-plot'), range=get('.rp-range'), rival=get('.rp-rival'), field=get('.rp-all');
  const count=+range.max, x=n=>32+((n-1)/Math.max(count-1,1))*(width-45);
  let b, width, y;
  const point=(s,n)=>s?.laps[n-1]>0?s.laps[n-1]:null;
  function paint(){
    const n=+range.value,X=x(n);
    get('.rp-lap').textContent=n;
    get('.rp-a b').textContent=pos(point(a,n));
    get('.rp-b').textContent=b?b.name+' '+pos(point(b,n)):'';
    range.setAttribute('aria-valuetext','Ronde '+n+' · '+a.name+' '+pos(point(a,n))+(b?' · '+b.name+' '+pos(point(b,n)):''));
    get('.rp-probe').innerHTML='<line x1="'+X+'" y1="6" x2="'+X+'" y2="183" stroke="#667487" stroke-dasharray="3 3"/>'+
      [a,b].map((s,i)=>point(s,n)?'<circle cx="'+X+'" cy="'+y(point(s,n))+'" r="4.3" stroke="white" stroke-width="1.5" fill="'+(i?'#da362c':'#00685f')+'"/>':'').join('');
  }
  function draw(){
    b=rival && all.find(s=>s.id===+rival.value);
    width=Math.max(210,box.clientWidth);
    const chosen=[a,b].filter(Boolean);
    const visible=field.checked?all:chosen;
    const max=Math.max(3,...visible.flatMap(s=>s.laps.filter(p=>p>0)));
    y=p=>12+((p-1)/(max-1))*164;
    const ticks=[1],step=Math.max(1,Math.ceil(max/6));
    for(let i=1+step;i<max-1;i+=step)ticks.push(i);
    ticks.push(max);
    const positions=ticks.map(j=>'<path d="M32 '+y(j)+'H'+(width-13)+'" stroke="#e1e6ee"/><text x="0" y="'+(y(j)+4)+'">P'+j+'</text>').join('');
    const inc=width<420?4:8, labels=new Set(Array.from({length:inc+1},(_,i)=>1+Math.round(i*(count-1)/inc)));
    const rounds=[...labels].map(n=>'<text text-anchor="middle" x="'+x(n)+'" y="200">'+n+'</text>').join('');
    const tracks=visible.slice().sort((u,v)=>Number(chosen.includes(u))-Number(chosen.includes(v))).map(s=>{
      let d='',pen=false;
      s.laps.forEach((p,i)=>{
        if(p>0){d+=(pen?'L':'M')+x(i+1).toFixed(1)+' '+y(p).toFixed(1)+(pen?'':'h0.01');pen=true;}
        else pen=false;
      });
      return '<path d="'+d+'" stroke="'+(s===a?'#00685f':s===b?'#da362c':'#c3cad6')+'" stroke-width="'+(chosen.includes(s)?2.4:1)+'" stroke-linecap="round" stroke-linejoin="round" fill="none"'+(s===b?' stroke-dasharray="6 3"':'')+'/>';
    }).join('');
    box.innerHTML='<svg aria-hidden="true" width="100%" height="206" viewBox="0 0 '+width+' 206" fill="#627085" font-size="14">'+positions+rounds+tracks+'<g class="rp-probe"></g></svg>';
    paint();
  }
  const go=n=>{range.value=String(n);paint()};
  range.addEventListener('input',paint);
  rival?.addEventListener('change',draw);
  field.addEventListener('change',draw);
  box.addEventListener('pointermove',ev=>{
    if(ev.pointerType==='mouse' || ev.buttons) go(1+Math.round((ev.clientX-box.getBoundingClientRect().left-32)/(width-45)*(count-1)));
  });
  box.addEventListener('click',ev=>go(1+Math.round((ev.clientX-box.getBoundingClientRect().left-32)/(width-45)*(count-1))));
  root.querySelectorAll('[data-lap]').forEach(btn=>btn.addEventListener('click',()=>{
    if(a.ref==='max_verstappen'&&rival){
      const other=all.find(s=>s.ref===(+btn.dataset.lap>40?'antonelli':'russell'));
      if(other){rival.value=other.id;draw()}
    }
    go(+btn.dataset.lap);
  }));
  draw();
  if(typeof ResizeObserver!=='undefined'){
    const observer=new ResizeObserver(()=>{
      if(!root.isConnected)observer.disconnect();
      else if(width!==Math.max(210,box.clientWidth))draw();
    });
    observer.observe(box);
  }
}
