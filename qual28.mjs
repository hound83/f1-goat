import sessions from './qrows28.mjs?v=28';

// Positive means the first driver was quicker. This is the scale of model.gap.
const gap=(x,y)=>200*(y-x)/(x+y);
function verified(row){
  const pair=sessions[row.year+'/'+row.round]?.[row.ref];
  if(!pair||!row.times[0]||row.times[1]||row.times[2])return null;
  const old=row.year<=1995?Math.min(...pair):pair[1];
  return old===Math.round(row.times[0]*1000)?pair:null;
}
export function candidate28(a,b){
  if(a.year!==b.year||a.round!==b.round||a.year===2005||a.ref===b.ref||
     !a.entrant||a.entrant!==b.entrant||!a.chassis||a.chassis!==b.chassis)return null;
  if([a,b].some(r=>!r.start||r.shared||r.indy||r.qualNote||r.ignoreQRank||r.lostStage25))return null;
  const x=a.year>=2006?a.times:verified(a);
  const y=b.year>=2006?b.times:verified(b);
  if(!x||!y)return null;
  const n=x[2]&&y[2]?3:2;
  const gaps=[];
  for(let k=0;k<n;k++){
    const u=x[k],v=y[k];
    if(!Number.isFinite(u)||!Number.isFinite(v)||u<=0||v<=0)return null;
    // Large changes can be caused by conditions or a compromised run. Fall
    // back to the existing filtered comparison instead of assigning blame.
    if(k&&(Math.abs(gap(x[k-1],u))>2||Math.abs(gap(y[k-1],v))>2))return null;
    const d=gap(u,v);
    if(Math.abs(d)>4)return null;
    gaps.push(d);
  }
  return {sessions:n,gaps,gap:gaps.reduce((s,d)=>s+d,0)/n};
}
// Exactly one number per pair. Do not modify official classification, qField,
// the qualifying times themselves or the number of team observations.
export function qualGap28(a,b,previous){
  if(!Number.isFinite(previous))return previous;
  const result=candidate28(a,b);
  if(!result)return previous;
  (a.qual28??=[]).push({mate:b.ref,...result});
  (b.qual28??=[]).push({mate:a.ref,sessions:result.sessions,gaps:result.gaps.map(d=>-d),gap:-result.gap});
  return result.gap;
}

