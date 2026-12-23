import {redrawRace} from './performance23.mjs?v=23';
import {lists,weights} from './ranking.mjs?v=23';
import {indexScore} from './model.mjs?v=23';

const cache=new WeakMap();
const fmt=(x,k=2)=>x.toLocaleString('nl-NL',{minimumFractionDigits:k,maximumFractionDigits:k});
const h=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const runs=600;

// Circular moving-block resampling of weekends. Within the same year all
// drivers see the same draws. Preserve eligibility and the fitted parameters.
function seasonDraw(y,w,draw){
  let b=0,nb=0;
  for(const [round,r,q] of y.weekends||[]){
    const k=draw[round]||0;

    if(q!=null){b+=k*q;nb+=k;}
  }
  const score=(n,s,scale,fallback)=>n?indexScore((s/n-scale[0])/scale[1],scale[2]):fallback;
  const sampled=redrawRace(y.weekends||[],draw);
  const r=sampled==null?y.race:score(1,sampled,y.raceScale,y.race),q=score(nb,b,y.qualiScale,y.quali);
  if(r==null||!w[0])return q;
  if(q==null||!w[1])return r;
  return (r*w[0]+q*w[1])/(w[0]+w[1]);
}
export function stability(model,modern,n,custom){
  let known=cache.get(model);
  if(!known){known=new Map();cache.set(model,known);}
  const w=custom||weights(),key=[modern,n,...w].join('/');
  if(known.has(key))return known.get(key);
  const {goat}=lists({drivers:model.drivers},model,{modern,n,custom});
  const years=new Map();
  for(const e of model.entries)if(!e.indy){
    if(!years.has(e.year))years.set(e.year,[]);
    const rows=years.get(e.year);if(rows.at(-1)!==e.round)rows.push(e.round);
  }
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
        const weight=n?[15,25,25,20,15][Math.floor(j*5/n)]:Math.min(1,Math.max(1,y.starts,y.nRace,y.nQuali)/Math.max(3,y.calendar*.6));
        total+=weight;s+=weight*values[j];
      }
      rec.value=s/total;
    }
    pool.sort((a,b)=>b.value-a.value||a.d.ref.localeCompare(b.d.ref,'en'));
    pool.forEach((v,i)=>v.rank.push(i+1));
  }
  const result=new Map(pool.map(({d,rank})=>{
    rank.sort((a,b)=>a-b);
    const pct=k=>rank.filter(x=>x<=k).length*100/runs;
    return [d.ref,{lo:rank[Math.floor(.05*runs)],hi:rank[Math.ceil(.95*runs)-1],one:pct(1),three:pct(3),d}];
  }));
  known.set(key,result);
  return result;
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
export function evidenceHTML(model,ref,modern,n,custom){
  const result=stability(model,modern,n,custom),row=result.get(ref);
  const test=pairCheck(model,ref,modern);
  if(!row&&!test)return '';
  let html='';
  if(row){
    const {lo,hi,one,three,d}=row;
    const percent=x=>x>0&&x<1?'minder dan 1%':x>99&&x<100?'meer dan 99%':fmt(x,0)+'%';
    html+=`<p>In de middelste 90% van de herhalingen ligt de GOAT-positie ${lo===hi?'op <b>plek '+lo+'</b>':'tussen <b>plek '+lo+' en '+hi+'</b>'}. De coureur eindigt in ${percent(one)} van de herhalingen als eerste en in ${percent(three)} in de top drie.</p>
      <p>We trekken ${runs} keer blokken van drie GP’s uit elk seizoen. ${n?'Elke keer kiezen we de beste '+n+' jaren opnieuw.':'We nemen de hele loopbaan mee.'} Deelnemers, autoschattingen en weging blijven gelijk. Deze percentages laten zien hoe vaak de volgorde verandert als we andere races uit dezelfde jaren trekken. Ze zeggen niet wie de beste ooit is.</p>`;
    if(n===5&&d.withinSeven!=null){
      const rank=1+[...result.values()].filter(z=>z.d.withinSeven>d.withinSeven).length;
      html+=`<p>Moeten de beste vijf binnen zeven actieve jaren vallen, dan wordt het ${fmt(d.withinSeven/1000)} en plek ${rank}.</p>`;
    }
    if(d.alternative!=null)html+=`<p>Zonder het beste jaar, met het eerstvolgende bruikbare jaar erbij, wordt het cijfer ${fmt(d.alternative/1000)}.</p>`;
  }
  if(test){
    const {name,mate,a,b,peers,connected}=test;
    const fav=z=>Math.abs(z)<.025?'vrijwel gelijk':h(z>0?name:mate)+' voor';
    html+=`<h3>Zonder de duels met ${h(mate)}</h3><p>We vergelijken ${h(name)} met de teamgenoot die in deze selectie het zwaarst meeweegt in de rechtstreekse duels. We halen al hun onderlinge metingen weg, ook in andere jaren.</p>
      <p>${connected?`Met alle duels is de uitkomst <b>${fav(a)}</b>. Via alleen andere teamgenoten is de uitkomst <b>${fav(b)}</b>. Het geschatte verschil ${Math.abs(b-a)<.05?'blijft vrijwel gelijk':Math.sign(b)!==Math.sign(a)?'verandert van richting':Math.abs(b)<Math.abs(a)?'wordt kleiner':'wordt groter'}.`:'Zonder hun onderlinge duels ontbreekt een indirecte verbinding. Het verschil is zo niet betrouwbaar te schatten.'}</p>
      <p>Voor ${h(name)} blijven <b>${peers[0]}</b> andere teamgenoten over en voor ${h(mate)} <b>${peers[1]}</b>. Deze aparte controle gebruikt kwalificatie en finishverschillen door de jaren heen en wijzigt de ranglijst niet.</p>`;
  }
  return `<details class="fold"><summary>Hoe zeker is deze vergelijking?</summary>${html}</details>`;
}

