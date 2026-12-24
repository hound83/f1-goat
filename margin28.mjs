import {finish,penalties,layouts} from './inputs28.mjs?v=28';
// No extra term. Time and position are alternative estimates on the SAME bounded scale.
export const positionFactor=.33672761396205086, timeFactor=.8347572316979122;
export const timeScore=gap=>Math.max(-1.85,Math.min(1.85,gap*timeFactor/positionFactor));
export function margin28(e,m){
 if(!e.useFinish28||e.indy||m.indy||!e.chassis||e.chassis!==m.chassis||e.entrant!==m.entrant||
    e.shared||m.shared||!e.finish||!m.finish||e.duelBlocked||m.duelBlocked||
    e.excluded23||m.excluded23||e.incident||m.incident||e.order26||m.order26||
    e.year!==m.year||e.round!==m.round||e.partial26||m.partial26||
    Number.isFinite(e.lap25?.[1])||Number.isFinite(m.lap25?.[1]))return null;
 const id=e.year+'-'+e.round,rows=finish[id];
 if(!rows||penalties[id]?.[e.ref]?.[1]||penalties[id]?.[m.ref]?.[1]||
   e.r[5]!==layouts[id][4]||m.r[5]!==layouts[id][4])return null;
 const hit=rows.find(([a,b])=>(e.ref===a&&m.ref===b)||(e.ref===b&&m.ref===a));
 if(!hit||(hit[4]&&e.useFinish28!=='broad'))return null;
 const [a,,ms,duration]=hit,sign=e.ref===a?1:-1;
 if((m.pos-e.pos)*sign<=0||!(duration>0)||!(ms>=0))return null;
 const gap=sign*100*ms/duration;
 (e.finish28??=[]).push({mate:m.ref,ms:ms*sign,duration,gap});
 return timeScore(gap);
}

