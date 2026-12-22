import {components,weights,avg,group,combine,lists,strongest} from './ranking.mjs';
import {renderWK,standing} from './wk.mjs';
import {renderForm} from './form.mjs';
import {renderRace,initRace} from './race.mjs';

const $=q=>document.querySelector(q), root=$('#content'),search=$('#quick'), matches=$('#matches');
const fmt=(n,d=0)=>n==null?'—':Number(n).toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const grade=(n,d=2)=>n==null?'—':fmt(n/1000,d);
const h=v=>String(v??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=v=>String(v).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const opt=(v,name,chosen)=>`<option value="${h(v)}"${chosen==v?' selected':''}>${h(name)}</option>`;
const link=(ref,name)=>`<button class="driver" data-driver="${h(ref)}">${h(name||drivers.get(ref)?.name)}</button>`;
const delta=n=>n==null?'—':(n>0?'+':'')+fmt(n);
const period=d=>d.first===d.last?d.first:`${d.first}–${d.last}`;
const yearOptions=(ys,current)=>ys.map(y=>opt(y,y,current)).join('');
const key=r=>r.year+'-'+r.round;
const rkey=r=>r[0]+'-'+r[1];
const raceLabel=r=>r[2].replace(' Grand Prix','');
const names=['Race','Kwalificatie','Tempo','Controle'];
const modernLabel=m=>m?'Modern':'Alle tijden';
const paths=['goat','alle','seizoenen','prestaties','archief','coureur','methode'];
const baseURL='https://github.com/hound83/f1-goat/blob/main/docs/';
let data,drivers,races,model,entries,driverEntries,allBase,allMod,board,ready=false;
let modern=true, length=5, incidents=true, tab='goat', rowRef='', season=0, gp='', filter='', page=1, yearFilter=0;
let kind='drive',includeShort=false,against='',order='score',custom=null,pending=false;
let worker,cache={},lastIndex='',pageSize=25;
const calendar=Array.from({length:77},(_,i)=>2026-i);
const activeWeights=()=>custom||weights(modern);
function url(route,opts={}){
  const u=new URLSearchParams();
  if(!modern)u.set('era','all');
  if(length!==5)u.set('n',length);
  if(!incidents)u.set('incident','0');
  if(custom)u.set('w',custom.join(','));
  if(includeShort)u.set('kort',1);
  if(route==='prestaties')u.set('type',kind);
  if(['seizoenen','prestaties'].includes(route)&&yearFilter)u.set('jaar',yearFilter);
  if(['coureur','archief'].includes(route)&&opts.ref)u.set('id',opts.ref);
  if(route==='coureur'&&opts.year)u.set('jaar',opts.year);
  if(route==='coureur'&&against)u.set('vs',against);
  if(route==='archief'&&opts.gp)u.set('gp',opts.gp);
  return '#'+route+(u.size?'?'+u:'');
}
function routeState(){
  let [path,q]=location.hash.slice(1).split('?'),p=new URLSearchParams(q);
  tab=paths.includes(path)?path:'goat';
  modern=p.get('era')!=='all';
  length=['5','10','15','0'].includes(p.get('n'))?+p.get('n'):5;
  incidents=p.get('incident')!=='0';includeShort=p.has('kort');
  let w=(p.get('w')||'').split(',').map(Number);
  custom=w.length===4&&w.every(x=>Number.isInteger(x)&&x>=0&&x<=100)&&w[0]+w[1]>0&&(modern||w[2]+w[3]===0)?w:null;
  kind=Object.hasOwn(kinds,p.get('type'))?p.get('type'):'drive';
  yearFilter=['seizoenen','prestaties'].includes(tab)&&calendar.includes(+p.get('jaar'))?+p.get('jaar'):0;
  rowRef=drivers.has(p.get('id'))?p.get('id'):'';
  against=drivers.has(p.get('vs'))?p.get('vs'):'';
  gp=races.has(p.get('gp'))?p.get('gp'):'2026-21';
  season=+p.get('jaar')||0;
  if(!modern&&['pace','control'].includes(kind))kind='drive';
  if(modern&&yearFilter<1982)yearFilter=0;
  if(modern&&((tab==='coureur'&&rowRef&&allMod&&!allMod.byRef.has(rowRef))||(tab==='archief'&&races.get(gp)[0]<1982))){modern=false;custom=null}
}
function go(hash,top=true){
  if(hash!==location.hash)history.pushState(null,'',hash);
  filter='';page=1;order='score';routeState();refresh(top);
}
const currentUrl=()=>url(tab,{ref:rowRef,year:season,gp});
function replace(top=false){
  history.replaceState(null,'',currentUrl());refresh(top);
}
function fail(error){
  pending=false;
  root.innerHTML=`<section class="waiting"><h1>Laden onderbroken</h1><p>${h(error.message||error)}</p><a href="">Opnieuw laden</a></section>`;
}
async function loadJSON(file){
  const response=await fetch(file);
  if(!response.ok)throw Error('Archief niet bereikbaar ('+response.status+').');
  if(!file.endsWith('.gz'))return response.json();
  const raw=await response.arrayBuffer();
  if(new Uint8Array(raw)[0]!==31)return JSON.parse(new TextDecoder().decode(raw));
  const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}
async function init(){
  const [snapshot,notes]=await Promise.all([loadJSON('archive.json.gz'),loadJSON('incidenten.json')]);
  data={...snapshot,incidents:notes};
  drivers=new Map(data.drivers.map(d=>[d.ref,d]));
  races=new Map(data.races.map(r=>[rkey(r),r]));
  worker=new Worker(new URL('./worker.mjs',import.meta.url),{type:'module'});
  worker.onerror=()=>fail(new Error('Het rekenmodel kon niet starten. Gebruik een actuele browser.'));
  worker.onmessage=({data:reply})=>{
    if(reply.error)return fail(new Error(reply.error));
    cache[reply.incidents]=reply.result;pending=false;refresh(true);
  };
  routeState();refresh(false);
}
function refresh(top){
  if(!cache[incidents]){
    root.innerHTML='<section class="waiting"><div class="tag">F1 GOAT &nbsp; / &nbsp; 1950 – 2026</div><h1>De coureursindex</h1><p role="status">De beoordelingen voor alle 867 coureurs worden berekend…</p><progress aria-label="Beoordelingen berekenen"></progress></section>';
    if(!pending){worker.postMessage({data:ready?undefined:data,incidents});pending=true;ready=true}
    return;
  }
  search.disabled=false;
  if(model!==cache[incidents]){
    model=cache[incidents];
    entries=group(model.entries,key);driverEntries=group(model.entries,e=>e.ref);
    allBase=lists(data,model,{modern:false,n:5});
    allMod=lists(data,model,{modern:true,n:5});
  }
  if(tab==='coureur'&&rowRef&&modern&&!allMod.byRef.has(rowRef)){modern=false;custom=null}
  board=length===5&&!custom?(modern?allMod:allBase):lists(data,model,{modern,n:length,custom});
  for(const a of document.querySelectorAll('nav a')){
    const name=a.getAttribute('href').slice(1).split('?')[0];a.href=url(name);
    if(tab===name)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  if(['goat','alle','seizoenen','prestaties'].includes(tab))lastIndex=location.hash||'#goat';
  if(!modern&&['pace','control'].includes(kind))kind='drive';
  const display=({goat:ranking,alle:ranking,seizoenen:ranking,prestaties:ranking,coureur:profile,archief:archive,methode:method})[tab];
  root.innerHTML=display();
  if(tab==='archief')initRace(root);
  document.title=($('main h1')?.textContent||$('.rp-head h2')?.textContent||'Ranglijst')+' · F1 GOAT';
  if(top)window.scrollTo(0,0);
}
function quickList(){
  const q=normalize(search.value);
  const a=allBase.all.filter(d=>normalize(d.name+' '+d.ref).includes(q)).sort((a,b)=>+normalize(b.name).startsWith(q)-+normalize(a.name).startsWith(q)).slice(0,8);
  matches.innerHTML=a.map(d=>`<button data-driver="${h(d.ref)}"><span>${h(d.name)}</span><small>${period(d)}</small></button>`).join('')||'<p>Geen coureur gevonden</p>';
  matches.hidden=!q;
}
search.addEventListener('input',quickList);
search.addEventListener('focus',()=>{if(ready&&!search.disabled)quickList()});
search.addEventListener('keydown',e=>{
  if(e.key==='Escape'){matches.hidden=true;search.blur()}
  if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();const a=matches.querySelector('button');if(a&&!matches.hidden)e.key==='Enter'?a.click():a.focus()}
});
const kinds={drive:'Beste GP’s',wins:'Overwinningen',weak:'Buiten de top drie teams',quali:'Kwalificaties',pace:'Racetempo',control:'Wedstrijdcontrole'};
const driverModes={score:'Hoogste rating',name:'Achternaam A–Z',wins:'Meeste zeges',starts:'Meeste starts'};
function tabs(){
  return `<div class="switch" aria-label="Tijdperk"><button data-era="m" ${tab==='coureur'&&!allMod.byRef.has(rowRef)?'disabled':''} aria-pressed="${modern}">Modern <span>1982+</span></button><button data-era="a" aria-pressed="${!modern}">Alle tijden <span>1950+</span></button></div>`;
}
function gear(){
  const w=activeWeights();
  return `<details class="settings"><summary>Instellingen${custom||!incidents?' •':''}</summary><div class="prefs">
  <h3>Beoordeling per seizoen</h3><p>De gewichten worden naar verhouding toegepast. Minstens één van race en kwalificatie moet meetellen.</p>
  <div class="weights">${names.map((label,i)=>!modern&&i>1?'':`<label>${label}<input type="number" min="0" max="100" step="1" value="${w[i]}" data-weight="${i}"></label>`).join('')}</div>
  <label class="check"><input type="checkbox" id="inc" ${incidents?'checked':''}> Eigen uitval en spins meewegen</label>
  <div class="flex"><button data-action="apply" class="primary">Toepassen</button><button data-action="reset" class="btn">Herstellen</button><a href="#methode">Uitleg</a></div>
  <p id="invalid" role="alert"></p></div></details>`;
}
function podium(){
  return `<div class="podium">${board.goat.slice(0,3).map((d,i)=>`<button class="place" data-driver="${h(d.ref)}"><span class="rankmark">0${i+1}</span><span class="who"><b>${h(d.name)}</b><small>${d.wins} zeges · ${d.usable.length} seizoenen bruikbaar</small></span><strong>${grade(d.value)}</strong></button>`).join('')}</div>`;
}
const shortFlag=d=>d.short?'Korte reeks':d.indyOnly?'Alleen Indy':d.neutral?'Startwaarde':d.ok?'GOAT':d.wins<5?d.wins+' '+(d.wins===1?'zege':'zeges'):d.usable.length+' van '+d.need+' jaar';
const gradeCell=v=>`<span class="grade">${grade(v)}</span>`;
function controls(){
  const goat=tab==='goat',all=tab==='alle';
  const filters=goat?`<select aria-label="Beoordelingsperiode" id="window">${[5,10,15,0].map(n=>opt(n,n?'Beste '+n+' seizoenen':'Hele carrière',length)).join('')}</select>`:all?
    `<select id="sort" aria-label="Volgorde">${Object.entries(driverModes).map(([v,n])=>opt(v,n,order)).join('')}</select>`:
    `<select aria-label="Kalenderjaar" id="yr"><option value="0">Alle jaren</option>${yearOptions(calendar.filter(y=>!modern||y>=1982),yearFilter)}</select>`;
  return `<div class="tools">${filters}
  ${tab==='prestaties'?`<select aria-label="Categorie" id="kind">${Object.entries(kinds).filter(([k])=>modern||!['pace','control'].includes(k)).map(([k,n])=>opt(k,n,kind)).join('')}</select>`:''}
  ${goat&&[0,5].includes(length)?`<label class="check"><input type="checkbox" id="short" ${includeShort?'checked':''}> Toon korte carrières</label>`:''}
  <input id="filter" type="search" value="${h(filter)}" placeholder="${tab==='prestaties'?'Coureur of GP…':'Filter op naam…'}" aria-label="Filter deze lijst">
  ${all?'':gear()}</div>`;
}
function ranking(){
  const goat=tab==='goat',all=tab==='alle';
  const title={goat:'GOAT-lijst',alle:'Alle coureurs',prestaties:'GP-scores',seizoenen:'Beste seizoenen'}[tab];
  const intro=goat?`${board.goat.length} coureurs · minimaal 5 GP-zeges en ${length||5} bruikbare seizoenen`:
    all?'867 coureurs · volledige loopbaan · 1950–2026':
    tab==='seizoenen'?'Alle bruikbare seizoenen, ook van coureurs buiten de GOAT-lijst.':'Eén prestatie per coureur en Grand Prix. Kies een regel voor het raceverloop.';
  return `<div class="intro"><div><div class="tag">${all?'Rijdersarchief':'Ranglijsten'} &nbsp; / &nbsp; ${all||!modern?1950:1982}–2026</div><h1>${title}</h1><p>${intro}</p></div>${all?'<a class="btn" href="#methode">Hoe werkt de rating?</a>':tabs()}</div>
    ${goat?podium():''}
    ${all?'<p class="notice">Iedereen heeft een loopbaanrating op dezelfde weging van 65% race en 35% kwalificatie. De kolom GOAT gebruikt de selectie voor alle tijden met vijf seizoenen. Een grijze startwaarde van 5,00 betekent dat een persoonlijke meting ontbreekt.</p>':''}
    <section class="surface">${controls()}<div id="list">${table()}</div></section>
    ${goat?`<p class="footnote">De beste jaren mogen verspreid liggen. De race en kwalificatie komen steeds uit hetzelfde seizoen. <a href="${url('alle')}">Bekijk alle 867 coureurs →</a></p>`:''}`;
}
function table(){
  const goat=tab==='goat',all=tab==='alle',years=tab==='seizoenen';
  let rows=goat?board.goat:all?[...allBase.all]:strongest(model,modern,years?'seasons':kind,yearFilter,custom);
  const full=rows.length;
  if(all&&order!=='score')rows.sort((a,b)=>order==='name'?a.name.split(' ').pop().localeCompare(b.name.split(' ').pop(),'nl'):b[order]-a[order]);
  const query=normalize(filter);
  const hit=d=>normalize(drivers.get(d.ref).name+' '+d.ref+(d.round?' '+races.get(key(d))[2]+' '+d.year:'')).includes(query);
  if(query)rows=rows.filter(hit);
  let pages=Math.ceil(rows.length/pageSize);page=Math.max(1,Math.min(pages,page));
  const start=(page-1)*pageSize,visible=rows.slice(start,start+pageSize);
  const cols=goat?['#','Coureur','Zeges','Jaren','Sterkste jaar','Index','Cijfer']:all?
    ['#','Coureur','Starts','Zeges','GOAT','Index','Cijfer']:years?['#','Coureur','Jaar','Zeges','Race','Kwali','Cijfer']:['#','Coureur','Grand Prix','Start','Finish','Cijfer'];
  function row(d){
    const who=h(drivers.get(d.ref).name),ref=h(d.ref),gpInfo=d.round?races.get(key(d)):null;
    const att=gpInfo?`data-race="${key(d)}" data-ref="${ref}"`:`data-driver="${ref}"${years?` data-yr="${d.year}"`:''}`;
    const label=gpInfo?`${d.year} · ${raceLabel(gpInfo)}`:years?`${d.year} · ${d.starts} starts`:period(d);
    const pos=e=>e>0?'P'+e:'–';
    const extra=goat?`<td>${d.wins}</td><td>${d.selected.length}</td><td>${d.usable[0].year}</td><td>${fmt(d.value)}</td>`:
     all?`<td>${d.starts}</td><td>${d.wins}</td><td>${d.goat?'P'+d.goat:`<small>${shortFlag(d)}</small>`}</td><td>${fmt(d.value)}</td>`:
     years?`<td>${d.year}</td><td>${d.wins}</td><td>${grade(d.race)}</td><td>${grade(d.quali)}</td>`:
     `<td>${h(label)}</td><td>${pos(gpInfo[5][d.idx][3])}</td><td>${pos(d.pos)}</td>`;
    return `<tr ${att} class="${d.neutral?'neutral':''}"><td>${gpInfo?d.rank:d.pos}</td><td><button class="driver" ${att}>${who}</button><small ${gpInfo||years?'class="submob"':''}>${h(label)}${d.neutral?' · Startwaarde':d.indyOnly?' · Indy 500':''}</small></td>${extra}<td>${gradeCell(d.value)}</td></tr>`;
  }
  let short='';
  if(goat&&includeShort&&[5,0].includes(length)){
    const eligible=board.short.filter(hit);
    short=`<section class="short"><h3>Korte carrières · buiten de ranglijst</h3><p>Minimaal vijf zeges en drie of vier bruikbare jaren. Het gemiddelde van de beste drie staat hier zonder korting. De gegevens zijn beperkter.</p><div>${eligible.map(d=>`<button data-driver="${h(d.ref)}">${h(d.name)} <b>${grade(d.value)}</b></button>`).join('')||(modern?'Geen korte carrières in deze selectie. Kies Alle tijden voor Ascari en Rindt.':'Geen resultaten voor deze selectie.')}</div></section>`;
  }
  return short+(visible.length?`<table class="ranking ${years?'years':gpClass()}" aria-label="Ranglijst"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${visible.map(row).join('')}</tbody></table>`:
    `<div class="empty">Geen treffers in deze selectie. ${goat?`<button class="driver" data-action="wider">Doorzoek alle coureurs →</button>`:''}</div>`)+
    `<div class="pager"><span aria-live="polite">${visible.length?`${fmt(start+1)}–${fmt(start+visible.length)} van `:''}${fmt(rows.length)}${query?' · '+fmt(full)+' totaal':''}</span><button class="btn" data-step="-1" ${page<=1?'disabled':''}>← Vorige</button><button class="btn" data-step="1" ${page>=pages?'disabled':''}>Volgende →</button></div>`;
}
function gpClass(){return tab==='prestaties'?'gps':tab}

const back=()=>`<a href="${h(lastIndex||url('goat'))}" class="back">← Terug naar de lijst</a>`;
function eligible(d){
  if(d.indyOnly)return 'De Indianapolis 500 heeft een eigen referentiegroep en telt buiten de GOAT-selectie.';
  if(d.neutral)return 'De beschikbare uitslagen geven onvoldoende informatie over dit individuele niveau. 5,00 is de neutrale startwaarde.';
  if(d.goat)return `P${d.goat} van ${board.goat.length} op de GOAT-lijst. ${length?'De gemarkeerde seizoenen bepalen de score.':'Alle gemeten jaren tellen mee naar rato van de dekking.'}`;
  const nearly=d.short?` De beste drie leveren samen een ${grade(board.short.find(x=>x.ref===d.ref)?.value)} op, zonder extra aftrek voor de lengte van de carrière.`:'';
  return `Buiten de GOAT-lijst. ${d.wins} van minimaal 5 zeges en ${d.usable.length} van minimaal ${d.need} bruikbare seizoenen.${nearly}`;
}
function compare(d){
  let b=board.byRef.get(against);
  const options=board.all.filter(x=>x.ref!==d.ref).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
  const line=(t,fn)=>`<tr><th>${t}</th><td>${fn(d)}</td><td>${fn(b)}</td></tr>`;
  return `<section class="surface pad compare"><div class="flex split"><h2>Vergelijk coureurs</h2><select aria-label="Kies een tweede coureur" id="vs"><option value="">Kies een coureur</option>${options.map(x=>opt(x.ref,x.name,against)).join('')}</select></div>${b&&b!==d?`
    <table><thead><tr><th>${modernLabel(modern)}</th><th>${h(d.name)}</th><th>${link(b.ref)}</th></tr></thead><tbody>
    ${line('GOAT',x=>x.goat?`P${x.goat} · ${grade(x.peak)}`:'—')}${line('Loopbaan',x=>x.neutral?'Startwaarde':grade(x.career))}
    ${line('Beste seizoen',x=>x.usable[0]?`${x.usable[0].year} · ${grade(x.usable[0].value)}`:'—')}
    ${line('Bruikbare jaren',x=>x.usable.length)}${line('Zeges / starts',x=>`${x.wins} / ${x.starts}`)}
    ${line('Teamduels gewonnen',x=>{let total=x.all.reduce((v,s)=>v+s.duels,0);return total?fmt(x.all.reduce((v,s)=>v+s.duelWins,0)*100/total,1)+'%':'—'})}
    ${line('Zonder beste jaar',x=>x.ok&&x.alternative!=null?grade(x.alternative):'—')}
    </tbody></table><p>De teamduels omvatten de hele gekozen periode, tegen alle teamgenoten. Een streepje betekent dat de vergelijking onvoldoende gegevens heeft.</p>`:''}</section>`;
}
function racesOf(yr,events){
  const pos=p=>p>0?'P'+p:'–';
  return `<section class="surface"><h2 class="inset">Grands Prix van ${yr.year}</h2><table class="ranking seasonrace"><thead><tr><th>#</th><th>Grand Prix</th><th>Start</th><th>Finish</th><th>Verwacht</th><th>Race</th><th>Cijfer</th></tr></thead><tbody>
    ${events.map(e=>{
      const r=races.get(key(e)),raw=r[5][e.idx],a=`data-race="${key(e)}" data-ref="${h(e.ref)}"`;
      const finish=e.finish?pos(e.pos):e.status||raw[4]||'—';
      return `<tr ${a}><td>${e.round}</td><td><button class="driver" ${a}>${h(raceLabel(r))}</button><small>${h(e.team)}<span class="submob"> · ${h(finish)}</span></small></td>
      <td>${pos(raw[3])}</td><td>${h(finish)}</td><td>${e.carN&&e.car?'P'+fmt(e.car,1):'—'}</td><td>${grade(e.race)}</td><td>${gradeCell(combine(e,activeWeights()))}</td></tr>`;
    }).join('')}</tbody></table><p class="footnote inset">Verwacht is de geschatte finishpositie van een gemiddelde coureur in deze auto. Kies een GP voor het verloop en de uitslag.</p></section>`;
}
function profile(){
  let d=board.byRef.get(rowRef)||board.goat[0]||board.all[0];
  rowRef=d.ref;
  let yr=d.all.find(e=>e.year===season)||d.usable[0]||d.all.at(-1);
  season=yr.year;
  const events=driverEntries.get(d.ref),seasonEvents=events.filter(e=>e.year===season&&e.indy===yr.indy);
  const usable=d.usable.includes(yr),wk=standing(d.ref,season);
  const teams=[...new Set(seasonEvents.map(e=>e.team))].join(' · ');
  const info=(key,val)=>`<div><small>${key}</small><strong>${val}</strong></div>`;
  const cmp=d.goat?`<details class="stress"><summary>Hoe stabiel is de score?</summary><p>${length?(d.alternative==null?'Er zijn te weinig jaren om het beste te vervangen.':`Met de eerstvolgende bruikbare jaargang in plaats van het beste jaar wordt het ${grade(d.alternative)}.`):'Bij de volledige loopbaan tellen alle jaren met metingen mee.'} ${d.withinSeven!=null?`De beste vijf uit zeven opeenvolgende actieve jaren geven ${grade(d.withinSeven)}.`:''} ${d.previous!=null?`De oude index (v0.4) gaf ${grade(d.previous)} met andere toelatingseisen en gewichten.`:''}</p></details>`:'';
  const checks=[
    [yr.starts,Math.ceil(yr.calendar*2/3),'starts'],[yr.nRace,3,'finishes'],[yr.nQuali,3,'kwalificatieduels'],...(modern?[[yr.nPace,3,'tempometingen']]:[])
  ];
  return `${back()}<div class="intro"><div><div class="tag">Coureursprofiel &nbsp; / &nbsp; ${period(d)}</div><h1>${h(d.name)}</h1></div><div class="flex">${tabs()}${gear()}</div></div>
    <div class="profileTop"><div class="facts">${info('GOAT '+(length?'· beste '+length:'· carrière'),d.goat?grade(d.peak):'—')}${info(d.neutral?'Startwaarde':'Loopbaan',grade(d.career))}${info('Zeges',d.wins)}${info('Starts',d.starts)}${info('Bruikbare jaren',d.usable.length)}</div><p>${eligible(d)}</p>${cmp}</div>
    ${compare(d)}
    <section class="surface pad"><div class="flex split"><h2>Seizoenen</h2><small>Donkerblauw telt mee voor GOAT</small></div>
    <div class="seasonline">${d.all.map(s=>`<button data-year="${s.year}" aria-pressed="${s===yr}" class="${d.ok&&d.selected.includes(s)?'picked':''}"><b>${s.year}</b><span>${s.neutral?'—':grade(s.value)}</span></button>`).join('')}</div>
    <div class="flex split"><div><h2>${season} &nbsp;·&nbsp; ${h(teams)}</h2><p>${yr.starts} starts · ${yr.wins} zeges · ${yr.duelWins} van ${yr.duels} teamduels gewonnen${wk?.champion?' · Wereldkampioen':''}</p></div><span class="big">${yr.neutral?'—':grade(yr.value)}</span></div>
    <div class="metres">${components.map((k,i)=>!modern&&i>1?'':`<div><span>${names[i]}</span><b>${grade(yr[k])}</b><div><i style="width:${(yr[k]||0)/100}%"></i></div></div>`).join('')}</div>
    ${!usable?`<p class="warn">${d.indyOnly?'Alleen Indianapolis.':`Buiten de seizoensselectie. ${checks.filter(([n,min])=>n<min).map(([n,min,t])=>n+' van minimaal '+min+' '+t).join(' · ')||'Geen meting met deze weging.'}`}</p>`:''}
    </section>
    ${renderWK(data,d.ref,season,model.entries)}
    ${renderForm(data,events,d.ref,season,modern)}
    ${racesOf(yr,seasonEvents)}`;
}
function archive(){
  const r=races.get(gp),y=r[0],rs=data.races.filter(r=>r[0]===y),idx=data.races.indexOf(r);
  const step=(move,t)=>`<button class="btn" ${data.races[idx+move]?`data-race="${rkey(data.races[idx+move])}"`:'disabled'}>${t}</button>`;
  return `${back()}<div class="intro"><div><div class="tag">1.172 races &nbsp; / &nbsp; 1950–2026</div><h1>Racearchief</h1></div>${y>=1982?tabs():''}</div>
    <div class="racebar"><select id="raceYear" aria-label="Racejaar">${yearOptions(calendar,y)}</select><select id="raceGP" aria-label="Grand Prix">${rs.map(a=>opt(rkey(a),a[1]+' · '+raceLabel(a),gp)).join('')}</select>
    ${step(-1,'← Vorige')}${step(1,'Volgende →')}${gear()}</div>
    ${renderRace(data,r,entries.get(gp),rowRef,modern,custom)}`;
}
function method(){
  const doc=(path,caption)=>`<a href="${baseURL+path}">${caption} ↗</a>`;
  return `${back()}<div class="intro"><div><div class="tag">Verantwoording &nbsp; / &nbsp; v2.0</div><h1>Hoe werkt de index?</h1></div></div>
   <article class="surface pad article">
    <h2>Een rating voor iedere coureur</h2>
    <p>Alle 867 coureurs staan in het <a href="${url('alle')}">rijdersarchief</a>. Daar vergelijken we steeds volledige loopbanen met de weging voor alle tijden. Een cijfer van 5,00 ligt rond het gemiddelde van de tijdgenoten. De index van 0 tot 10.000 is duizendmaal het cijfer. Bij ${allBase.all.filter(d=>d.neutral).length} coureurs ontbreekt elke bruikbare meting. Zij hebben een gemarkeerde startwaarde.</p>
    <h2>Wie haalt de GOAT-lijst?</h2>
    <p>Minimaal vijf GP-zeges binnen de gekozen periode en vijf bruikbare seizoenen. Een seizoen vereist starts in minstens twee derde van de GP’s, drie bevestigde finishes en drie kwalificatieduels. Modern vraagt ook drie tempometingen. Indianapolis 1950–1960 heeft een aparte beoordeling. Bij drie of vier bruikbare jaren en vijf zeges kun je de beste drie bekijken buiten de ranglijst.</p>
    <p>De beste vijf jaren hoeven niet op elkaar te volgen. Van hoog naar laag tellen ze voor 15%, 25%, 25%, 20% en 15%. Dat beperkt de invloed van één uitschieter. Bij tien of vijftien vereisen we evenveel bruikbare seizoenen en gelden dezelfde gewichten per groep van twee of drie. De volledige loopbaan neemt alle gemeten jaren mee, met minder gewicht voor korte deelnames.</p>
    <h2>Race, kwalificatie en auto</h2>
    <p><b>Alle tijden</b> gebruikt 65% race en 35% kwalificatie. <b>Modern</b> begint in 1982 en gebruikt 55% race, 25% kwalificatie, 12% racetempo en 8% controle. Ontbrekende onderdelen verdelen we over de rest. Bij Instellingen kun je de gewichten zelf veranderen.</p>
    <p>Het model schat de autokracht uit andere GP’s in hetzelfde seizoen, met meer gewicht voor nabije races. Het corrigeert voor de sterkte van de rijders via hun teamgenoten. Voor de racescore telt het resultaat tegenover het veld voor 75% en het directe teamduel voor 25% als er een duel is. Een zege weegt zwaarder dan een plek winst achterin. De WK-titel geeft geen bodemcijfer.</p>
    <p>Uitval door een defect levert geen finishcijfer op. De schakelaar voor eigen uitval telt gedocumenteerde eigen fouten en spins mee. Een botsing alleen is onvoldoende om schuld toe te wijzen. De lijst van beoordeelde incidenten is onvolledig.</p>
    <h2>Wat de cijfers missen</h2>
    <p>Tempo is gebaseerd op de beste reeksen van vijf en tien ronden. Controle volgt positiebehoud en terreinwinst. Teamorders, bandenbeheer, schade en energiebesparing laten zich niet volledig afleiden uit rondetijden. Kleine verschillen tussen rijders blijven onzeker. Per seizoen kun je het WK zonder een van beide rijders bekijken. Die rekenproef verandert de rating niet.</p>
    <div class="doclinks">${doc('model-uitleg.md','Volledige berekening')}${doc('validatie.md','Controles en verschillen met v0.4')}${doc('wk-uitleg.md','WK-simulatie')}${doc('incidenten.json','Bronnen per incident')}${doc('bronnen.md','Gegevens en licenties')}</div>
   </article>`;
}

function changeEra(to){
  if(to&&!modern&&tab==='coureur'&&!allMod.byRef.has(rowRef))return;
  if(modern!==to)custom=null;
  modern=to;
  if(modern&&yearFilter<1982)yearFilter=0;
  if(!modern&&['pace','control'].includes(kind))kind='drive';
  if(modern&&against&&!allMod.byRef.has(against))against='';
  if(tab==='coureur'&&modern&&season<1982)season=0;
  page=1;replace();
}
function updateList(top=false){
  $('#list').innerHTML=table();
  if(top)$('.tools').scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{
  if(!e.target.closest('.searchbox'))matches.hidden=true;
  const settings=$('.settings');
  if(settings&&!settings.contains(e.target))settings.open=false;
  if(!model||pending)return;
  const btn=e.target.closest('a,button,tr[data-race],tr[data-driver]');
  if(!btn||btn.disabled||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
  const attr=btn.dataset;
  if(attr.driver){
    search.value='';matches.hidden=true;
    if(tab==='alle'||!allMod.byRef.has(attr.driver)){modern=false;custom=null}
    against='';
    go(url('coureur',{ref:attr.driver,year:+attr.yr||0}));return;
  }
  if(attr.select){rowRef=attr.select;replace();return}
  if(attr.race){
    if(races.get(attr.race)[0]<1982){modern=false;custom=null}
    const keep=tab==='archief'&&entries.get(attr.race).some(e=>e.ref===rowRef);
    go(url('archief',{gp:attr.race,ref:attr.ref||(keep?rowRef:'')}));return;
  }
  if(attr.year){season=+attr.year;replace();return}
  if(attr.era){changeEra(attr.era==='m');return}
  if(attr.step){page+=+attr.step;updateList(true);return}
  if(attr.action==='wider'){const old=filter;go(url('alle'));filter=old;$('#filter').value=filter;updateList();return}
  if(attr.action==='apply'||attr.action==='reset'){
    const w=[0,0,0,0];
    for(const input of document.querySelectorAll('[data-weight]'))w[+input.dataset.weight]=input.valueAsNumber;
    if(attr.action==='apply'&&(w.some(n=>!Number.isInteger(n)||n<0||n>100)||!w[0]&&!w[1])){
      $('#invalid').textContent='Kies gehele getallen van 0 tot 100 en geef race of kwalificatie een gewicht.';return;
    }
    custom=attr.action==='reset'||w.join()===weights(modern).join()?null:w;
    incidents=attr.action==='reset'||$('#inc').checked;page=1;replace();return;
  }
  if(btn.tagName==='A'&&btn.hash&&paths.includes(btn.hash.slice(1).split('?')[0])){
    e.preventDefault();go(btn.classList.contains('back')?btn.hash:url(btn.hash.slice(1).split('?')[0]));
  }
});
root.addEventListener('change',e=>{
  const v=e.target.value;
  switch(e.target.id){
    case 'window':length=+v;break;
    case 'short':includeShort=e.target.checked;break;
    case 'sort':order=v;break;
    case 'yr':yearFilter=+v;break;
    case 'kind':kind=v;break;
    case 'vs':against=v;break;
    case 'raceYear':case 'raceGP':{
      const k=e.target.id==='raceYear'?rkey(data.races.find(r=>r[0]===+v)):v;
      if(races.get(k)[0]<1982){modern=false;custom=null}
      go(url('archief',{gp:k,ref:entries.get(k).some(e=>e.ref===rowRef)?rowRef:''}));return;
    }
    default:return;
  }
  page=1;replace();
});
root.addEventListener('input',e=>{if(e.target.id==='filter'){filter=e.target.value;page=1;updateList()}});
window.addEventListener('popstate',()=>{if(drivers){filter='';page=1;order='score';routeState();refresh(true)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){matches.hidden=true;const settings=$('.settings');if(settings)settings.open=false}});
init().catch(fail);

