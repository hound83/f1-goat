import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {prepare} from '../docs/model.mjs';
import {facts26} from '../docs/incidents26.mjs';
import {windows26} from '../docs/paired26.mjs';
import {duel25,partialEvidence26,paceScales25} from '../docs/performance25.mjs';
import {cutoff26} from '../docs/window26.mjs';
const file=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const json=n=>JSON.parse(file(n+'.json'));
const read=n=>JSON.parse(gunzipSync(file(n+'.json.gz')));
const data={...read('archive-27'),incidents:json('incidenten'),facts25:json('feiten27'),
  measurements25:read('meting-25'),context24:read('context-27')};
const ctx=prepare(data,true),scales=paceScales25(ctx);
const lookup=new Map(ctx.all.map(e=>[e.year+':'+e.round+':'+e.ref,e]));
for(const row of facts26){
  const e=lookup.get(row.year+':'+row.round+':'+row.ref);
  assert(e&&row.url.startsWith('https://')&&row.note.length>10,row.ref);
  if(row.phase==='qualifying'){
    assert(e.ignoreQRank&&e.proxy===null&&e.qField===null);
    if(row.kind==='disqualification')assert(!e.hasQ);
    else assert(row.kind==='lost_attempt'&&e.lostStage25===row.stage);
  }
  if(row.cut26)assert(cutoff26(e)<=row.cut26);
}
let used=0,fromBoth=0;
for(const e of ctx.all){
  const valid=e.peers.filter(x=>x.finish&&e.finish&&!x.duelBlocked&&!e.duelBlocked);
  const old=e.finish;
  const val=duel25(e,valid,scales.get(e.year));
  assert.equal(e.finish,old);
  if(e.partial26){
    fromBoth++;
    if(e.duelMode25==='partial'){
      used++;
      assert(Number.isFinite(val)&&e.finish&&!e.duelBlocked&&!e.excluded23);
      assert.equal(valid.length,0);
    }else assert(!e.finish||e.duelBlocked);
    const updated={...e,cut26:{cut26:1}};
    assert(!partialEvidence26(updated));
  }
}
// Unknown onset of a technical issue, or no established cause at all:
// neither side may reuse a timed interval from 2.6 in either case.
const technical=new Set(['2019:10:giovinazzi','2023:19:kevin_magnussen',
  '2026:19:bottas','2026:6:leclerc','2026:9:max_verstappen']);
const archived=new Set(windows26.flatMap(([gp,a,b])=>[gp+':'+a,gp+':'+b]));
const unresolved=data.facts25.filter(x=>x.kind==='unresolved');
const uncertain=new Set();
for(const row of unresolved){
  const key=row.year+':'+row.round+':'+row.ref,e=lookup.get(key);
  assert.ok(e&&!e.incidentApplied,key);
  if(archived.has(key))uncertain.add(key);
}
assert.equal(uncertain.size,26);
const unavailable=new Set([...technical,...uncertain]);
const removed=new Set();
for(const [gp,a,b,n,last,gap,stop] of windows26){
  assert(Number.isFinite(gap)&&n>=8&&last<stop-3&&n<=last-2);
  const x=lookup.get(gp+':'+a),y=lookup.get(gp+':'+b);
  if(!x.partial26||!y.partial26){
    assert.equal(x.partial26,null);assert.equal(y.partial26,null);
    const culprit=[x,y].find(e=>unavailable.has(gp+':'+e.ref));
    assert.ok(culprit,gp+' lost an unexplained interval');
    assert.equal(cutoff26(culprit),0);
    assert.equal(culprit.incident,technical.has(gp+':'+culprit.ref)?'technical':'unresolved');
    assert.ok(culprit.source25?.startsWith('https://'));
    assert.ok(!culprit.incidentApplied);
    removed.add(gp+':'+culprit.ref);
    continue;
  }
  assert.equal(x.strategic27[0],gap);
  assert.equal(y.strategic27[0],-gap);
  assert.equal(x.strategic27[1],n);
  assert.deepEqual(x.strategic27.slice(1),y.strategic27.slice(1));
  assert.equal(x.partial26.mate,b);
  assert.equal(y.partial26.mate,a);
  assert.equal(x.partial26.gap,-y.partial26.gap);
  assert.equal(x.partial26.n,y.partial26.n);
  assert.equal(x.partial26.stop,y.partial26.stop);
}
assert.deepEqual(removed,unavailable);
assert.equal(fromBoth,2*(windows26.length-removed.size));
assert.equal(used,357);
for(const state of ['Engine','Electronics','Gearbox','Power loss','Mechanical','Collision damage','Retired']){
  const r=[];r[14]=state;r[5]=40;
  assert.equal(cutoff26({r,start:true}),0);
}
const get=(round,ref='max_verstappen')=>lookup.get('2024:'+round+':'+ref);
assert(!get(9).partial26&&!get(9,'perez').partial26);
assert(get(17).partial26.gap<0&&get(17).partial26.stop===50);
assert(get(23).partial26.gap>0&&get(23).partial26.stop===39);
assert.equal(get(17,'perez').duelMode25,null);
assert.equal(get(17).duelMode25,'partial');
assert.equal(get(23,'perez').incidentApplied,false);
assert.equal(lookup.get('2022:7:russell').lostStage25,undefined);
assert.equal(lookup.get('2022:7:hamilton').lostStage25,3);
assert.equal(lookup.get('2022:7:perez').lostStage25,undefined);
console.log('Duels voor uitval of schade',fromBoth/2,'waarvan opgenomen in de raceprestatie van een finisher',used);
console.log('Aanvullingen',facts26.length,'waarvan kwalificatie',facts26.filter(x=>x.phase==='qualifying').length);
