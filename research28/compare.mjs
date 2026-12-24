import fs from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {compute} from '../docs/model.mjs';
import {strongest,lists,weights} from '../docs/ranking.mjs';
import {seasonDraw} from '../docs/evidence.mjs';
import {positionFactor,timeScore} from '../docs/margin28.mjs';
const file=f=>new URL(f,import.meta.url),read=n=>fs.readFileSync(file('../docs/'+n));
const zip=n=>JSON.parse(gunzipSync(read(n+'.json.gz')));
const data={...zip('archive-27'),context24:zip('context-27'),fit:zip('fit-27'),facts25:JSON.parse(read('feiten27.json')),incidents:JSON.parse(read('incidenten.json')),measurements25:zip('meting-25')};
const q=(xs,f)=>xs.reduce((a,x)=>a+f(x),0)/xs.length;
const rnd=v=>Math.round(v*1e5)/1e5;
const gp=e=>e.year+'-'+e.round,sk=e=>e.ref+'/'+e.year,rk=e=>sk(e)+'/'+e.round+'/'+e.idx;
const periods=[[1950,1981],[1982,1993],[1994,2005],[2006,2017],[2018,2026],[1950,2026]];
function run(label,options={}){
 const m=compute({...data,version28:label!=='base'},true,options);
 const list=lists(data,m,{modern:false}).goat;
 const ss=strongest(m,false,'seasons'),rr=strongest(m,false,'drive');
 const records=arr=>arr.flatMap(e=>e.finish28?.map(x=>[gp(e),e.ref,x.mate])||[]);
 const ma=records(m.entries);
 const qa=m.entries.filter(e=>e.qual28?.length);
 assert.equal(ma.length%2,0);
 const sets=ss.map(s=>{
  const draw=Array(Math.max(...s.weekends.map(t=>t[0]))+1).fill(1);
  let impact=0;
  for(const [r,u,v,f] of s.weekends){
    if(u==null&&v==null&&!f)continue;
    draw[r]=0;
    impact=Math.max(impact,Math.abs(s.value-seasonDraw(s,weights(false),draw)));
    draw[r]=1;
  }
  return {s,impact};
 });
 const totals=periods.map(([from,to])=>{
   const range=e=>e.year>=from&&e.year<=to&&!e.indy;
   const part=sets.filter(x=>range(x.s));
   const ms=records(m.entries.filter(range)),qs=qa.filter(range);
   return {from,to,valid:part.length,finish:ms.length/2,finishGP:new Set(ms.map(x=>x[0])).size,qual:qs.reduce((n,x)=>n+x.qual28.length,0)/2,qualGP:new Set(qs.map(gp)).size,meanMax:rnd(q(part,x=>x.impact)/1000),p95:rnd(part.map(x=>x.impact).sort((a,b)=>a-b)[Math.floor(part.length*.95)]/1000)};
 });
 console.log(label,JSON.stringify(totals.at(-1)));
 return {totals,g:new Map(list.map(s=>[s.ref,[s.pos,s.value]])),s:new Map(sets.map(({s,impact})=>[sk(s),[s.pos,s.value,impact]])),r:new Map(rr.map(e=>[rk(e),[e.rank,e.value]]))};
}
const base=run('base');
const finish=run('finish',{qual28:false,start28:false});
const qual=run('qual',{finish28:false,start28:false});
const status=run('starts',{finish28:false,qual28:false});
const broad=run('broad',{finish28:'broad'});
const live=run('live');
function compare(mode){
 const rows=[];
 for(const id of new Set([...live[mode].keys(),...base[mode].keys()])){
   const old=base[mode].get(id),now=live[mode].get(id);
   const v=n=>n==null?null:Math.round(n*100)/100;
   rows.push([id,old?.[0]??null,v(old?.[1]),now?.[0]??null,v(now?.[1]),...([finish,qual,status,broad].map(case28=>v(case28[mode].get(id)?.[1]))),...(mode==='s'?[v(old?.[2]),v(now?.[2])]:[])]);
 }
 return rows;
}
const study=JSON.parse(fs.readFileSync(file('proef/proefdata.json'))).study;
function errors(xs){
 const old=q(xs,x=>Math.abs(x[4]-x[5]*positionFactor)),newer=q(xs,x=>Math.abs(x[4]-timeScore(x[6])*positionFactor));
 return [xs.length,rnd(old),rnd(newer),rnd(100*(1-newer/old))];
}
const years=Array.from({length:12},(_,i)=>2014+i);
const error={all:errors(study.filter(x=>x[0]>=2014)),late:errors(study.filter(x=>x[0]>=2014&&x[7])),noLate:errors(study.filter(x=>x[0]>=2014&&!x[7])),strict:errors(study.filter(x=>x[0]>=2014&&!x[10])),byYear:years.map(y=>[y,...errors(study.filter(x=>x[0]===y&&!x[7]))])};
const summary={base:base.totals,finish:finish.totals,qual:qual.totals,status:status.totals,broad:broad.totals,live:live.totals,error};
const payload={schema:['ref/year/round/row','rank27','score27','rank28','score28','finishOnly','qualOnly','startsOnly','includingEarlierNeutralisations','maxWeekend27','maxWeekend28'],drivers:data.drivers.map(x=>[x.ref,x.ref==='fangio'?'Juan Manuel Fangio':x.name]),races:data.races.map(r=>[r[0]+'-'+r[1],r[2]]),g:compare('g'),s:compare('s'),r:compare('r'),summary};
const check=process.argv.includes('--check');
function write(path,content,compress){
 const s=JSON.stringify(content,null,compress?0:2)+'\n';
 if(check){const raw=fs.readFileSync(file(path));assert.equal((compress?gunzipSync(raw):raw).toString(),s)}
 else fs.writeFileSync(file(path),compress?gzipSync(s,{level:9}):s);
}
write('../docs/vergelijk-28.json.gz',payload,true);
write('controle.json',summary,false);
console.log(error);

