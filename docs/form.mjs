// Descriptive form and car-context comparisons. They never add points to a rating.
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const num = Number.isFinite;
const fmt = (v,n=2) => num(v) ? v.toFixed(n).replace('.',',') : '–';
const delta = n => !num(n)?'–':(n>=.005?'+':n<=-.005?'−':'')+fmt(Math.abs(n));
const mean = a => a.length ? a.reduce((a,b)=>a+b,0)/a.length : null;
const score = rows => mean(rows.map(x=>x.rating).filter(num));
const duel = rows => {
  const valid=rows.filter(r=>r.duel===1||r.duel===0);
  return valid.length ? valid.filter(r=>r.duel===1).length+' / '+valid.length : '–';
};
function bar(x) {
  return '<span class="fm-grade">'+(num(x)?'<svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="8" rx="3" fill="#e1e7f2"/><rect width="'+Math.max(0,Math.min(x*10,100))+'" height="8" rx="3" fill="#244ccc"/><path d="M50 0V8" stroke="#fff" stroke-width="2"/></svg>':'')+'<b>'+fmt(x)+'</b></span>';
}
function uniqueStarts(rows) {
  // A driver who appears twice in one race should not get two votes or a
  // fabricated constructor change. Leave that race out of these comparisons.
  const seen=new Map();
  for(const entry of rows) {
    if(!entry.start || entry.indy) continue;
    const k=entry.year+'/'+entry.round;
    seen.set(k,seen.has(k)?null:entry);
  }
  return [...seen.values()].filter(Boolean).sort((a,b)=>a.year-b.year || a.round-b.round);
}
function periods(calendar,rows) {
  const count=Math.ceil(calendar.length/6);
  const out=[];
  let index=0;
  for(let i=0;i<count;i++){
    const size=Math.floor(calendar.length/count)+(i<calendar.length%count?1:0);
    const gp=calendar.slice(index,index+size); index+=size;
    const block=rows.filter(e=>gp.includes(e.round));
    const teams=new Set(block.map(e=>e.team));
    const cars=block.filter(e=>e.carN>=2&&num(e.carRank));
    const graded=block.filter(e=>num(e.rating));
    out.push({
      label:gp.length===1 ? String(gp[0]):gp[0]+'–'+gp[gp.length-1],
      block,team:teams.size===1?[...teams][0]:null,
      rank:mean(cars.map(e=>e.carRank)), nCar:cars.length,
      n:graded.length, avg:score(graded), eligible:cars.length>=3&&graded.length>=3&&teams.size===1
    });
  }
  return out;
}
function observations(blocks) {
  const valid=blocks.filter(b=>b.eligible);
  if(valid.length<2)return '';
  const a=valid[0], b=valid.at(-1), change=b.rank-a.rank, diff=b.avg-a.avg;
  let car=change>=.5?'De auto zakte terug':change<=-.5?'De auto klom in de rangorde':'De auto bleef op ongeveer dezelfde plek';
  if(a.team!==b.team)car='De coureur wisselde van constructeur';
  const carText=car+' ('+fmt(a.rank,1)+' → '+fmt(b.rank,1)+').';
  const form=Math.abs(diff)<.25?'Het GP-cijfer bleef vrijwel gelijk':diff>0?'Het GP-cijfer steeg':'Het GP-cijfer daalde';
  const formText=form+' ('+fmt(a.avg)+' → '+fmt(b.avg)+').';
  return '<div class="fm-observe"><b>GP '+a.label+' versus '+b.label+'</b> '+carText+' '+formText+'</div>';
}
function formTable(blocks,names) {
  const rows=blocks.map(b=>{
    const rivals=[...new Set(b.block.filter(r=>num(r.duel)&&r.teammate).map(r=>r.teammate))];
    const labels=rivals.map(key=>names.get(key)||key);
    return '<tr><th scope="row">GP '+b.label+'</th><td>'+fmt(b.rank,1)+'</td><td>'+bar(b.avg)+'</td><td>'+b.n+'</td><td>'+duel(b.block)+
      (labels.length?'<small>'+esc(labels.join(', '))+'</small>':'')+'</td></tr>';
  }).join('');
  return '<table class="fm-trend"><thead><tr><th>Periode</th><th>Auto</th><th>GP-cijfer</th><th title="Grand Prix met cijfer">n</th><th>Teamduels</th></tr></thead><tbody>'+rows+'</tbody></table>';
}
function carTable(rows) {
  const bins=[['1e',1,1],['2e–3e',2,3],['4e–6e',4,6],['7e of lager',7,Infinity]];
  return '<div><h4>Per geschatte autokracht</h4><table><thead><tr><th>Teamrang</th><th>GP-cijfer</th><th>GP’s</th><th>Duels</th></tr></thead><tbody>'+
    bins.map(([name,lo,hi])=>{
      const group=rows.filter(r=>r.carN>=2&&r.carRank>=lo&&r.carRank<=hi&&num(r.rating));
      return '<tr><th scope="row">'+name+'</th><td>'+bar(score(group))+'</td><td>'+group.length+'</td><td>'+duel(group)+'</td></tr>';
    }).join('')+'</tbody></table></div>';
}
function changesTable(changes) {
  const states=[['Auto stijgt',-1],['Vrijwel gelijk',0],['Auto zakt',1]];
  return '<div><h4>Bij veranderende autokracht</h4><table><thead><tr><th>Teamrang</th><th>Vóór</th><th>Na</th><th>Verschil</th><th title="Aantal overgangen">n</th></tr></thead><tbody>'+
    states.map(([label,dir])=>{
      const pairs=changes.filter(c=>c.direction===dir);
      const old=mean(pairs.map(p=>p.prev.avg)), next=mean(pairs.map(p=>p.now.avg));
      return '<tr><th scope="row">'+label+'</th><td>'+fmt(old)+'</td><td>'+fmt(next)+'</td><td><b>'+delta(pairs.length?next-old:null)+'</b></td><td>'+pairs.length+'</td></tr>';
    }).join('')+'</tbody></table><p>Gemiddeld GP-cijfer in opeenvolgende periodes bij hetzelfde team en in hetzelfde jaar. Elke overgang telt één keer.</p></div>';
}
export function renderForm(data, entries, ref, year, modern) {
  const input=entries.filter(e=>e.ref===ref);
  const starts=uniqueStarts(input);
  const indy=new Set(input.filter(e=>e.start&&e.indy).map(e=>e.year)).size;
  if(!starts.length)return '<div class="fm-root"><p>'+(indy?'Deze coureur heeft alleen starts in de Indianapolis 500. Dit veld wordt apart gemeten en valt buiten de vormvergelijking.':'Er zijn te weinig afzonderlijke starts voor een vergelijking.')+'</p></div>';
  const alltime=!modern||starts.some(e=>e.year<1982);
  const years=new Map(),calendar=new Map();
  for(const e of starts) {
    if(!years.has(e.year))years.set(e.year,[]);
    const mark=alltime?e.score:e.modern;
    // Do not mix qualifying-only starts with observed race weekends.
    const rating=num(mark)&&num(e.race)&&!e.neutral ? mark/1000 : null;
    years.get(e.year).push({...e,rating});
  }
  for(const [y,round,name] of data.races) {
    if(!years.has(y)||name==='Indianapolis 500')continue;
    if(!calendar.has(y))calendar.set(y,[]);
    calendar.get(y).push(round);
  }
  const changes=[],career=[];
  let selected=[];
  for(const [y,rows] of years) {
    career.push(...rows);
    const blocks=periods((calendar.get(y)||[]).sort((a,b)=>a-b),rows);
    if(y===+year)selected=blocks;
    for(let i=1;i<blocks.length;i++){
      const prev=blocks[i-1],now=blocks[i];
      if(!prev.eligible || !now.eligible || now.team!==prev.team)continue;
      const diff=now.rank-prev.rank;
      changes.push({prev,now,direction:Math.abs(diff)<.5 ? 0 : Math.sign(diff)});
    }
  }
  const names=new Map(data.drivers.map(d=>[d.ref,d.name]));
  const validCount=career.filter(e=>num(e.rating)&&num(e.carRank)&&e.carN>=2).length;
  return '<div class="fm-root"><div class="fm-heading"><h3>Vorm in '+esc(year)+'</h3><span>'+(alltime?'Alle tijden':'Modern')+'</span></div>'+
    (selected.length?observations(selected)+formTable(selected,names):'<p>Geen afzonderlijke GP-starts buiten Indianapolis dit seizoen.</p>')+
    '<p>De vorm en loopbaanvergelijking gebruiken altijd de standaardweging van '+(alltime?'Alle tijden (65% race en 35% kwalificatie)':'Modern (55% race, 25% kwalificatie, 12% tempo en 8% controle)')+', ook als je de gewichten zelf aanpast.</p>'+
    '<p>Auto is de gemiddelde geschatte teamrang. 1 staat voor de sterkste auto. Het GP-cijfer is het gemiddelde van de beoordeelde weekenden met een racemeting. Teamduels tonen hoe vaak de coureur vóór een teamgenoot finishte bij een dubbele finish.</p>'+
    '<div class="fm-heading fm-career"><h3>Hele loopbaan</h3><span>'+validCount+' van '+career.length+' starts met cijfer en autoschatting</span></div>'+
    '<div class="fm-columns">'+carTable(career)+changesTable(changes)+'</div>'+
    '<details><summary>Wat zegt dit over aanpassingsvermogen?</summary>'+
    '<p>De vergelijking laat zien hoe de prestaties meebewogen met de geschatte kracht van de auto. Een verschil van een halve teamplaats geldt als verandering. We vergelijken periodes met minstens drie GP-cijfers en drie autoschattingen. Elke autoschatting vereist minimaal twee andere bruikbare GP’s.</p>'+
    '<p>De indeling volgt de kalender in periodes van maximaal zes GP’s. Indianapolis en meervoudige starts van dezelfde coureur binnen één race blijven buiten beschouwing. Het model vergelijkt per duel één teamgenoot. Bij oudere races is de constructeur een benadering voor het team.</p>'+
    '<p>De uitkomsten hangen ook af van circuit, concurrentie, uitval en vorm. Kleine aantallen maken de vergelijking onzeker. Dit overzicht geeft geen extra punten.'+
    (modern&&alltime?' Voor deze loopbaan met starts vóór 1982 gebruiken we overal de weging van Alle tijden.':'')+
    '</p></details></div>';
}
