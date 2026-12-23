import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {seasonDuel} from '../docs/duel24.mjs';

const close=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-10,`${a} vs ${b}`);
const duel=(win,margin)=>({duel:+win,duel23:margin,finish:true});
const run=(n,w,m)=>Array.from({length:n},(_,i)=>duel(i<w,m));
const apply=(d,s)=>d+s.weight*(s.value-d);
assert.equal(seasonDuel([]),null);
assert.equal(seasonDuel([{duel:1,duel23:null},{duel:1,duel23:NaN},
  {duel:1,duel23:Infinity},{duel:null,duel23:.4},{...duel(1,.4),peers:[]}]),null);
for(const field of ['shared','duelBlocked','duelFiltered','excluded23','ignoreQRank','finish']){
  const invalid={[field]:field!=='finish'};
  assert.equal(seasonDuel([{...duel(1,.4),...invalid}]),null);
  const peer={pos:2,finish:true,...invalid};
  assert.equal(seasonDuel([{...duel(1,.4),pos:1,peers:[peer]}]),null);
}

// The unfiltered fastest peer can be ineligible. A single GP with multiple
// teammates may contribute a fractional win, never several observations.
const a={pos:1,finish:true,duelBlocked:true},b={pos:3,finish:true};
const e={...duel(0,.35),pos:2,peers:[a,b]};
assert.equal(seasonDuel([e]).wins,1);
const mixed=seasonDuel([{...e,peers:[{...a,duelBlocked:false},b]}]);
assert.equal(mixed.wins,.5);
assert.equal(mixed.n,1);
assert.equal(seasonDuel([{...e,peers:[{...b,pos:2}]}]),null);

const split=seasonDuel([duel(1,.5),duel(0,-.5)]);
close(split.value,0);
const short=seasonDuel(run(1,1,.2)),long=seasonDuel(run(18,18,.2));
assert.ok(short.weight<long.weight&&long.weight<1);
assert.ok(apply(.2,long)>apply(.2,short));
assert.ok(seasonDuel(run(5,5,.3)).value>seasonDuel(run(5,5,-.3)).value);
assert.equal(seasonDuel(run(5,5,500)).value,seasonDuel(run(5,5,2)).value);
for(let n=1;n<=30;n++)for(let w=0;w<=n;w++){
  const rows=run(n,w,.4),s=seasonDuel(rows);
  assert.equal(s.wins,w);assert.equal(s.n,n);
  close(s.weight,n/(n+4));
  close(s.value,-seasonDuel(run(n,n-w,-.4)).value);
  close(apply(.4,s),.4*(1-s.weight/2)+.55*(2*(w+2)/(n+4)-1));
  assert.deepEqual(seasonDuel(rows.reverse()),s);
}
console.log('Duel 2.4 OK');

// Optional historical calibration. One observation per pair and race, with
// a consistent orientation within a season. Neither driver labels nor the
// order chosen for the pair influence the fitted symmetric model.
if(process.argv.includes('--calibrate')){
  const {prepare}=await import('../docs/model.mjs');
  const data=JSON.parse(gunzipSync(readFileSync(new URL('../docs/archive.json.gz',import.meta.url))));
  const {events}=prepare(data,true),pairs=new Map();
  const valid=e=>e.finish&&!e.shared&&!e.indy&&!e.duelBlocked&&!e.excluded23&&!e.ignoreQRank;
  for(const g of events)for(const [a,b] of g.pairs){
    if(!valid(a)||!valid(b)||a.pos===b.pos)continue;
    if(a.peers.filter(valid).length!==1||b.peers.filter(valid).length!==1)continue;
    const key=[a.year,...[a.ref,b.ref].sort()].join('/'),sign=a.ref<b.ref?1:-1;
    if(!pairs.has(key))pairs.set(key,[]);
    const gap=Math.max(-1.85,Math.min(1.85,.76*(a.rField-b.rField)*sign));
    pairs.get(key).push({year:a.year,win:+((a.pos-b.pos)*sign<0),gap});
  }
  for(const [start,end] of [[1950,2013],[2014,2026],[1950,2026]]){
    const pool=[...pairs.values()].filter(v=>v.length>=2&&v[0].year>=start&&v[0].year<=end);
    const counts=pool.map(v=>[v.length,v.reduce((s,d)=>s+d.win,0)]);
    let best=-Infinity,alpha;
    for(let i=1;i<=200;i++){
      const a=i/20;
      let ll=0;
      for(const [n,w] of counts){
        for(let j=0;j<w;j++)ll+=Math.log((a+j)/(2*a+j));
        for(let j=0;j<n-w;j++)ll+=Math.log((a+j)/(2*a+w+j));
      }
      if(ll>best){best=ll;alpha=a}
    }
    let xx=0,xy=0,duels=0;
    for(const matches of pool){
      const net=matches.reduce((s,d)=>s+2*d.win-1,0);
      for(const d of matches){
        const x=(net-(2*d.win-1))/(matches.length-1+2*alpha);
        xx+=x*x;xy+=x*d.gap;duels++;
      }
    }
    console.log({start,end,pairs:pool.length,duels,alpha,scale:xy/xx});
    assert.ok(alpha>0&&Number.isFinite(xy/xx));
  }
}
