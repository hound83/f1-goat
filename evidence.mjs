import {season29,format29} from './scale29.mjs?v=29';
import {lists,weights,combine} from './ranking.mjs?v=27';
import {seasonal25,weighted26,deduction25} from './calibration26.mjs?v=27';
import {centre26,raceWidth} from './centre26.mjs?v=27';
const cache=new WeakMap();
const fmt=(x,k=2)=>x.toLocaleString('nl-NL',{minimumFractionDigits:k,maximumFractionDigits:k});
const h=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const runs=600;

// Circular moving-block resampling of weekends. Within the same year all
// drivers see the same draws. Preserve eligibility and the fitted parameters.
// Recompute the means and the separate deduction on each sampled calendar.
// The reference distribution, fitted cars and comparison eligibility stay fixed.
export function seasonDraw(y,w,draw){
  const rs=[],qs=[];
  let faults=0;
  for(const [round,rv,qv,fault] of y.weekends||[]){
    const k=draw[round]||0;
    for(let i=0;i<k;i++){
      if(rv!=null)rs.push(rv);
      if(qv!=null)qs.push(qv);
    }
    if(fault)faults+=k;
  }
  if(!rs.length&&!qs.length)return combine(y,w);
  const component=(key,values)=>{
    const original=y.pre25?.[key];
    if(!values.length||original==null)return original;
    const [center,sd]=y[key+'Scale'];
    return seasonal25((centre26(values,key==='race'?raceWidth:Infinity)-center)/sd,values.length,key);
  };
  let race=component('race',rs);
  if(race!=null&&rs.length)race=Math.max(0,race-deduction25(rs.length,faults));
  return weighted26({race,quali:component('quali',qs)},w);
}
// One driver-season is varied at a time. Never count that season as its own rival.
export function seasonSensitivity26(model,y,w,modern=false){
  if(!y?.valid||!y.weekends?.length||(modern&&y.year<1982))return null;
  const weight=w||weights(modern);
  const rivals=model.seasons.filter(s=>s.valid&&(!modern||s.year>=1982)&&
    (s.year!==y.year||s.ref!==y.ref)).map(s=>[combine(s,weight),s.ref,s.year]);
  const draw=Array(Math.max(...y.weekends.map(t=>t[0]))+1).fill(1);
  let lo=Infinity,hi=0;
  for(const [round,r,q,f] of y.weekends){
    if(r==null&&q==null&&!f)continue;
    draw[round]=0;
    const value=seasonDraw(y,weight,draw);
    draw[round]=1;
    if(value==null)continue;
    let pos=1;
    for(const [v,ref,year] of rivals){
      if(v>value||v===value&&(ref.localeCompare(y.ref,'en')<0||ref===y.ref&&year<y.year))pos++;
    }
    lo=Math.min(lo,pos);hi=Math.max(hi,pos);
  }
  return hi?{lo,hi}:null;
}
// Both callers use the same generator. The browser yields between batches.
function* batches(model,modern,n,custom){
  let known=cache.get(model);
  if(!known){known=new Map();cache.set(model,known);}
  const w=custom||weights(modern),key=[modern,n,...w].join('/');
  if(known.has(key))return known.get(key);
  const {goat}=lists({drivers:model.drivers},model,{modern,n,custom});
  // A sorted ratings table must not change the calendar or the shared draws.
  const rounds=new Map();
  for(const e of model.entries)if(!e.indy){
    if(!rounds.has(e.year))rounds.set(e.year,new Set());
    rounds.get(e.year).add(e.round);
  }
  const years=[...rounds].sort(([a],[b])=>a-b).map(([y,rs])=>[y,[...rs].sort((a,b)=>a-b)]);
  const pool=goat.map(d=>({d,rank:[],seasons:n?d.usable:d.selected}));
  let state=2207;
  const rng=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296};
  for(let turn=0;turn<runs;turn++){
    const draws=new Map();
    for(const [year,calendar] of years){
      const size=calendar.length,count=new Uint8Array(Math.max(...calendar)+1);
      for(let j=0;j<size;j+=3){
        const start=Math.floor(rng()*size);
        for(let k=0;k<3&&j+k<size;k++)count[calendar[(start+k)%size]]++;
      }
      draws.set(year,count);
    }
    for(const rec of pool){
      const values=rec.seasons.map(y=>seasonDraw(y,w,draws.get(y.year)));
      if(n)values.sort((a,b)=>b-a);
      let total=0,s=0;
      for(let j=0;j<(n||values.length);j++){
        const y=rec.seasons[j];
        const weight=n?1:Math.min(1,Math.max(1,y.starts,y.nRace,y.nQuali)/Math.max(3,y.calendar*.6));
        total+=weight;s+=weight*values[j];
      }
      rec.value=s/total;
    }
    pool.sort((a,b)=>b.value-a.value||a.d.ref.localeCompare(b.d.ref,'en'));
    pool.forEach((v,i)=>v.rank.push(i+1));
    if((turn+1)%5===0)yield turn+1;
  }
  const result=new Map(pool.map(({d,rank})=>{
    rank.sort((a,b)=>a-b);
    const pct=k=>rank.filter(x=>x<=k).length*100/runs;
    return [d.ref,{lo:rank[Math.floor(.05*runs)],hi:rank[Math.ceil(.95*runs)-1],one:pct(1),three:pct(3),d}];
  }));
  known.set(key,result);
  return result;
}

export function stability(...args){
  const iter=batches(...args);
  let step;
  do{step=iter.next()}while(!step.done);
  return step.value;
}

// Independent robustness check on direct race and qualifying differences.
// Removing an edge here removes every year of the pairing. The race and
// qualifying scales remain fixed. This is not a second GOAT score.
function solve(edges,count,drop){
  const graph=Array.from({length:count},()=>new Map()),b=new Float64Array(count);
  const add=(a,c,z,w)=>{
    graph[a].set(c,(graph[a].get(c)||0)+w);b[a]+=w*z;
  };
  for(const [a,c,,z,w] of edges){
    if(drop&&((a===drop[0]&&c===drop[1])||(a===drop[1]&&c===drop[0])))continue;
    add(a,c,z,w);add(c,a,-z,w);
  }
  const x=b.map(()=>0),den=graph.map(row=>4+[...row.values()].reduce((s,w)=>s+w,0));
  for(let step=0;step<140;step++){
    let move=0;
    for(let i=0;i<count;i++){
      let total=b[i];
      for(const [j,w] of graph[i])total+=w*x[j];
      const v=total/den[i];move=Math.max(move,Math.abs(v-x[i]));x[i]=v;
    }
    if(move<1e-6)break;
  }
  return {x,graph};
}
export function pairCheck(model,ref,modern){
  const id=model.drivers.findIndex(d=>d.ref===ref);
  const seen=new Map();
  for(const [a,b,y,,w] of model.network)if((a===id||b===id)&&(!modern||y>=1982)){
    const mate=a===id?b:a;seen.set(mate,(seen.get(mate)||0)+w);
  }
  const top=[...seen].sort((a,b)=>b[1]-a[1])[0];
  if(!top||top[1]<4)return null;
  const mate=top[0],N=model.drivers.length;
  const full=solve(model.network,N),other=solve(model.network,N,[id,mate]);
  const visited=new Set([id]);
  for(const i of visited)for(const j of other.graph[i].keys())visited.add(j);
  const name=d=>d.ref==='fangio'?'Juan Manuel Fangio':d.name;
  return {name:name(model.drivers[id]),mate:name(model.drivers[mate]),connected:visited.has(mate),
    a:full.x[id]-full.x[mate],b:other.x[id]-other.x[mate],
    peers:[other.graph[id].size,other.graph[mate].size]};
}
function content(model,ref,modern,n,custom,result){
  const row=result?.get(ref),test=pairCheck(model,ref,modern);
  if(!row&&!test)return '';
  let html='';
  if(row){
    const {lo,hi,one,three,d}=row;
    const percent=x=>x>0&&x<1?'minder dan 1%':x>99&&x<100?'meer dan 99%':fmt(x,0)+'%';
    html+=`<p>In de middelste 90% van de herhalingen staat ${h(d.name)} ${lo===hi?'op <b>plek '+lo+'</b>':'tussen <b>plek '+lo+' en '+hi+'</b>'}. In ${percent(one)} van de herhalingen eindigt de coureur als eerste en in ${percent(three)} in de top drie.</p>
      <p>We stellen elk seizoen ${runs} keer opnieuw samen uit blokken van drie opeenvolgende GP’s. Alle coureurs krijgen per trekking dezelfde weekenden. ${n?'Elke keer kiezen we de beste '+n+' jaren opnieuw.':'We nemen de hele loopbaan mee.'}</p>
      <p>Dit laat zien hoe gevoelig de rangorde is voor de gekozen weekenden. De deelnemers en de geschatte sterkte van auto’s en tegenstanders blijven gelijk. Per trekking berekenen we opnieuw de gemiddelden, de bewijskracht en eventuele aftrek voor uitval door eigen fouten. Ontbreken in een trekking alle metingen voor een onderdeel, dan blijft het oorspronkelijke deelcijfer staan.</p>`;
    if(n===5&&d.withinSeven!=null){
      const rank=1+[...result.values()].filter(z=>z.d.withinSeven>d.withinSeven).length;
      html+=`<p>Moeten de beste vijf binnen zeven actieve jaren vallen, dan wordt het ${format29(season29(d.withinSeven))} en plek ${rank}.</p>`;
    }
    if(d.alternative!=null)html+=`<p>Zonder het beste jaar, met het eerstvolgende bruikbare jaar erbij, wordt het cijfer ${format29(season29(d.alternative))}.</p>`;
  }
  if(test){
    const {name,mate,a,b,peers,connected}=test;
    const fav=z=>Math.abs(z)<.025?'vrijwel gelijk':h(z>0?name:mate)+' voor';
    html+=`<h3>Zonder de duels met ${h(mate)}</h3><p>We vergelijken ${h(name)} met de teamgenoot die in deze selectie het zwaarst meeweegt in de rechtstreekse duels. We halen al hun onderlinge metingen weg, ook in andere jaren.</p>
      <p>${connected?`Met alle duels is de uitkomst <b>${fav(a)}</b>. Via alleen andere teamgenoten is de uitkomst <b>${fav(b)}</b>. Het geschatte verschil ${Math.abs(b-a)<.05?'blijft vrijwel gelijk':Math.sign(b)!==Math.sign(a)?'verandert van richting':Math.abs(b)<Math.abs(a)?'wordt kleiner':'wordt groter'}.`:'Zonder hun onderlinge duels ontbreekt een indirecte verbinding. Het verschil is zo niet betrouwbaar te schatten.'}</p>
      <p>Voor ${h(name)} blijven <b>${peers[0]}</b> andere teamgenoten over en voor ${h(mate)} <b>${peers[1]}</b>. Deze aparte controle gebruikt kwalificatie en finishverschillen door de jaren heen en wijzigt de ranglijst niet.</p>`;
  }
  return html;
}
const fold=html=>html?`<details class="fold"><summary>Hoe stabiel is deze vergelijking?</summary>${html}</details>`:'';
export function evidenceHTML(model,ref,modern,n,custom){
  const args=[model,ref,modern,n,custom];
  return fold(content(...args,stability(model,modern,n,custom)));
}

let serial=0;
// The profile is inserted synchronously with innerHTML. Bind to its own node
// after insertion. An old calculation stops on navigation or panel closure.
export function evidencePanel(model,ref,modern,n,custom,eligible){
  const args=[model,ref,modern,n,custom];
  if(eligible===false)return fold(content(...args,null));
  if(typeof document==='undefined')return evidenceHTML(...args);
  const id='goat-stability-'+(++serial);
  queueMicrotask(()=>{
    const slot=document.getElementById(id);
    if(!slot)return;
    const panel=slot.parentElement,progress=slot.querySelector('progress');
    const iter=batches(model,modern,n,custom);
    let running=false;
    function advance(){
      if(!slot.isConnected||!panel.open){running=false;return}
      const start=performance.now();
      do{
        const step=iter.next();
        if(step.done){
          panel.removeEventListener('toggle',show);
          slot.innerHTML=content(...args,step.value);
          return;
        }
        progress.value=step.value;
      }while(performance.now()-start<12);
      setTimeout(advance,0);
    }
    function show(){
      if(panel.open&&!running){running=true;setTimeout(advance,0)}
    }
    panel.addEventListener('toggle',show);
    show();
  });
  return fold(`<div id="${id}"><p role="status">We berekenen de rangorde ${runs} keer.</p><progress aria-label="Herhalingen" max="${runs}" value="0"></progress></div>`);
}

