import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {compute} from '../docs/model.mjs';
import {timeScore} from '../docs/margin28.mjs';
import {context28} from '../docs/context28.mjs';
import {distance28} from '../docs/starts28.mjs';
import {strongest,lists} from '../docs/ranking.mjs';
const docs=f=>file(new URL('../docs/'+f,import.meta.url));
const packed=n=>JSON.parse(gunzipSync(docs(n+'.json.gz')));
const d={version28:true,...packed('archive-27'),incidents:JSON.parse(docs('incidenten.json')),context24:packed('context-27'),facts25:JSON.parse(docs('feiten27.json')),measurements25:packed('meting-25'),fit:packed('fit-27')};
const m=compute(d);
const e=m.entries,byKey=new Map(e.map(r=>[[r.year,r.round,r.ref].join(':'),r]));
const pairs=new Set(),margins=new Set(),g=new Set();
for(const entry of e){
 if(entry.entry28){
  assert(!entry.finish&&!entry.terms24&&entry.race==null&&!entry.incidentApplied);
  assert.equal(entry.start,['withdrawn','excluded'].includes(entry.entry28));
 }
 for(const hit of entry.finish28??[]){
   const mate=byKey.get([entry.year,entry.round,hit.mate].join(':'));
   const undo=mate.finish28.find(x=>x.mate===entry.ref);assert(undo);
   assert.equal(entry.chassis,mate.chassis);assert(entry.chassis);
   assert.equal(entry.entrant,mate.entrant);
   for(const z of [entry,mate]){
    assert(z.finish&&z.start&&!z.shared&&!z.excluded23&&!z.duelBlocked&&z.race!=null&&z.terms24[2]!=null);
    assert(z.gap26==null&&!z.partial26&&z.duelMode25==='finish');
   }
   assert.equal(undo.ms,-hit.ms);
   assert(Math.abs(undo.gap+hit.gap)<1e-10);
   assert(Math.abs(timeScore(hit.gap))<=1.85);
   const id=entry.year+'-'+entry.round;g.add(id);margins.add(id+'/'+[entry.ref,mate.ref].sort().join('/'));
 }
 for(const z of entry.qual28??[]){
  assert(z.sessions===2||z.sessions===3);assert.equal(z.gaps.length,z.sessions);
  const mate=byKey.get([entry.year,entry.round,z.mate].join(':'));
  assert(entry.hasQ&&entry.chassis&&mate.chassis===entry.chassis&&mate.entrant===entry.entrant);
  assert(Math.abs(mate.qual28.find(x=>x.mate===entry.ref).gap+z.gap)<1e-10);
  pairs.add(entry.year+'/'+entry.round+'/'+[entry.ref,z.mate].sort().join('/'));
 }
}
assert.equal(pairs.size,3864);assert.equal(margins.size,423);assert.equal(g.size,282);
assert.equal(e.filter(r=>r.entry28).length,15);
assert.equal(e.filter(r=>!r.indy&&r.start).length,25612);
assert.equal(e.filter(r=>distance28(r)).length,5);
const max=byKey.get('2024:21:max_verstappen');
const view=context28(max,[]);
assert(view.includes('Gridstraf van 5 plaatsen')&&view.includes('73 van 102')&&view.includes('Eerste vrije training'));
assert.equal(byKey.get('2015:18:massa').entry28,'excluded');
assert.equal(byKey.get('1974:7:schuppan').start,false);
assert.equal(byKey.get('1977:11:heyer').start,false);
assert.equal(byKey.get('2021:14:max_verstappen').race,null);
const summary=packed('vergelijk-28');
assert.equal(summary.s.length,1281);assert.equal(summary.r.length,15586);
const all=lists(d,m,{modern:false}),recent=lists(d,m,{modern:true});
for(const r of recent.goat){
 const t=all.goat.find(v=>v.ref===r.ref);
 if(t.first>=1982)assert.equal(t.value,r.value);
}
for(const [kind,rows] of [['g',all.goat],['s',strongest(m,false,'seasons')],['r',strongest(m,false,'drive')]]){
 rows.forEach((v,i)=>{const a=summary[kind][i];assert.equal(a[3],i+1);assert.equal(a[4],Math.round(v.value*100)/100)});
}
const nodes={};
globalThis.document={getElementById(id){return nodes[id]??={value:({type:'s',sort:'rank'})[id]||'',addEventListener(k,fn){this[k]=fn},add(){},scrollIntoView(){}}}};
globalThis.Option=class {};
globalThis.fetch=async()=>new Response(docs('vergelijk-28.json.gz'));
await import('../docs/controle28.mjs');
assert(nodes.results.innerHTML.includes('Max Verstappen'));
for(const [type,year,search,match] of [['r','2024','verstappen','gp=2024-21'],['g','','hamilton','Hamilton'],['s','1957','fangio','Fangio']]){
 nodes.type.value=type;nodes.year.value=year;nodes.search.value=search;nodes.search.input();assert(nodes.results.innerHTML.includes(match));
}
console.log('F1 GOAT 2.8 controls verified',pairs.size,margins.size,summary.r.length);

