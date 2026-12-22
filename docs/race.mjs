// Race detail for the v2 explorer. All driver navigation is delegated by the shell.
import {combine, components, weights} from './ranking.mjs';
const h = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
const ok = Number.isFinite;
const fmt = (n,dec=2) => ok(n) ? n.toFixed(dec).replace('.',',') : '–';
const grade = n => ok(n) ? fmt(n/1000) : '–';
const pos = n => +n > 0 ? 'P'+(+n) : '–';
const finish = t => pos(t) !== '–' ? pos(t) : ({R:'Uit',D:'DSQ',E:'EX',W:'DNS',F:'DNQ',N:'NC'})[t] || '–';
const names = {fault:'Eigen fout', victim:'Door een ander geraakt', mechanical:'Technisch probleem',
  disputed:'Betwist incident', context:'Racecontext'};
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
  if(!event && !e.spinApplied)return '';
  let effect='';
  if (e.incidentApplied) effect='De uitval telt mee als een mislukte race.';
  else if (e.spinApplied) effect='De uitslagbron vermeldt een spin. Het model past hiervoor een beperkte correctie toe.';
  else if (event?.kind==='fault' && !e.incident) effect='Handmatige correcties staan uit.';
  return '<aside class="rp-note"><b>'+h(names[event?.kind] || 'Spin')+'</b> '+
    h(event?.note)+' '+h(effect)+' '+source(event?.url)+'</aside>';
}
function related(items,idx,incidents) {
  const people=items.filter(({entry:e},j)=>j!==idx && (incidents.some(t=>t.ref===e.ref)||e.spinApplied));
  if(!people.length)return '';
  return '<div class="rp-other"><span>Ook toegelicht</span>'+people.map(({row:r,entry:e})=>
    '<button type="button" data-select="'+h(e.ref)+'">'+h(r[0])+'</button>').join('')+'</div>';
}
function breakdown(e, w) {
  const labels = ['Race','Kwalificatie','Tempo','Controle'];
  const values = components.map((key,i)=>[labels[i],e[key],w[i]]).filter(([, ,weight])=>weight>0);
  const total = values.reduce((n,[,v,w])=>n+(ok(v)?w:0),0);
  if (!total || e.neutral) return '<p class="rp-muted">Bij deze weging zijn er geen bruikbare deelmetingen voor deze deelname.</p>';
  return '<div class="rp-bars">'+values.map(([k,v,w])=>'<div><span>'+k+'</span><span class="rp-track">'+
    (ok(v)?'<i style="width:'+Math.min(100,Math.max(0,v/100))+'%"></i>':'')+'</span><b>'+grade(v)+'</b><small>'+
    (ok(v)?fmt(100*w/total,0)+'%':'–')+'</small></div>').join('')+
    '</div><p class="rp-muted">Cijfer en aandeel per onderdeel. Ontbrekende metingen tellen niet mee.</p>';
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
function raceTable(items,idx,w) {
  return '<div class="rp-scroll"><table class="rp-results"><thead><tr><th>Finish</th><th>Coureur</th><th class="rp-wide">Kwali</th><th>Start</th><th class="rp-wide">Ronden</th><th>Cijfer</th></tr></thead><tbody>'+
    items.map(({row:r,entry:e},i)=>'<tr'+(idx===i?' class="rp-current"':'')+'><td>'+finish(r[4])+'</td>'+
      '<td><button type="button" data-select="'+h(e.ref)+'"'+(idx===i?' aria-current="true"':'')+'>'+h(r[0])+'</button><small>'+h(r[1])+(r[2]!=null?' · #'+h(r[2]):'')+'</small></td>'+
      '<td class="rp-wide">'+pos(r[6])+'</td><td>'+(r[3]===0&&e.start?'Pit':pos(r[3]))+'</td>'+
      '<td class="rp-wide">'+h(r[5]??'–')+'</td><td>'+ (e.neutral?'–':grade(combine(e,w)))+'</td></tr>').join('')+
    '</tbody></table></div>';
}
export function renderRace(data,race,entries,ref,modern,custom=null){
  const [year,round,name,date,circuit,rows]=race;
  modern=!!modern && year>=1982;
  const items=rows.map((row,i)=>({row,entry:entries[i] || {}}));
  const idx=Math.max(0,items.findIndex(v=>v.entry.ref===ref));
  const {row:r,entry:e}=items[idx];
  const incidents=(data.incidents||[]).filter(a=>a.year===year && a.round===round);
  const event=incidents.find(a=>a.ref===e.ref);
  const vegas=year===2026&&round===21;
  const w=custom||weights(modern);
  const score=combine(e,w);
  const time=new Date(date+'T00:00:00Z');
  const sessionLabels=r[8]||r[9]?['Q1','Q2','Q3']:['Kwalificatietijd'];
  const times=sessionLabels.map((s,i)=>r[7+i]?s+' '+h(r[7+i]):'').filter(Boolean);
  const fields=[['Kwalificatie',pos(r[6])],['Start',r[3]===0&&e.start?'Pitstraat':pos(r[3])],['Finish',finish(r[4])],['Ronden',r[5]??'–']];
  const duel=e.teammate&&items.find(x=>x.entry.ref===e.teammate);
  const duplicate=items.filter(x=>x.entry.ref===e.ref).length>1;
  return '<article class="rp-root">'+
    '<div class="rp-head"><div class="rp-meta">'+h(year)+' &nbsp; / &nbsp; GP '+pad2(round)+'</div><h2>'+h(name)+'</h2>'+
    '<p>'+h(circuit)+' · '+h(ok(time.getTime())?time.toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):date)+'</p></div>'+
    '<div class="rp-panel"><div class="rp-flex"><div><button type="button" class="rp-name" data-driver="'+h(e.ref)+'">'+h(r[0])+' ↗</button>'+
    '<p class="rp-muted">'+h(r[1])+(r[2]!=null?' · #'+h(r[2]):'')+'</p></div>'+
    '<div class="rp-grade"><small>'+(modern?'Modern':'Alle tijden')+'</small><strong>'+(e.neutral?'–':grade(score))+'</strong><span> / 10</span></div></div>'+
    '<dl class="rp-facts">'+fields.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+h(v)+'</dd></div>').join('')+'</dl>'+
    (times.length?'<p class="rp-muted">'+times.join(' &nbsp; · &nbsp; ')+'</p>':'')+
    (e.qualProxy?'<p class="rp-muted">Voor de kwalificatiescore is alleen een schatting zonder rondetijd beschikbaar.</p>':'')+
    (duplicate?'<p class="rp-muted">Deze coureur staat vaker in de uitslag. Hier zie je de eerste vermelding.</p>':'')+
    incidentInfo(event,e)+related(items,idx,incidents)+
    '<div class="rp-split"><section><h3>Opbouw van het cijfer</h3>'+breakdown(e,w)+'</section>'+
    '<section><h3>Verwachting voor deze auto</h3>'+
    (ok(e.car)?'<p class="rp-expected">P'+fmt(e.car,1)+(ok(e.win)?' <span>·</span> '+(e.win>0&&e.win<.001?'&lt; 0,1':fmt(e.win*100,1))+'% winstkans':'')+'</p>'+
      '<p class="rp-muted">Geschat voor een gemiddelde coureur tegen de finishers.'+
      (e.carN>0?' Gebaseerd op '+h(e.carN)+(e.carN===1?' andere GP.':' andere GP’s.'):' Geen andere bruikbare GP’s voor deze auto.')+'</p>':
      '<p class="rp-muted">Geen betrouwbare autoschatting beschikbaar.</p>')+
    (duel?'<p class="rp-peer">Zelfde constructeur · <button type="button" data-select="'+h(duel.entry.ref)+'">'+h(duel.row[0])+'</button> '+finish(duel.row[4])+'</p>':'')+
    '</section></div>'+timing(r)+'</div>'+
    makePlot(items,idx,vegas)+
    '<div class="rp-panel rp-last"><h3>Uitslag en beoordeling</h3><p class="rp-muted">Kies een naam voor de analyse van deze GP. Een cijfer kan ook op een deel van het weekend berusten.</p>'+
    raceTable(items,idx,w)+'<p class="rp-muted">Uit = uitgevallen · DSQ = gediskwalificeerd · DNS = niet gestart · DNQ = niet gekwalificeerd · NC = niet geklasseerd · EX = uitgesloten.</p></div></article>';
}

export function initRace(el){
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
      [a,b].map((s,i)=>point(s,n)?'<circle cx="'+X+'" cy="'+y(point(s,n))+'" r="4.3" stroke="white" stroke-width="1.5" fill="'+(i?'#da362c':'#244ccc')+'"/>':'').join('');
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
      return '<path d="'+d+'" stroke="'+(s===a?'#244ccc':s===b?'#da362c':'#c3cad6')+'" stroke-width="'+(chosen.includes(s)?2.4:1)+'" stroke-linecap="round" stroke-linejoin="round" fill="none"'+(s===b?' stroke-dasharray="6 3"':'')+'/>';
    }).join('');
    box.innerHTML='<svg aria-hidden="true" width="100%" height="206" viewBox="0 0 '+width+' 206" fill="#627085" font-size="11">'+positions+rounds+tracks+'<g class="rp-probe"></g></svg>';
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
