import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {compute,prepare} from '../docs/model.mjs';
import {strongest,lists} from '../docs/ranking.mjs';
import {weight25,deduction25} from '../docs/calibration26.mjs';
import {selectRace25,selectQ25} from '../docs/selection25.mjs';
import {raceValue25,duel25} from '../docs/performance25.mjs';

const file=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const packed=n=>JSON.parse(gunzipSync(file(n+'.json.gz')));
const data={...packed('archive-27'),incidents:JSON.parse(file('incidenten.json')),context24:packed('context-27'),
  facts25:JSON.parse(file('feiten27.json')),measurements25:packed('meting-25'),fit:packed('fit-27')};
const m=compute(data),no=compute(data,false),raw=prepare(data,true);
const season=(y,ref)=>m.seasons.find(s=>s.ref===ref&&s.year===y&&!s.indy);
const gp=(y,r,ref,src=m.entries)=>src.find(s=>s.ref===ref&&s.year===y&&s.round===r);
const max='max_verstappen';
assert.equal(lists(data,m,{modern:false}).all.length,867);
for(const [n,pct]of [[3,65],[18,97.5],[21,98.9],[24,100],[32,100]])
  assert.equal(+(100*weight25(n)).toFixed(1),pct);
for(let n=1;n<=24;n++)for(let f=0;f<=24;f++)assert.ok(deduction25(n,f+1)>deduction25(n,f));
for(const [i,s]of m.seasons.entries()){
  const b=no.seasons[i];
  assert.ok(s.nRace===b.nRace&&s.weight25===b.weight25&&s.valid===b.valid);
  assert.equal(s.pre25.quali,b.pre25.quali);
  assert.equal(b.faults25,0);
  assert.ok(s.pre25.race<=b.pre25.race);
  if(s.faults25&&s.nRace)assert.ok(s.pre25.race<b.pre25.race);
  if(!s.indy&&s.starts)assert.equal(s.weekends.filter(([,v])=>v!=null).length,s.nRace);
  if(s.valid)assert.ok(s.nRace>=3&&s.nQuali>=3&&Number.isFinite(s.score));
}
for(const [i,e]of m.entries.entries()){
  const b=no.entries[i];
  assert.equal(e.race,b.race);
  if(e.contact25||e.excluded23){assert.equal(e.race,null);assert.ok(!e.incidentApplied&&!e.duelMode25)}
  if(e.incidentApplied)assert.ok(!e.finish&&e.race==null&&e.source25);
  if(e.terms24){
    const [field,pace,duel,moves,unused,w]=e.terms24;
    assert.equal(unused,null);
    assert.equal(raceValue25(field,pace,duel,moves,e.control24)[1],w);
    if(e.duelBlocked)assert.equal(duel,null);
    assert.equal(duel!=null,!!e.duelMode25);
    assert.ok(e.finish&&Number.isFinite(e.race));
  }
}
assert.equal(gp(2022,13,max).pos,1);
assert.ok(!gp(2022,13,max).incidentApplied);
const links=gp(2024,1,max).support27mate;
assert.deepEqual(links.slice(0,4),['stroll',4,29,'ocon']);
assert.ok(links[4]>.1&&links[4]<.2);
for(const e of m.entries){
  if(e.support27mate){
    const [external,n,pct,sensitive,delta]=e.support27mate;
    assert.ok(external!==e.ref&&external!==e.teammate);
    assert.ok(Number.isInteger(n)&&n>=1&&Number.isInteger(pct)&&pct>0&&pct<=100);
    if(n===1)assert.equal(pct,100);
    if(sensitive!=null)assert.ok(sensitive!==e.ref&&sensitive!==e.teammate&&Number.isFinite(delta));
  }
  if(e.coverage27){
    assert.equal(e.pace,null);
    if(e.terms24){assert.equal(e.terms24[1],null);assert.equal(e.terms24[3],null);}
  }
  if(e.strategic27){
    const [gap,n,matched,traffic,observed]=e.strategic27;
    assert.ok(Number.isFinite(gap)&&n>=8&&Number.isFinite(e.gap26));
    for(const k of [matched,traffic,observed])assert.ok(Number.isInteger(k)&&k>=0&&k<=n);
  }
}
assert.ok(gp(2025,17,'piastri').incidentApplied);
assert.ok(!gp(2025,18,'piastri').incidentApplied&&gp(2025,18,'piastri').contact25);
assert.notEqual(gp(1969,4,'siffert').entrant,gp(1969,4,'rindt').entrant);
assert.equal(gp(1969,4,'rindt').entrant,gp(1969,4,'hill').entrant);
for(const round of [20,22,23]){
  const a=gp(2026,round,'bearman'),b=gp(2026,round,'rafael_camara');
  assert(a.duelMode25==='tempo'&&b.duelMode25==='tempo'&&a.gap26===-b.gap26);
  assert.equal(a.strategic27[1],a.strategic27[4]);
}
for(const [year,mate] of [[2024,'perez'],[2025,'tsunoda']]){
  const timed=m.entries.filter(e=>e.ref===max&&e.year===year&&e.teammate===mate&&e.duelMode25==='tempo');
  assert.ok(timed.length>=12);
  // The hard ceiling previously equated 17 distinct comparisons in 2025.
  assert.equal(new Set(timed.map(e=>e.terms24[2])).size,new Set(timed.map(e=>e.gap26)).size);
}
for(const [y,r,d]of [[2016,6,max],[1988,3,'senna'],[2023,15,'russell'],[2005,8,'alonso']])
  assert.ok(gp(y,r,d).incidentApplied,[y,r,d].join('/'));
for(const [y,r,d]of [[2012,12,'karthikeyan'],[2021,14,max],[2021,14,'hamilton'],[2021,10,'hamilton'],[2021,11,max],[2024,11,max]]){
  const row=gp(y,r,d);assert.ok(row.excluded23&&!row.incidentApplied&&row.race==null);
}
for(const [y,r,d]of [[2022,17,max],[2023,2,max],[2024,21,max],[2021,7,'stroll']]){
  const e=gp(y,r,d,raw.all);
  assert.ok(e.ignoreQRank&&e.proxy==null&&e.qField==null);
  if(d===max)assert.equal(gp(y,r,d).duelMode25,'tempo');
}
const fuel=gp(2022,17,max,raw.all),p=gp(2022,17,'perez',raw.all);
assert.ok(fuel.times[2]&&fuel.times[1]);
assert.equal(fuel.qopp[0][1],200*(p.times[1]-fuel.times[1])/(p.times[1]+fuel.times[1]));
assert.equal(gp(2021,7,'stroll').quali,null);
assert.equal(gp(2021,12,max).race,null);
assert.equal(gp(2012,20,'massa').duelMode25,null);
assert.ok(gp(2024,20,'perez').terms24[1]==null&&gp(2024,20,max).terms24[2]==null);
for(const name of ['test1','test2']){
  const e={year:2009,ref:name,round:99,r:Array(15),start:true,finish:false};
  for(const status of ['Accident','Spun off','Suspension']){
    e.r[14]=status;selectRace25(e,[]);assert.ok(!e.incidentApplied);
  }
  selectRace25(e,[{phase:'race',kind:'self_crash'}]);assert.ok(e.incidentApplied);
  e.finish=true;selectRace25(e,[{phase:'race',kind:'self_crash'}]);assert.ok(!e.incidentApplied);
  for(const kind of ['fuel','external','red_flag','technical']){
    const q={...e,times:[85,82,80]};
    selectQ25(q,[{phase:'qualifying',stage:2,kind,note:'Test'}]);
    assert.deepEqual(q.times,[85,null,null]);assert.ok(q.ignoreQRank);
  }
}
const pair={ref:'a',rField:3,lap25:[0,.4,'b']},mate={ref:'b',rField:-2};
const dv=duel25(pair,[mate],.3);mate.rField=2;
assert.equal(duel25(pair,[mate],.3),dv);
pair.lap25=null;duel25(pair,[mate],.3);assert.equal(pair.duelMode25,'finish');
const board=lists(data,m,{modern:false});
for(const d of lists(data,m,{modern:true}).goat)if(board.byRef.get(d.ref).first>=1982)
  assert.equal(d.value,board.byRef.get(d.ref).peak);
for(const d of board.goat)
  assert.ok(Math.abs(d.value-d.selected.reduce((a,b)=>a+b.value,0)/d.selected.length)<1e-8);
const ranks=strongest(m,false,'seasons');
console.log('Seasons',ranks.length,'race scores',strongest(m,false,'drive').length,'contact',m.entries.filter(x=>x.contact25).length,
  'faults',m.entries.filter(x=>x.incidentApplied).length,'duels timed/finish',m.entries.filter(x=>x.duelMode25==='tempo').length,m.entries.filter(x=>x.duelMode25==='finish').length);
for(const [y,d]of [[2020,max],[2021,max],[2022,max],[2023,max],[2024,max],[2025,max],[1994,'michael_schumacher'],[2012,'alonso'],[2019,'hamilton'],[1970,'rindt']]){
 const s=season(y,d);
 console.log(y,d,ranks.find(x=>x.ref===d&&x.year===y)?.pos,(s.score/1000).toFixed(3),s.nRace,s.faults25);
}
console.log('GP checks',[[2022,13,max],[2016,20,max],[2024,21,max],[2003,16,'barrichello']].map(([y,r,d])=>[y,d,(gp(y,r,d).race/1000).toFixed(3),strongest(m,false,'drive').find(x=>x.year===y&&x.round===r&&x.ref===d)?.rank]));

