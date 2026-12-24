// A session's evidence is selected before the fit. No scores or rank adjustments here.
import {event23} from './events23.mjs?v=27';
import {cleanQualifying,disruption} from './qualifying.mjs?v=27';
import {entrants25} from './entrants25.mjs?v=27';
import {facts26} from './incidents26.mjs?v=27';
const key=(y,r,d)=>[y,r,d].join('/');
export const entrant25=(year,team,ref)=>entrants25[year]?.[team]?.[ref]??team;
export function register25(data){
  const facts=new Map();
  function add(row){
    const id=key(row.year,row.round,row.ref);
    if(!facts.has(id))facts.set(id,[]);
    facts.get(id).push(row);
  }
  for(const row of data.incidents||[])add({...row,phase:'race'});
  for(const row of data.facts25||[])add(row);
  for(const row of facts26)add(row);
  return facts;
}
const contact=new Set(['contact','victim','disputed']);
const blocked=new Set(['technical','damage','decisive_order','neutral','retired']);
const first=(arr,kinds)=>arr.find(a=>kinds.has(a.kind));
export function selectRace25(e,items=[],withFaults=true){
  const notes=items.filter(a=>a.phase==='race');
  const collision=/^Collision( damage)?$/i.test(e.r[14])||first(notes,contact);
  const spoiled=first(notes,blocked);
  const order=notes.find(x=>x.kind==='order');
  const limited=notes.find(x=>x.kind==='limited_damage');
  const fault=notes.find(x=>['fault','self_crash'].includes(x.kind));
  const mechanical=notes.find(x=>['mechanical','technical'].includes(x.kind));
  if(notes.some(x=>x.kind==='retired'))e.finish=false;
  e.contact25=!!collision;
  e.excluded23=!!(collision||spoiled||mechanical);
  e.paceBlocked25=!!(e.excluded23||limited);
  e.duelBlocked=!!(e.excluded23||limited||order);
  e.incident=notes[0]?.kind??null;
  // A spin, a DNF, or the bare word "Accident" is insufficient to establish responsibility.
  e.incidentApplied=!!(withFaults&&fault&&e.start&&!e.finish&&!e.shared&&!e.excluded23);
  e.spinApplied=false;
  const item=first(notes,contact)||spoiled||mechanical||limited||order||(e.incidentApplied&&fault)||notes.find(x=>x.kind==='repaired'||x.kind==='unresolved');
  e.reason25=item?.note||(collision?'Onderling contact. Geen beoordeling van de race.':null);
  e.source25=item?.url??null; e.second27=item?.second??null;
  const cut=notes.filter(x=>x.cut26>0).sort((a,b)=>a.cut26-b.cut26)[0];
  e.cut26=cut||null;
  e.order26=!!(order||notes.some(x=>x.kind==='decisive_order'));
}
export function selectQ25(e,notes){
  const old=disruption(e);
  const data=notes.filter(x=>x.phase==='qualifying'&&Number.isInteger(x.stage)&&x.stage>=1&&x.stage<=3);
  if(old)data.push({stage:old[0],kind:'technical',note:old[1],url:old[2]});
  // A cancelled last attempt leaves previous valid laps intact. A spoiled
  // segment retains only earlier complete segments. Never infer fault from a flag.
  const sorted=data.sort((a,b)=>(a.kind==='lost_attempt'?4:a.stage)-(b.kind==='lost_attempt'?4:b.stage));
  const n=sorted[0];
  if(!n)return;
  if(n.kind==='lost_attempt')e.lostStage25=n.stage;
  else e.times.fill(null,n.stage-1);
  e.ignoreQRank=true;
  e.qualSource=n.url;
  e.qualNote=n.note.replace(/[. ]+$/,'')+'. '+(e.times.some(Boolean)?
    'Alleen de laatste vergelijkbare tijden tellen. De eindpositie vervalt.':'Geen bruikbare kwalificatie over.');
}
export function select25(rows,registry,report,incidents){
  const orders=new Map();
  for(const e of rows){
    const facts=[...(registry.get(key(e.year,e.round,e.ref))||[])];
    const record=event23(e.year,e.round,e.ref);
    if(record&&record.kind!=='review'){
      facts.push({phase:'race',kind:record.kind,note:record.reason,url:record.url});
    }
    for(const n of report?.notes||[]){
      if(n.driver!==e.ref)continue;
      if(n.phase==='race'&&n.kind==='team_order')orders.set(e.entrant,{...n,kind:'order'});
      if(n.phase!=='qualifying')continue;
      if(n.kind==='weather'&&e.year<=2005)facts.push({...n,stage:1});
      if(n.kind==='technical'&&report.notes.some(x=>x.driver===e.ref&&x.kind==='session_gap'))facts.push({...n,stage:3});
      if(n.kind==='red_flag'&&!facts.some(f=>f.phase==='qualifying'))facts.push({...n,kind:'lost_attempt',stage:2});
      if(n.kind==='yellow_flag')facts.push({...n,stage:3});
      if(n.kind==='disqualification')facts.push({...n,stage:1});
    }
    selectQ25(e,facts);
    selectRace25(e,facts,incidents);
  }
  for(const e of rows){
    const order=orders.get(e.entrant);
    if(order&&!e.duelBlocked){
      e.duelBlocked=true;e.order26=true;e.reason25=order.note;e.source25=order.url;
    }
  }
  for(const e of rows)cleanQualifying(e,rows);
}
