import {season29 as yearOld, race29 as gpOld} from './scale29.mjs?v=30';
import {season29 as yearNew,race29 as gpNew,format29} from './scale30.mjs?v=30';
import {seasonDraw,seasonSensitivity26} from './evidence.mjs?v=30';
import {weights} from './ranking.mjs';
const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const f=(x,n=1)=>Number.isFinite(x)?x.toFixed(n).replace('.',','):'–';
const pct=x=>x==null?'–':f(100*x)+'%';
const fmt=x=>format29(x);
const note=s=>'<div class="note30">'+s+'</div>';
const table=(heads,rows)=>'<div class="scroll30"><table class="labtable"><thead><tr>'+heads.map(a=>'<th scope="col">'+a+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(a=>'<td>'+a+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const option=(id,name,v)=>'<option value="'+h(id)+'"'+(id===v?' selected':'')+'>'+h(name)+'</option>';
const card=(title,s)=>'<section class="paper"><h2>'+title+'</h2>'+s+'</section>';
const fact=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>';
const fold=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>';
const flag=(a,b)=>a==null||b==null?'–':'<span class="'+(a>b?'up':a<b?'down':'')+'">'+(a>b?'+':'')+f((a-b)/1000,3)+'</span>';
const names={analyse:'Cijfers vergelijken',netwerk:'Teamgenoten',toets:'Backtests',simulator:'Simulator'};
const pages={analyse:'Van 2.9 naar 3.0',netwerk:'Wie reed naast wie?',toets:'Wat voorspelt het model?',simulator:'Een ander kampioenschap'};
const url=(label,ref,y)=>'#'+label+'?id='+encodeURIComponent(ref)+'&jaar='+y;
const link=(id,y,txt)=>'<a href="'+url('coureur',id,y)+'">'+txt+'</a>';
const scores=(a,race=false)=>a.map((v,i)=>(race?(i?gpNew:gpOld):(i?yearNew:yearOld))(v));
function beforeAfter(a,race=false){
 const [base,peers,drive,both]=scores(a,race);
 return table(['Berekening','Cijfer','Verschil'],[['Versie 2.9',fmt(base),'–'],['Alleen teamnetwerk',fmt(peers),flag(peers,base)],['Alleen racemethode',fmt(drive),flag(drive,base)],['Beide · 3.0','<b>'+fmt(both)+'</b>',flag(both,base)]])+
 '<p class="hint">Elke proef begint opnieuw bij 2.9. Alle proeven gebruiken de nieuwe schaal. De rij voor 2.9 toont de oude schaal. De effecten kunnen elkaar beïnvloeden.</p>';
}
export function band30(row){
 if(!row?.valid||!row.weekends?.length)return null;
 let state=70+row.year;const n=row.calendar,values=[],draw=Array(n+1).fill(0);
 for(let i=0;i<1000;i++){
   draw.fill(0);
   for(let j=0;j<n;j+=2){
    let k=(state=state*16807%2147483647)%n;
    draw[k+1]++;if(j+1<n)draw[(k+1)%n+1]++;
   }
   values.push(yearNew(seasonDraw(row,weights(),draw)));
 }
 values.sort((a,b)=>a-b);return [values[50],values[949]];
}
function spread(model,row,value){
 const b=band30(row);if(!b)return '<p>Voor dit seizoen ontbreekt een volledige beoordeling.</p>';
 const s=seasonSensitivity26(model,row,weights());
 return '<p>In 90% van de 1.000 herhalingen ligt het cijfer tussen <b>'+fmt(b[0])+' en '+fmt(b[1])+'</b>.</p>'+
 '<div class="band" aria-hidden="true"><span style="left:'+b[0]/100+'%;width:'+(b[1]-b[0])/100+'%"></span><b style="left:'+value/100+'%"></b></div>'+
 (s?'<p>Laat je steeds één GP weg, dan varieert de positie op de seizoenslijst van <b>'+s.lo+' tot '+s.hi+'</b>.</p>':'')+
 '<p class="hint">We trekken blokken van twee opeenvolgende GP’s met teruglegging. De autokracht, kalibratie en andere coureurs blijven gelijk. De band laat alleen zien hoe zwaar de samenstelling van dit seizoen weegt.</p>';
}
export function duels30(model){
 const links=new Map(),add=(k,v)=>{if(!links.has(k))links.set(k,[]);links.get(k).push(v)};
 const groups=new Map();
 for(const x of model.entries)if(!x.indy&&!x.shared){
   const key=x.year+'/'+x.round+'/'+x.entrant;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(x);
 }
 for(const a of groups.values()){
   if(a.length!==2||a[0].ref===a[1].ref)continue;
   for(const [x,y] of [a,[a[1],a[0]]]){
     const clean=[x,y].every(t=>t.finish&&t.start&&!t.excluded23&&!t.duelBlocked)&&x.pos!==y.pos;
     const q=Number.isFinite(x.peerGap)&&x.peerGap!==0;
     if(clean||q)add(x.ref,{year:x.year,other:y.ref,win:clean?+(x.pos<y.pos):null,q:q?+(x.peerGap>0):null});
   }
 }
 return links;
}
function groupDuels(rows){
 const groups=new Map();
 for(const {other,year,win,q} of rows){
   if(!groups.has(other))groups.set(other,{id:other,w:0,l:0,q:0,z:0,years:new Set()});
   const r=groups.get(other);r.years.add(year);
   if(win!=null)r[win?'w':'l']++;if(q!=null)r[q?'q':'z']++;
 }
 return [...groups.values()];
}
const years=s=>{
 const blocks=[];
 for(const n of [...s].sort((a,b)=>a-b)){let t=blocks.at(-1);if(t&&t[1]===n-1)t[1]=n;else blocks.push([n,n])}
 return blocks.map(([a,b])=>a===b?a:a+'–'+String(b).slice(-2)).join(', ');
};
function duelsTable(gs,name,y){
 const result=(w,l)=>w+l?w+'–'+l:'–';
 return gs.length?table(['Tegenstander','Races','Kwali'],gs.map(g=>['<a href="'+url('netwerk',g.id,g.years.has(y)?y:Math.max(...g.years))+'">'+name(g.id)+'</a><small>'+years(g.years)+'</small>',result(g.w,g.l),result(g.q,g.z)])):'<p>Geen andere vergelijkbare duels.</p>';
}
function network({model,links,name,ref,year,season,active},linksToTest){
 const d=name(ref),full=links.get(ref)||[],direct=groupDuels(full);
 let out=card(d+' tegen teamgenoten','<p>Gewonnen en verloren duels over de hele loopbaan. Per GP vergelijken we bruikbare finishes en kwalificatietijden apart. Klik op een naam om verder te kijken.</p>'+duelsTable(direct,name,year));
 const current=direct.filter(x=>x.years.has(year)),off=direct.filter(x=>!x.years.has(year));
 const stat=active.find(x=>x.peerForm30)?.peerForm30;
 if(stat)out+=card('Vorm in '+year,'<p>Het onderlinge raceverschil was over '+stat.n+' vergelijkingen <b>'+f(Math.abs(stat.gap),2)+' modeleenheid'+(stat.gap>=0?' gunstiger':' ongunstiger')+'</b> dan het netwerk van andere teamgenoten verwachtte.</p><p class="hint">Deze afwijking is naar nul afgezwakt bij weinig duels. Zowel de vorm van beide rijders als de aansluiting bij de auto kan een rol spelen. Er volgt geen extra bonus of aftrek.</p>');
 const byYear=new Map();
 for(const e of model.entries)if(e.ref===ref&&!e.indy&&e.peerForm30&&e.start){
    if(!byYear.has(e.year))byYear.set(e.year,{teams:new Set(),mates:new Set(),...e.peerForm30});
    const v=byYear.get(e.year);v.teams.add(e.team);if(e.teammate)v.mates.add(name(e.teammate));
 }
 if(byYear.size>1)out+=fold('Hetzelfde niveau bij een andere auto?', '<p>Per seizoen vergelijken we het gemeten raceverschil met wat beide rijders bij andere teamgenoten lieten zien. Positief betekent beter dan verwacht. Een teamwissel verandert ook de tegenstander. De uitkomst bewijst geen oorzakelijk verband.</p>'+
    table(['Seizoen','Duels','Afwijking'],[...byYear].map(([y,g])=>[link(ref,y,y+' · '+h([...g.teams].join(' / ')))+'<small>'+[...g.mates].join(', ')+'</small>',g.n,(g.gap>0?'+':'')+f(g.gap,2)])));
 const duo=(x)=>{
  const prior=groupDuels((links.get(x.id)||[]).filter(o=>o.other!==ref));
  const row=active.find(e=>e.teammate===x.id);
  if(x.years.has(year)){
    const nearby=gs=>gs.filter(g=>[...g.years].some(t=>Math.abs(t-year)<=9));
    for(const g of nearby(prior))linksToTest.set([x.id,g.id].sort().join('/'),name(x.id)+' en '+name(g.id));
    for(const g of nearby(prior))for(const person of nearby(groupDuels(links.get(g.id)||[]))){
      if(person.id===x.id||person.id===ref)continue;
      const k=[g.id,person.id].sort().join('/');
      if(!linksToTest.has(k))linksToTest.set(k,name(g.id)+' en '+name(person.id)+' (via '+name(x.id)+')');
    }
  }
  const cover=row?.support27mate;
  const text=cover?'<p class="hint">Voor '+year+' levert '+name(cover[0])+' '+cover[2]+'% van het gewicht in de directe racevergelijkingen van '+name(x.id)+' met andere teamgenoten.</p>':'';
  return text+duelsTable(prior,name,year);
 };
 return out+card('Hoe deden die teamgenoten het elders?','<p>Onder elke naam lees je de resultaten vanuit die coureur. De duels met '+d+' zijn hier weggelaten. De tabellen tonen alle jaren. Voor het cijfer gebruiken we hoogstens negen jaar aan weerszijden van het gekozen seizoen.</p>'+current.map(g=>'<h3>'+name(g.id)+'</h3>'+duo(g)).join('')+off.map(g=>fold(name(g.id),duo(g))).join(''));
}

function comparison(ctx,pack){
 const {model,data,name,ref,year,season,active}=ctx;
 const si=model.seasons.indexOf(season),values=pack.seasons[si];
 const rankByVersion=[0,3].map(k=>{
   const ids=pack.races.flatMap((a,i)=>a[k]!=null&&model.entries[i].finish&&!model.entries[i].indy?[i]:[]);
   ids.sort((a,b)=>pack.races[b][k]-pack.races[a][k]||model.entries[a].ref.localeCompare(model.entries[b].ref,'en'));
   return new Map(ids.map((id,j)=>[id,j+1]));
 });
 const rows=[];
 for(const [i,e] of model.entries.entries()){
   if(e.ref!==ref||e.year!==year||e.indy!==season.indy||pack.races[i][3]==null)continue;
   rows.push({e,a:pack.races[i],ranks:rankByVersion.map(m=>m.get(i)),gp:data.races.find(g=>g[0]===year&&g[1]===e.round)?.[2]??'GP '+e.round});
 }
 const yearRank=i=>1+model.seasons.filter((x,k)=>x.valid&&(pack.seasons[k][i]>values[i]||pack.seasons[k][i]===values[i]&&(x.ref.localeCompare(ref,'en')<0||x.ref===ref&&x.year<year))).length;
 const [v,,,w]=scores(values);
 const goat=pack.goat.map(g=>g.find(x=>x[0]===ref));
 const seasonTitle=link(ref,year,name(ref)+' · '+year)+(season.indy?' · Indy 500':'');
 const rank=season.valid?'<p>Van <b>plek '+yearRank(0)+'</b> naar <b>plek '+yearRank(3)+'</b> tussen alle '+pack.meta[0].n+' beoordeelde seizoenen.</p>':'<p class="hint">Buiten de lijst van volledige seizoenen.</p>';
 const figures='<div class="hero30">'+fact('Versie 2.9',fmt(v))+fact('Versie 3.0',fmt(w))+fact('Verschil',flag(w,v))+'</div>';
 const races=rows.map(({e,a,gp,ranks})=>{
   const [before,,,after]=scores(a,true);
   const detail='<a href="#archief?gp='+year+'-'+e.round+'&id='+encodeURIComponent(ref)+'">'+h(gp)+'</a>';
   const pos=n=>n?'<small>#'+n+'</small>':'';
   return [detail,fmt(before)+pos(ranks[0]),fmt(after)+pos(ranks[1]),flag(after,before)];
 });
 const options=rows.map(({gp},i)=>option(i,gp,0)).join('');
 const car=active.filter(e=>e.start&&Number.isFinite(e.power));
 const min=Math.min(...car.map(x=>x.carRank)),max=Math.max(...car.map(x=>x.carRank));
 return card(seasonTitle,figures+rank+fold('Waar komt het verschil vandaan?',beforeAfter(values))+
 (goat.every(Boolean)?fold('GOAT-cijfer over de vijf beste jaren',beforeAfter(goat.map(x=>x[1]))+'<p>Positie onder alle toegelaten coureurs van '+goat[0][2]+' naar '+goat[3][2]+'.</p>'):'')+
 '<p class="hint"><a href="'+url('netwerk',ref,year)+'">Teamgenoten en gevoeligheid onderzoeken →</a></p>')+
 (rows.length?card('De races van '+year,'<p class="hint">Onder elk cijfer staat de positie tussen alle beoordeelde races. Tik op de GP voor het wedstrijdverloop.</p>'+table(['Grand Prix','2.9','3.0','Verschil'],races)+
 '<div class="picks"><label>Berekening per race<select id="labGP">'+options+'</select></label></div><div id="labDetail"></div>'):'')+
 (season.valid?card('Hoe stabiel is dit seizoen?',spread(model,season,w)):'')+
 (car.length?card('De auto door het seizoen','<p>De geschatte autokracht varieert van plek '+min+' tot '+max+' onder de teams. Voor elke schatting blijft dat weekend buiten de berekening.</p>'+
 fold('Bekijk de ontwikkeling',table(['Ronde','Team','Auto','Finish'],car.map(e=>[String(e.round),h(e.team),'P'+e.carRank,e.finish?'P'+e.pos:'–'])))):'')+
 fold('Wat vergelijken we?', '<p>Beide versies gebruiken dezelfde 867 coureurs en hetzelfde archief. De vergelijking gebruikt de standaardinstellingen van alle tijden, inclusief incidenten. Filteren op Modern verandert geen enkel cijfer. De mediaan van de absolute verschuiving in de seizoenslijst is '+pack.meta[0].medianShift+' plekken. '+pack.meta[0].elite+' seizoenen scoren minimaal 9,75.</p>');
}
export function testsHTML(b,c,name){
 const g=b.groups[0],change=100*(g.accuracy-g.oldAccuracy);
 const labels=table(['Test','Duo’s¹','2.9','3.0'],b.groups.filter(x=>!['simple','flat'].includes(x.id)).map(x=>[h(x.label),x.n+'/'+x.eligible,pct(x.oldAccuracy),pct(x.accuracy)]));
 const err=table(['Test','2.9','3.0'],b.groups.filter(x=>!['simple','flat'].includes(x.id)).map(x=>[h(x.label)+'<small>'+x.marginN+' duo’s</small>',f(x.oldMae*100,2),f(x.mae*100,2)]));
 const cars=table(['Jaren','2.9','Gelijker','Sneller'],c.rows.map(r=>[r.lo+'–'+r.hi+(r.near?'<small>Rond gemiddeld</small>':'')+'<small>'+r.n+' metingen</small>',...r.mae.map(x=>f(x,3))]));
 const eras=table(['Seizoenen','Auto','Rijder','Finish'],c.eras.map(r=>[r.lo+'–'+r.hi+'<small>'+r.n+' GP’s</small>',f(r.carSpread,2),f(r.driverSpread,2),pct(r.finish)]));
 return card('Ongeziene seizoenen · '+b.test.join('–'),
 '<div class="hero30">'+fact('2.9 goed',Math.round(g.oldAccuracy*g.n)+' / '+g.n)+fact('3.0 goed',g.correct+' / '+g.n)+fact('Verschil',f(change)+' pp')+'</div>'+
 '<p>Elk jaar doen we de voorspelling opnieuw met alleen eerdere seizoenen. Wie eindigt vaker voor zijn teamgenoot? We kennen achteraf welke duels bruikbaar waren. We toetsen het netwerk van teamgenoten, niet de hele GOAT-lijst.</p>'+
 note('Het 95%-interval voor het verschil loopt van <b>'+f(g.deltaLo*100)+' tot +'+f(g.deltaHi*100)+' procentpunt</b>. Een verbetering in voorspelkracht is niet aangetoond. Deze controle levert geen punten op.')+
 labels+'<p class="hint">¹ Voorspelbare duo’s per seizoen tegenover alle besliste duo’s met minstens vijf bruikbare vergelijkingen. De groepen overlappen. Zowel 2.9 als 3.0 moet een voorspelling hebben.</p>'+
 fold('Hoe groot was het verschil tussen de coureurs?','<p>Gemiddelde absolute afwijking van het voorspelde aandeel gewonnen duels, in procentpunten. Hier tellen ook gelijke eindstanden mee.</p>'+err+
 '<p>De eerste rij bevat '+g.duels+' onderlinge raceduitslagen. De gemiddelde kwadratische fout per duel (Brier-score) is '+f(g.oldBrier,3)+' voor 2.9 en '+f(g.brier,3)+' voor 3.0. Lager is beter.</p>')+
 fold('Hoe is de test opgezet?','<p>De omzetting naar kansen is geschat op '+b.train.join('–')+'. In de hoofdtest mag een eerdere samenwerking meetellen. De blinde test verwijdert ook alle eerdere ontmoetingen van hetzelfde duo. De website berekent het niveau van een tegenstander achteraf, met omliggende jaren en zonder hun rechtstreekse duels.</p><p>We trekken 5.000 keer blokken van drie seizoenen voor het interval. We kunnen met deze gegevens geen fictieve titelstrijd tussen tijdperken bewijzen.</p><a href="https://github.com/hound83/f1-goat/blob/main/research30/peers.md">Lees de opzet en alle controles ↗</a>'))+
 card('Controleer een voorspelling','<p>Verwacht en werkelijk aandeel gewonnen raceduels voor de eerstgenoemde rijder. Gelijke eindstanden staan er ook bij.</p>'+
 '<div class="picks"><label>Zoek een coureur, team of jaar<input id="labFind" type="search" placeholder="Bijvoorbeeld Pérez, Ferrari of 2021"></label></div><div id="checkRows"></div>')+
 card('Twee alternatieve autoschattingen','<p>Hoeveel plaatsen wijkt de verwachte finish van een gemiddelde vervanger af van de echte finish? Een lager getal is beter.</p>'+cars+
 '<p>Bij ‘Gelijker’ krijgt de tweede rijder met minder metingen relatief meer gewicht. Bij ‘Sneller’ tellen daarbovenop recente veranderingen zwaarder mee. Geen van beide verlaagt de fout overtuigend. De autoschatting van 2.9 blijft van kracht.</p>'+
 fold('Wat zegt dit over de auto?','<p>De echte rijder kan sterker of zwakker zijn dan de fictieve vervanger. Daarom vergelijken we ook rijders dicht bij het veldgemiddelde. De werkelijke groep finishers is bekend. De vijf groepen voor de autoschatting laten steeds hele weekenden weg, maar kunnen latere weekenden gebruiken.</p>'))+
 card('Hoe verschilt het veld per tijdperk?',eras+'<p>Gemiddelde spreiding van de geschatte auto- en rijderssterkte per GP, in interne eenheden. De laatste kolom toont het aandeel bruikbare finishes. De vroege archieven zijn dunner en de autoschaal verschilt vóór 1982. Een kleinere spreiding bewijst geen hoger gemiddeld niveau. We kennen geen tijdperkbonus toe.</p>');
}
export function checkRows(rows,name,q=''){
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const a=rows.filter(x=>norm([name(x.a),name(x.b),x.team,x.year].join(' ')).includes(norm(q))).slice().reverse();
 return a.length?table(['Duo','2.9','3.0','Echt'],a.map(x=>['<span class="pairname"><span>'+name(x.a)+'</span><span>'+name(x.b)+'</span></span><small>'+x.year+' · '+h(x.team)+'</small>',pct(x.oldP),pct(x.p),x.wins+'/'+x.n])):'<p>Geen vergelijkbaar duo gevonden in deze testjaren.</p>';
}

export function mountLab(root,{model,data,loadJSON,tab,ref,year,incidents}){
 let disposed=false,cleanup=null,probe=null;
 const people=new Map(model.drivers.map(d=>[d.ref,d.name]));
 const name=id=>h(people.get(id)??id);
 const driverRows=model.drivers.slice().sort((a,b)=>a.name.localeCompare(b.name,'nl'));
 if(!people.has(ref)){ref=tab==='netwerk'?'perez':'max_verstappen';year=2024}
 const ys=model.seasons.filter(e=>e.ref===ref).sort((a,b)=>b.year-a.year||+a.indy-+b.indy);
 const season=ys.find(x=>x.year===year)??ys.find(x=>x.valid)??ys[0];
 year=season?.year??2024;
 const nav=Object.entries(names).map(([id,label])=>'<a href="'+(id==='analyse'||id==='netwerk'?url(id,ref,year):'#'+id)+'"'+(id===tab?' aria-current="page"':'')+'>'+label+'</a>').join('');
 const title=pages[tab];
 document.title=title+' · F1 GOAT';
 root.innerHTML='<div class="lab30"><div class="tag">F1 GOAT · Lab</div><h1>'+title+'</h1><div class="labnav" role="navigation" aria-label="Onderdelen van het Lab">'+nav+'</div><div id="labBody"><p role="status">Berekeningen laden…</p></div></div>';
 const find=s=>root.querySelector(s),box=find('#labBody');
 const show=async()=>{
  if(tab==='simulator'){
   const {mountSim}=await import('./sim30.mjs?v=30');
   if(disposed)return;box.innerHTML='';cleanup=mountSim(box,model);return;
  }
  if(tab==='toets'){
   const [b,c]=await Promise.all([loadJSON('backtest30.json'),loadJSON('car30.json')]);
   if(disposed)return;
   box.innerHTML=testsHTML(b,c,name);
   const update=()=>{find('#checkRows').innerHTML=checkRows(b.rows,name,find('#labFind').value)};
   find('#labFind').oninput=update;update();return;
  }
  const pack=await loadJSON('compare30.json.gz');if(disposed)return;
  if(pack.races.length!==model.entries.length||pack.seasons.length!==model.seasons.length)throw Error('De scoretabellen horen niet bij dit archief.');
  if(!season)throw Error('Geen gegevens voor dit jaar.');
  const active=model.entries.filter(x=>x.ref===ref&&x.year===year&&x.indy===season.indy);
  const links=duels30(model),linksToTest=new Map();
  const ctx={ref,year,model,data,name,season,active,links};
  const picks='<div class="picks"><label class="grow">Coureur<select id="labDriver">'+driverRows.map(d=>option(d.ref,d.name,ref)).join('')+'</select></label><label>Seizoen<select id="labYear">'+[...new Set(ys.map(y=>y.year))].map(y=>option(y,y,year)).join('')+'</select></label></div>';
  const content=tab==='analyse'?comparison(ctx,pack):network(ctx,linksToTest);
  box.innerHTML=(!incidents?note('Deze vergelijkingen tonen de standaardversie met incidentcorrectie.'):'')+picks+content;
  find('#labDriver').onchange=e=>{location.hash=url(tab,e.target.value,year)};
  find('#labYear').onchange=e=>{location.hash=url(tab,ref,e.target.value)};
  if(tab==='analyse'){
   const select=find('#labGP');
   if(select){
    const indices=model.entries.flatMap((e,i)=>e.ref===ref&&e.year===year&&e.indy===season.indy&&pack.races[i][3]!=null?[i]:[]);
    const display=()=>{const i=indices[+select.value];find('#labDetail').innerHTML=beforeAfter(pack.races[i],true)};
    select.onchange=display;display();
   }
   return;
  }
  if(season.indy||!season.valid)return;
  const before=yearNew(pack.seasons[model.seasons.indexOf(season)][3]);
  const options=[['past','Geen later bewijs per seizoen'],['curve','Geen loopbaancurve'],...linksToTest];
  for(const y of [...new Set(model.entries.filter(e=>e.ref===ref&&e.teammate&&!e.indy&&Math.abs(e.year-year)<=9).map(e=>e.year))].sort((a,b)=>b-a))options.push(['year'+y,'Alle netwerkduels uit '+y]);
  const selector='<div class="picks"><label class="grow">Wat laten we weg of veranderen we?<select id="labOmit">'+options.map(([id,text])=>option(id,text,'past')).join('')+'</select></label><button type="button" class="labbtn" id="runProbe">Herbereken</button></div><output id="probeOut" aria-live="polite"></output>';
  box.insertAdjacentHTML('beforeend',card('Hoeveel hangt af van één vergelijking?','<p>Bereken het seizoen van '+name(ref)+' opnieuw. We verwijderen het gekozen bewijs uit alle netwerken en schatten de cijfers opnieuw. De auto’s, de werkelijke uitslagen en de kalenderervaring blijven gelijk.</p>'+selector+'<p class="hint">Je kunt de directe en indirecte vergelijkingen van een teamgenoot weglaten. De eigen onderlinge duels zijn al weggelaten bij de schatting van elkaars niveau. Bij de tijdsgrens blijft elke netwerkschatting beperkt tot het betreffende seizoen en eerdere jaren. We gebruiken alle tijden en de standaardweging.</p>'));
  const button=find('#runProbe'),pick=find('#labOmit'),out=find('#probeOut');
  pick.onchange=()=>{out.textContent=''};
  button.onclick=()=>{
    if(probe)return;
    const k=pick.value;
    const peerOptions=k==='past'?{pastOnly:true}:k==='curve'?{career:false}:k.startsWith('year')?{omitYear:+k.slice(4)}:{omit:k};
    const done=msg=>{probe?.terminate();probe=null;if(disposed)return;button.disabled=pick.disabled=false;out.innerHTML=msg};
    button.disabled=pick.disabled=true;out.textContent='Alle seizoenen opnieuw berekenen…';
    try{
     probe=new Worker(new URL('./probe30-worker.mjs?v=30',import.meta.url),{type:'module'});
     probe.onerror=()=>done('Berekening mislukt. Probeer het opnieuw.');
     probe.onmessage=({data:{result:r,error}})=>done(error?h(error):!r?'Dit seizoen heeft geen cijfer.':'<div class="hero30">'+fact('Standaard',fmt(before))+fact('In de proef',fmt(r.value))+fact('Verschil',flag(r.value,before))+'</div>'+(r.rank?'Nieuwe positie op de seizoenslijst <b>'+r.rank+'</b>.':''));
     probe.postMessage({year,ref,peerOptions});
    }catch{done('De herberekening kon niet starten.')}
  };
 };
 show().catch(e=>{if(!disposed)box.textContent='Laden mislukt. '+e.message});
 return ()=>{disposed=true;cleanup?.();probe?.terminate()};
}
