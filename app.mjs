import {summary28} from './context28.mjs?v=30';
import {support27} from './insight27.mjs?v=30';
import {soloPanel,soloHighlights} from './solo.mjs?v=30';
import {peerPanel} from './peers30.mjs?v=30';
import {seasonNotes} from './events23.mjs?v=30';
import {seasonContext} from './context.mjs?v=30';
import {evidencePanel,seasonSensitivity26} from './evidence.mjs?v=30';
import {components,weights,group,combine,lists,strongest} from './ranking.mjs?v=30';
import {renderWK,standing} from './wk.mjs?v=30';
import {renderForm} from './form.mjs?v=30';
import {renderRace,initRace} from './race.mjs?v=30';

import {season29,race29,format29} from './scale30.mjs?v=30';
import {titles29} from './titles29.mjs?v=30';
import {pageTools,positionForSize} from './pages29.mjs?v=30';

const $=q=>document.querySelector(q), root=$('#content'),search=$('#quick'), matches=$('#matches');
const fmt=(n,d=0)=>n==null?'—':Number(n).toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const grade=(n,s)=>format29(season29(n,s));
const gpGrade=n=>format29(race29(n));
const titleYears=ref=>titles29(ref).filter(year=>!modern||year>=1982);
const titlesNote=ref=>{
  const years=titleYears(ref);
  return years.length?years.length+'× wereldkampioen · '+years.join(', '):'Geen wereldtitels';
};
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
const labs=['analyse','netwerk','toets','simulator'];
let stopLab=null,refreshId=0;
const paths=['goat','alle','seizoenen','prestaties','archief','coureur','methode',...labs];
const baseURL='https://github.com/hound83/f1-goat/blob/main/docs/';
let data,drivers,races,model,entries,driverEntries,allBase,allMod,board,ready=false;
let modern=false, length=5, incidents=true, tab='goat', rowRef='', season=0, gp='', filter='', page=1, yearFilter=0;
let kind='drive',includeShort=false,against='',order='score',custom=null,pending=false;
let lastView=null,selectedGP='',profileReturn='';
let worker,preview,cache={},lastIndex='',pageSize=100;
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
  filter=view?.filter||'';page=view?.page||1;pageSize=view?.pageSize??pageSize;order=view?.order||'score';routeState();refresh(top);
}
const currentUrl=()=>url(tab,{ref:rowRef,year:season,gp});
function replace(top=false){
  history.replaceState(['goat','alle','seizoenen','prestaties'].includes(tab)?{filter,page,order,pageSize}:null,'',currentUrl());refresh(top);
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
  const early=loadJSON('start-30.json.gz').catch(()=>null);
  const [snapshot,notes,context24]=await Promise.all([loadJSON('archive-27.json.gz'),loadJSON('incidenten.json'),loadJSON('context-27.json.gz')]);
  data={...snapshot,incidents:notes,context24};
  drivers=new Map(data.drivers.map(d=>[d.ref,d.ref==='fangio'?{...d,name:'Juan Manuel Fangio'}:d]));
  races=new Map(data.races.map(r=>[rkey(r),r]));
  worker=new Worker(new URL('./worker.mjs?v=30',import.meta.url),{type:'module'});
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
  const revision=++refreshId;
  if(stopLab){stopLab();stopLab=null}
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
    if(tab===name||name==='goat'&&['alle','coureur'].includes(tab)||name==='analyse'&&labs.includes(tab))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  if(['goat','alle','seizoenen','prestaties'].includes(tab)){
    profileReturn='';lastIndex=location.hash||'#goat'; lastView={filter,page,order,pageSize};
  }

  if(labs.includes(tab)){
    root.innerHTML='<section class="waiting" role="status">Analyse laden…</section>';
    if(top)window.scrollTo(0,0);
    import('./lab30.mjs?v=30').then(({mountLab})=>{
      if(revision===refreshId)stopLab=mountLab(root,{model,data,loadJSON,tab,ref:rowRef,year:season,incidents});
    }).catch(err=>{if(revision===refreshId)fail(err)});
    return;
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
const driverModes={score:'Hoogste rating',name:'Achternaam A–Z',wins:'Meeste zeges',starts:'Meeste starts',titles:'Meeste wereldtitels'};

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
const scoreTag=d=>`<span class="grade">${d.round?gpGrade(d.value):grade(d.value,d)}</span>`;
const shortFlag=d=>d.short?'Korte carrière':d.indyOnly?'Alleen Indy':d.neutral?'Startwaarde':d.ok?(d.goat<=50?'GOAT · P'+d.goat:'Buiten top 50'):d.wins<5?victories(d.wins):d.usable.length+' bruikbare jaren';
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
  if(r<=0&&q<=0)return `${lead} heeft het hoogste gemiddelde seizoenscijfer. De weging geldt vóór het omrekenen naar rapportcijfers.`;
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
  const title=short?'Korte carrières':{goat:'GOAT · Top 50',alle:'Alle coureurs',prestaties:'GP-scores',seizoenen:'Beste seizoenen'}[tab];
  const intro=short?'Minimaal vijf zeges en drie of vier bruikbare jaren. De beste drie tellen mee.':
    goat?`Minstens vijf zeges en ${length||5} bruikbare seizoenen. Titels tellen niet mee voor het cijfer.`:
    all?'Alle loopbanen, ook buiten de GOAT-lijst.':
    tab==='seizoenen'?'Kies een jaar of tik op een coureur voor het verhaal achter de score.':kind==='weekend'?'Race en kwalificatie samen, volgens je eigen weging. Alleen complete weekenden tellen mee.':kind==='quali'?'Alleen de kwalificatie telt mee.':kind==='pace'||kind==='control'?'Kies een coureur om de race te bekijken.':'Alleen de race telt. Kies een GP voor het verloop, de simulaties en het verslag.';
  const foot=all?`<p class="footnote">Bij ${board.all.filter(d=>d.neutral).length} coureurs zonder meting tonen we de startwaarde 5,00.</p>`:
    goat?`<p class="footnote">${short?'Deze resultaten staan los van de GOAT-lijst.':length?'Klik op een naam om te zien welke jaren meetellen.':'Alle gemeten jaren tellen mee.'} <a href="#methode">Hoe werkt de rating?</a></p>`:'';
  return `<div class="intro"><div><div class="tag">Formule 1 &nbsp; / &nbsp; ${modern?1982:1950}–2026</div><h1>${title}</h1><p>${intro}</p><a class="footnote" href="#methode">Hoe werkt het cijfer?</a> <span class="footnote"> · </span> <a class="footnote" href="#simulator">Simuleer een seizoen →</a></div>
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
  let rows=short?board.short:goat?board.goat.slice(0,50):all?[...board.all]:strongest(model,modern,years?'seasons':kind,yearFilter,custom);
  if(all&&order!=='score')rows.sort((a,b)=>order==='name'?a.name.split(' ').pop().localeCompare(b.name.split(' ').pop(),'nl'):order==='titles'?titleYears(b.ref).length-titleYears(a.ref).length||a.pos-b.pos:b[order]-a[order]);
  const query=normalize(filter);
  if(query)rows=rows.filter(d=>query.split(/\s+/).every(term=>normalize(fullName(d)+' '+d.ref+(years?' '+d.year:'')+(d.round?' '+races.get(key(d))[2]+' '+raceLabel(races.get(key(d)))+' '+d.year+' '+(races.get(key(d))[4]||'')+(/Brazilian|Paulo/.test(races.get(key(d))[2])?' Interlagos Brazil Brazilië Brasil':'')+' '+(data.context24[key(d)].tags||[]).join(' ') :'')).includes(term)));
  const size=pageSize===0?(rows.length<=1500?Math.max(1,rows.length):100):pageSize;
  const pages=Math.ceil(rows.length/size);page=Math.max(1,Math.min(pages,page));
  const start=(page-1)*size,visible=rows.slice(start,start+size);
  const pager=at=>pageTools({at,total:rows.length,start,end:start+visible.length,page,pages,size,unlimited:pageSize===0});
  if(!visible.length)return `<div class="empty" role="status">Geen treffers in deze selectie.
    ${all&&!modern?'':`<button class="driver" data-action="wider">Doorzoek alle coureurs →</button>`}</div>`;
  function row(d,i){
    const who=h(fullName(d)),ref=h(d.ref),race=d.round?races.get(key(d)):null;
    const att=race?`data-race="${key(d)}" data-ref="${ref}"`:`data-driver="${ref}"${years?` data-yr="${d.year}"`:''}`;
    const note=all?period(d)+' · '+(order==='wins'?victories(d.wins):order==='starts'?d.starts+' starts':shortFlag(d)):
      race?raceLabel(race)+' '+d.year:years?d.year+(titleYears(d.ref).includes(d.year)?' · Wereldkampioen':'')+' · '+victories(d.wins):short?period(d):'';
    const rank=race?fmt(d.rank):d.pos;
    return `<tr ${att} data-line="${start+i+1}" class="${d.neutral?'neutral':''}"><td>${rank}</td>
      <td><button class="driver" ${att}>${who}${note?`<small>${h(note)}</small>`:''}</button></td>
      ${goat||all?`<td class="wc"><span title="${h(titlesNote(d.ref))}" aria-label="${h(titlesNote(d.ref))}">${titleYears(d.ref).length||'–'}</span></td>`:''}
      <td>${scoreTag(d)}</td></tr>`;
  }
  const [a,b]=visible;
  const lead=goat&&!short&&b&&!query&&!start?`<details class="duelline"><summary>Waarom staat ${h(shortName(a))} bovenaan?</summary><p>${verdict(a,b)}</p>
    <button class="duellink" data-driver="${h(a.ref)}" data-versus="${h(b.ref)}">Vergelijk de top twee →</button></details>`:'';
  return (years&&!start?singleCarSeasons(query):lead)+pager("top")+`<table class="ranking ${tab}" aria-label="Ranglijst"><thead><tr><th scope="col">#</th>
    <th scope="col">Coureur <span class="matches" aria-live="polite">(${fmt(rows.length)})</span></th>${goat||all?'<th scope="col" class="wc">Titels</th>':''}<th scope="col">${all?'Loopbaan':'Cijfer'}</th></tr></thead>
    <tbody>${visible.map(row).join('')}</tbody></table>`+
    pager('bottom');
}

function eligibility(d){
  if(d.indyOnly)return 'De Indianapolis 500 heeft een eigen referentiegroep en telt buiten de GOAT-selectie.';
  if(d.neutral)return 'Voor deze coureur ontbreken bruikbare individuele metingen. De 5,00 is uitsluitend een startwaarde.';
  if(d.goat>50)return `Voldoet aan de eisen, valt buiten de top 50 · ${modernLabel(modern)} · ${horizon()}`;
  if(d.goat)return `${d.goat}e van ${Math.min(50,board.goat.length)} · ${modernLabel(modern)} · ${horizon()}`;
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
    const bar=(val,win)=>`<span class="meter ${win?'win':''}"><i style="width:${(season29(val)||0)/100}%"></i></span>`;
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
    <b>${s.year}</b><span>${champ?'Wereldkampioen · ':''}${h(reason)}</span><strong>${s.neutral?'—':grade(s.value,s)}</strong></button>`;
  }).join('');
  return `${chips?`<h2>Deze jaren tellen mee</h2><div class="yearpicks" role="group" aria-label="Meetellende jaren">${chips}</div>`:''}
    <details class="allseasons"><summary>Alle seizoenen bekijken</summary>${list}</details>`;
}
function seasonStory(yr,events,d){
  const rows=events.filter(e=>e.finish&&e.race!=null),sample=rows.filter(e=>e.carN>0&&e.fieldSize>=2);
  const above=countBy(sample,e=>e.pos<(data.context24[key(e)]?.cars[e.ref]?.[5][2]??e.car));
  const shared=new Set(events.filter(e=>e.shared&&e.pos).map(e=>e.round)).size;
  const paired=rows.filter(r=>r.duel!=null&&r.teammate&&r.terms24?.[2]!=null&&!r.partial26);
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

  if(shared)sentences.push(`Bij ${plural(shared,'GP','GP’s')} met een gedeelde of gewisselde auto is de finish niet individueel beoordeeld.`);
  if(!yr.nRace)sentences.push('Er is geen afzonderlijke finish gemeten. Daardoor is de beoordeling minder zeker.');
  if(yr.race!=null&&yr.quali!=null&&Math.abs(yr.race-yr.quali)>750)sentences.push(yr.race>yr.quali?'De races trokken het cijfer omhoog.':'De kwalificaties trokken het cijfer omhoog.');
  return sentences.join(' ');
}
function racesOf(yr,events){
  const rows=[...group(events,key).values()].map(g=>g.slice().sort((x,y)=>(x.pos??999)-(y.pos??999))[0]);
  const finish=e=>e.shared&&e.pos?'Gedeeld · P'+e.pos:e.finish?'P'+e.pos:e.tookPart28&&!e.start?'Niet toegelaten':e.status==='D'||e.tookPart28&&e.status==='E'?'Uitgesloten':!e.start?'Geen start':e.pos?'P'+e.pos+' · uitval':'Uitval';
  const details=rows.map(e=>{
    const [rw,qw]=activeWeights();
    const detail=combine(e,activeWeights())==null?'':e.race==null||!rw?'kwalificatie':e.quali==null||!qw?'race':'';
    const r=races.get(key(e)),att=`data-race="${key(e)}" data-ref="${h(e.ref)}"`;
    return `<button class="raceitem" ${att}><b>${h(raceLabel(r))}${detail?'<small style="display:block;font-size:15px;font-weight:450">Alleen '+detail+'</small>':''}</b><span>${h(finish(e))}</span><strong>${gpGrade(combine(e,activeWeights()))}</strong><i>›</i></button>`;
  }).join('');
  const highlight=rows.filter(e=>e.finish&&e.race!=null).sort((a,b)=>b.race-a.race)[0];
  const projected=highlight&&data.context24[key(highlight)]?.cars[highlight.ref]?.[5][2];
  const explain=projected&&highlight.pos<projected-.5?
   `Een gemiddelde vervanger komt vanaf dezelfde startplek rond P${Math.round(projected)} uit.`:'';
  return `${highlight?`<button class="standout" data-race="${key(highlight)}" data-ref="${h(yr.ref)}"><span><small>Sterkste race van het jaar</small><b>${h(raceLabel(races.get(key(highlight))))} ${yr.year} · P${highlight.pos}</b>${explain}</span><strong>Bekijk de race →</strong></button>`:''}
    <details class="fold"><summary>Alle Grands Prix van ${yr.year}</summary><p>Het weekendcijfer kan bij uitval uitsluitend op de kwalificatie berusten. Kies een GP voor de uitleg.</p>${details}</details>`;
}
function qualifyingContext(event){
  const fact=event.reason25?h(event.reason25):event.incidentApplied?'Een aantoonbare eigen fout leidde tot uitval.':
    event.excluded23?'De finish is niet goed vergelijkbaar.':event.duelBlocked?'Het teamduel vervalt.':event.start&&event.race==null?'Er is geen bruikbare finish.':'';
  const raceLink=/^https:\/\//.test(event.source25)?` <a href="${h(event.source25)}" target="_blank" rel="noopener noreferrer">Bron ↗</a>`:'';
  const race=fact?`<div><b>Race</b> · ${fact} ${raceLink}</div>`:'';
  const q=event.qualNote;

  const source=/^https:\/\//.test(event.qualSource)?` <a href="${h(event.qualSource)}" target="_blank" rel="noopener noreferrer">Bron ↗</a>`:'';
  return `<aside class="qa-note"><button class="driver" data-race="${key(event)}" data-ref="${h(event.ref)}">${h(raceLabel(races.get(key(event))))} &nbsp;·&nbsp; Bekijk de GP →</button>
    ${q?'<div><b>Kwalificatie</b> · '+h(q)+source+'</div>':''}${race}${partialInfo(event)}</aside>`;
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
let seasonRanks;
function rankForSeason(yr){
  if(!yr.valid||yr.value==null)return null;
  const setting=[modern,...activeWeights()].join('/');
  if(seasonRanks?.model!==model||seasonRanks.setting!==setting){
    const rows=strongest(model,modern,'seasons',0,custom);
    seasonRanks={model,setting,values:new Map(rows.map(o=>[o.year+'/'+o.ref,o.pos]))};
  }
  return seasonRanks.values.get(yr.year+'/'+yr.ref)??null;
}
function teamName(events,getRef){
  const mates=new Set(events.map(getRef).filter(Boolean));
  if(mates.size===1&&drivers.has([...mates][0]))return h(drivers.get([...mates][0]).name);
  return mates.size>1?'de teamgenoten':'de teamgenoot';
}
function seasonOverview(yr,events,rank,range){
  const finished=events.filter(e=>e.duel!=null&&e.terms24?.[2]!=null&&e.finish&&!e.partial26);
  const timed=events.filter(e=>Number.isFinite(e.gap26));
  const gap=timed.length?timed.reduce((sum,e)=>sum+e.gap26,0)/timed.length:null;
  const mate=teamName(finished,e=>e.teammate);
  const other=teamName(timed,e=>e.partial26?.mate||e.teammate);
  const duelCount=finished.length;
  const result=finished.filter(e=>e.duel===1).length;
  const line=(value,text)=>`<li><strong>${value}</strong><span>${text}</span></li>`;
  const delta=gap==null?'—':Math.abs(gap)<.005?'≈ 0%':fmt(Math.abs(gap),2)+'%';
  const rhythm=gap==null?'Geen vergelijkbare rondetijden':
    Math.abs(gap)<.005?`vrijwel even snel als ${other}`:
    `gemiddeld ${gap>0?'sneller':'langzamer'} dan ${other}`;
  const low=range?.lo,high=range?.hi;
  const span=low===high?fmt(low):fmt(low)+'–'+fmt(high);
  return `<ul class="season-facts" aria-label="Seizoen in het kort">
    ${line(yr.starts?yr.wins+' van '+yr.starts:'—',yr.starts?'races gewonnen':'Geen starts geregistreerd')}
    ${line(duelCount?result+' van '+duelCount:'—',duelCount?`${duelCount===1?'finishduel':'finishduels'} gewonnen van ${mate}`:'Geen vergelijkbare finishes')}
    ${line(delta,rhythm)}
    ${line(yr.starts?yr.nRace+' van '+yr.starts:'—',yr.nRace===1?'race beoordeeld':'races beoordeeld')}
    ${line(rank&&range?'P'+span:'—',rank&&range?'als één weekend wegvalt':rank?'Te weinig gegevens voor deze vergelijking':'Buiten het seizoensklassement')}
  </ul>`;
}
function partialInfo(e){
  const p=e.partial26;
  if(!p)return '';
  const src=/^https:\/\//.test(p.source)?` <a href="${h(p.source)}" target="_blank" rel="noopener noreferrer">Bron ↗</a>`:'';
  const against=drivers.get(p.mate)?.name||'de teamgenoot';
  return `<div><b>Vóór de verstoring</b> · ${e.reason25===p.reason?'':h(p.reason||'')} Voor de vergelijking met ${h(against)} hebben we ${p.n} gezamenlijke ronden tot en met ronde ${p.last}. ${e.duelMode25==='partial'?'Die tellen mee voor het teamduel.':'Dit is aanvullende informatie en geeft geen extra racecijfer.'}${src}</div>`;
}
function selectionEffects(events,highlight){
  const affected=events.filter(e=>e.qualNote||e.reason25||e.incidentApplied||e.partial26||e.duelBlocked||e.excluded23);
  const omitted=events.filter(e=>e.start&&e.race==null&&!affected.includes(e));
  const rows=[];
  for(const [label,filter] of [
    ['Gedeelde of gewisselde auto',e=>e.shared],
    ['Geen bevestigde individuele finish',e=>!e.shared&&!e.finish],
    ['Onvoldoende gegevens',e=>!e.shared&&e.finish]
  ]){
    const places=[...new Set(omitted.filter(filter).map(e=>h(raceLabel(races.get(key(e))))))];
    if(places.length)rows.push(`<p><b>${label}</b> · ${places.join(', ')}.</p>`);
  }
  const missed=events.filter(e=>e.start&&e.quali==null&&!e.qualNote);
  if(missed.length)rows.push(`<p><b>Geen meetbare kwalificatie</b> · ${[...new Set(missed.map(e=>h(raceLabel(races.get(key(e))))))].join(', ')}.</p>`);
  const notes=affected.filter(e=>e!==highlight).map(qualifyingContext).join('');
  return rows.join('')+notes||`<p>${highlight&&affected.includes(highlight)?'Geen andere geregistreerde beperkingen.':'Geen geregistreerde beperkingen voor deze deelnames.'}</p>`;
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
  const measured=yr.measured25??yr.nRace;
  const [rw,qw]=activeWeights();
  const formEvents=custom?events.map(e=>({...e,score:combine(e,custom)})):events;
  const rank=rankForSeason(yr);
  const range=rank?seasonSensitivity26(model,yr,activeWeights(),modern):null;
  const rankLabel=rank?`${fmt(rank)}e ${modern?'sinds 1982':'aller tijden'}`:'Buiten ranglijst';
  const evidence=measured>0?`<div class="gain23"><span><strong>${fmt(100*yr.weight25,Number.isInteger(100*yr.weight25)?0:1)}%</strong> van het gewicht van 24 beoordeelde races</span><div class="track23"><i style="width:${100*yr.weight25}%"></i></div></div>`:'';
  const fault=yr.faults25&&yr.deduction25>0&&rw?`<p class="warn">${plural(yr.faults25,'uitvalbeurt','uitvalbeurten')} door een eigen fout. De racecomponent daalt met ${fmt(yr.deduction25,3)} punt vóór de omzetting naar een cijfer.</p>`:'';
  const timed=seasonEvents.filter(e=>Number.isFinite(e.gap26)),partials=timed.filter(e=>e.partial26);
  const howFast=timed.length?`<p>Voor het tempoverschil nemen we het gemiddelde over ${plural(timed.length,'GP','GP’s')}. Per GP gebruiken we de gewogen mediaan van de procentuele verschillen op vergelijkbare ronden.${partials.length?' Bij '+plural(partials.length,'GP','GP’s')+' gebruiken we alleen ronden vóór een incident of uitval.':''}</p>`:'';
  const reports=data.context24[key(seasonEvents[0])]?.season;
  const facts=`<details class="fold"><summary>Waarom dit cijfer?</summary>
    <p>${story}</p>
    <div class="metres">${components.slice(0,2).map((k,i)=>`<div><span>${names[i]}</span><b>${grade(yr[k])}</b><div><i style="width:${(season29(yr[k])||0)/100}%"></i></div></div>`).join('')}</div>
    <p>Race en kwalificatie wegen ${rw} op ${qw}. We wegen de onderliggende prestaties en zetten de uitkomst om naar een cijfer op een vaste schaal.</p>
    <p>Voor de race kijken we naar de uitslag, het tempo tegenover het veld, de teamgenoot en de gewonnen of verloren posities. Bij het middelen krijgen uitzonderlijk sterke én zwakke races wat minder invloed.</p>
    ${seasonEvents.some(e=>e.sparse26)?'<p>Voor enkele races hebben we wel finishduels, maar geen meting van de opmars. We corrigeren de schatting met informatie uit recentere races waarvoor we dezelfde gegevens hebben weggelaten.</p>':''}
    ${howFast}${fault}
    <div class="doclinks"><a href="#analyse?id=${h(d.ref)}&jaar=${season}">Vergelijk 2.9 en 3.0</a><a href="#netwerk?id=${h(d.ref)}&jaar=${season}">Bekijk het teamnetwerk</a></div>
    ${peerPanel(model,d.ref,season)}
    ${seasonContext(model,d.ref,season)}
    ${seasonImpact(yr)}
    ${sharePanel(seasonEvents)}
    ${soloPanel(data,d.ref,season)}
    ${wk?`<details class="fold"><summary>Kampioenschap ${season} en de rol van de teamgenoot</summary>${renderWK(data,d.ref,season,model.entries)}</details>`:''}
    <details class="fold"><summary>Vorm en autokracht</summary>${renderForm(data,formEvents,d.ref,season,modern)}</details>
    <div class="doclinks"><a href="#methode">Lees de methode →</a>${reports?`<a target="_blank" rel="noopener noreferrer" href="${h(reports)}">Seizoensverslag ↗</a>`:''}</div></details>`;
  const exclusions=`<details class="fold"><summary>Wat viel buiten de beoordeling en waarom?</summary>
    <p>We beoordelen race en kwalificatie apart. Bij een verstoring behouden we de bruikbare metingen. Historische bronnen vermelden niet elk incident.</p>
    ${selectionEffects(seasonEvents,highlight)}${seasonNotes(d.ref,season)}</details>`;
  const reliability=`<details class="fold"><summary>Hoe betrouwbaar is deze vergelijking?</summary>
    ${range?`<p>We laten steeds één weekend weg en berekenen de positie opnieuw. ${range.lo===range.hi?`${h(shortName(d))} komt dan telkens op plek ${fmt(range.lo)}.`:`De uitkomsten lopen van plek ${fmt(range.lo)} tot en met ${fmt(range.hi)}.`} De toelating, schattingen voor auto en teamgenoten, referentiewaarden en scores van anderen blijven gelijk.</p>`:'<p>Voor dit seizoen ontbreekt een vergelijkbare rangpositie na het weglaten van één weekend.</p>'}
    ${support27(yr,seasonEvents,drivers)}${summary28(seasonEvents)}
    ${evidence}
    <p>Er zijn ${plural(yr.nQuali,'bruikbaar kwalificatieduel','bruikbare kwalificatieduels')} en ${plural(yr.nPace,'tempometing tegenover het veld','tempometingen tegenover het veld')}. ${yr.nPace<yr.nRace?'Bij ontbrekende rondetijden moeten we meer afleiden uit de uitslag. ':''}Ook bij volledig gewicht blijft het cijfer een schatting. Het bereik laat alleen zien hoe gevoelig de rang is voor de gekozen weekenden.</p>
    ${evidencePanel(model,d.ref,modern,length,custom,d.ok)}</details>`;
  const details=`<details class="fold"><summary>De hele loopbaan</summary>
    <p>${d.starts} starts · ${victories(d.wins)} · ${d.usable.length} bruikbare jaren · ${d.neutral?'startwaarde':'loopbaancijfer'} ${grade(d.career)}.</p>
    ${d.goat&&length?`<p>De ${length} beste jaren in volgorde van score zijn ${d.selected.map(s=>s.year).join(', ')}.</p>`:''}
    ${d.ref==='fangio'?`<p>${doc('fangio.md','Fangio’s races onderzocht in versie 2.1')}</p>`:''}</details>`;
  return `${back()}<section class="driverhead">
    <div><p class="tag">${period(d)} &nbsp; / &nbsp; ${h(pick.label)}</p><h1>${h(fullName(d))}</h1></div>
    <strong>${grade(pick.score)}</strong>
    <p class="eligible">${eligibility(d)}</p>
    <div class="title-years">${titleYears(d.ref).length?`<span>${plural(titleYears(d.ref).length,'wereldtitel','wereldtitels')}</span> ${titleYears(d.ref).map(y=>`<button data-year="${y}" aria-label="Kampioensjaar ${y}" aria-pressed="${y===season}">${y}</button>`).join('')}`:'Geen wereldtitels'}</div>
    <div class="boardopts">${tabs()}${nSelect()}${gear()}</div></section>
    ${against?compare(d):''}
    <section class="surface pad yearpanel">
      <section class="spotlight" tabindex="-1" aria-labelledby="year-title">
        <div class="yearhead"><div>
          <div class="season-choice"><select id="profile-year" aria-label="Kies een seizoen">${yearOptions(d.all.map(s=>s.year).reverse(),season)}</select><span>${champ?'Wereldkampioen':wk?.pos>0?'WK · P'+wk.pos:'Seizoen'}</span></div>
          <h2 id="year-title"><span class="sr">${season} · </span>${h(teams)}</h2></div>
          <div class="season-result"><strong>${yr.neutral?'—':grade(yr.value,yr)}</strong><span>${rankLabel}</span></div></div>
        ${seasonOverview(yr,seasonEvents,rank,range)}
        ${!pick.rows.includes(yr)?`<p class="selection-note">${pick.whole?'':'Buiten de gekozen jaren. '}${h(reason)}.</p>`:''}
        ${highlight?qualifyingContext(highlight):''}
        ${facts}${exclusions}${reliability}
      </section>
      ${racesOf(yr,seasonEvents)}
      <div class="year-selection">${chart(d,yr,pick)}</div>
      ${details}
    </section>
    ${against?'':compare(d)}`;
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
  return `${back()}<div class="intro"><div><div class="tag">Methode &nbsp; / &nbsp; 3.0</div><h1>Wat vertelt het cijfer?</h1></div></div>
  <article class="surface pad article">
    <h2>Een 5 is gemiddeld. Wat betekent een 10?</h2>
    <p>Op de nieuwe schaal staat 5,00 voor een gemiddelde F1-prestatie. Bij de standaardweging ligt het gemiddelde van alle 1.281 beoordeelde seizoenen op 5,00. Ook de 15.586 individuele racecijfers komen gemiddeld op 5,00 uit. Een filter verandert de schaal niet.</p>
    <p>Vanaf 9,00 spreken we van wereldklasse. Voor een 10 moet een coureur alle GP’s op de kalender op eigen kracht winnen, elke pole pakken, telkens het beste vergelijkbare racetempo hebben, alle gemeten teamduels winnen en zonder eigen fouten met gevolgen blijven. Er moet minstens één meetbaar duel zijn en alle voorwaarden moeten verifieerbaar zijn.</p>
    <p>Voor het GOAT-cijfer middelen we eerst de onderliggende prestaties en zetten het resultaat daarna om naar de cijferschaal. De afzonderlijke jaarcijfers op het scherm middelen kan daardoor een ander cijfer geven.</p>
    <h2>Hoeveel haalt een coureur uit de auto?</h2>
    <p>Een coureur kan ook in de snelste auto uitzonderlijk presteren. Kijk naar de uitslagen van beide rijders, hun onderlinge verschillen en hoe sterk de tegenstanders waren. De race telt standaard voor 75% en de kwalificatie voor 25%.</p>
    <p>Modern laat de seizoenen vóór 1982 weg. Vallen alle jaren van een coureur binnen beide selecties, dan blijven zijn cijfer en zijn beste jaren gelijk. Zijn plaats kan veranderen als er andere coureurs meedoen.</p>
    <h2>Wat meet de racescore?</h2>
    <p>Bij <a href="#prestaties?type=drive">Beste races</a> telt alleen de race. De <a href="#prestaties?type=quali">kwalificaties</a> en <a href="#prestaties?type=weekend">hele weekenden</a> hebben een eigen lijst.</p>
    <p>We vergelijken de uitslag met de verwachting voor deze auto vanaf de startplek, het tempo tegenover het veld, de teamgenoot en de opmars. Open bij een GP ‘Hoe ontstaat het cijfer?’ voor de gebruikte metingen. Ontbrekende gegevens en een lange tijd aan de leiding veranderen welke onderdelen we kunnen beoordelen.</p>
    <p>Bij het teamduel vergelijken we de rondetijden op dezelfde ronden. Bij schade of uitval vergelijken we waar mogelijk de eerdere ronden. We laten minstens drie ronden vóór de verstoring weg. Een uitvaller krijgt geen fictieve finish. Zijn er geen vergelijkbare rondetijden en zijn beide rijders gefinisht, dan kan bij gelijk chassistype en volledige afstand de tijd tussen de twee auto’s meetellen. Bij een onbetrouwbare marge gebruiken we de finishplaatsen, mits het duel zelf geldig is. Het tempo tegenover het veld krijgt geen tweede teamvergelijking. Bij een onbruikbaar duel tellen de andere onderdelen relatief zwaarder mee.</p>
    <p>We schatten de sterkte van de teamgenoot via diens prestaties met andere rijders. We laten alle rechtstreekse duels tussen het onderzochte duo buiten die schatting. Nabije seizoenen wegen zwaarder. Versie 3.0 verwerkt race en kwalificatie in afzonderlijke netwerken. Per onderdeel schatten we de invloed van ervaring door te volgen hoe het verschil bij terugkerende duo’s verandert. De individuele ontwikkeling kan afwijken. <a href="#netwerk">Onderzoek een duo</a>.</p>
    <p>Voor sommige races kennen we de finishplaatsen van beide teamgenoten, maar ontbreken de positiewisselingen. Dan schatten we hoeveel verschil die ontbrekende gegevens kunnen maken. Daarvoor hebben we recentere races opnieuw beoordeeld met dezelfde beperkte informatie. Zo’n correctie blijft een benadering.</p>
    <h2>Welke gegevens zijn vergelijkbaar?</h2>
    <p>De inschrijver bepaalt wie teamgenoten zijn. Verschillende teams konden hetzelfde chassis kopen. Het ingeschreven type en de historische doorkomsten vind je bij de GP. Historische positiewinst blijft aanvullende informatie, omdat pitstops niet altijd te scheiden zijn van inhaalacties.</p>
    <p>We vergelijken teamgenoten per ronde. Afwijkende banden of een verschil in bandenleeftijd van meer dan zeven ronden verlagen het gewicht. Bij ontbrekende bandengegevens gebruiken we de stintlengte. Ook verkeer voor maar één van beiden verlaagt het gewicht. Grote tempoverschillen vlakken geleidelijk af.</p>
    <p>Herhaalde duels van hetzelfde tweetal wegen per meting minder zwaar naarmate hun gezamenlijke reeks langer is. In het profiel zie je onder betrouwbaarheid welke andere coureur het zwaarst meetelt.</p>
    <h2>Wat voegen simulaties toe?</h2>
    <p>In het racearchief nemen een gemiddelde en een sterke coureur om de beurt dezelfde auto over. De sterke vervanger staat op de grens van de beste 10% van het veld in dat jaar. Daar tonen we 10.000 simulaties per race. Voor de beoordeling berekenen we de verwachte finishplaats rechtstreeks, met dezelfde startregels waar de grid betrouwbaar is. Zo hangt het cijfer niet af van een toevallige trekking.</p>
    <p>In de <a href="#simulator">kampioenschapssimulator</a> kun je zelf een coureur vervangen of het veld gelijke auto’s geven. De uitkomsten van die proeven staan los van de ranglijst.</p>
    <p>Dit is een terugblik met de finishers al bekend. De simulatie voorspelt geen uitval, regen of pitstops. De verslagen helpen zulke gebeurtenissen te begrijpen. Zoekwoorden leveren geen punten op. Bij gedocumenteerde uitzonderingen kan een onvergelijkbaar duel vervallen.</p>
    <h2>Van race naar seizoen</h2>
    <p>Bij twee of drie vergelijkbare kwalificatiesessies telt het gemiddelde onderlinge tijdsverschil één keer. Bij verstoringen of sterk wisselende omstandigheden houden we de eerder geselecteerde geldige vergelijking aan. Een gridstraf wijzigt de kwalificatietijd niet.</p>
    <p>Per seizoen bepalen we de middelste raceprestatie, de mediaan. Bij het middelen tellen grote afwijkingen daarvan geleidelijk minder zwaar, aan beide kanten. Elke bruikbare race blijft meetellen. Voor de kwalificatie gebruiken we het gewone gemiddelde.</p><p>Een klein aantal metingen geeft minder zekerheid, dus het geschatte niveau blijft dan dichter bij het gemiddelde. Drie beoordeelde races geven 65% van de bewijskracht van 24 races, achttien races al 97,5%. Ook bij 100% blijft de uitkomst een schatting.</p>
    <p>We combineren de onderliggende prestaties vóór de omzetting naar een cijfer. Voor losse weekenden gebruiken we de raceschaal en voor jaren en loopbanen de seizoensschaal. Een cijfer is een schatting. Kleine verschillen kunnen binnen de onzekerheid vallen.</p><p>De punten in de simulatie, het aandeel in de teampunten en de proef met één auto zijn aparte vergelijkingen. Er is geen vaste bonus voor een kampioenschap of een lage winkans.</p>
    <div class="doclinks">${doc('methode-30.md','Versie 3.0')}<a href="#toets">Backtests</a><a href="#analyse">Vergelijk de cijfers</a>${doc('methode-29.md','Schaal en controles 2.9')}${doc('methode-28.md','Onderliggend model 2.8')}<a href='https://github.com/hound83/f1-goat/blob/main/research28/vergelijking.md'>Onderzoek bij 2.8 ↗</a><a href="https://github.com/hound83/f1-goat/blob/main/research27/bronnen.md">Verslagen en rondetijden ↗</a><a href="./bronnen27.html">Broncontrole per GP</a></div>
    <h2>Wie komt op de lijst?</h2>
    <p>Alle <a href="#alle">867 coureurs</a> hebben een profiel. Bij de ${allBase.all.filter(d=>d.neutral).length} profielen zonder meting tonen we een startwaarde van 5,00. De GOAT-lijst toont maximaal 50 coureurs uit de selectie. Standaard zijn vijf zeges en vijf bruikbare seizoenen vereist. Wereldtitels zijn de werkelijke WK-titels binnen het gekozen tijdperk. Per seizoen zijn starts in minstens twee derde van de GP’s, drie meetbare finishes en drie gemeten kwalificatieduels nodig. De Indianapolis 500 heeft een eigen referentiegroep en valt buiten de selectie.</p>
    <p>Bij de beste vijf, tien of vijftien seizoenen middelen we vóór de omzetting naar de nieuwe schaal. Ze mogen verspreid liggen. De coureur moet minstens zoveel bruikbare jaren hebben. Hele carrière gebruikt alle gemeten jaren, naar rato van de dekking. Korte carrières met drie of vier bruikbare jaren tonen we apart over de beste drie.</p>
    <h2>Hoe tellen uitval en incidenten mee?</h2>
    <p>Een spin die de rijder opvangt geeft geen aparte aftrek. Bij uitval na een aantoonbare eigen fout volgt een beperkte aftrek op het seizoen. Je kunt deze via Meer uitschakelen. Technische uitval en betwiste botsingen leveren geen straf op. Bij gedocumenteerde teamorders of schade kan een teamduel of finish vervallen.</p><p>Ook een rode vlag door een ander of te weinig brandstof kan een kwalificatieronde verstoren. Bij aantoonbare hinder laten we het getroffen gedeelte weg. Bruikbare eerdere tijden blijven staan. De race wordt onafhankelijk daarvan beoordeeld. De bronnen dekken nog niet elk incident.</p>
    <div class="doclinks">${doc('wk-uitleg.md','WK-simulatie')}
${doc('incidents26.mjs','Incidenten uit 2.6')+doc('feiten27.json','Aanvullende bronnen')}${doc('incidenten.json','Bronnen per incident')}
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
  lastView={filter,page,order,pageSize};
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
  if(attr.year){chooseYear(+attr.year);return}
  if(attr.era){changeEra(attr.era==='m');return}
  if(attr.step){page+=+attr.step;updateList(true);return}
  if(attr.page){page=+attr.page;updateList(true);return}
  if(attr.top){$('.tools').scrollIntoView({block:'start'});$('#filter').focus({preventScroll:true});return}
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
    if(labs.includes(path)||labs.includes(tab))go(btn.hash);
    else if(btn.classList.contains('back'))go(btn.hash,true,lastView);
    else{includeShort=false;if(path==='alle')modern=false;if(path==='prestaties'&&btn.hash.includes('?type=')){const type=new URLSearchParams(btn.hash.split('?')[1]).get('type');if(Object.hasOwn(kinds,type))kind=type}go(url(path))}
  }
});
function chooseYear(y){
  selectedGP='';season=y;replace();
  const panel=$('.spotlight');
  panel.focus({preventScroll:true});
  if(panel.getBoundingClientRect().top<0||panel.getBoundingClientRect().bottom>window.innerHeight)panel.scrollIntoView({block:'start'});
}
root.addEventListener('change',e=>{
  const v=e.target.value;
  switch(e.target.id){
    case 'page-size':{
      page=positionForSize(page,+e.target.dataset.size,+v);
      pageSize=+v;updateList(true);return;
    }
    case 'window':length=+v;break;
    case 'profile-year':chooseYear(+v);return;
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
root.addEventListener('submit',e=>{
  if(!e.target.matches('.jump29'))return;
  e.preventDefault();
  const line=e.target.elements.line.valueAsNumber;
  if(!Number.isInteger(line)||line<1||line>+e.target.elements.line.max)return;
  page=Math.ceil(line/+e.target.dataset.size);
  updateList();
  const tr=$(`tr[data-line="${line}"]`);
  if(tr){
    tr.classList.add('landed');
    tr.scrollIntoView({block:'center'});
    tr.querySelector('button').focus({preventScroll:true});
  }
});
root.addEventListener('input',e=>{if(e.target.id==='filter'){filter=e.target.value;page=1;updateList()}});
window.addEventListener('popstate',({state})=>{if(drivers){filter=state?.filter||'';page=state?.page||1;pageSize=state?.pageSize??pageSize;order=state?.order||'score';routeState();refresh(true)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){matches.hidden=true;const settings=$('.settings');if(settings)settings.open=false}});
init().catch(fail);
