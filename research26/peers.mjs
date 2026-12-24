// node research26/peers.mjs
// A retrospective comparison, not a forecast made on race day. The network
// drops all direct encounters of both drivers including other seasons. Check
// the two models against the same held-out pairs, never against a GOAT list.
// 1950–1995 development, 1996–2004 comparison of curve forms, 2005–25 check.
// A window of up to nine later years is available to either model.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {prepare} from '../docs/model.mjs';
import {independentPeers} from '../docs/peers23.mjs';

const file=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const packed=n=>JSON.parse(gunzipSync(file(n+'.json.gz')));
const data={...packed('archive'),incidents:JSON.parse(file('incidenten.json')),
  facts25:JSON.parse(file('feiten26.json')),measurements25:packed('meting-25'),
  context24:packed('context-26')};
const ctx=prepare(data,true);
const observations=[];
for(const g of ctx.events){
  if(g.era==='Indy'||g.year>2025)continue;
  for(const [a,b,gap] of g.pairs){
    if(a.peers.length!==1||b.peers.length!==1)continue;
    const driverPair=[a.ref,b.ref].sort().join('/');
    const add=(part,outcome,metric)=>{
      if(outcome)observations.push({driverPair,a,b,part,year:a.year,metric,outcome,values:[]});
    };
    if(a.finish&&b.finish&&!a.excluded23&&!b.excluded23&&!a.duelBlocked&&!b.duelBlocked)
      add('race',Math.sign(b.pos-a.pos),'otherLevel');
    if(gap!=null)add('quali',Math.sign(gap),'otherQ');
  }
}
const examples=[[2020,'albon'],[2024,'perez'],[2012,'michael_schumacher'],[2019,'bottas'],[2012,'massa']];
const round=(v,d=4)=>v==null?null:+v.toFixed(d);
for(const career of [false,true]){
  independentPeers(ctx,{career});
  for(const row of observations){
    const {a,b,metric,outcome}=row;
    const delta=a[metric]==null||b[metric]==null?null:outcome*(a[metric]-b[metric]);
    if(career)assert.equal(delta==null,row.values[0]==null,'Identical coverage required');
    row.values.push(delta);
  }
  console.log(career?'2.6':'Without the experience curve',
    examples.map(([y,ref])=>[ref,y,round(ctx.all.find(e=>e.year===y&&e.ref===ref)?.otherLevel)]));
}
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
// Same logistic link (no intercept or fitted temperature) for the diagnostic
// Brier score in both models. It is not a displayed win probability.
const hit=v=>.5+.5*Math.sign(v),loss=v=>(1/(1+Math.exp(v)))**2;
function compare(part,lo,hi){
  const pool=observations.filter(r=>r.part===part&&r.year>=lo&&r.year<=hi);
  const rows=pool.filter(x=>x.values[0]!=null);
  const stats=i=>({
    accuracy:round(100*mean(rows.map(x=>hit(x.values[i]))),2),
    brier:round(mean(rows.map(x=>loss(x.values[i]))),5)
  });
  const a=stats(0),b=stats(1);
  console.log({part,lo,hi,duels:rows.length,total:pool.length,
    pairings:new Set(rows.map(r=>r.driverPair)).size,without:a,with:b});
  if(lo===2005){
    assert.ok(b.brier<a.brier&&b.accuracy>a.accuracy,'Check for regression on held-out '+part);
  }
}
for(const part of ['race','quali']){
  compare(part,1950,1995);
  compare(part,1996,2004);
  compare(part,2005,2025);
}
