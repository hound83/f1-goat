// See research24/duels.md and node tests/duel24.mjs --calibrate.
const alpha=2, signScale=1.10;
const blocked=e=>e.shared||e.duelBlocked||e.excluded23||e.ignoreQRank||e.duelFiltered||e.finish===false;

function winShare(e){
  if(!Number.isFinite(e.duel23)||blocked(e))return null;
  // Compact resamples can carry an already filtered head-to-head outcome.
  if(!Array.isArray(e.peers))return e.duel===1||e.duel===0?e.duel:null;
  // e.duel alone compares with the best finisher BEFORE exclusions.
  // Use exactly the eligible peers, with one vote in total per race.
  if(!(e.pos>0))return null;
  let ahead=0,eligible=0;
  for(const p of e.peers){
    if(!p.finish||blocked(p)||!(p.pos>0)||p.pos===e.pos)continue;
    eligible++;
    if(e.pos<p.pos)ahead++;
  }
  return eligible?ahead/eligible:null;
}

export function seasonDuel(rows){
  let n=0,wins=0,total=0;
  for(const e of rows){
    const win=winShare(e);
    if(win==null)continue;
    n++;
    wins+=win;
    total+=Math.max(-2,Math.min(2,e.duel23));
  }
  if(!n)return null;
  // The caller replaces the old duel term d by d + weight * (value - d).
  // Apply weight once: weight * (2*wins/n - 1) = 2*E[p | wins,n] - 1.
  const weight=n/(n+2*alpha);
  const value=(total/n+signScale*(2*wins/n-1))/2;
  return {value,n,wins,weight};
}
