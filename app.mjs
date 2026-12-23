import {soloPanel,soloHighlights} from './solo.mjs?v=25';
import {peerPanel} from './peers23.mjs?v=25';
import {seasonNotes} from './events23.mjs?v=25';
import {seasonContext} from './context.mjs?v=25';
import {evidencePanel} from './evidence.mjs?v=25';
import {components,weights,group,combine,lists,strongest} from './ranking.mjs?v=25';
import {renderWK,standing} from './wk.mjs?v=25';
import {renderForm} from './form.mjs?v=25';
import {renderRace,initRace} from './race.mjs?v=25';

const $=q=>document.querySelector(q), root=$('#content'),search=$('#quick'), matches=$('#matches');
const fmt=(n,d=0)=>n==null?'—':Number(n).toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const grade=(n,d=2)=>n==null?'—':fmt(n/1000,d);
const h=v=>String(v??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=v=>String(v).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const opt=(v,name,chosen)=>`<option value="${h(v)}"${chosen==v?' selected':''}>${h(name)}</option>`;
const link=(ref,name)=>`<button class="driver" data-driver="${h(ref)}">${h(name||drivers.get(ref)?.name)}</button>`;
const period=d=>d.first===d.last?d.first:`${d.first}–${d.last}`;
const yearOptions=(ys,current)=>ys.map(y=>opt(y,y,current)).join('');
const key=r=>r.year+'-'+r.round;
const rkey=r=>r[0]+'-'+r[1];

const places={British:'Groot-Brittannië',Swiss:'Zwitserland',Belgian:'België',French:'Frankrijk',Italian:'Italië',German:'Duitsland',Spanish:'Spanje',Dutch:'Nederland',Argentine:'Argentinië',Portuguese:'Portugal',Moroccan:'Marokko','United States':'Verenigde Staten','South African':'Zuid-Afrika',Mexican:'Mexico',Austrian:'Oostenrijk',Canadian:'Canada',Brazilian:'Brazilië',Swedish:'Zweden','United States West':'Verenigde Staten West',Japanese:'Japan',European:'Europa',Australian:'Australië',Hungarian:'Hongarije',Luxembourg:'Luxemburg',Malaysian:'Maleisië',Bahrain:'Bahrein',Chinese:'China',Turkish:'Turkije',Korean:'Zuid-Korea',Indian:'India',Russian:'Rusland',Azerbaijan:'Azerbeidzjan',Styrian:'Stiermarken','70th Anniversary':'70-jarig jubileum',Tuscan:'Toscane','Mexico City':'Mexico-Stad','Saudi Arabian':'Saoedi-Arabië'};
const raceLabel=r=>{const name=r[2].replace(' Grand Prix','');return places[name]||name};

const names=['Race','Kwalificatie','Tempo','Controle'];
const modernLabel=m=>m?'Modern':'Alle tijden';
const paths=['goat','alle','seizoenen','prestaties','archief','coureur','methode'];
const baseURL='https://github.com/hound83/f1-goat/blob/main/docs/';
let data,drivers,races,model,entries,driverEntries,allBase,allMod,board,ready=false;
let modern=false, length=5, incidents=true, tab='goat', rowRef='', season=0, gp='', filter='', page=1, yearFilter=0;
let kind='drive',includeShort=false,against='',order='score',custom=null,pending=false;
let lastView=null,selectedGP='',profileReturn='';
let worker,preview,cache={},lastIndex='',pageSize=25;
const fullName=d=>drivers.get(d.ref)?.name||d.name;
const shortName=d=>d.ref==='fangio'?'Fangio':fullName(d).split(' ').slice(1).join(' ')||fullName(d);
const calendar=Array.from({length:77},(_,i)=>2026-i);
const activeWeights=()=>custom||weights(modern);
function url(route,opts={}){
  const u=new URLSearchParams();
  if(modern)u.set('era','modern');
  if(length!==5)u.set('n',length);
  if(!incidents)u.set('incident','0');
  if(custom)u.set('w',custom.join(','));
  if(includeShort&&route==='goat')u.set('kort',1);
  if(route==='prestaties')u.set('type',kind);
  if(['seizoenen','prestaties'].includes(route)&&yearFilter)u.set('jaar',yearFilter);
  if(['coureur','archief'].includes(route)&&opts.ref)u.set('id',opts.ref);
  if(route==='coureur'&&opts.year)u.set('jaar',opts.year);
  if(route==='coureur'&&selectedGP&&races.get(selectedGP)?.[0]===opts.year&&opts.ref===rowRef)u.set('gp',selectedGP);
  if(route==='coureur'&&against)u.set('vs',against);
  if(route==='archief'&&opts.gp)u.set('gp',opts.gp);
  return '#'+route+(u.size?'?'+u:'');
}
function routeState(){
  let [path,q]=location.hash.slice(1).split('?'),p=new URLSearchParams(q);
  tab=paths.includes(path)?path:'goat';
  modern=p.get('era')==='modern';
  length=['5','10','15','0'].includes(p.get('n'))?+p.get('n'):5;
  incidents=p.get('incident')!=='0';includeShort=p.has('kort');
  let w=(p.get('w')||'').split(',').map(Number);
  custom=w.length===4&&w.every(x=>Number.isInteger(x)&&x>=0&&x<=100)&&w[0]+w[1]>0&&w[2]+w[3]===0?w:null;
  kind=Object.hasOwn(kinds,p.get('type'))?p.get('type'):'drive';
  yearFilter=['seizoenen','prestaties'].includes(tab)&&calendar.includes(+p.get('jaar'))?+p.get('jaar'):0;
  rowRef=drivers.has(p.get('id'))?p.get('id'):'';
  against=drivers.has(p.get('vs'))?p.get('vs'):'';
  gp=races.has(p.get('gp'))?p.get('gp'):'2026-21';
  selectedGP=tab==='coureur'&&races.has(p.get('gp'))?p.get('gp'):'';
  season=+p.get('jaar')||races.get(selectedGP)?.[0]||0;

  if(modern&&yearFilter<1982)yearFilter=0;
  if(modern&&((tab==='coureur'&&rowRef&&allMod&&!allMod.byRef.has(rowRef))||(tab==='archief'&&races.get(gp)[0]<1982))){modern=false}
}
function go(hash,top=true,view=null){
  if(hash!==location.hash)history.pushState(view,'',hash);
  filter=view?.filter||'';page=view?.page||1;order=view?.order||'score';routeState();refresh(top);
}
const currentUrl=()=>url(tab,{ref:rowRef,year:season,gp});
function replace(top=false){
  history.replaceState(['goat','alle','seizoenen','prestaties'].includes(tab)?{filter,page,order}:null,'',currentUrl());refresh(top);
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
  const early=loadJSON('start-25.json.gz').catch(()=>null);
  const [snapshot,notes,context24]=await Promise.all([loadJSON('archive.json.gz'),loadJSON('incidenten.json'),loadJSON('context-25.json.gz')]);
  data={...snapshot,incidents:notes,context24};
  drivers=new Map(data.drivers.map(d=>[d.ref,d.ref==='fangio'?{...d,name:'Juan Manuel Fangio'}:d]));
  races=new Map(data.races.map(r=>[rkey(r),r]));
  worker=new Worker(new URL('./worker.mjs?v=25',import.meta.url),{type:'module'});
  worker.onerror=()=>fail(new Error('Het rekenmodel kon niet starten. Gebruik een actuele browser.'));
  worker.onmessage=({data:reply})=>{
    if(reply.error)return fail(new Error(reply.error));
    cache[reply.incidents]=reply.result;pending=false;
    if(model!==preview||!preview||!['goat','alle','seizoenen'].includes(tab)||!incidents)refresh(false);
  };
  routeState();refresh(false);
  const seasons=await early;
  if(seasons&&!cache[true]){
    preview={seasons,entries:[]};
    if(incidents&&['goat','alle','seizoenen'].includes(tab))refresh(false);
  }
}
function refresh(top){
  const available=cache[incidents]||(incidents&&['goat','alle','seizoenen'].includes(tab)?preview:null);
  if(!available){
    root.innerHTML='<section class="waiting"><div class="tag">F1 GOAT &nbsp; / &nbsp; 1950 – 2026</div><h1>De coureursindex</h1><p role="status">De beoordelingen voor alle 867 coureurs worden berekend…</p><progress aria-label="Beoordelingen berekenen"></progress></section>';
    if(!pending){worker.postMessage({data:ready?undefined:data,incidents});pending=true;ready=true}
    return;
  }
  search.disabled=false;
  if(model!==available){
    model=available;
    entries=group(model.entries,key);driverEntries=group(model.entries,e=>e.ref);
    allBase=lists(data,model,{modern:false,n:5});
    allMod=lists(data,model,{modern:true,n:5});
  }
  $('.searchbox').hidden=['goat','alle','seizoenen','prestaties'].includes(tab);
  if(tab==='coureur'&&rowRef&&modern&&!allMod.byRef.has(rowRef)){modern=false}
  board=length===5&&!custom?(modern?allMod:allBase):lists(data,model,{modern,n:length,custom});
  for(const a of document.querySelectorAll('nav a')){
    const name=a.getAttribute('href').slice(1).split('?')[0];a.href=url(name);
    if(tab===name||name==='goat'&&['alle','coureur'].includes(tab))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  if(['goat','alle','seizoenen','prestaties'].includes(tab)){
    profileReturn='';lastIndex=location.hash||'#goat'; lastView={filter,page,order};
  }

  const display=({goat:ranking,alle:ranking,seizoenen:ranking,prestaties:ranking,coureur:profile,archief:archive,methode:method})[tab];
  root.innerHTML=display();
  if(tab==='archief')initRace(root);
  document.title=($('main h1')?.textContent||$('.rp-head h2')?.textContent||'Ranglijst')+' · F1 GOAT';
  if(top)window.scrollTo(0,0);
}
function quickList(){
  const q=normalize(search.value);
  const a=allBase.all.filter(d=>normalize(fullName(d)+' '+d.ref).includes(q)).sort((a,b)=>+normalize(b.name).startsWith(q)-+normalize(a.name).startsWith(q)).slice(0,8);
  matches.innerHTML=a.map(d=>`<button data-driver="${h(d.ref)}"><span>${h(fullName(d))}</span><small>${period(d)}</small></button>`).join('')||'<p>Geen coureur gevonden</p>';
  matches.hidden=!q;
}
search.addEventListener('input',quickList);
search.addEventListener('focus',()=>{if(ready&&!search.disabled)quickList()});
search.addEventListener('keydown',e=>{
  if(e.key==='Escape'){matches.hidden=true;search.blur()}
  if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();const a=matches.querySelector('button');if(a&&!matches.hidden)e.key==='Enter'?a.click():a.focus()}
});
const kinds={drive:'Beste races',quali:'Kwalificaties',weekend:'Hele weekenden',wins:'Overwinningen',weak:'Buiten de top drie teams',pace:'Racetempo',control:'Wedstrijdcontrole'};
const driverModes={score:'Hoogste rating',name:'Achternaam A–Z',wins:'Meeste zeges',starts:'Meeste starts'};

function tabs(){
  const blocked=tab==='coureur'&&!allMod.byRef.has(rowRef);
  return `<div class="switch" role="group" aria-label="Tijdperk"><button data-era="a" aria-pressed="${!modern}">Alle tijden</button><button data-era="m" ${blocked?'disabled title="Geen seizoenen vanaf 1982"':''} aria-pressed="${modern}">Modern <span>v.a. 1982</span></button></div>`;
}
function gear(){
  const w=activeWeights(),changed=custom||!incidents;
  return `<details class="settings"><summary aria-label="Instellingen voor weging en uitval">${changed?'Weging':'Meer'}</summary><div class="prefs">
  <h3>Weging</h3><p>Deze verhouding geldt voor weekenden, seizoenen en loopbanen. De velden mogen samen meer of minder dan 100 zijn.</p>
  <div class="weights">${names.slice(0,2).map((label,i)=>`<label>${label}<input type="number" min="0" max="100" step="1" value="${w[i]}" data-weight="${i}"></label>`).join('')}</div>
  <label class="check"><input type="checkbox" id="inc" ${incidents?'checked':''}> Uitval na een aantoonbare eigen fout meewegen</label>
  <div class="flex"><button data-action="apply" class="primary">Toepassen</button><button data-action="reset" class="btn">Herstellen</button><a href="#methode">Uitleg</a></div>
  <p id="invalid" role="alert"></p></div></details>`;
}
const nSelect=()=>`<select aria-label="Beoordelingsperiode" id="window">${[5,10,15,0].map(n=>opt(n,n?'Beste '+n+' seizoenen':'Hele carrière',length)).join('')}</select>`;
const back=()=>tab==='archief'&&profileReturn?
  `<a href="${h(profileReturn)}" class="back">← Terug naar het profiel</a>`:`<a href="${h(lastIndex||url('goat'))}" class="back">← Terug naar de lijst</a>`;
const horizon=()=>length?'beste '+length+' seizoenen':'hele loopbaan';
const plural=(v,one,many)=>fmt(v)+' '+(v===1?one:many);
const victories=n=>plural(n,'zege','zeges');
const scoreTag=v=>`<span class="grade">${grade(v)}</span>`;
const shortFlag=d=>d.short?'Korte carrière':d.indyOnly?'Alleen Indy':d.neutral?'Startwaarde':d.ok?'GOAT':d.wins<5?victories(d.wins):d.usable.length+' bruikbare jaren';
const doc=(path,caption)=>`<a href="${baseURL+path}">${caption} ↗</a>`;
const countBy=(xs,p)=>xs.filter(p).length;
function parts(d){
  const years=d.selected, w=activeWeights();
  let total=0,race=0,quali=0;
  for(const [i,s] of years.entries()){
    const weight=length?1:Math.min(1,Math.max(1,s.starts,s.nRace,s.nQuali)/Math.max(3,s.calendar*.6));
    const a=s.race==null?0:w[0],b=s.quali==null?0:w[1];
    if(!a&&!b)continue;
    race+=weight*a*(s.race||0)/(a+b);quali+=weight*b*(s.quali||0)/(a+b);total+=weight;
  }
  return {race:race/total,quali:quali/total};
}
function verdict(a,b){
  const x=parts(a),y=parts(b);
  const ahead=grade(a.peak??a.value)===grade(b.peak??b.value);
  const lead=h(shortName(a)),chase=h(shortName(b));
  const r=x.race-y.race,q=x.quali-y.quali;
  if(ahead)return `${lead} en ${chase} hebben afgerond hetzelfde cijfer. Hun plaats volgt uit de onafgeronde score.`;
  if(!activeWeights()[1])return `${lead} haalt een hoger racecijfer. In deze weging telt alleen de race.`;
  if(!activeWeights()[0])return `${lead} scoort hoger in de kwalificatie. In deze weging telt alleen de kwalificatie.`;
  if(r<=0&&q<=0)return `${lead} heeft het hoogste gemiddelde seizoenscijfer. De afzonderlijke race- en kwalificatiecijfers staan elk op hun eigen schaal.`;
  if(q<0)return `${chase} is sterker in de kwalificatie. ${lead} maakt dat verschil in de races meer dan goed.`;
  if(r<0)return `${chase} scoort hoger in de races. De kwalificaties geven ${lead} de doorslag.`;
  return `${lead} scoort hoger dan ${chase} in zowel de races als de kwalificaties. Het grootste deel van de voorsprong komt uit de ${r>=q?'races':'kwalificaties'}.`;
}
const shortView=()=>tab==='goat'&&includeShort;
function controls(){
  const all=tab==='alle',goat=tab==='goat';
  const selector=all?`<select id="sort" aria-label="Volgorde">${Object.entries(driverModes).map(([v,n])=>opt(v,n,order)).join('')}</select>`:goat?'':
    `<select aria-label="Kalenderjaar" id="yr"><option value="0">Alle jaren</option>${yearOptions(calendar.filter(y=>!modern||y>=1982),yearFilter)}</select>`;
  const pick=all||goat?`<div class="scope" role="group" aria-label="Lijst">
    <button data-list="goat" aria-pressed="${goat&&!includeShort}">GOAT</button>
    <button data-list="alle" aria-pressed="${all}">Alle coureurs</button>
    <button data-list="kort" id="short" aria-pressed="${shortView()}">Korte carrières</button>
  </div>`:'';
  return `<div class="tools">${pick}<div class="lookup">
  <input id="filter" type="search" value="${h(filter)}" placeholder="${tab==='prestaties'?'Coureur, GP of trefwoord…':'Zoek een coureur…'}" aria-label="Filter deze lijst" aria-controls="list">
  ${selector}
  ${tab==='prestaties'?`<select aria-label="Categorie" id="kind">${Object.entries(kinds).map(([k,n])=>opt(k,n,kind)).join('')}</select>`:''}</div></div>`;
}
function ranking(){
  const goat=tab==='goat',all=tab==='alle',short=shortView();
  const title=short?'Korte carrières':{goat:'GOAT-lijst',alle:'Alle coureurs',prestaties:'GP-scores',seizoenen:'Beste seizoenen'}[tab];
  const intro=short?'Minimaal vijf zeges en drie of vier bruikbare jaren. De beste drie tellen mee.':
    goat?`Minstens vijf zeges en ${length||5} bruikbare seizoenen.`:
    all?'Alle loopbanen, ook buiten de GOAT-lijst.':
    tab==='seizoenen'?'Kies een jaar of tik op een coureur voor het verhaal achter de score.':kind==='weekend'?'Race en kwalificatie samen, volgens je eigen weging. Alleen complete weekenden tellen mee.':kind==='quali'?'Alleen de kwalificatie telt mee.':kind==='pace'||kind==='control'?'Kies een coureur om de race te bekijken.':'Alleen de race telt. Kies een GP voor het verloop, de simulaties en het verslag.';
  const foot=all?`<p class="footnote">Bij ${board.all.filter(d=>d.neutral).length} coureurs zonder meting tonen we de startwaarde 5,00.</p>`:
    goat?`<p class="footnote">${short?'Deze resultaten staan los van de GOAT-lijst.':length?'Klik op een naam om te zien welke jaren meetellen.':'Alle gemeten jaren tellen mee.'} <a href="#methode">Hoe werkt de rating?</a></p>`:'';
  return `<div class="intro"><div><div class="tag">Formule 1 &nbsp; / &nbsp; ${modern?1982:1950}–2026</div><h1>${title}</h1><p>${intro}</p></div>
    <div class="boardopts">${tabs()}${goat&&!short?nSelect():''}${gear()}</div></div>
    <section class="surface listing">${controls()}<div id="list">${table()}</div></section>${foot}`;
}
function singleCarSeasons(query){
  const found=[];
  for(const year of calendar){
    if(year<(modern?1982:1958)||(yearFilter&&year!==yearFilter))continue;
    for(const t of soloHighlights(data,year)){
      if(t.skipped.length)continue;
      for(const row of t.rows){
        if(!row.held||!normalize(row.name+' '+row.ref+' '+year).includes(query))continue;
        found.push(`<button class="driver solo-link" data-driver="${h(row.ref)}" data-yr="${year}"><span>${year} · ${h(row.name)}</span><span>${h(t.team)} · P${t.rank}</span></button>`);
      }
    }
  }
  if(!found.length)return '';
  return `<details class="duelline"><summary>Wie hield zijn team in zijn eentje op dezelfde plek?</summary>
  <p>Deze rijders behouden de plek van hun team in de top vier als alle andere auto's van dat team wegvallen en de rest doorschuift. Tik op een naam voor de punten en het verschil met de concurrent.</p>
  <p>Alleen complete vergelijkingen vanaf ${modern?1982:1958}, op de 25-puntenschaal. Beide teamgenoten kunnen hierin slagen. De proef staat los van de beoordeling.</p>${found.join('')}</details>`;
}
function table(){
  const goat=tab==='goat',all=tab==='alle',years=tab==='seizoenen',short=shortView();
  let rows=short?board.short:goat?board.goat:all?[...board.all]:strongest(model,modern,years?'seasons':kind,yearFilter,custom);
  if(all&&order!=='score')rows.sort((a,b)=>order==='name'?a.name.split(' ').pop().localeCompare(b.name.split(' ').pop(),'nl'):b[order]-a[order]);
  const query=normalize(filter);
  if(query)rows=rows.filter(d=>query.split(/\s+/).every(term=>normalize(fullName(d)+' '+d.ref+(d.round?' '+races.get(key(d))[2]+' '+raceLabel(races.get(key(d)))+' '+d.year+' '+(races.get(key(d))[4]||'')+(/Brazilian|Paulo/.test(races.get(key(d))[2])?' Interlagos Brazil Brazilië Brasil':'')+' '+(data.context24[key(d)].tags||[]).join(' ') :'')).includes(term)));
  const pages=Math.ceil(rows.length/pageSize);page=Math.max(1,Math.min(pages,page));
  const start=(page-1)*pageSize,visible=rows.slice(start,start+pageSize);
  if(!visible.length)return `<div class="empty" role="status">Geen treffers in deze selectie.
    ${all&&!modern?'':`<button class="driver" data-action="wider">Doorzoek alle coureurs →</button>`}</div>`;
  function row(d){
    const who=h(fullName(d)),ref=h(d.ref),race=d.round?races.get(key(d)):null;
    const att=race?`data-race="${key(d)}" data-ref="${ref}"`:`data-driver="${ref}"${years?` data-yr="${d.year}"`:''}`;
    const note=all?period(d)+' · '+(order==='wins'?victories(d.wins):order==='starts'?d.starts+' starts':shortFlag(d)):
      race?raceLabel(race)+' '+d.year:years?d.year+' · '+victories(d.wins):short?period(d):'';
    const rank=race?fmt(d.rank):d.pos;
    return `<tr ${att} class="${d.neutral?'neutral':''}"><td>${rank}</td>
      <td><button class="driver" ${att}>${who}${note?`<small>${h(note)}</small>`:''}</button></td>
      <td>${scoreTag(d.value)}</td></tr>`;
  }
  const [a,b]=visible;
  const lead=goat&&!short&&b&&!query&&!start?`<details class="duelline"><summary>Waarom staat ${h(shortName(a))} bovenaan?</summary><p>${verdict(a,b)}</p>
    <button class="duellink" data-driver="${h(a.ref)}" data-versus="${h(b.ref)}">Vergelijk de top twee →</button></details>`:'';
  return (years&&!start?singleCarSeasons(query):lead)+`<table class="ranking ${tab}" aria-label="Ranglijst"><thead><tr><th scope="col">#</th>
    <th scope="col">Coureur <span class="matches" aria-live="polite">(${fmt(rows.length)})</span></th><th scope="col">${all?'Loopbaan':'Cijfer'}</th></tr></thead>
    <tbody>${visible.map(row).join('')}</tbody></table>`+
    (pages>1?`<div class="pager"><span aria-live="polite">${fmt(start+1)}–${fmt(start+visible.length)} van ${fmt(rows.length)}</span><button class="btn" data-step="-1" ${page<=1?'disabled':''}>← Vorige</button><button class="btn" data-step="1" ${page>=pages?'disabled':''}>Volgende →</button></div>`:'');
}

function eligibility(d){
  if(d.indyOnly)return 'De Indianapolis 500 heeft een eigen referentiegroep en telt buiten de GOAT-selectie.';
  if(d.neutral)return 'Voor deze coureur ontbreken bruikbare individuele metingen. De 5,00 is uitsluitend een startwaarde.';
  if(d.goat)return `${d.goat}e van ${board.goat.length} · ${modernLabel(modern)} · ${horizon()}`;
  if(d.short)return `Met ${d.usable.length} bruikbare jaren valt ${h(shortName(d))} onder de korte carrières.`;
  return `Buiten de GOAT-lijst. ${d.wins<5?`Met ${victories(d.wins)} haalt deze coureur de grens van vijf niet.`:''} ${d.usable.length<d.need?`Er zijn ${d.usable.length} van de ${d.need} vereiste seizoenen bruikbaar.`:''}`;
}
function contrast(a,b){
  const first=a.peak>=b.peak?a:b, second=first===a?b:a;
  const valid=a.ok&&b.ok;
  const measure=valid?'GOAT-cijfer':'Loopbaancijfer';
  const lines=[[measure,x=>x.neutral?null:valid?x.peak:x.career]];
  if(valid&&length){
    const component=(x,key)=>length===5||length===10||length===15?x.selected.reduce((t,y)=>t+y[key],0)/length:null;
    lines.push(['Race',x=>component(x,'race')],['Kwalificatie',x=>component(x,'quali')]);
  }
  const row=([label,get])=>{
    const xa=get(a),xb=get(b);
    const bar=(val,win)=>`<span class="meter ${win?'win':''}"><i style="width:${(val||0)/100}%"></i></span>`;
    return `<div class="vrow"><b>${grade(xa)}</b>${bar(xa,xa>xb)}<span>${label}</span>${bar(xb,xb>xa)}<b>${grade(xb)}</b></div>`;
  };
  return `<div class="vbox"><div class="vnames"><strong>${h(fullName(a))}</strong><button class="driver" data-driver="${h(b.ref)}">${h(fullName(b))} ↗</button></div>
    ${lines.map(row).join('')}<p>${valid?verdict(first,second):'Minstens één van beiden valt buiten de GOAT-lijst. De vergelijking gebruikt daarom de hele loopbaan binnen het tijdperk.'}</p>
    ${valid&&length?`<details><summary>Welke jaren tellen mee?</summary>${[a,b].map(x=>`<p><b>${h(shortName(x))}</b> &nbsp; ${x.selected.map(y=>y.year).join(' · ')}</p>`).join('')}</details>`:''}</div>`;
}
function compare(d){
  const b=board.byRef.get(against);
  const options=board.all.filter(x=>x.ref!==d.ref).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
  const other=d.goat?board.goat[d.goat===1?1:d.goat-2]:null;
  return `<details class="compare surface" ${b&&b!==d?'open':''}>
    <summary>${b&&b!==d?'Vergelijking met '+h(fullName(b)):'Vergelijk met een andere coureur'}</summary>
    <div class="comparebody"><div class="flex split">
      ${!b&&other?`<button class="duellink" data-compare="${h(other.ref)}">Vergelijk met ${h(fullName(other))} →</button>`:''}
      <select aria-label="Kies een tweede coureur" id="vs"><option value="">${b?'Vergelijking sluiten':'Kies een coureur…'}</option>${options.map(x=>opt(x.ref,fullName(x),against)).join('')}</select>
    </div>${b&&b!==d?contrast(d,b):''}</div></details>`;
}
// The main number on the profile must agree with the list the visitor opened.
function selection(d){
  const short=d.short&&length!==0;
  const whole=!short&&(!d.ok||!length);
  const rows=whole?d.all.filter(y=>y.value!=null&&!y.neutral):short?d.usable.slice(0,3):d.selected;
  const score=whole?d.career:short?board.short.find(v=>v.ref===d.ref)?.value:d.peak;
  return {whole,short,rows,score,label:d.neutral?'Startwaarde':whole?'Loopbaancijfer':short?'Beste drie':'GOAT-cijfer'};
}
function yearReason(d,s,pick){
  if(s.neutral||s.value==null)return 'Geen meting met deze weging';
  if(pick.rows.includes(s))return 'Telt mee';
  if(!s.valid){
    const checks=[[s.starts,Math.ceil(s.calendar*2/3),'starts'],[s.nRace,3,'finishes'],[s.nQuali,3,'kwalificatieduels']];
    return checks.filter(([n,min])=>n<min).map(([n,min,t])=>n+' van minimaal '+min+' '+t).join(' · ')||'Buiten de selectie';
  }
  return `${d.usable.indexOf(s)+1}e op basis van score, alleen de beste ${pick.rows.length} tellen`;
}
function chart(d,yr,pick){
  const chips=pick.rows.slice().sort((a,b)=>a.year-b.year).map(s=>
    `<button type="button" class="yearcol picked" data-year="${s.year}" aria-pressed="${s===yr}">${s.year}</button>`).join('');
  const list=d.all.slice().reverse().map(s=>{
    const counted=pick.rows.includes(s), reason=yearReason(d,s,pick), champ=!s.indy&&standing(d.ref,s.year)?.champion;
    return `<button class="seasonrow ${counted?'picked':''}" data-year="${s.year}" aria-pressed="${s===yr}">
    <b>${s.year}</b><span>${champ?'Wereldkampioen · ':''}${h(reason)}</span><strong>${s.neutral?'—':grade(s.value)}</strong></button>`;
  }).join('');
  return `${chips?`<h2>Deze jaren tellen mee</h2><div class="yearpicks" role="group" aria-label="Meetellende jaren">${chips}</div>`:''}
    <details class="allseasons"><summary>Alle seizoenen bekijken</summary>${list}</details>`;
}
function seasonStory(yr,events,d){
  const rows=events.filter(e=>e.finish&&e.race!=null),sample=rows.filter(e=>e.carN>0&&e.fieldSize>=2);
  const above=countBy(sample,e=>e.pos<(data.context24[key(e)]?.cars[e.ref]?.[5][2]??e.car));
  const shared=new Set(events.filter(e=>e.shared&&e.pos).map(e=>e.round)).size;
  const paired=rows.filter(r=>r.duel!=null&&r.teammate&&r.terms24?.[2]!=null);
  const same=new Set(paired.map(r=>r.teammate));

  const surname=h(shortName(d)), other=same.size===1?h(drivers.get([...same][0])?.name):'de andere rijders van dezelfde constructeur';
  const sentences=[];
  if(yr.neutral)return 'Voor dit jaar ontbreekt een individuele meting.';
  const soloWins=sample.filter(e=>e.pos===1).length;
  if(yr.starts&&yr.wins>0){
    const peers=events.filter(e=>e.start&&!e.shared).map(e=>entries.get(key(e)).filter(o=>o.ref!==e.ref&&o.entrant===e.entrant&&o.start&&!o.shared));
    const onePeer=peers.length===yr.starts&&peers.every(p=>p.length===1&&p[0].ref===peers[0][0].ref);
    const extra=onePeer&&yr.starts>=4?` Teamgenoot ${h(drivers.get(peers[0][0].ref)?.name)} won er ${peers.filter(([r])=>r.pos===1).length}.`:'';
    sentences.push(yr.starts===1?`${surname} won bij de enige start.`:`${surname} won ${yr.wins} van de ${yr.starts} races.${extra}`);
  }
  if(sample.length>=3){
    if(soloWins>=2){
      const ex=sample.reduce((s,e)=>s+(data.context24[key(e)]?.cars[e.ref]?.[5][0]??e.win),0);
      const expected=ex<1?'minder dan één zege':`ongeveer ${fmt(ex,1)} zeges`;
      if(soloWins===yr.wins){
        sentences.push(`Voor een gemiddelde coureur met dezelfde auto en startposities verwacht het model ${expected}${sample.length===yr.starts?'':` in de ${sample.length} individuele finishes`}.`);
      }else sentences.push(`Van de ${sample.length} individuele finishes waren er ${soloWins} overwinningen. Met dezelfde auto en startposities verwacht het model ${expected}.`);
    }else sentences.push(`Bij ${above} van de ${sample.length} vergelijkbare finishes eindigde ${surname} hoger dan verwacht voor de auto.`);
  }
  if(paired.length){
    const wins=paired.filter(r=>r.duel===1).length;
    sentences.push(`${surname} won ${wins} van de ${paired.length} vergelijkbare finishes tegenover ${other}.`);
  }
  if(yr.duels>paired.length)sentences.push(`Bij ${plural(yr.duels-paired.length,'andere gezamenlijke finish','andere gezamenlijke finishes')} is het onderlinge duel buiten de beoordeling gelaten.`);
  if(shared)sentences.push(`Bij ${plural(shared,'GP','GP’s')} met een gedeelde of gewisselde auto is de finish niet individueel beoordeeld.`);
  if(!yr.nRace)sentences.push('Er is geen afzonderlijke finish gemeten. Daardoor is de beoordeling minder zeker.');
  if(yr.race!=null&&yr.quali!=null&&Math.abs(yr.race-yr.quali)>750)sentences.push(yr.race>yr.quali?'De races trokken het cijfer omhoog.':'De kwalificaties trokken het cijfer omhoog.');
  return sentences.join(' ');
}
function racesOf(yr,events){
  const rows=[...group(events,key).values()].map(g=>g.slice().sort((x,y)=>(x.pos??999)-(y.pos??999))[0]);
  const finish=e=>e.shared&&e.pos?'Gedeeld · P'+e.pos:e.finish?'P'+e.pos:!e.start?'Geen start':e.pos?'P'+e.pos+' · uitval':'Uitval';
  const details=rows.map(e=>{
    const [rw,qw]=activeWeights();
    const detail=combine(e,activeWeights())==null?'':e.race==null||!rw?'kwalificatie':e.quali==null||!qw?'race':'';
    const r=races.get(key(e)),att=`data-race="${key(e)}" data-ref="${h(e.ref)}"`;
    return `<button class="raceitem" ${att}><b>${h(raceLabel(r))}${detail?'<small style="display:block;font-size:15px;font-weight:450">Alleen '+detail+'</small>':''}</b><span>${h(finish(e))}</span><strong>${grade(combine(e,activeWeights()))}</strong><i>›</i></button>`;
  }).join('');
  const highlight=rows.filter(e=>e.finish&&e.race!=null).sort((a,b)=>b.race-a.race)[0];
  const projected=highlight&&data.context24[key(highlight)]?.cars[highlight.ref]?.[5][2];
  const explain=projected&&highlight.pos<projected-.5?
   `Een gemiddelde vervanger komt vanaf dezelfde startplek rond P${Math.round(projected)} uit.`:'';
  return `${highlight?`<button class="standout" data-race="${key(highlight)}" data-ref="${h(yr.ref)}"><span><small>Sterkste race van het jaar</small><b>${h(raceLabel(races.get(key(highlight))))} ${yr.year} · P${highlight.pos}</b>${explain}</span><strong>Bekijk de race →</strong></button>`:''}
    <details class="fold"><summary>Alle Grands Prix van ${yr.year}</summary><p>Het weekendcijfer kan bij uitval uitsluitend op de kwalificatie berusten. Kies een GP voor de uitleg.</p>${details}</details>`;
}
function qualifyingContext(event){
  const fact=event.reason25?h(event.reason25):event.incidentApplied?'Een aantoonbare eigen fout leidde tot uitval.':'';
  const raceLink=/^https:\/\//.test(event.source25)?` <a href="${h(event.source25)}" target="_blank" rel="noopener noreferrer">Bron ↗</a>`:'';
  const race=fact?`<div><b>Race</b> · ${fact} ${raceLink}</div>`:'';
  const q=event.qualNote;

  const source=/^https:\/\//.test(event.qualSource)?` <a href="${h(event.qualSource)}" target="_blank" rel="noopener noreferrer">Bron ↗</a>`:'';
  return `<aside class="qa-note"><button class="driver" data-race="${key(event)}" data-ref="${h(event.ref)}">${h(raceLabel(races.get(key(event))))} &nbsp;·&nbsp; Bekijk de GP →</button>
    ${q?'<div><b>Kwalificatie</b> · '+h(q)+source+'</div>':''}${race}</aside>`;
}
function seasonImpact(s){
  const u=s.util;
  if(!u||s.indy||u.n<3)return '';
  const avg=u.expected,max=25*u.n;
  const show=avg>0&&u.fraction!=null&&u.reliability>=.25;

  const difference=u.pts-avg;
  const strong=u.strong==null?'':'<p>Een sterke vervanger bij de beste 10% van het veld komt uit op <b>'+fmt(u.strong,1)+' punten</b>. De werkelijke score ligt daar '+fmt(Math.abs(u.aboveStrong),1)+' punten '+(u.aboveStrong>=0?'boven':'onder')+'.</p>';
  const note='<p>In '+u.n+' beoordeelde races haalde de coureur <b>'+u.pts+' GP-punten</b>. Een gemiddelde vervanger komt uit op '+fmt(avg,1)+'. Het maximum is '+max+'. '+(show&&difference>0?'Van de '+fmt(max-avg,1)+' extra punten die mogelijk waren, pakte de coureur er '+fmt(difference,1)+'.':!show?'Het puntenverschil geeft hier weinig houvast.':'Dat is '+fmt(-difference,1)+' punten onder de verwachting.')+'</p>';
  return '<details class="fold"><summary>Hoe zou een vervanger het doen?</summary>'+note+strong+
    '<p>Elke GP gebruikt dezelfde 25-puntenschaal. Per GP simuleren we 10.000 uitslagen met dezelfde finishers en waar mogelijk dezelfde startposities. Deze vergelijking in punten staat los van de seizoensscore.</p>'+
    '</details>';
}
function sharePanel(ev){
  const duels=[];
  for(const a of ev){
    if(a.mateExpected23==null||a.points23==null)continue;
    const b=entries.get(key(a))?.find(x=>x.ref===a.teammate&&x.entrant===a.entrant);
    if(b?.points23==null)continue;
    duels.push({a,b});
  }
  const lines=[];
  for(const groupRows of group(duels,z=>z.b.ref).values()){
    if(groupRows.length<3)continue;
    const sum=f=>groupRows.reduce((s,z)=>s+f(z),0);
    const a=sum(z=>z.a.points23),b=sum(z=>z.b.points23),x=sum(z=>z.a.expected23),y=sum(z=>z.a.mateExpected23);
    if(a+b<1||x+y<1)continue;
    lines.push('<p>Naast <b>'+h(groupRows[0].b.name)+'</b> haalde '+h(groupRows[0].a.name)+' '+a+' van de '+(a+b)+' GP-punten in '+groupRows.length+' bruikbare duels. Dat is <b>'+fmt(100*a/(a+b),1)+'%</b>. Voor een gemiddelde vervanger naast dezelfde teamgenoot schatten we '+fmt(100*x/(x+y),1)+'%.</p>');
  }
  return lines.length?'<details class="fold"><summary>Welk deel van de teampunten?</summary>'+lines.join('')+
    '<p>Alleen vergelijkbare finishes met informatie over andere teamgenoten. In de proef herberekenen we beide puntentotalen. Bij weinig teampunten kan één resultaat alles veranderen. Dit aandeel levert geen extra punten op.</p></details>':'';
}
function profile(){
  const d=board.byRef.get(rowRef)||board.goat[0]||board.all[0];
  rowRef=d.ref;
  const pick=selection(d);
  const yr=d.all.find(e=>e.year===season)||d.usable[0]||d.all.at(-1);
  season=yr.year;
  const events=driverEntries.get(d.ref),seasonEvents=events.filter(e=>e.year===season&&e.indy===yr.indy);
  const wk=standing(d.ref,season), champ=wk?.champion&&!yr.indy;
  const teams=[...new Set(seasonEvents.map(e=>e.team))].join(' · ');
  const reason=yearReason(d,yr,pick);
  const story=seasonStory(yr,seasonEvents,d);
  const highlight=seasonEvents.find(e=>key(e)===selectedGP);
  const notes=seasonEvents.filter(e=>(e.qualNote||e.reason25||e.incidentApplied)&&e!==highlight).map(qualifyingContext).join('');
  const first=story.match(/^.*?\.(?: Teamgenoot .*?\.)?(?=\s|$)/)?.[0]||story,more=story.slice(first.length).trim();
  const measured=yr.measured25??yr.nRace;
  const evidence=measured>0?`<div class="gain23"><span><strong>${fmt(100*yr.weight25,Number.isInteger(100*yr.weight25)?0:1)}%</strong> bewijskracht voor de raceprestatie<br>${plural(measured,'beoordeelde race','beoordeelde races')} bij ${plural(yr.starts,'start','starts')}</span><div class="track23"><i style="width:${100*yr.weight25}%"></i></div></div>`:'';
  const fault=yr.faults25&&yr.deduction25>0&&activeWeights()[0]?`<p class="warn">${plural(yr.faults25,'uitvalbeurt','uitvalbeurten')} door een eigen fout. De racecomponent daalt met ${fmt(yr.deduction25,3)} punt vóór de omzetting naar een cijfer.</p>`:'';
  const [rw,qw]=activeWeights();
  const explanation=rw===3*qw?'We middelen de onderliggende prestaties per onderdeel en wegen die samen. Daarna krijgt de coureur een cijfer op basis van de vergelijking met alle bruikbare seizoenen.':'Bij je eigen weging middelen we de beschikbare deelcijfers in de gekozen verhouding.';
  const facts=`<details class="fold"><summary>Waarom dit cijfer?</summary>
    ${more?`<p>${more}</p>`:''}
    <div class="metres">${components.slice(0,2).map((k,i)=>`<div><span>${names[i]}</span><b>${grade(yr[k])}</b><div><i style="width:${(yr[k]||0)/100}%"></i></div></div>`).join('')}</div>
    <p>Race en kwalificatie wegen ${rw} op ${qw}. ${explanation}</p>
    <p>De racevergelijking gebruikt de uitslag, het tempo tegenover het veld, het teamduel en de opmars waar die meetbaar zijn. Het teamduel gebruikt vergelijkbare rondetijden of, als die ontbreken, de finishplaatsen.</p>
    ${measured>0?'<p>Meer metingen maken de beoordeling steviger. Bij 24 beoordeelde races staat de bewijskracht op 100%. Dat is de referentie voor een lang seizoen. Er blijft onzekerheid.</p>':''}
    <p>We hebben ${plural(yr.nQuali,'bruikbaar kwalificatieduel','bruikbare kwalificatieduels')}. Externe hinder tijdens de kwalificatie kan een deel van de meting ongeldig maken. De race beoordelen we afzonderlijk.</p>
    ${notes?`<details class="fold"><summary>Welke metingen zijn aangepast?</summary>${notes}</details>`:''}
    <a href="#methode">Lees de methode →</a> · <a target="_blank" rel="noopener noreferrer" href="${h(data.context24[key(seasonEvents[0])].season)}">Seizoensverslag ↗</a></details>`;
  const details=`<details class="fold"><summary>De hele loopbaan</summary>
    <p>${d.starts} starts · ${victories(d.wins)} · ${d.usable.length} bruikbare jaren · ${d.neutral?'startwaarde':'loopbaancijfer'} ${grade(d.career)}.</p>
    ${d.goat&&length?`<p>De ${length} beste jaren in volgorde van score zijn ${d.selected.map(s=>s.year).join(', ')}.</p>`:''}
    ${d.ref==='fangio'?`<p>${doc('fangio.md','Fangio’s races onderzocht in versie 2.1')}</p>`:''}</details>`;
  const wkhtml=renderWK(data,d.ref,season,model.entries);
  return `${back()}<section class="driverhead">
    <div><p class="tag">${period(d)} &nbsp; / &nbsp; ${h(pick.label)}</p><h1>${h(fullName(d))}</h1></div>
    <strong>${grade(pick.score)}</strong>
    <p class="eligible">${eligibility(d)}</p>
    <div class="boardopts">${tabs()}${nSelect()}${gear()}</div></section>
    ${compare(d)}
    <section class="surface pad yearpanel">${chart(d,yr,pick)}
      <div class="spotlight" tabindex="-1">
        <div class="yearhead"><div><div class="tag">${champ?'Wereldkampioen':wk?.pos>0?'WK · P'+wk.pos:'Seizoen'}${yr===d.usable[0]?' &nbsp; / &nbsp; Beste seizoen':''}</div>
          <h2>${season} · ${h(teams)}</h2></div><strong>${yr.neutral?'—':grade(yr.value)}</strong></div>
        <p class="story">${first||'Geen individuele race om te vergelijken.'}</p>
        ${!pick.rows.includes(yr)?`<p class="warn">Dit jaar telt niet mee. ${h(reason)}.</p>`:''}
        ${evidence}${fault}${highlight?qualifyingContext(highlight):''}${facts}${seasonImpact(yr)}
      </div>
      ${seasonNotes(d.ref,season)}
      ${soloPanel(data,d.ref,season)}
      ${peerPanel(model,d.ref,season)}
      ${seasonContext(model,d.ref,season)}
      ${sharePanel(seasonEvents)}
      ${wkhtml?`<details class="fold"><summary>Kampioenschap ${season} en de rol van de teamgenoot</summary>${wkhtml}</details>`:''}
      <details class="fold"><summary>Vorm en autokracht</summary>${renderForm(data,events,d.ref,season,modern)}</details>
      ${racesOf(yr,seasonEvents)}
      ${details}
      ${evidencePanel(model,d.ref,modern,length,custom,d.ok)}
    </section>`;
}
function archive(){
  const r=races.get(gp),y=r[0],rs=data.races.filter(r=>r[0]===y),idx=data.races.indexOf(r);
  const step=(move,t)=>`<button class="btn" ${data.races[idx+move]?`data-race="${rkey(data.races[idx+move])}"`:'disabled'}>${t}</button>`;
  return `${back()}<div class="intro"><div><div class="tag">1.172 races &nbsp; / &nbsp; 1950–2026</div><h1>Racearchief</h1></div></div>
    <div class="racebar"><select id="raceYear" aria-label="Racejaar">${yearOptions(calendar,y)}</select><select id="raceGP" aria-label="Grand Prix">${rs.map(a=>opt(rkey(a),a[1]+' · '+raceLabel(a),gp)).join('')}</select>
    ${step(-1,'← Vorige')}${step(1,'Volgende →')}${gear()}</div>
    ${renderRace(data,[y,r[1],r[2].endsWith(' Grand Prix')?'Grand Prix van '+raceLabel(r):r[2],r[3],r[4],r[5]],entries.get(gp),rowRef,modern,custom)}`;
}

function method(){
  return `${back()}<div class="intro"><div><div class="tag">Methode &nbsp; / &nbsp; 2.5</div><h1>Wat vertelt het cijfer?</h1></div></div>
  <article class="surface pad article">
    <h2>Hoeveel haalt een coureur uit de auto?</h2>
    <p>Een coureur kan ook in de snelste auto uitzonderlijk presteren. Kijk naar de uitslagen van beide rijders, hun onderlinge verschillen en hoe sterk de tegenstanders waren. De race telt standaard voor 75% en de kwalificatie voor 25%.</p>
    <p>Modern laat de seizoenen vóór 1982 weg. Vallen alle jaren van een coureur binnen beide selecties, dan blijven zijn cijfer en zijn beste jaren gelijk. Zijn plaats kan veranderen als er andere coureurs meedoen.</p>
    <h2>Wat meet de racescore?</h2>
    <p>Bij <a href="#prestaties?type=drive">Beste races</a> telt alleen de race. De <a href="#prestaties?type=quali">kwalificaties</a> en <a href="#prestaties?type=weekend">hele weekenden</a> hebben een eigen lijst.</p>
    <p>Het grootste gewicht krijgt de uitslag ten opzichte van de verwachting voor de auto (30). Dan volgen het tempo tegenover het veld (25), de vergelijking met de teamgenoot (15) en de opmars (maximaal 15). Dit zijn onderlinge verhoudingen. Hoe meer ronden iemand aan de leiding rijdt, hoe minder de opmars meetelt. Ook een pitstop kan een positiewisseling verklaren.</p>
    <p>Bij het teamduel vergelijken we de rondetijden op dezelfde ronden. Als dat niet kan, gebruiken we de finishplaatsen. Het tempo tegenover het veld krijgt geen tweede teamvergelijking. Bij een onbruikbaar duel tellen de andere onderdelen relatief zwaarder mee.</p>
    <h2>Wat voegen simulaties toe?</h2>
    <p>Een gemiddelde en een sterke coureur nemen om de beurt dezelfde auto over. De sterke vervanger staat op de grens van de beste 10% van het veld in dat jaar. We simuleren per race 10.000 uitslagen, waar mogelijk vanaf de echte startplek. De verwachte finishplaats helpt om de werkelijke uitslag te beoordelen.</p>
    <p>Dit is een terugblik met de finishers al bekend. De simulatie voorspelt geen uitval, regen of pitstops. De verslagen helpen zulke gebeurtenissen te begrijpen. Zoekwoorden leveren geen punten op. Bij gedocumenteerde uitzonderingen kan een onvergelijkbaar duel vervallen.</p>
    <h2>Van race naar seizoen</h2>
    <p>We middelen de onderliggende prestaties in de bruikbare races. Voor de kwalificatie doen we dat apart. Een klein aantal metingen geeft minder zekerheid, dus het geschatte niveau blijft dan dichter bij het gemiddelde. Drie beoordeelde races geven 65% van de bewijskracht van 24 races, achttien races al 97,5%. Ook bij 100% blijft de uitkomst een schatting.</p>
    <p>De totaalscore krijgt een cijfer op een schaal van 1 tot 10. De plaats tussen de andere prestaties bepaalt hoe hoog dat cijfer is. Bij de standaardweging van 75 op 25 kun je de cijfers voor race en kwalificatie hierdoor niet rechtstreeks middelen. Kies je een andere verhouding, dan berekenen we het gewogen gemiddelde van de deelcijfers. De punten in de simulatie, het aandeel in de teampunten en de proef met één auto zijn aparte vergelijkingen. Er is geen vaste bonus voor een kampioenschap of een lage winkans.</p>
    <div class="doclinks">${doc('methode-25.md','Berekening 2.5')}<a href="https://github.com/hound83/f1-goat/blob/main/research24/bronnen.md">Historische verslagen ↗</a></div>
    <h2>Wie komt op de lijst?</h2>
    <p>Alle <a href="#alle">867 coureurs</a> hebben een profiel. Bij de ${allBase.all.filter(d=>d.neutral).length} profielen zonder meting tonen we een startwaarde van 5,00. Voor de GOAT-lijst vragen we vijf zeges en vijf bruikbare seizoenen. Per seizoen zijn starts in minstens twee derde van de GP’s, drie meetbare finishes en drie gemeten kwalificatieduels nodig. De Indianapolis 500 heeft een eigen referentiegroep en valt buiten de selectie.</p>
    <p>Bij de beste vijf, tien of vijftien seizoenen nemen we het gemiddelde. Ze mogen verspreid liggen. De coureur moet minstens zoveel bruikbare jaren hebben. Hele carrière gebruikt alle gemeten jaren, naar rato van de dekking. Korte carrières met drie of vier bruikbare jaren tonen we apart over de beste drie.</p>
    <h2>Hoe tellen uitval en incidenten mee?</h2>
    <p>Een spin die de rijder opvangt geeft geen aparte aftrek. Bij uitval na een aantoonbare eigen fout volgt een beperkte aftrek op het seizoen. Je kunt deze via Meer uitschakelen. Technische uitval en betwiste botsingen leveren geen straf op. Bij gedocumenteerde teamorders of schade kan een teamduel of finish vervallen.</p><p>Ook een rode vlag door een ander of te weinig brandstof kan een kwalificatieronde verstoren. Bij aantoonbare hinder laten we het getroffen gedeelte weg. Bruikbare eerdere tijden blijven staan. De race wordt onafhankelijk daarvan beoordeeld. De bronnen dekken nog niet elk incident.</p>
    <div class="doclinks">${doc('wk-uitleg.md','WK-simulatie')}
${doc('feiten25.json','Aanvullende bronnen')}${doc('incidenten.json','Bronnen per incident')}
${doc('bronnen.md','Gegevens en licenties')}</div>
    <details class="fold"><summary>Onderzoek uit versie 2.1</summary>
      <p>In Argentinië 1955 deelde niemand de winnende auto met ${link('fangio','Fangio')}. Vijf van de andere zes gefinishte auto’s hadden wel meerdere rijders. Versie 2.0 liet die vijf weg. Nu telt elke auto één keer mee als tegenstander. De rijders van een gedeelde auto krijgen geen individueel finishcijfer als hun bijdrage niet te scheiden is.</p>
      <div class="doclinks">${doc('fangio.md','Fangio per seizoen')}${doc('validatie.md','Uitkomsten 2.1')}${doc('dominantie.md','Analyse van dominante seizoenen')}</div>
    </details>
  </article>`;
}
function changeEra(to){
  if(to&&!modern&&tab==='coureur'&&!allMod.byRef.has(rowRef))return;

  modern=to;
  if(modern&&yearFilter<1982)yearFilter=0;

  if(modern&&against&&!allMod.byRef.has(against))against='';
  if(tab==='coureur'&&modern&&season<1982)season=0;
  page=1;replace();
}
function updateList(top=false){
  $('#list').innerHTML=table();
  lastView={filter,page,order};
  history.replaceState(lastView,'',location.href);
  if(top)$('.tools').scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{
  if(!e.target.closest('.searchbox'))matches.hidden=true;
  const settings=$('.settings');
  if(settings&&!settings.contains(e.target))settings.open=false;
  if(!model||(pending&&model!==preview))return;
  const btn=e.target.closest('a,button,tr[data-race],tr[data-driver]');
  if(!btn||btn.disabled||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
  const attr=btn.dataset;
  if(attr.list){
    includeShort=attr.list==='kort';
    go(url(attr.list==='alle'?'alle':'goat'),false,{filter,page:1,order:'score'});
    return;
  }
  if(attr.driver){
    search.value='';matches.hidden=true;
    if(!allMod.byRef.has(attr.driver)){modern=false}
    if(tab==='alle')length=0;
    if(shortView())length=5;
    against=attr.versus||'';
    go(url('coureur',{ref:attr.driver,year:+attr.yr||0}));return;
  }
  if(attr.compare){against=attr.compare;replace();$('.compare')?.scrollIntoView({block:'nearest'});return}
  if(attr.select){rowRef=attr.select;replace();$('.rp-root')?.scrollIntoView({block:'start'});return}
  if(attr.race){
    if(tab==='coureur')profileReturn=currentUrl();
    if(races.get(attr.race)[0]<1982){modern=false}
    const keep=tab==='archief'&&entries.get(attr.race).some(e=>e.ref===rowRef);
    go(url('archief',{gp:attr.race,ref:attr.ref||(keep?rowRef:'')}));return;
  }
  if(attr.year){selectedGP='';season=+attr.year;replace();const panel=$('.spotlight');panel.focus({preventScroll:true});panel.scrollIntoView({block:'nearest'});return}
  if(attr.era){changeEra(attr.era==='m');return}
  if(attr.step){page+=+attr.step;updateList(true);return}
  if(attr.action==='wider'){modern=false;go(url('alle'),false,{filter,page:1,order:'score'});return}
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
    e.preventDefault();const path=btn.hash.slice(1).split('?')[0];
    if(btn.classList.contains('back'))go(btn.hash,true,lastView);
    else{includeShort=false;if(path==='alle')modern=false;go(url(path))}
  }
});
root.addEventListener('change',e=>{
  const v=e.target.value;
  switch(e.target.id){
    case 'window':length=+v;break;
    case 'sort':order=v;break;
    case 'yr':yearFilter=+v;break;
    case 'kind':kind=v;break;
    case 'vs':against=v;replace();$('.compare')?.scrollIntoView({block:'nearest'});return;
    case 'raceYear':case 'raceGP':{
      const k=e.target.id==='raceYear'?rkey(data.races.find(r=>r[0]===+v)):v;
      if(races.get(k)[0]<1982){modern=false}
      go(url('archief',{gp:k,ref:entries.get(k).some(e=>e.ref===rowRef)?rowRef:''}));return;
    }
    default:return;
  }
  page=1;replace();
});
root.addEventListener('input',e=>{if(e.target.id==='filter'){filter=e.target.value;page=1;updateList()}});
window.addEventListener('popstate',({state})=>{if(drivers){filter=state?.filter||'';page=state?.page||1;order=state?.order||'score';routeState();refresh(true)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){matches.hidden=true;const settings=$('.settings');if(settings)settings.open=false}});
init().catch(fail);
