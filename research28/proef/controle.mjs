// Run with Node.js >= 18, no dependencies or network traffic.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>JSON.parse(fs.readFileSync(new URL(f+'.json',import.meta.url),'utf8'));
const src=read('proefdata'), years=read('seizoenen'), gp=read('grands-prix'), weather=read('weer'), tree=read('bestandscontrole');
const sum=(list,fn)=>list.reduce((a,r)=>a+fn(r),0);
const {study,historical,qualifying}=src;
const cars=read('chassis');
const id=x=>x.slice(0,2).join('-');
const gps=rows=>new Set(rows.map(id)).size;
for(const name of ['historical','study']){
  assert.equal(cars[name].length,src[name].length);
  for(const [i,x] of cars[name].entries()){
    assert.deepEqual(x.slice(0,4),src[name][i].slice(0,4));
    assert.equal(x[6],(!x[4]||!x[5])?'missing':x[4]===x[5]?'same':'different');
  }
}
const same=cars.historical.filter(r=>r[6]==='same');
const strict=historical.filter((r,i)=>!r[7]&&cars.historical[i][6]==='same');
assert.equal(same.length,459);
assert.equal(gps(same),310);
assert.equal(strict.length,430);
assert.equal(gps(strict),287);
const published=tree.files.filter(x=>x[0].startsWith('docs/'));
assert.equal(published.length,87);
assert(published.every(a=>a[1]===a[3]));
assert.equal(gp.rows.length,1161);
assert.equal(gps(gp.rows),1161);
assert.equal(src.f1dbCommit,gp.commit);
const byGP=new Map(gp.rows.map(r=>[id(r),r]));
const wx=weather.rows.filter(r=>r.ok);
for(const r of weather.rows)assert.equal(r.ok,!!r.finished&&r.reportedLaps===byGP.get(r.key.replace(':','-'))[6]);
assert.equal(wx.length,189);
assert.equal(sum(wx,r=>r.rain.length),17321);
assert.equal(wx.filter(r=>r.rain.some(p=>p[1])).length,24);
assert.equal(years.length,77);
for(const x of years){
  assert.equal(x.gp,gp.rows.filter(r=>r[0]===x.year).length);
  assert.equal(x.prev.n,x.current.n);
  assert.equal(x.q28Starts,x.qBaseStarts+x.qNewStarts);
  assert.equal(x.qNewStarts,qualifying.filter(r=>r[0]===x.year).length);
  assert.equal(x.finishNoLatePairs,historical.filter(r=>r[0]===x.year).length);
  assert.equal(x.finishNoLateGP,gps(historical.filter(r=>r[0]===x.year)));
  assert.equal(x.studyPairs,study.filter(r=>r[0]===x.year).length);
  assert.equal(x.matched,same.filter(r=>r[0]===x.year).length);
  assert.equal(x.matchedGP,gps(same.filter(r=>r[0]===x.year)));
  assert.equal(x.strict,strict.filter(r=>r[0]===x.year).length);
  assert.equal(x.strictGP,gps(strict.filter(r=>r[0]===x.year)));
  assert.equal(x.weather,wx.filter(r=>r.key.startsWith(x.year+':')).length);
}
for (const [rows,n,k] of [[qualifying,6634,3],[study,1789,4],[historical,516,4]]) {
  assert.equal(rows.length,n);
  assert.equal(new Set(rows.map(r=>r.slice(0,k).join('/'))).size,n);
  for(const r of rows)assert(byGP.has(id(r)));
}
for(const [y,r,d,a,b,t] of qualifying)assert.equal(t,y<=1995?Math.min(a,b):b);
for(const x of study)assert(Math.abs(100*x[8]/x[9]-x[6])<1e-8);
for(const x of historical)assert(Math.abs(100*x[4]/x[5]-x[6])<1e-8);
const train=study.filter(r=>r[0]<2014);
const test=study.filter(r=>r[0]>=2014&&r[0]<=2025);
// Slope minimizing sum |target-b*x|, zero intercept. Rows with x=0 do not affect the minimum.
function slope(rows,j) {
  const ratios=rows.filter(r=>r[j]!==0).map(r=>[r[4]/r[j],Math.abs(r[j])]).sort((a,b)=>a[0]-b[0]);
  let remain=sum(ratios,r=>r[1])/2;
  for (const [v,w] of ratios) if((remain-=w)<=0) return v;
  throw Error('Empty fit');
}
const pos=slope(train,5), finish=slope(train,6);
assert.equal(train.length,876);
assert.equal(test.length,913);
function measure(rows, draws=0, posSlope=pos, finishSlope=finish){
  const blocks=new Map();
  for(const r of rows){
    if(!blocks.has(id(r)))blocks.set(id(r),[0,0]);
    const v=blocks.get(id(r));
    v[0]+=Math.abs(r[4]-posSlope*r[5]);
    v[1]+=Math.abs(r[4]-finishSlope*r[6]);
  }
  const b=[...blocks.values()],a=sum(b,v=>v[0])/rows.length,t=sum(b,v=>v[1])/rows.length;
  const out={pairs:rows.length,gps:b.length,position:a,finish:t,gain:100*(1-t/a),direction:100*rows.filter(r=>r[4]>0).length/rows.length};
  if(draws){
    // Re-sample whole GPs within this subset, retaining all teammate pairs. Fixed training coefficients.
    let seed=281906;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const values=Array.from({length:draws},()=>{
      let p=0,f=0;
      for(let j=0;j<b.length;j++){const v=b[Math.floor(random()*b.length)]; p+=v[0];f+=v[1]}
      return 100*(1-f/p);
    }).sort((a,b)=>a-b);
    out.interval=[values[Math.floor(draws*.025)],values[Math.floor(draws*.975)]];
  }
  return out;
}
const results={pos,finish,training:measure(train),all:measure(test,10000),
  noLate:measure(test.filter(r=>!r[7]),10000),late:measure(test.filter(r=>r[7]),10000),
  noNeutral:measure(test.filter(r=>!r[10]),10000),lateSC:measure(test.filter(r=>r[11]),10000),
  byYear:Array.from({length:12},(_,i)=>({year:2014+i,...measure(test.filter(r=>r[0]===2014+i&&!r[7]))}))};
assert(Math.abs(results.all.gain-14.96645)<.001);
const modern=train.filter(r=>r[0]>=1998);
const early=train.filter(r=>r[0]<1998&&!r[7]);
results.early=measure(early,10000,slope(modern,5),slope(modern,6));
const matchTrain=study.filter((r,i)=>r[0]<2014&&cars.study[i][6]==='same');
results.sameType=measure(test.filter(r=>!r[7]),10000,slope(matchTrain,5),slope(matchTrain,6));
assert(Math.abs(results.noLate.gain-17.37843)<.001);
console.log(JSON.stringify(results,null,2));
