// Reconstruct from F1DB sources at 93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2 (CC BY 4.0).
// node research27/entrants-rebuild.mjs path/to/f1db [--write]
// The checked-in chassis supplement contains only derived candidate selections.
// Its key is year:round. Each row has language, GP slug and one character per
// archived entrant in original order. Use the URL in entrants.md to check a row.
// Leave a dash when a car is unknown, or only one F1DB chassis is listed.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const url=path=>new URL(path,import.meta.url);
const file=path=>readFileSync(url(path));
const archive=JSON.parse(gunzipSync(file('../docs/archive.json.gz')));
const drivers=new Map(archive.drivers.map(d=>[d.name,d.ref]));
const data={names:Object.fromEntries(archive.drivers.map(d=>[d.ref,d.name])),
  races:archive.races.map(([y,r,n,,,rows])=>[y,r,n,rows.map(([name,t,no,,s])=>[drivers.get(name),t,no,s])])};
const stats=JSON.parse(file('./entrants-chassis.json'));
const root=process.argv[2];
if(!root)throw Error('Provide the F1DB repository root at 93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2');
const db=[];
for(let y=1950;y<=2026;y++){
  const p=resolve(root,'src','data','seasons',String(y),'entrants.yml');
  db.push(...parseSeason(y,readFileSync(p,'utf8')));
}
assert.equal(db.length,27786,'Unexpected entrant dataset');
function parseSeason(year,source){
  const entries=[];
  let entrant,constructor,driver;
  source=source.replaceAll('\r','');
  for(const line of source.split('\n')){
    const parts=/^[ -]*(\w+):\s*(.*?)\s*$/.exec(line);
    if(!parts)continue;
    const [,k,v]=parts;
    if(k==='entrantId'){entrant=v;constructor=null;driver=null}
    if(k==='constructorId')constructor={entrant,id:v,chassis:[]};
    if(k==='engineManufacturerId')constructor.engine=v;
    if(k==='chassisId')constructor.chassis.push(v);
    if(k==='driverId')driver=v;
    if(k==='rounds'&&v){
      if(!entrant||!constructor||!driver||!/^[0-9,-]+$/.test(v))throw Error(year+' '+line);
      for(const token of v.split(',')){
        const [from,to=from]=token.split('-').map(Number);
        if(!from||to<from||to>24)throw Error(year+' '+line);
        for(let round=from;round<=to;round++)entries.push({year,round,driver,...constructor});
      }
    }
  }
  return entries;
}
function simple(s){return s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'')}
const aliases={
  "cabantous": "yves-giraud-cabantous",
  "fangio": "juan-manuel-fangio",
  "bira": "birabongse-bhanudej",
  "graffenried": "emmanuel-de-graffenried",
  "crossley": "geoffrey-crossley",
  "hans_stuck": "hans-stuck",
  "bechem": "karl-gunther-bechem",
  "cruz": "adolfo-schwelm-cruz",
  "galvez": "oscar-alfredo-galvez",
  "ramos": "hermano-da-silva-ramos",
  "tomaso": "alejandro-de-tomaso",
  "filippis": "maria-teresa-de-filippis",
  "fontes": "asdrubal-fontes-bayardo",
  "ahrens": "kurt-ahrens-jr",
  "belso": "tom-belso",
  "hayje": "boy-hayje",
  "nelleman": "jac-nellemann",
  "kennedy": "david-kennedy",
  "lehto": "jj-lehto",
  "zanardi": "alex-zanardi",
  "papis": "max-papis",
  "sainz": "carlos-sainz-jr",
  "antonelli": "kimi-antonelli"
};
const started=s=>s!=null&&!['W','E','F'].includes(s);
function mapped(data,db){
  const pool=new Map(),res=[];
  for(const entry of db){
    const k=entry.year+'/'+entry.round+'/'+simple(entry.driver);
    if(!pool.has(k))pool.set(k,[]);
    pool.get(k).push(entry);
  }
  for(const [year,round,name,rows] of data.races){
    if(name==='Indianapolis 500')continue;
    for(const [ref,team,num,status] of rows){
      const k=year+'/'+round+'/'+simple(aliases[ref]??data.names[ref]);
      let candidates=pool.get(k)??[];
      const matching=candidates.filter(x=>(simple(team).includes(simple(x.id))||x.id==='ats-wheels'&&team==='ATS'));
      if(matching.length)candidates=matching;
      const engine=candidates.filter(x=>simple(team).includes(simple(x.engine)));
      if(engine.length)candidates=engine;
      let pick=candidates.length===1?candidates[0]:null;
      res.push({year,round,ref,team,num,status,start:started(status),pick,candidates});
    }
  }
  return res;
}
const dual={
 '1950/chaboud':'philippe-etancelin',
 '1956/villoresi':'luigi-piotti',
 '1958/shelby':'scuderia-centro-sud',
 '1961/sharp':'hap-sharp',
 '1964/bonnier':'rrc-walker-racing-team',
 '1970/stommelen':'motor-racing-developments',
 '1971/beuttler':'stp-march-racing-team'
};
function operatingTeam(t,id,y){
  if(t==='Surtees'&&id.endsWith('team-surtees'))return 'team-surtees';
  if(t==='Shadow'&&id.endsWith('shadow-racing'))return 'shadow-racing';
  if(t==='Hesketh'&&id.startsWith('penthouse-rizla-racing'))return 'hesketh-racing';
  if(t==='March'&&[1975,1976].includes(y)&&['beta-team-march','lavazza-march','ovoro-team-march','march-engineering'].includes(id))return 'march-engineering';
  if(t==='March'&&y===1977&&['team-rothmans-international','hollywood-march-racing'].includes(id))return 'march-engineering';
  if(t==='Brabham'&&y===1973&&id==='ceramica-pagnossin-mrd')return 'motor-racing-developments';
  return id;
}
function enrich(rows,stats){
  const offsets=new Map();
  for(const x of rows){
    const y=x.year, key=y+':'+x.round;
    const i=offsets.get(key)??0;
    offsets.set(key,i+1);
    const code=stats[key]?.[2]?.[i]??'-';
    if(!x.pick&&x.candidates.length>1){
      x.pick=x.candidates.find(c=>c.entrant===dual[y+'/'+x.ref])??null;
    }
    const p=x.pick;
    if(!p)continue;
    x.label=operatingTeam(x.team,p.entrant,y);
    if(code!=='-'){
      const at=code.charCodeAt(0)-65;
      assert(p.chassis.length>1&&at>=0&&at<p.chassis.length,key+' '+x.ref);
      x.chassis=p.chassis[at];
    }else if(p.chassis.length===1)x.chassis=p.chassis[0];
  }
  for(const [key,[,,str]] of Object.entries(stats))assert.equal(offsets.get(key),str.length,key);
  return rows;
}
function assign(rows){
  const events=new Map(),members=new Map(),split=new Set(),bybase=new Map();
  for(const x of rows){
    const base=x.year+'/'+x.team,id=x.year+'/'+x.round+'/'+x.team;
    if(!events.has(id)) events.set(id,[]);
    events.get(id).push(x);
    if(!x.pick)continue;
    if(!members.has(base)) members.set(base,new Map());
    const count=members.get(base);
    count.set(x.label,(count.get(x.label)||0)+(x.start?1:0));
  }
  for(const group of events.values()){
    const x=group[0],base=x.year+'/'+x.team;
    if(new Set(group.filter(z=>z.pick&&z.status!=='W').map(z=>z.label)).size>1)split.add(base);
  }
  for(const base of split){
    const main=[...members.get(base)].sort(([a,f],[b,g])=>g-f||a.localeCompare(b,'en'))[0][0];
    bybase.set(base,main);
  }
  const naming={'march-engineering':'works','tyrrell-racing-organisation':'Tyrrell','antique-automobiles-racing-team':'Peterson','stp-corporation':'Andretti','hubert-hahne':'Hahne'};
  for(const x of rows){
    const base=x.year+'/'+x.team;
    x.code=x.team;
    if(!split.has(base))continue;
    if(!x.label)x.code=x.team+' / ?'+x.ref;
    else if(base==='1970/March')x.code='March / '+(naming[x.label]??x.label);
    else if(base==='1970/Team Lotus'&&x.label==='brooke-bond-oxo-racing-with-rob-walker')x.code='Rob Walker Lotus';
    else if(bybase.get(base)!==x.label)x.code=x.team+' / '+x.label;
  }
  return rows;
}
function render(rows){
  const events=new Map(),types=new Map(),dictionary=[],lookup=new Map();
  function intern(s){
    if(s==null)return -1;
    if(!lookup.has(s)){lookup.set(s,dictionary.length);dictionary.push(s)}
    return lookup.get(s);
  }
  for(const x of rows){
    const k=x.year+'/'+x.round+'/'+x.team+'/'+x.ref;
    if(events.has(k)){events.get(k).chassis=null;continue;}
    events.set(k,{...x});
  }
  for(const x of events.values()){
    const team=x.code===x.team?null:x.code;
    if(!team&&!x.chassis)continue;
    const k=[x.year,intern(x.team),intern(x.ref),intern(team),intern(x.chassis)].join(',');
    types.set(k,(types.get(k)??0)|(1<<(x.round-1)));
  }
  return `// F1 GOAT 2.7. Derived entrant and chassis keys. No race scores.
// F1DB, CC BY 4.0, and historical entry records. See research27/entrants.md.
// Regenerate with research27/entrants-rebuild.mjs. Inputs are never HTML.
const values=${JSON.stringify(dictionary)};
const map=new Map();
// Each line holds season, constructor key, driver, entrant override, chassis,
// and a bit mask with bit zero for round one. Negative IDs mean no value.
for(const [year,t,d,e,c,bits] of [
${[...types].map(([key,b])=>'  ['+key+','+b+'],').join('\n')}
]){
  const key=year+'/'+values[t]+'/'+values[d];
  if(!map.has(key))map.set(key,[]);
  const list=map.get(key);
  for(let n=bits,r=1;n;n>>>=1,r++)if(n&1)list[r]=[values[e],values[c]];
}
const lookup=(year,round,team,ref)=>map.get(year+'/'+team+'/'+ref)?.[round];
export const entrant27=(year,round,team,ref)=>lookup(year,round,team,ref)?.[0]??team;
export const chassis27=(year,round,team,ref)=>lookup(year,round,team,ref)?.[1]??null;
`;
}
const rows=assign(enrich(mapped(data,db),stats));
assert.equal(rows.filter(x=>x.start&&!x.pick).length,0);
const src=render(rows),out=url('../docs/entrants27.mjs');
if(process.argv.includes('--write'))writeFileSync(out,src);
else assert.equal(readFileSync(out,'utf8').replaceAll('\r','').trimEnd(),src.trimEnd());
console.log('Verified',rows.length,'entries from 77 seasons.');
