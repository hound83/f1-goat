// Every pair in the archive follows the same selection rule. Only a
// documented start of trouble or an abrupt race-ending event is eligible.
// 0 = unsafe, null = unaffected, positive value = first untrusted lap.
export function cutoff26(e){
  if(e.shared||e.indy||!e.start||e.order26)return 0;
  if(e.cut26)return Math.min(e.cut26.cut26,Number(e.r[5])+1);
  if(e.finish)return e.duelBlocked||e.excluded23?0:null;
  if(e.incident&&!['self_crash','fault','contact','disputed','victim'].includes(e.incident))return 0;
  return /^(Accident|Spun off|Collision)$/.test(e.r[14]) ? Number(e.r[5])+1 : 0;
}
export function input26(rows){
  const out={};
  for(const e of rows){
    if(!e.start||e.shared||e.indy||!e.lap25?.[2])continue;
    const stop=cutoff26(e);
    if(stop!=null)(out[e.year+':'+e.round]??={})[e.ref]=stop;
  }
  return out;
}
