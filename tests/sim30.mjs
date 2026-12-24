// node tests/sim30.mjs [--full] from the repository root
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine,gridFor,packSim,proxy,trio} from '../docs/sim30-engine.mjs';
import {simReport} from '../docs/sim30.mjs';

const year=2020;
function fixture(){
  const names={a:'Driver A',b:'Driver B',c:'Driver C',d:'<Driver D>',[proxy]:'Champion'};
  const refs=['a','b','c','d'],years={};
  for(let y=2016;y<=2020;y++){
    const rows=[1,2,3,4,5,6];
    const drivers=Object.fromEntries(refs.map(ref=>[ref,{ref,z:0,raceScale:[0,1],qualiScale:[0,1],
      at:Object.fromEntries(rows.map(i=>[i,[i,0,0,false]]))}]));
    const entries=Object.fromEntries(rows.map(i=>[i,refs.map((ref,j)=>({ref,
      team:j<2?'A':'B',car:j===0?1:0,finish:j!==3}))]));
    years[y]={drivers,entries};
  }
  const peaks=Object.fromEntries(refs.map(ref=>[ref,[2016,2017,2018,2019,2020]]));
  return {years,names,peaks,modern:peaks,champions:refs};
}
const tiny=fixture(),before=JSON.stringify(tiny),sim=engine(tiny,{car:1,driver:1,n:200});
const o={mode:'history',count:10000,year,equal:true};
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const total=r=>{
  assert.equal(sum(r.rows,x=>x.titles),r.count);
  assert.ok(r.rows.every(x=>Number.isFinite(x.points)&&x.hi>=x.lo));
};
const a=sim.run(o);
total(a);assert.deepEqual(a,sim.run(o));
assert.ok(a.rows.every(x=>x.titles>2200&&x.titles<2800));
assert.ok(Math.abs(sum(a.rows,x=>x.points)-6*(25+18+15+12))<1e-6);
assert.ok(sim.run({...o,equal:false}).rows[0].titles>5000);
assert.equal(sim.run({...o,fixed:true}).rows.find(x=>x.ref==='d').points,0);
const s={...o,mode:'swap',seat:'a',guest:'c'};
assert.deepEqual(gridFor(tiny,s)[0].map(r=>r.ref),['c','b','a','d']);
assert.deepEqual(gridFor(tiny,{...s,solo:true})[0].map(r=>r.ref),['c','a','d']);
const same=sim.run(s);assert.equal(same.bench.tied,o.count);assert.equal(same.bench.better,0);
const generic=sim.run({...s,guest:proxy});assert.equal(generic.bench.after.ref,proxy);
assert.equal(generic.bench.exchange,false);
assert.ok(simReport(same,s,tiny).includes('&lt;Driver D&gt;'));
const p=sim.run({mode:'peak',count:2000,rules:'wins'});
total(p);assert.ok(Math.abs(sum(p.rows,x=>x.points)-24)<1e-6);
assert.equal(JSON.stringify(tiny),before);
console.log('Simulation invariants and paired draws passed.');

if(process.argv.includes('--full')){
  const {compute30}=await import('../docs/model30.mjs');
  const gzip=n=>JSON.parse(gunzipSync(readFileSync('docs/'+n+'.json.gz')));
  const json=n=>JSON.parse(readFileSync('docs/'+n+'.json'));
  const model=compute30({version28:true,...gzip('archive-27'),incidents:json('incidenten'),
    context24:gzip('context-27'),facts25:json('feiten27'),measurements25:gzip('meting-25'),fit:gzip('fit-27')});
  const data=packSim(model),study=engine(data);
  const keyed={mode:'history',year:2024,count:1000};
  assert.deepEqual(engine(data,study.fit).run({...keyed,year:'2024'}).rows,
    engine(data,study.fit).run(keyed).rows,'String years must use the same bootstrap draws');
  assert.ok(study.fit.n>90000&&study.fit.car>0&&study.fit.driver>0);
  assert.ok(Object.keys(data.years).length>=76);
  console.log('Calibration',study.fit,'years',Object.keys(data.years).length,'champion pool',data.champions.length);
  for(const [yr,y] of Object.entries(data.years)){
    assert.ok(Object.keys(y.entries).length);
    const history=study.run({mode:'history',year:yr,count:100,equal:true});
    total(history);
    assert.ok(Math.abs(sum(history.rows,x=>x.wins)-history.rounds)<1e-6);
    total(study.run({mode:'history',year:yr,count:100,fixed:true}));
  }
  for(const modern of [true,false]){
    const scores=study.run({mode:'peak',count:10000,modern});total(scores);
    assert.ok(scores.rows.length>10&&scores.rows.length<=50);
    console.log(modern?'Modern':'All-time','peak',scores.rows.slice(0,3).map(r=>[r.ref,r.titles]));
  }
  for(const guest of [proxy,'hamilton']){
    const scenario={mode:'swap',seat:'max_verstappen',guest,solo:true,year:2024,count:10000};
    const scores=study.run(scenario);
    total(scores);assert.equal(scores.bench.exchange,guest!==proxy);
    assert.ok(!scores.rows.some(d=>d.ref==='perez'));
    assert.equal(scores.bench.starts,24);assert.ok(scores.bench.better+scores.bench.tied<=10000);
    console.log('2024',guest,scores.bench);
  }
  const matrix=study.series({rules:'current',solo:true});assert.equal(matrix.groups.length,3);
  assert.equal(sum(matrix.groups,g=>g.results.length),17);
  for(const [j,g] of matrix.groups.entries()){
    assert.equal(g.seat,trio[j]);
    assert.ok(g.results.every(r=>r.chart.length===3&&r.chart.every(x=>x>=0&&x<=matrix.count)));
    console.log(g.team,g.results.map(r=>r.chart));
  }
  assert.ok(simReport(matrix,{solo:true},data).includes('Mercedes'));
  console.log('Historical seasons, shifts and 51 title series passed.');
}
