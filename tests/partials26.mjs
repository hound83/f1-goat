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
const data={...read('archive'),incidents:json('incidenten'),facts25:json('feiten26'),
  measurements25:read('meting-25'),context24:read('context-24')};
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
assert.equal(fromBoth,windows26.length*2);
for(const [gp,a,b,n,last,gap,stop] of windows26){
  assert(Number.isFinite(gap)&&n>=8&&last<stop-3&&n<=last-2);
  const x=lookup.get(gp+':'+a),y=lookup.get(gp+':'+b);
  assert.equal(x.partial26.mate,b);
  assert.equal(y.partial26.mate,a);
  assert.equal(x.partial26.gap,-y.partial26.gap);
  assert.equal(x.partial26.n,y.partial26.n);
  assert.equal(x.partial26.stop,y.partial26.stop);
}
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
console.log('Duels voor uitval of schade',windows26.length,'waarvan opgenomen in de raceprestatie van een finisher',used);
console.log('Aanvullingen',facts26.length,'waarvan kwalificatie',facts26.filter(x=>x.phase==='qualifying').length);
