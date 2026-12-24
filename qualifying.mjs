import {incidents} from './qfacts25.mjs?v=26';
export const disruption=e=>incidents.get(key(e));
const key = e => [e.year, e.round, e.ref].join('/');
const median = xs => {
  const x = xs.sort((a,b) => a-b), n = x.length;
  return (x[(n-1)>>1]+x[n>>1])/2;
};

// Snapshot the whole qualifying group once, before filtering individual rows.
// Each driver is compared to *other* drivers' changes in the very same sessions.
const snapshots = new WeakMap();
function comparisonGroup(rows) {
  if (!snapshots.has(rows)) {
    const changes = [[],[],[]];
    for (const row of rows) {
      const firstInvalid = incidents.get(key(row))?.[0] ?? 4;
      for (let k=1; k<firstInvalid-1; k++) {
        const a = row.times[k-1], b = row.times[k];
        if (a>0 && b>0) changes[k].push([row,100*Math.log(b/a)]);
      }
    }
    snapshots.set(rows,changes);
  }
  return snapshots.get(rows);
}

export function cleanQualifying(e, rows) {
  if (e.year<2006 || e.qualNote) return;
  const incident = incidents.get(key(e));
  if (incident) {
    const [stage,reason,url] = incident;
    e.times.fill(null,stage-1);
    e.ignoreQRank = true;
    e.qualSource = url;
    e.qualNote = reason + '. ' + (stage===1 ? 'Geen kwalificatiescore.' :
      'Alleen tijden uit '+(stage===2?'Q1':'Q1 en Q2')+' blijven bruikbaar. De eindpositie telt niet mee.');
    return;
  }
  if (!rows) return;
  const k = e.times[2]>0 ? 2 : 1;
  if (!(e.times[k-1]>0 && e.times[k]>0)) return;
  const peers = comparisonGroup(rows)[k].filter(([row])=>row!==e).map(([,d])=>d);
  if (peers.length<6) return;
  const centre = median(peers);
  const spread = 1.4826*median(peers.map(x=>Math.abs(x-centre)));
  const change = 100*Math.log(e.times[k]/e.times[k-1]);
  // Use only extreme losses in fairly stable conditions. Never infer fault,
  // remove a fast lap or excuse the official rank from lap times alone.
  if (Math.abs(centre)>2 || change-centre<=Math.max(4,5*spread)) return;
  e.times[k]=null;
  e.qualNote = 'De tijd in Q'+(k+1)+' wijkt sterk af van de ontwikkeling van het veld. Het duel gebruikt de laatste vergelijkbare sessie. De eindpositie blijft meetellen.';
}

