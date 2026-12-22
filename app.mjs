import {components,weights,avg,group,combine,lists,strongest} from './ranking.mjs?v=21';
import {renderWK,standing} from './wk.mjs?v=21';
import {renderForm} from './form.mjs?v=21';
import {renderRace,initRace} from './race.mjs?v=211';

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

const places={British:'Groot-Brittannië',Swiss:'Zwitserland',Belgian:'België',French:'Frankrijk',Italian:'Italië',German:'Duitsland',Spanish:'Spanje',Dutch:'Nederland',Argentine:'Argentinië',Portuguese:'Portugal',Moroccan:'Marokko','United States':'Verenigde Staten','South African':'Zuid-Afrika',Mexican:'Mexico',Austrian:'Oostenrijk',Canadian:'Canada',Brazilian:'Brazilië',Swedish:'Zweden','United States West':'Verenigde Staten West',Japanese:'Japan',European:'Europa',Australian:'Australië',Hungarian:'Hongarije',Luxembourg:'Luxemburg',Malaysian:'Maleisië',Bahrain:'Bahrein',Chinese:'China',Turkish:'Turkije',Korean:'Zuid-Korea',Indian:'India',Russian:'Rusland',Azerbaijan:'Azerbeidzjan',Styrian:'Stiermarken','70th Anniversary':'70-jarig jubileum',Tuscan:'Toscane','Mexico City':'Mexico-Stad','Saudi Arabian':'Saoedi-Arabië'};
const raceLabel=r=>{const name=r[2].replace(' Grand Prix','');return places[name]||name};

const names=['Race','Kwalificatie','Tempo','Controle'];
const modernLabel=m=>m?'Modern':'Alle tijden';
const paths=['goat','alle','seizoenen','prestaties','archief','coureur','methode'];
const baseURL='https://github.com/hound83/f1-goat/blob/main/docs/';
let data,drivers,races,model,entries,driverEntries,allBase,allMod,board,ready=false;
let modern=false, length=5, incidents=true, tab='goat', rowRef='', season=0, gp='', filter='', page=1, yearFilter=0;
let kind='drive',includeShort=false,against='',order='score',custom=null,pending=false;
let worker,cache={},lastIndex='',pageSize=25;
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
  season=+p.get('jaar')||0;

  if(modern&&yearFilter<1982)yearFilter=0;
  if(modern&&((tab==='coureur'&&rowRef&&allMod&&!allMod.byRef.has(rowRef))||(tab==='archief'&&races.get(gp)[0]<1982))){modern=false}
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
  drivers=new Map(data.drivers.map(d=>[d.ref,d.ref==='fangio'?{...d,name:'Juan Manuel Fangio'}:d]));
  races=new Map(data.races.map(r=>[rkey(r),r]));
  worker=new Worker(new URL('./worker.mjs?v=21',import.meta.url),{type:'module'});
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
  if(tab==='alle')modern=false;
  if(tab==='coureur'&&rowRef&&modern&&!allMod.byRef.has(rowRef)){modern=false}
  board=length===5&&!custom?(modern?allMod:allBase):lists(data,model,{modern,n:length,custom});
  for(const a of document.querySelectorAll('nav a')){
    const name=a.getAttribute('href').slice(1).split('?')[0];a.href=url(name);
    if(tab===name)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  if(['goat','alle','seizoenen','prestaties'].includes(tab))lastIndex=location.hash||'#goat';

  const display=({goat:ranking,alle:ranking,seizoenen:ranking,prestaties:ranking,coureur:profile,archief:archive,methode:method})[tab];
  root.innerHTML=display();
  if(tab==='archief')initRace(root);
  if(tab==='coureur'){
    const selected=$('.yearcol[aria-pressed=true]'),wrap=$('.chartwrap');
    if(wrap&&selected)wrap.scrollLeft=selected.offsetLeft+selected.offsetWidth/2-wrap.clientWidth/2;
  }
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
const kinds={drive:'Beste GP’s',wins:'Overwinningen',weak:'Buiten de top drie teams',quali:'Kwalificaties',pace:'Racetempo',control:'Wedstrijdcontrole'};
const driverModes={score:'Hoogste rating',name:'Achternaam A–Z',wins:'Meeste zeges',starts:'Meeste starts'};

function tabs(){
  const blocked=tab==='coureur'&&!allMod.byRef.has(rowRef);
  return `<div class="switch" aria-label="Tijdperk"><button data-era="a" aria-pressed="${!modern}">Alle tijden</button><button data-era="m" ${blocked?'disabled title="Geen seizoenen vanaf 1982"':''} aria-pressed="${modern}">Modern <span>vanaf 1982</span></button></div>`;
}
function gear(){
  const w=activeWeights(),changed=custom||!incidents;
  return `<details class="settings"><summary>${changed?'Aangepast':'Instellingen'}</summary><div class="prefs">
  <h3>Weging</h3><p>Beide tijdperken gebruiken dezelfde verhouding. De velden mogen samen meer of minder dan 100 zijn.</p>
  <div class="weights">${names.slice(0,2).map((label,i)=>`<label>${label}<input type="number" min="0" max="100" step="1" value="${w[i]}" data-weight="${i}"></label>`).join('')}</div>
  <label class="check"><input type="checkbox" id="inc" ${incidents?'checked':''}> Eigen uitval en spins meewegen</label>
  <div class="flex"><button data-action="apply" class="primary">Toepassen</button><button data-action="reset" class="btn">Herstellen</button><a href="#methode">Uitleg</a></div>
  <p id="invalid" role="alert"></p></div></details>`;
}
const nSelect=()=>`<select aria-label="Beoordelingsperiode" id="window">${[5,10,15,0].map(n=>opt(n,n?'Beste '+n+' seizoenen':'Hele carrière',length)).join('')}</select>`;
const back=()=>`<a href="${h(lastIndex||url('goat'))}" class="back">← Terug naar de lijst</a>`;
const horizon=()=>length?'beste '+length+' seizoenen':'hele loopbaan';
const plural=(v,one,many)=>fmt(v)+' '+(v===1?one:many);
const victories=n=>plural(n,'zege','zeges');
const scoreTag=v=>`<span class="grade">${grade(v)}</span>`;
const shortFlag=d=>d.short?'Korte carrière':d.indyOnly?'Alleen Indy':d.neutral?'Startwaarde':d.ok?'GOAT':d.wins<5?victories(d.wins):d.usable.length+' bruikbare jaren';
const yearTitle=s=>s?String(s.year):'—';
const pct=n=>fmt(n*100,0)+'%';
const doc=(path,caption)=>`<a href="${baseURL+path}">${caption} ↗</a>`;
const countBy=(xs,p)=>xs.filter(p).length;
function parts(d){
  const years=d.selected, w=activeWeights();
  let total=0,race=0,quali=0;
  for(const [i,s] of years.entries()){
    const weight=length?[15,25,25,20,15][Math.floor(i*5/years.length)]:Math.min(1,Math.max(1,s.starts,s.nRace,s.nQuali)/Math.max(3,s.calendar*.6));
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
  if(q<0)return `${chase} is sterker in de kwalificatie. ${lead} maakt dat verschil in de races meer dan goed.`;
  if(r<0)return `${chase} scoort hoger in de races. De kwalificaties geven ${lead} de doorslag.`;
  return `${lead} scoort hoger dan ${chase} in zowel de races als de kwalificaties. Het grootste deel van de voorsprong komt uit de ${r>=q?'races':'kwalificaties'}.`;
}
function duelLink(a,b){
  return `<button class="duellink" data-driver="${h(a.ref)}" data-versus="${h(b.ref)}">Vergelijk beiden <span>→</span></button>`;
}
function podium(){
  const [a,b]=board.goat;
  if(!b)return '';
  return `<div class="leaders"><div class="podium">
    <svg class="track" viewBox="0 0 560 200" fill="none" aria-hidden="true">${Array.from({length:10},(_,i)=>`<path d="M-25 ${175+i*6} C100 ${50+i*7} 210 ${290+i*4} 365 ${86+i*6} S564 ${95+i*7} 600 ${40+i*6}" stroke="currentColor" stroke-width="${i===3?5:1.6}"/>`).join('')}</svg>
    ${board.goat.slice(0,3).map((d,i)=>`<button class="place" data-driver="${h(d.ref)}">
      <span class="finishNo">0${i+1}</span><span class="who"><b>${h(fullName(d))}</b><small>Beste seizoen ${d.usable[0].year}</small></span><strong>${grade(d.value)}</strong></button>`).join('')}
    </div><div class="why"><div><h2>Wat geeft de doorslag?</h2><p>${verdict(a,b)}</p></div>${duelLink(a,b)}</div></div>`;
}
function controls(){
  const goat=tab==='goat',all=tab==='alle';
  const filters=goat?'' :all?
    `<select id="sort" aria-label="Volgorde">${Object.entries(driverModes).map(([v,n])=>opt(v,n,order)).join('')}</select>`:
    `<select aria-label="Kalenderjaar" id="yr"><option value="0">Alle jaren</option>${yearOptions(calendar.filter(y=>!modern||y>=1982),yearFilter)}</select>`;
  return `<div class="tools">${filters}
  ${tab==='prestaties'?`<select aria-label="Categorie" id="kind">${Object.entries(kinds).map(([k,n])=>opt(k,n,kind)).join('')}</select>`:''}
  ${goat?`<h2>${board.goat.length} coureurs</h2>`:''}
  <input id="filter" type="search" value="${h(filter)}" placeholder="${tab==='prestaties'?'Coureur of GP…':'Filter op naam…'}" aria-label="Filter deze lijst">
  ${goat&&[0,5].includes(length)?`<label class="check"><input type="checkbox" id="short" ${includeShort?'checked':''}> Korte carrières</label>`:''}
  ${all||goat?'':gear()}</div>`;
}
function ranking(){
  const goat=tab==='goat',all=tab==='alle';
  const title={goat:'GOAT-lijst',alle:'Alle coureurs',prestaties:'GP-scores',seizoenen:'Beste seizoenen'}[tab];
  const intro=goat?`${modern?'Alleen seizoenen vanaf 1982.':'Alle seizoenen vanaf 1950.'} Eén weging voor beide tijdperken.`:
    all?'Zoek in alle 867 loopbanen, ook als een coureur de GOAT-lijst niet haalt.':
    tab==='seizoenen'?'Kies een seizoen om te zien wat de coureur uit zijn auto haalde.':'Kies een prestatie om de verwachting, de uitslag en het raceverloop te bekijken.';
  return `<div class="intro"><div><div class="tag">${all?'Rijdersarchief':'Formule 1'} &nbsp; / &nbsp; ${all||!modern?1950:1982}–2026</div><h1>${title}</h1><p>${intro}</p></div>
  ${all?'<a class="btn" href="#methode">Hoe werkt de rating?</a>':`<div class="boardopts">${tabs()}${goat?nSelect()+gear():''}</div>`}</div>
    ${goat?podium():''}
    ${all?`<p class="notice">Hier zie je de hele loopbaan met de standaardweging. De GOAT-plaats geldt voor de beste vijf jaren. Voor ${allBase.all.filter(d=>d.neutral).length} coureurs is 5,00 de startwaarde wegens ontbrekende metingen.</p>`:''}
    <section class="surface listing">${controls()}<div id="list">${table()}</div></section>
    ${goat?`<p class="footnote">Minimaal vijf GP-zeges en ${length||5} bruikbare jaren binnen het tijdperk. <a href="${url('alle')}">Alle coureurs</a> &nbsp; · &nbsp; <a href="#methode">Hoe werkt het?</a></p>
    <aside class="storylink"><div><h2>Waarom stond Fangio zo laag?</h2><p>In Argentinië 1955 telde de vorige versie maar twee van de zeven gefinishte auto’s mee. Lees wat gedeelde auto’s en korte kalenders met de uitslag deden.</p></div><a href="#methode">Bekijk het onderzoek →</a></aside>`:''}`;
}
function table(){
  const goat=tab==='goat',all=tab==='alle',years=tab==='seizoenen';
  let rows=goat?board.goat:all?[...allBase.all]:strongest(model,modern,years?'seasons':kind,yearFilter,custom);
  if(all&&order!=='score')rows.sort((a,b)=>order==='name'?a.name.split(' ').pop().localeCompare(b.name.split(' ').pop(),'nl'):b[order]-a[order]);
  const query=normalize(filter);
  const hit=d=>normalize(fullName(d)+' '+d.ref+(d.round?' '+races.get(key(d))[2]+' '+raceLabel(races.get(key(d)))+' '+d.year:'')).includes(query);
  if(query)rows=rows.filter(hit);
  const pages=Math.ceil(rows.length/pageSize);page=Math.max(1,Math.min(pages,page));
  const start=(page-1)*pageSize,visible=rows.slice(goat&&!query&&!start?3:start,start+pageSize);
  const cols=goat?['#','Coureur','Beste seizoen','Cijfer']:all?
    ['#','Coureur',order==='starts'?'Starts':order==='wins'?'Zeges':'GOAT','Loopbaan']:years?['#','Coureur','Seizoen','Cijfer']:['#','Coureur','Grand Prix','Cijfer'];
  function row(d){
    const who=h(fullName(d)),ref=h(d.ref),gpInfo=d.round?races.get(key(d)):null;
    const att=gpInfo?`data-race="${key(d)}" data-ref="${ref}"`:`data-driver="${ref}"${years?` data-yr="${d.year}"`:''}`;
    const label=gpInfo?`${raceLabel(gpInfo)} · ${d.year}`:years?`${d.year}`:period(d);
    const middle=goat?yearTitle(d.usable[0]):all?(order==='wins'||order==='starts'?d[order]:d.goat?'P'+d.goat:`<small>${shortFlag(d)}</small>`):h(label);
    const note=all?label+(d.neutral?' · Startwaarde':d.indyOnly?' · Indy 500':''):years?victories(d.wins):gpInfo?(kind==='quali'?'Kwalificatie':'Finish op P'+d.pos):'';
    return `<tr ${att} class="${d.neutral?'neutral':''}"><td>${gpInfo?fmt(d.rank):d.pos}</td><td><button class="driver" ${att}>${who}</button>${note?`<small>${h(note)}</small>`:''}${gpInfo?`<span class="submob">${h(label)}</span>`:''}</td><td>${middle}</td><td>${scoreTag(d.value)}</td></tr>`;
  }
  let short='';
  if(goat&&includeShort&&[5,0].includes(length)){
    const eligible=board.short.filter(hit);
    short=`<section class="short"><h3>Korte carrières · buiten de ranglijst</h3><p>Minimaal vijf zeges en drie of vier bruikbare jaren. Hier zie je hun beste drie zonder extra aftrek.</p><div>${eligible.map(d=>`<button data-driver="${h(d.ref)}">${h(fullName(d))} <b>${grade(d.value)}</b></button>`).join('')||(modern?'Geen treffers. Bekijk Alle tijden voor Ascari en Rindt.':'Geen resultaten voor deze selectie.')}</div></section>`;
  }
  return short+(visible.length?`<table class="ranking ${tab}" aria-label="Ranglijst"><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${visible.map(row).join('')}</tbody></table>`:
    `<div class="empty">Geen treffers in deze selectie. ${goat?`<button class="driver" data-action="wider">Doorzoek alle coureurs →</button>`:''}</div>`)+
    (pages>1?`<div class="pager"><span aria-live="polite">${fmt(start+1)}–${fmt(start+visible.length+(goat&&!query&&!start?3:0))} van ${fmt(rows.length)}</span><button class="btn" data-step="-1" ${page<=1?'disabled':''}>← Vorige</button><button class="btn" data-step="1" ${page>=pages?'disabled':''}>Volgende →</button></div>`:'');
}

function eligibility(d){
  if(d.indyOnly)return 'De Indianapolis 500 heeft een eigen referentiegroep en telt buiten de GOAT-selectie.';
  if(d.neutral)return 'Voor deze coureur ontbreken bruikbare individuele metingen. De 5,00 is uitsluitend een startwaarde.';
  if(d.goat)return `P${d.goat} van de ${board.goat.length} in ${modernLabel(modern)} · ${horizon()}`;
  if(d.short)return `Met ${d.usable.length} bruikbare jaren blijft ${h(shortName(d))} buiten de GOAT-lijst. De beste drie leveren samen een ${grade(board.short.find(x=>x.ref===d.ref)?.value)} op, zonder extra aftrek.`;
  return `Buiten de GOAT-lijst. ${d.wins<5?`Met ${victories(d.wins)} haalt deze coureur de grens van vijf niet.`:''} ${d.usable.length<d.need?`Er zijn ${d.usable.length} van de ${d.need} vereiste seizoenen bruikbaar.`:''}`;
}
function contrast(a,b){
  const first=a.peak>=b.peak?a:b, second=first===a?b:a;
  const valid=a.ok&&b.ok;
  const measure=valid?'GOAT-cijfer':'Loopbaancijfer';
  const lines=[[measure,x=>x.neutral?null:valid?x.peak:x.career]];
  if(valid&&length){
    const component=(x,key)=>length===5||length===10||length===15?x.selected.reduce((t,y,i)=>t+y[key]*[15,25,25,20,15][Math.floor(i*5/length)],0)/(20*length):null;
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
  const reason=other?`<p class="reason">${d.goat===1?verdict(d,other):verdict(other,d)}</p>`:'';
  return `<section class="surface pad compare"><div class="flex split"><h2>${b?'Onderling vergeleken':d.goat?'Wat bepaalt deze plek?':'Vergelijk coureurs'}</h2><select aria-label="Kies een tweede coureur" id="vs"><option value="">${b?'Vergelijking sluiten':'Vergelijk met…'}</option>${options.map(x=>opt(x.ref,fullName(x),against)).join('')}</select></div>${b&&b!==d?contrast(d,b):reason+(other?`<button class="duellink" data-compare="${h(other.ref)}">Vergelijk met ${h(fullName(other))} →</button>`:'')}</section>`;
}
function chart(d,yr){
  const bars=d.all.map(s=>{
    const chosen=d.ok&&d.selected.includes(s),current=s.year===yr.year,champ=standing(d.ref,s.year)?.champion&&!s.indy;
    const label=s.year+' · '+(s.neutral?'geen meting':grade(s.value))+(chosen?' · telt mee':'')+(champ?' · wereldkampioen':'');
    return `<button type="button" class="yearcol ${chosen?'picked':''}" title="${h(label)}" aria-label="${h(label)}" data-year="${s.year}" aria-pressed="${current}">
      <span class="colbar"><span style="height:${s.neutral?0:Math.max(1,s.value/100)}%">${champ?'<i>★</i>':''}</span></span><b>${d.all.length>10?'’'+String(s.year).slice(2):s.year}</b></button>`;
  }).join('');
  return `<div class="flex split"><h2>Seizoenen</h2><div class="legend">${d.ok?'<span>Geselecteerd</span>':''}<span>★ Wereldtitel</span></div></div>
    <div class="chartwrap"><div class="chart" style="--years:${d.all.length}">${bars}</div></div>
    <p class="hint">Kies een jaar voor het verhaal achter het cijfer.</p>`;
}
function seasonStory(yr,events,d){
  const rows=events.filter(e=>e.finish),sample=rows.filter(e=>e.carN>0&&e.fieldSize>=2);
  const above=countBy(sample,e=>e.finishRank<e.car);
  const shared=new Set(events.filter(e=>e.shared&&e.pos).map(e=>e.round)).size;
  const same=new Set(rows.filter(r=>r.duel!=null&&r.teammate).map(r=>r.teammate));

  const surname=h(shortName(d)), other=same.size===1?h(drivers.get([...same][0])?.name):'de andere rijders van dezelfde constructeur';
  const sentences=[];
  if(yr.neutral)return 'Voor dit jaar ontbreekt een individuele meting.';
  const soloWins=sample.filter(e=>e.pos===1).length;
  if(yr.starts&&yr.wins>0)sentences.push(yr.starts===1?`${surname} won bij de enige start.`:`${surname} won ${yr.wins} van de ${yr.starts} races.`);
  if(sample.length>=3){
    if(soloWins>=2){
      const ex=sample.reduce((s,e)=>s+e.win,0);
      const expected=ex<1?'minder dan één zege':`ongeveer ${fmt(ex,1)} zeges`;
      if(soloWins===yr.wins){
        sentences.push(`Voor een gemiddelde coureur met hetzelfde materiaal verwacht het model ${expected}${sample.length===yr.starts?'':` in de ${sample.length} individueel beoordeelde finishes`}.`);
      }else sentences.push(`Van de ${sample.length} individueel beoordeelde finishes waren er ${soloWins} overwinningen. Met dezelfde auto verwacht het model ${expected}.`);
    }else sentences.push(`Bij ${above} van de ${sample.length} vergelijkbare finishes eindigde ${surname} hoger dan verwacht voor de auto.`);
  }
  if(yr.duels){
    if(yr.duelWins===yr.duels&&yr.duels>=2)sentences.push(`${surname} won alle ${yr.duels} duels met ${other}.`);
    else sentences.push(`${surname} won ${yr.duelWins} van de ${yr.duels} duels met ${other}.`);
  }
  if(shared)sentences.push(`Bij ${plural(shared,'GP','GP’s')} met een gedeelde of gewisselde auto is de finish niet individueel beoordeeld.`);
  if(!yr.nRace)sentences.push('Er is geen afzonderlijke finish gemeten. Daardoor is de beoordeling minder zeker.');
  if(yr.race!=null&&yr.quali!=null&&Math.abs(yr.race-yr.quali)>750)sentences.push(yr.race>yr.quali?'De races trokken het cijfer omhoog.':'De kwalificaties trokken het cijfer omhoog.');
  return sentences.join(' ');
}
function racesOf(yr,events){
  const rows=[...group(events,key).values()].map(g=>g.slice().sort((x,y)=>(x.pos??999)-(y.pos??999))[0]);
  const finish=e=>e.shared&&e.pos?'Gedeeld · P'+e.pos:e.finish?'P'+e.pos:!e.start?'Geen start':e.pos?'P'+e.pos+' · uitval':'Uitval';
  const details=rows.map(e=>{
    const r=races.get(key(e)),att=`data-race="${key(e)}" data-ref="${h(e.ref)}"`;
    return `<button class="raceitem" ${att}><b>${h(raceLabel(r))}</b><span>${h(finish(e))}</span><strong>${grade(combine(e,activeWeights()))}</strong><i>›</i></button>`;
  }).join('');
  const highlight=rows.filter(e=>e.finish&&e.race!=null).sort((a,b)=>b.race-a.race)[0];
  const explain=highlight&&highlight.carN&&highlight.finishRank===highlight.pos&&highlight.finishRank<highlight.car-.5?
   `Met een verwachte plek rond P${Math.round(highlight.car)} eindigde ${h(shortName(yr))} op P${highlight.pos}.`:'';
  return `${highlight?`<button class="standout" data-race="${key(highlight)}" data-ref="${h(yr.ref)}"><span><small>Sterkste race van het jaar</small><b>${h(raceLabel(races.get(key(highlight))))} ${yr.year} · P${highlight.pos}</b>${explain}</span><strong>Bekijk de race →</strong></button>`:''}
    <details class="fold"><summary>Alle Grands Prix van ${yr.year}</summary><p>Het weekendcijfer kan bij uitval uitsluitend op de kwalificatie berusten. Kies een GP voor de uitleg.</p>${details}</details>`;
}
function profile(){
  const d=board.byRef.get(rowRef)||board.goat[0]||board.all[0];
  rowRef=d.ref;
  const yr=d.all.find(e=>e.year===season)||d.usable[0]||d.all.at(-1);
  season=yr.year;
  const events=driverEntries.get(d.ref),seasonEvents=events.filter(e=>e.year===season&&e.indy===yr.indy);
  const wk=standing(d.ref,season), champ=wk?.champion&&!yr.indy;
  const teams=[...new Set(seasonEvents.map(e=>e.team))].join(' · ');
  const checks=[[yr.starts,Math.ceil(yr.calendar*2/3),'starts'],[yr.nRace,3,'finishes'],[yr.nQuali,3,'kwalificatieduels']];
  const warning=d.usable.includes(yr)?'':d.indyOnly?'Alleen Indianapolis.':`Buiten de seizoensselectie. ${checks.filter(([n,min])=>n<min).map(([n,min,t])=>n+' van minimaal '+min+' '+t).join(' · ')||'Geen meting met deze weging.'}`;
  const facts=`<details class="fold"><summary>Hoe is ${season} beoordeeld?</summary>
    <div class="metres">${components.slice(0,2).map((k,i)=>`<div><span>${names[i]}</span><b>${grade(yr[k])}</b><div><i style="width:${(yr[k]||0)/100}%"></i></div></div>`).join('')}</div>
    <p>${activeWeights()[0]} delen race en ${activeWeights()[1]} delen kwalificatie. Beschikbaar zijn ${yr.nRace} individuele finishes en ${yr.nQuali} gemeten kwalificatieduels. Een ontbrekend onderdeel telt niet mee.</p>
    ${yr.pace!=null||yr.control!=null?`<p>Ter informatie · racetempo ${grade(yr.pace)} en positiebehoud ${grade(yr.control)}. Deze aanvullende cijfers veranderen de ranglijst niet.</p>`:''}
    <p>De seizoensscore komt uit de onderliggende prestaties. De gemiddelde afgeronde GP-cijfers kunnen daarvan afwijken.</p><a href="#methode">Lees de methode →</a></details>`;
  const details=`<details class="fold"><summary>Loopbaan en meetellende jaren</summary>
    <p>${d.starts} starts · ${victories(d.wins)} · ${d.usable.length} bruikbare jaren · ${d.neutral?'startwaarde':'loopbaancijfer'} ${grade(d.career)}.</p>
    ${d.goat&&length?`<p>De ${length} beste jaren in volgorde van score zijn ${d.selected.map(s=>s.year).join(', ')}.</p>
    ${d.alternative!=null?`<p>Als het beste jaar wordt vervangen door het eerstvolgende bruikbare jaar, wordt de score ${grade(d.alternative)}.</p>`:''}
    ${d.withinSeven!=null?`<p>Met de beste vijf binnen zeven opeenvolgende actieve jaren is het cijfer ${grade(d.withinSeven)}.</p>`:''}`:''}
    ${d.previous!=null?`<p>De oude versie 0.4 kwam op ${grade(d.previous)} met andere toelatingseisen en gewichten.</p>`:''}</details>`;
  const wkhtml=renderWK(data,d.ref,season,model.entries);
  return `${back()}<div class="intro"><div><div class="tag">Coureursprofiel &nbsp; / &nbsp; ${period(d)}</div><h1>${h(fullName(d))}</h1></div><div class="boardopts">${tabs()}${gear()}</div></div>
    <section class="profileTop"><div><small>${d.goat?'GOAT-cijfer':d.neutral?'Startwaarde':'Loopbaancijfer'}</small><strong>${grade(d.goat?d.peak:d.career)}</strong></div><p>${eligibility(d)}</p>${nSelect()}</section>
    ${compare(d)}
    <section class="surface pad yearpanel">${chart(d,yr)}
      <div class="yearhead"><div><div class="tag">${champ?'★ Wereldkampioen':wk?.pos>0?'WK · P'+wk.pos:'Seizoen'}</div><h2>${season} · ${h(teams)}</h2></div><strong>${yr.neutral?'—':grade(yr.value)}</strong></div>
      <p class="story">${seasonStory(yr,seasonEvents,d)}</p>
      ${warning?`<p class="warn">${warning}</p>`:''}
      ${d.ref==='fangio'?`<p class="archive-note">Korte kalenders en gedeelde auto’s maakten deze jaren lastig vergelijkbaar. ${doc('fangio.md','Fangio’s races onderzocht')}</p>`:''}
      ${racesOf(yr,seasonEvents)}${facts}
      ${wkhtml?`<details class="fold"><summary>Kampioenschap ${season} en de rol van de teamgenoot</summary>${wkhtml}</details>`:''}
      <details class="fold"><summary>Vorm en autokracht</summary>${renderForm(data,events,d.ref,season,modern)}</details>${details}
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
  return `${back()}<div class="intro"><div><div class="tag">Methode &nbsp; / &nbsp; 2.1</div><h1>Wat vertelt het cijfer?</h1></div></div>
  <article class="surface pad article">
    <h2>Eén beoordeling, twee tijdperken</h2>
    <p>De race telt standaard voor 65% en de kwalificatie voor 35%. Modern laat de seizoenen vóór 1982 weg. Als alle jaren van een coureur binnen beide selecties vallen, blijven zijn cijfer en zijn beste jaren gelijk. Zijn plaats kan veranderen als er andere coureurs meedoen.</p>
    <p>Per race schatten we hoe een gemiddelde coureur zou finishen in dezelfde auto. We gebruiken daarvoor andere weekenden van het team, de tegenstand en de sterkte van de teamgenoten. Positiebehoud en snelle reeksen zijn aanvullende informatie. Er zijn daarvoor te weinig betrouwbare gegevens over de hele geschiedenis.</p>
    <h2>Waarom stond Fangio zo laag?</h2>
    <p>In Argentinië 1955 deelde niemand de winnende auto met Fangio. Vijf van de andere zes gefinishte auto’s hadden wel meerdere rijders. Versie 2.0 liet die vijf weg. Nu telt elke auto één keer mee als tegenstander. De rijders van een gedeelde auto krijgen geen individueel finishcijfer als hun bijdrage niet te scheiden is.</p>
    <p>Daarnaast keek de oude vergelijking alleen naar seizoenen met minstens drie racemetingen. In de jaren rond 1954 viel daardoor bijna de helft van de individuele finishes buiten de norm. Nu tellen ze allemaal mee voor het gemiddelde van de tijdgenoten. Om korte kalenders minder zwaar te laten doorwerken combineren we de spreiding binnen een tijdperk met die over de hele geschiedenis.</p>
    <p>Met de standaardinstellingen stijgt ${link('fangio','Fangio')} van P11 naar P5. Zijn positie blijft gevoelig voor de gekozen schaal. P5 en P6 liggen heel dicht bij elkaar.</p>
    <div class="doclinks">${doc('fangio.md','Fangio per seizoen')}${doc('validatie.md','Oude en nieuwe uitkomsten')}</div>
    <h2>Kost een dominante auto punten?</h2>
    <p>Een winnaar krijgt meer waardering als de auto doorgaans minder kans op winst heeft. In versie 2.0 scoorde bij alle 321 vergelijkbare dubbelzeges de winnaar al hoger dan de teamgenoot. Toch kon de verwachting van een sterke auto veel van het resultaat wegnemen. Daarom telt nu binnen de vergelijking met het veld ook de finishplaats zelf voor een vijfde mee.</p>
    <p>Met een bruikbaar teamduel bepaalt de vergelijking met het veld 75% van de racebeoordeling en het duel 25%. Anders gebruiken we alleen het veld. Titels leveren geen extra punten of gegarandeerd minimum op.</p>
    <div class="study"><h3>Wat veranderde er voor dominante seizoenen?</h3>
    <p>We vergeleken dezelfde 33 seizoenen waarin een coureur minstens de helft van zijn starts won. Vooral de jaren vijftig kregen een hogere beoordeling.</p>
    ${[['1950–1959',7.57,8.20],['1960–1981',8.79,8.88],['1982–2026',8.32,8.21]].map(([era,old,now])=>`<div class="studyrow"><b>${era}</b><span>${fmt(old,2)} → ${fmt(now,2)}</span><strong>${now>old?'+':''}${fmt(now-old,2)}</strong></div>`).join('')}
    <p><b>De sterkste auto blijft een discussiepunt.</b> Wie het hele jaar in de sterkst geschatte auto reed, scoort gemiddeld 0,80 punt lager dan de overige dominante rijders. Dat verschil bleef gelijk. Die eerste groep won ook minder vaak van de teamgenoot. Met deze gegevens kunnen we niet precies bepalen welk deel van het verschil terecht is.</p></div>
    <div class="doclinks">${doc('dominantie.md','Analyse van dominante seizoenen')}${doc('model-uitleg.md','Volledige berekening')}</div>
    <h2>Wie komt op de lijst?</h2>
    <p>De <a href="${url('alle')}">867 coureurs</a> hebben allemaal een profiel. De ${allBase.all.filter(d=>d.neutral).length} profielen zonder meting tonen een gemarkeerde startwaarde van 5,00. Voor de GOAT-lijst vragen we vijf zeges en vijf bruikbare seizoenen. Een seizoen vraagt starts in minstens twee derde van de GP’s, drie individuele finishes en drie gemeten kwalificatieduels. De Indianapolis 500 heeft een eigen referentiegroep en telt buiten de selectie.</p>
    <p>De beste vijf mogen verspreid liggen. Van hoog naar laag tellen ze voor 15%, 25%, 25%, 20% en 15%. Bij tien of vijftien jaar zijn evenveel bruikbare seizoenen nodig en gelden deze gewichten per groep van twee of drie. Een uitzonderlijk topjaar beslist dus niet alles. Hele carrière gebruikt alle gemeten jaren, naar rato van de dekking. Korte carrières met drie of vier bruikbare jaren tonen we apart over de beste drie, zonder extra aftrek.</p>
    <h2>Waar houdt de schatting op?</h2>
    <p>Uitval door een defect levert geen finishcijfer op. Een botsing bewijst geen schuld. Gedocumenteerde eigen fouten en spins kun je uitschakelen bij Instellingen. De gegevens over incidenten zijn onvolledig. Ook teamorders, schade, pitstops en bandenbeheer kunnen een uitslag kleuren. De simulatie van het WK zonder teamgenoot verandert de beoordeling niet.</p>
    <div class="doclinks">${doc('wk-uitleg.md','WK-simulatie')}${doc('incidenten.json','Bronnen per incident')}${doc('bronnen.md','Gegevens en licenties')}</div>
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
    if(tab==='alle'||!allMod.byRef.has(attr.driver)){modern=false}
    if(tab==='alle'){custom=null;length=5}
    against=attr.versus||'';
    go(url('coureur',{ref:attr.driver,year:+attr.yr||0}));return;
  }
  if(attr.compare){against=attr.compare;replace();return}
  if(attr.select){rowRef=attr.select;replace();$('.rp-root')?.scrollIntoView({block:'start'});return}
  if(attr.race){
    if(races.get(attr.race)[0]<1982){modern=false}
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
      if(races.get(k)[0]<1982){modern=false}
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
