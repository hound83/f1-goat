// node research30/drive.mjs — ablate the race method only, keeping 2.9 peers and car fit.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {compute,indexScore} from '../docs/model.mjs';
import {independentPeers} from '../docs/peers23.mjs';
import {drive30,progressSlope,missingFactor,netMove30,softLimit30,drivePanel30} from '../docs/drive30.mjs';
import {tail} from '../docs/drive30data.mjs';
import {raceValue25} from '../docs/performance25.mjs';
import {centre26,raceWidth} from '../docs/centre26.mjs';
const read=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const zip=n=>JSON.parse(gunzipSync(read(n+'.json.gz')));
const data={version28:true,...zip('archive-27'),incidents:JSON.parse(read('incidenten.json')),
  context24:zip('context-27'),facts25:JSON.parse(read('feiten27.json')),measurements25:zip('meting-25'),fit:zip('fit-27')};
const x=[];
const key=e=>[e.ref,e.year,e.round].join('/');
const model=compute(data,true,{peersFn:independentPeers,driveFn:(ctx,context,options)=>{
  const prior=ctx.all.filter(e=>e.r0!=null&&!e.indy);
  drive30(ctx,context,options);
  assert.equal(prior.length,ctx.all.filter(e=>e.r0!=null&&!e.indy).length);
  for(const e of prior){
    const t=e.drive30;
    assert(t&&Number.isFinite(e.r0)&&t.expected>=1&&t.expected<=e.fieldSize);
    const [f,p,d,m]=e.terms24;
    const rawMove=t.oldMove!=null&&!e.duelBlocked?tail[e.year+':'+e.round+':'+e.ref]??t.oldMove:t.oldMove;
    const clean=rawMove==null?null:softLimit30(rawMove,2.5);
    const u=e.tmpGrid30?e.tmpGrid30.start-e.tmpGrid30.place:null;
    assert.equal(netMove30(clean,u),m);
    assert.equal(e.r0,e.baseRace);
    if(t.counts)assert(t.counts.length===4&&t.counts.every(v=>Number.isInteger(v)&&v>=0));
    assert(!/undefined|NaN/.test(drivePanel30(e)));
    x.push({id:key(e),ref:e.ref,y:e.year,k:e.round,pos:e.pos,f,p,d,m,clean,u,
      share:e.control24,before:t.previous,after:e.r0,counts:t.counts,shrunk:t.factor<1});
  }
}});
assert.equal(x.length,15586);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const ratio=(a,X,Y)=>mean(a.map(e=>X(e)*Y(e)))/mean(a.map(e=>X(e)**2));
const rnd=v=>+v.toFixed(5);
function corr(a,X,Y){
  const xm=mean(a.map(X)),ym=mean(a.map(Y));
  return rnd(mean(a.map(e=>(X(e)-xm)*(Y(e)-ym)))/
    Math.sqrt(mean(a.map(e=>(X(e)-xm)**2))*mean(a.map(e=>(Y(e)-ym)**2))));
}
const progress=x.filter(e=>e.clean!=null&&e.u!=null);
const train=progress.filter(e=>e.y<=2013),test=progress.filter(e=>e.y>=2014);
const complete=a=>a.filter(e=>e.p!=null&&e.d!=null);
const masked=e=>raceValue25(e.f,e.p,null,e.m,e.share)[0];
const fittedSlope=ratio(train,e=>e.u,e=>e.clean),gain=ratio(complete(train),masked,e=>e.after);
console.log('counts',x.length,'with detailed counts',x.filter(e=>e.counts).length,'attenuated',x.filter(e=>e.shrunk).length);
console.log('1994–2013 fitted coefficients',fittedSlope,gain);
assert.equal(+fittedSlope.toFixed(4),progressSlope);
assert.equal(rnd(gain),missingFactor);
function examine(label,a){
  const full=complete(a);
  function error(scale){
    const delta=full.map(e=>masked(e)*scale-e.after);
    return [mean(delta.map(Math.abs)),mean(delta),Math.sqrt(mean(delta.map(v=>v*v)))].map(rnd);
  }
  console.log(label,'opportunity r',a.length,corr(a,e=>e.u,e=>e.clean),corr(a,e=>e.u,e=>e.m),
    'masked n / MAE, bias, RMSE',full.length,error(1),error(missingFactor));
  return error(missingFactor)[0]-error(1)[0];
}
examine('training',train);
assert(examine('2014+',test)<0);
examine('2014+ P1',test.filter(e=>e.pos===1));
examine('2014+ outside top ten',test.filter(e=>e.pos>10));
examine('2014–2021',test.filter(e=>e.y<=2021));
examine('2022+',test.filter(e=>e.y>=2022));
function ranks(field){
  const sums=new Map();
  for(const e of x)for(let y=e.y-3;y<=e.y+3;y++){
    const t=sums.get(y)??[0,0,0];
    t[0]++;t[1]+=e[field];t[2]+=e[field]**2;sums.set(y,t);
  }
  const scores=new Map();
  for(const e of x){
    const [n,s,ss]=sums.get(e.y);
    scores.set(e.id,indexScore((e[field]-s/n)/Math.sqrt(ss/n-(s/n)**2)));
  }
  const list=x.slice().sort((a,b)=>scores.get(b.id)-scores.get(a.id)||a.ref.localeCompare(b.ref,'en'));
  const r=new Map(list.map((v,i)=>[v.id,i+1]));
  return {r,scores,list};
}
const a=ranks('before'),b=ranks('after');
for(const e of model.entries)if(e.drive30)assert.equal(e.pre25.race,b.scores.get(key(e)));
for(const l of [a,b])console.log('leaders',l.list.slice(0,5).map(e=>e.id),'no duel in top 100',l.list.slice(0,100).filter(e=>e.d==null).length);
for(const id of ['barrichello/2000/11','barrichello/2003/16','max_verstappen/2016/20',
    'hamilton/2021/19','max_verstappen/2024/21','max_verstappen/2025/7','vettel/2015/10']){
  console.log(id,a.r.get(id),b.r.get(id),x.find(e=>e.id===id).counts);
}
const years=Map.groupBy(x,e=>e.ref+'/'+e.y);
for(const [lo,hi] of [[1950,1981],[1982,1993],[1994,2013],[2014,2026]]){
  const sample=x.filter(e=>e.y>=lo&&e.y<=hi);
  const groups=[...years.values()].filter(g=>g.length>=4&&g[0].y>=lo&&g[0].y<=hi);
  const changes=field=>groups.flatMap(g=>{
    const v=g.map(e=>e[field]),base=centre26(v,raceWidth);
    return v.map((_,i)=>Math.abs(centre26(v.toSpliced(i,1),raceWidth)-base));
  }).sort((a,b)=>a-b);
  const summary=field=>{const arr=changes(field);return [arr.length,rnd(mean(arr)),rnd(arr[Math.floor(arr.length*.95)]),rnd(arr.at(-1))]};
  console.log(lo,hi,sample.length,'rank change MAE',rnd(mean(sample.map(e=>Math.abs(a.r.get(e.id)-b.r.get(e.id))))),
    'single finish omission [N, mean, p95, max]',summary('before'),summary('after'));
}
