// 2.7: measured gaps, not event-specific ratings. The base packet remains
// immutable so repeated calculations and alternative scenarios are identical.
import {slots,prefix,bad} from './paceRows27.mjs?v=27';

export function applyPace27(rows,year,round){
  const key=year+':'+round;
  const checks=bad[key];
  const overrides=slots[key];
  if(!checks&&!overrides)return;
  for(const e of rows){
    const sample=checks?.event??checks?.[e.ref]??null;
    if(!sample)continue;
    e.coverage27=sample;
    e.pField=null;
    e.p12=e.p13=null;
    if(e.lap25){
      // A raw race longer than the classification uses only the re-filtered
      // paired laps below. Suppress untrimmed field and progress summaries.
      e.lap25=[null,null,e.lap25[2],null,null,null];
    }
  }
  if(!overrides)return;
  const blocked=checks?.event&&checks.event[0]<checks.event[1];
  for(const [a,b,gap,n,similar,traffic,observed,raw] of overrides){
    const first=rows.find(x=>x.ref===a),second=rows.find(x=>x.ref===b);
    if(!first?.lap25||!second?.lap25)continue;
    // Recover a missing pair only when both sides agree on the entrant
    // and both clocks match the supplementary session for every retained lap.
    const recover=first.lap25[2]==null&&second.lap25[2]==null&&n>=8&&observed===n&&
      first.entrant===second.entrant&&first.finish&&second.finish&&!first.duelBlocked&&!second.duelBlocked;
    if(!recover&&(first.lap25[2]!==b||second.lap25[2]!==a))continue;
    const valid=!blocked&&!checks?.[a]&&!checks?.[b]&&first.entrant===second.entrant;
    for(const [entry,sign] of [[first,1],[second,-1]]){
      const lap=entry.lap25.slice();
      if(recover&&valid)lap[2]=entry===first?b:a;
      if(valid&&first.finish&&second.finish&&!first.duelBlocked&&!second.duelBlocked)
        entry.strategic27=[sign*raw,n,similar,traffic,observed];
      lap[1]=valid?sign*gap:null;
      entry.lap25=lap;
    }
  }
}

// Match all cut boundaries before touching a partial comparison. If a
// new incident changes the retained laps, never reuse the old summary.
export function prefix27(e,mate,n,last,gap,stop){
  const [a,b]=[e.ref,mate].sort();
  const x=prefix[e.year+':'+e.round+'/'+a+'/'+b];
  if(!x||x[0]!==stop||x[1]!==last||x[3]!==n)return gap;
  e.strategic27=[gap,n,x[4],x[5],x[6]];
  return e.ref===a?x[2]:-x[2];
}
