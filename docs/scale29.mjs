import {grade26} from './calibration26.mjs?v=27';

// All values below are in thousandths. At x = 1 the knot is fitted once
// to the complete 2.8 sample for a mean of 5000. Never refit on a filter.
const seasons = [[-3,1000],[-1,2000],[0,5000],[1,6306.687026048731],
  [1.5,9000],[1.95,9750],[2.2,9950],[3,9990]];
const races = [[-3,1000],[-1,2000],[0,5000],[1,7688.335903871508],
  [2,9000],[2.4,9750],[3,10000]];

// Invert the same CDF approximation used to produce 2.8 grades. Applied
// after averaging, this preserves the previous order of career profiles.
function coordinate(value){
  if(value===5500)return 0;
  if(value<=grade26(0))return -3;
  if(value>=grade26(10000))return 3;
  let lo=0, hi=10000;
  for(let i=0;i<55;i++){
    const mid=(lo+hi)/2, g=grade26(mid);
    if(g===value)return (mid-5000)*.0006;
    if(g<value)lo=mid;
    else hi=mid;
  }
  return ((lo+hi)/2-5000)*.0006;
}
export function map(value,knots){
  const x=coordinate(value);
  let i=1;
  while(i<knots.length-1&&x>knots[i][0])i++;
  const [a,u]=knots[i-1],[b,v]=knots[i];
  return u+(v-u)*(x-a)/(b-a);
}

// The site uses the same keyed sources for the preview and full model.
// Each future reviewed GP must document all three positive findings.
// Empty now: no driver in the reference sample won an entire calendar.
const confirmed = new Map();
export function verified29(rows){
  const rounds=new Set();
  for(const item of rows){
    if(!Number.isInteger(item.round)||item.round<1||rounds.has(item.round)
      ||item.pole!==true||item.bestPace!==true||item.unassisted!==true
      ||!/^https?:\/\//.test(item.source))return {};
    rounds.add(item.round);
  }
  return {poles:rounds.size,fastestPaces:rounds.size,cleanWins:rounds.size};
}

// poles, fastestPaces (best comparable race pace) and cleanWins (no
// donated win) must come from verified counts. Never assume that winning
// implies those three conditions. Missing evidence cannot unlock a 10.
export function perfect29(evidence){
  if(!evidence)return false;
  if(evidence.wins!==evidence.calendar)return false;
  const rows=confirmed.get(evidence.ref+'/'+evidence.year);
  if(rows)evidence={...evidence,...verified29(rows)};
  const {calendar,starts,wins,poles,fastestPaces,cleanWins,duels,duelWins}=evidence;
  return Number.isInteger(calendar)&&calendar>0
    &&[starts,wins,poles,fastestPaces,cleanWins].every(n=>n===calendar)
    &&Number.isInteger(duels)&&duels>0&&duels<=calendar&&duelWins===duels
    &&(evidence.faults25??evidence.faults)===0;
}
export function season29(value,s){
  if(!Number.isFinite(value))return null;
  return value===10000||perfect29(s)?10000:map(value,seasons);
}
export function race29(value){
  return Number.isFinite(value)?map(value,races):null;
}


const display=new Intl.NumberFormat('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
const high=new Intl.NumberFormat('nl-NL',{minimumFractionDigits:3,maximumFractionDigits:3});
export function format29(value){
  if(!Number.isFinite(value))return '—';
  if(value===10000)return '10,00';
  return value>=9000?high.format(Math.min(9999,value)/1000):display.format(value/1000);
}
