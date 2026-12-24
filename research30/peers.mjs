// Run from the repository root with Node 24. No network or generated ratings required.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {prepare} from '../docs/model.mjs';
import {experienceByYear,fitYear} from '../docs/peers23.mjs';
import {peerData,preparePeers,fitPeers,pairKey} from '../docs/peers30.mjs';
import {lineage} from './peers-lineage.mjs';
const file=f=>readFileSync('./docs/'+f), gzip=f=>JSON.parse(gunzipSync(file(f+'.json.gz')));
const data={version28:true,...gzip('archive-27'),incidents:JSON.parse(file('incidenten.json')),context24:gzip('context-27'),facts25:JSON.parse(file('feiten27.json')),measurements25:gzip('meting-25')};
const ctx=prepare(data,true);
const {people,seasons}=peerData(ctx);
const byName=new Map(data.drivers.map(d=>[d.ref,d.name]));
const first=new Map(),assignments=new Map(),records=new Map(),panel=[];
const add=(m,key,row)=>{if(!m.has(key))m.set(key,[]);m.get(key).push(row)};
const firstStart=(a,b,y)=>{
  const k=pairKey(a.ref,b.ref);
  if(a.ref!==b.ref&&a.start&&b.start)first.set(k,Math.min(first.get(k)??Infinity,y));
};
for(const g of ctx.events){
  if(g.era==='Indy')continue;
  const y=g.year;
  for(const rows of g.teams.values())for(const a of rows)for(const b of rows)firstStart(a,b,y);
  for(const e of g.rows)if(e.start)add(assignments,e.ref+'/'+y,lineage(e.entrant,y));
  for(let [a,b,q] of g.pairs){
    if(a.peers.length!==1||b.peers.length!==1)continue;
    if(a.ref>b.ref){[a,b]=[b,a];if(q!=null)q=-q}
    const k=pairKey(a.ref,b.ref),team=a.entrant,id=[y,team,k].join('|');
    const o=records.get(id)??{year:y,a:a.ref,b:b.ref,k,team,n:0,wins:0,qn:0,qwins:0};
    if(a.start&&b.start&&a.finish&&b.finish&&!a.excluded23&&!b.excluded23
      &&!a.duelBlocked&&!b.duelBlocked&&a.pos!==b.pos){o.n++;o.wins+=+(a.pos<b.pos)}
    if(q!=null&&q!==0){o.qn++;o.qwins+=+(q>0)}
    records.set(id,o);
  }
}
function previous(id,y){
  const starts=assignments.get(id+'/'+(y-1))??[];
  // The final seat matters after a mid-season transfer. Require at least
  // five starts in it. A brief stand-in creates no assumed incumbent.
  const last=starts.at(-1);
  return starts.filter(t=>t===last).length>=5?last:null;
}
const minus=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?a-b:null;
const hist=new Map();
const stat=id=>hist.get(id)??{n:0,w:0};
const base=c=>(c.w+1)/(c.n+2);
const dummy=id=>pairKey('!',id);
for(const y of [...people.keys()].sort((a,b)=>a-b)){
  const rows=[...records.values()].filter(o=>o.year===y);
  if(y>=1982){
    // No target-year game, result, exposure or completed season count.
    // Only the two identities and entrant for each test are supplied.
    const past=new Map([...seasons].filter(([year])=>year<y));
    const prior=new Map([...people].filter(([year])=>year<y));
    const ids=[...new Set(rows.flatMap(r=>[r.a,r.b]))];
    prior.set(y,ids.map(ref=>({ref,round:1,start:true})));
    const graph=preparePeers({seasons:past,people:prior});
    const wanted=new Set([...ids.map(dummy),...rows.map(r=>r.k)]);
    const old=fitYear(y,past,wanted,experienceByYear(prior),30,1);
    const fresh=fitPeers(y,graph,wanted);
    const flat=fitPeers(y,graph,wanted,{career:false});
    for(const o of rows){
      const {a,b,k}=o,newPair=first.get(k)===y;
      const ta=previous(a,y),tb=previous(b,y),now=lineage(o.team,y);
      const nSwitch=ta&&tb?+(ta!==now)+ +(tb!==now):null;
      const diff=(net,omit=false,field='otherLevel')=>minus(
        net.get(omit?k:dummy(a)).get(a)[field],net.get(omit?k:dummy(b)).get(b)[field]);
      const z={...o,newPair,switch:nSwitch===1,both:nSwitch===2,
        all:diff(fresh),old:diff(old),blind:diff(fresh,true),oldBlind:diff(old,true),
        noCurve:diff(flat),q:diff(fresh,false,'otherQ'),oldQ:diff(old,false,'otherQ'),
        simple:base(stat(a))-base(stat(b))};
      if(newPair&&![...past.values()].some(list=>list.some(v=>v.k===k))){
        assert.equal(z.all==null,z.blind==null);
        if(z.all!=null)assert(Math.abs(z.all-z.blind)<1e-8);
      }
      panel.push(z);
    }
  }
  for(const o of rows){
    const a=stat(o.a),b=stat(o.b);
    a.n+=o.n;b.n+=o.n;a.w+=o.wins;b.w+=o.n-o.wins;hist.set(o.a,a);hist.set(o.b,b);
  }
}

const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
const logistic=x=>1/(1+Math.exp(-x));
const train=[1982,2013],test=[2014,Math.max(...panel.map(o=>o.year))];
const num=x=>Math.round(x*1e6)/1e6;
const method={all:'old',blind:'oldBlind',q:'oldQ',noCurve:'old',simple:'old'};
const qualifying=k=>k==='q';
function samples(k){
  const n=qualifying(k)?'qn':'n',wins=qualifying(k)?'qwins':'wins',old=method[k];
  const eligible=panel.filter(o=>o[n]>=5);
  const possible=eligible.filter(o=>o.year>=test[0]);
  const matched=eligible.filter(o=>o[k]!=null&&o[old]!=null);
  const training=matched.filter(o=>o.year<=train[1]);
  // One observation per pairing-season. No intercept so swapping names
  // gives the complementary probability. Tied years count for calibration.
  function fit(column){
    let lo=0,hi=20;
    for(let i=0;i<55;i++){
      const b=(hi+lo)/2;
      const grad=mean(training.map(o=>o[column]*(logistic(b*o[column])-o[wins]/o[n])));
      if(grad>0)hi=b;else lo=b;
    }
    return (hi+lo)/2;
  }
  const b=fit(k),oldB=fit(old);
  const rows=matched.filter(o=>o.year>=test[0]).map(o=>({
    year:o.year,a:o.a,b:o.b,team:o.team,n:o[n],wins:o[wins],
    p:logistic(b*o[k]),oldP:logistic(oldB*o[old]),newPair:o.newPair,switch:o.switch,both:o.both}));
  return {possible,rows,n,wins,fit:{n:training.length,b:num(b),oldB:num(oldB)}};
}
const sets=Object.fromEntries(Object.keys(method).map(k=>[k,samples(k)]));
const hit=(o,field)=>o[field]===.5?.5:+((o[field]-.5)*(2*o.wins-o.n)>0);
function bands(rows){
  // Circular moving blocks preserve neighbouring-season dependence.
  let seed=23768239;
  const len=test[1]-test[0]+1,sums=Array.from({length:len},()=>[0,0,0]);
  for(const row of rows){
    const a=sums[row.year-test[0]];
    a[0]+=hit(row,'p');a[1]+=hit(row,'oldP');a[2]++;
  }
  const hits=[],delta=[];
  for(let i=0;i<5000;i++){
    let w=0,u=0,n=0;
    for(let t=0;t<len;t+=3){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const start=Math.floor(seed/4294967296*len);
      for(let j=0;j<3&&t+j<len;j++){
        const s=sums[(start+j)%len];w+=s[0];u+=s[1];n+=s[2];
      }
    }
    if(n){hits.push(w/n);delta.push((w-u)/n)}
  }
  const quant=(a,p)=>num(a.sort((x,y)=>x-y)[Math.floor(p*a.length)]);
  return {lo:quant(hits,.025),hi:quant(hits,.975),deltaLo:quant(delta,.025),deltaHi:quant(delta,.975)};
}
function stats(k,id,label,fn=()=>true){
  const d=sets[k],paired=d.rows.filter(fn);
  const rows=paired.filter(o=>o.wins*2!==o.n);
  const eligible=d.possible.filter(o=>fn(o)&&o[d.wins]*2!==o[d.n]).length;
  const score=field=>({
    acc:num(mean(rows.map(o=>hit(o,field)))),
    mae:num(mean(paired.map(o=>Math.abs(o.wins/o.n-o[field])))),
    brier:num(mean(paired.map(o=>(o.wins*(1-o[field])**2+(o.n-o.wins)*o[field]**2)/o.n)))});
  const a=score('p'),b=score('oldP');
  return {id,label,n:rows.length,eligible,correct:rows.reduce((s,o)=>s+hit(o,'p'),0),
    accuracy:a.acc,oldAccuracy:b.acc,...bands(rows),mae:a.mae,oldMae:b.mae,
    duels:paired.reduce((s,o)=>s+o.n,0),marginN:paired.length,brier:a.brier,oldBrier:b.brier};
}
const groups=[
  stats('all','all','Alle raceparen'),
  stats('all','new','Voor het eerst samen',o=>o.newPair),
  stats('all','switch','Overstap naast een blijver',o=>o.switch),
  stats('all','repeat','Eerder samen gereden',o=>!o.newPair),
  stats('blind','blind','Zonder eerdere onderlinge duels'),
  stats('q','qual','Kwalificatie'),
  stats('noCurve','flat','Proef zonder loopbaancurve'),
  stats('simple','simple','Eenvoudige historische winstfractie')
];
const rows=sets.all.rows.map(o=>({...o,p:num(o.p),oldP:num(o.oldP)}));
const graph=preparePeers(peerData(ctx));
const result={train,test,groups,rows,coefficients:Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,v.fit])),
  curves:[graph.r.curve,graph.q.curve].map(c=>({...c,beta:c.beta.map(num)}))};
assert(groups.every(o=>o.n&&o.n<=o.eligible&&Number.isFinite(o.lo)&&o.accuracy===num(o.correct/o.n)));
assert.equal(rows.length,groups[0].marginN);
assert(rows.every(r=>byName.has(r.a)&&byName.has(r.b)));
const raw=JSON.stringify(result)+'\n';
if(process.argv.includes('--check'))assert.equal(raw,file('backtest30.json').toString('utf8').replaceAll('\r',''));
else writeFileSync('./docs/backtest30.json',raw);
console.table(groups.map(({label,n,eligible,accuracy,oldAccuracy,mae,oldMae,lo,hi})=>({label,n,eligible,accuracy,oldAccuracy,mae,oldMae,lo,hi})));

