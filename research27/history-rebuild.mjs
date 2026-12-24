// Optional reproducibility path. Read local, permitted copies of lap charts only.
// node research27/history-rebuild.mjs <directory>     (compares with checked-in facts)
// Inputs: <year>-<round>.json with {"names":[[order,code,initialAndSurname],...],
// "laps":[null,[leaderCode,P2Code,...],...]} or the same table as pipe-separated
// text in <year>-<round>.txt, including the checkbox legend. No article text is needed.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
import {history27} from '../docs/history27.mjs';
const parse=txt=>{
let names=[],laps=[];
for(let l of txt.split('\n')){
let m=l.match(/^(?:L\d+:)?\s*(\d+)\s*\|\s*(.+)$/);
if(m){let vals=m[2].split('|').map(v=>v.trim());while(vals.length&&!vals.at(-1))vals.pop();laps[+m[1]]=vals}
m=l.match(/^(?:L\d+:)?\s*(\d+)\s*\[Input\]\s*(\S+)\s+(.+)/);
if(m)names.push([+m[1],m[2],m[3].trim()])
}
return {names,laps}
};
function deriveHistory27(charts,events,drivers){
const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,"").replace(/[^a-z]/g,"");
const aliases={'G.FARINA':'Nino Farina','E.de GRAFFENRIED':'Toulo de Graffenried','L.FISCHER':'Rudi Fischer','Y.GIRAUD-CABANTOUS':'Yves Cabantous','F.GODIA-SALES':'Paco Godia','A.SCHWELM-CRUZ':'Adolfo Cruz','M.de CABRAL':'Mário de Araújo Cabral','.GEKI':'Giacomo Russo','B.HAYJE':'Boy Lunger'};
const results={},log={miss:[],partial:[],ambig:[],delta:[],leaders:[],repeated:[],terminal:[]};
for(const [id,{names,laps}] of Object.entries(charts)){
 const [url,,raw]=events[id];
 const starters=raw.filter(x=>x[4]!=null&&!['W','E','F'].includes(x[4]));
 const n=laps.filter(Boolean).length, distance=+starters.find(x=>+x[4]===1)[5];
 const complete=n===distance&&laps.length===distance+1&&laps.slice(1).every(r=>!!r?.[0]);
 if(!complete)log.partial.push([id,n,distance]);
 const leaderOnly=laps.filter(Boolean).every(xs=>xs.length===1);
 const dupe=new Set();
 const unique=(arr,code)=>arr.indexOf(code)===arr.lastIndexOf(code);
 for(const lap of laps.filter(Boolean))for(const code of lap)if(code&&!unique(lap,code))dupe.add(code);
 const columns=names.map(x=>x[1]);
 for(const code of columns)if(!unique(columns,code))dupe.add(code);
 if(dupe.size)log.repeated.push([id,...dupe]);
 const rows={},eligible=[];
 for(const [,code,sig] of names){
   if(dupe.has(code))continue;
   const chart=laps.map(r=>r?r.indexOf(code)+1:0), obs=chart.filter(Boolean);
   if(!obs.length)continue;
   const last=obs[obs.length-1],len=obs.length;
   const matches=starters.filter(x=>aliases[sig]?x[0]===aliases[sig]:
     norm(x[0]).endsWith(norm(sig.slice(sig.indexOf('.')+1)))&&norm(x[0])[0]===norm(sig)[0]);
   if(matches.length!==1){log.miss.push([id,sig,len,code]);continue}
   const [name,team,num,,status,driven,state]=matches[0];
   if(starters.some(x=>x!==matches[0]&&x[1]===team&&x[2]===num)){log.ambig.push([id,name]);continue}
   if(!drivers[name]||rows[drivers[name]])throw Error(id+' '+name);
   if(len>driven+1||len<driven-1){log.delta.push([id,name,len,driven]);if(!leaderOnly&&!(distance>n&&len===n&&driven===distance))continue}
   if(chart[1]&&last===+status&&/^(Finished|\+\d+ Laps?)$/.test(state)&&complete&&driven===len&&chart[driven]===last)eligible.push(drivers[name]);
   if(+status>0&&last!==+status)log.terminal.push([id,name,last,status]);
   rows[drivers[name]]=[len,obs[0],Math.min(...obs),last,obs.filter(x=>x===1).length,null];
 }
 const changes=laps.reduce((s,v,i)=>s+(i>=2&&v?.[0]&&laps[i-1]?.[0]&&v[0]!==laps[i-1][0]?1:0),0);
 if(eligible.length>=3)for(const ref of eligible){
   const initial=eligible.filter(x=>rows[x][1]<rows[ref][1]).length;
   const final=eligible.filter(x=>rows[x][3]<rows[ref][3]).length;
   rows[ref][5]=initial-final;
 }
 const assigned=Object.values(rows).reduce((s,a)=>s+a[4],0);
 if(assigned!==n)log.leaders.push([id,n,assigned]);
 results[id]=[url,n,+complete,changes,rows,eligible.length>=3?eligible.length:0,distance,+leaderOnly];
}
return {results,log}
}
const directory=process.argv[2];
if(!directory)throw Error('Usage: node research27/history-rebuild.mjs <directory>');
const archive=JSON.parse(gunzipSync(readFileSync(new URL('../docs/archive.json.gz',import.meta.url))));
const drivers=Object.fromEntries(archive.drivers.map(d=>[d.name,d.ref]));
const events={},charts={};
for(const [year,round,title,,,raw] of archive.races){
  if(year>1981||title==='Indianapolis 500')continue;
  const gp=history27(year,round),id=year+':'+round;
  events[id]=[gp.url,title,raw];
  const base=resolve(directory,year+'-'+round);
  charts[id]=existsSync(base+'.json')? JSON.parse(readFileSync(base+'.json')):parse(readFileSync(base+'.txt','utf8'));
  assert.ok(charts[id].laps?.length>1&&charts[id].names?.length,id);
}
const {results,log}=deriveHistory27(charts,events,drivers);
for(const [id,[url,laps,complete,changes,rows,peers,distance,front]] of Object.entries(results)){
  const [year,round]=id.split(':');
  const g={url,laps,complete:!!complete,changes,peers,distance,leaderOnly:!!front};
  assert.deepEqual(history27(year,round),g,id);
  for(const name of new Set(events[id][2].map(x=>x[0]))){
    const ref=drivers[name],actual=history27(year,round,ref),tuple=rows[ref];
    if(!tuple){assert.equal(actual,null,id+' '+ref);continue;}
    const [n,first,best,last,led,progress]=tuple;
    assert.deepEqual(actual,{...g,n,first:front?null:first,best:front?null:best,last:front?null:last,led,progress},id+' '+ref);
  }
}
console.log({checked:Object.keys(results).length,flagged:Object.fromEntries(Object.entries(log).map(([k,a])=>[k,a.length]))});

