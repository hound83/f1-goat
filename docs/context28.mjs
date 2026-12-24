import {distance28} from './starts28.mjs?v=28';
import {penalties,layouts} from './inputs28.mjs?v=28';
import {weatherDetails28} from './weather28.mjs?v=28';
import {training} from './practice28.mjs?v=28';
const h=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const show=(n,d=2)=>Math.abs(n).toFixed(d).replace('.',',');
const diff=v=>Math.abs(v)<.005?'vrijwel gelijk':show(v)+'% '+(v>0?'sneller':'langzamer');
const lap=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+','+String(ms%1000).padStart(3,'0');
export function context28(e,items){
 const key=e.year+'-'+e.round,meta=layouts[key];
 if(!meta)return '';
 const name=id=>h(items.find(it=>it.entry.ref===id)?.row[0]??id);
 const q=(e.qual28||[]).map(d=>'<p><b>Kwalificatie tegen '+name(d.mate)+'</b> · '+d.sessions+' gedeelde sessies. In volgorde '+d.gaps.map(v=>diff(v)).join(' en ')+'. Het gemiddelde telt één keer mee ('+diff(d.gap)+').</p>');
 const finish=(e.finish28||[]).map(d=>'<p><b>Finishmarge</b> · '+show(d.ms/1000,3)+' seconden '+(d.ms>0?'vóór':'achter')+' '+name(d.mate)+'. Dat is '+show(d.gap,3)+'% van de racetijd van de winnaar. Beide rijders reden de hele afstand in hetzelfde chassistype. De marge vervangt hier het verschil in finishplaatsen. Strategie en pitstops kunnen meespelen.</p>');
 const [grid,time]=penalties[key]?.[e.ref]??[];
 const [fp,warm]=training[key]?.map(t=>t?.[e.idx])??[];
 const [layout,length,dir,format,laps,slug]=meta;
 const base='https://github.com/f1db/f1db/tree/93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2/src/data/seasons/'+e.year+'/races/'+encodeURIComponent(slug);
 const notice=[distance28(e)?'De tijdwaarneming toont '+distance28(e)+' gereden ronden. Door de diskwalificatie telt deze race niet als finish.':'',grid?(grid==='SFB'?'Teruggezet naar achteren op de grid.':'Gridstraf van '+grid+(grid===1?' plaats.':' plaatsen.'))+' De kwalificatietijd blijft een afzonderlijke meting.':'',
 time?'Tijdstraf van '+show(time,Number.isInteger(time)?0:3)+' seconden. De officiële uitslag blijft staan. Er volgt geen extra aftrek in het cijfer.':'',
 e.entry28==='pre'?'Vóór de race uitgesloten. Er is geen geldige start of racebeoordeling.':e.tookPart28?(e.start?(e.status==='W'?'Na de start teruggetrokken.':'Na deelname uitgesloten.'):'Er zijn ronden gereden zonder geldige starttoelating.')+' Er wordt geen finish of racescore toegekend.':''].filter(Boolean);
 const practice=[fp?'Eerste vrije training '+lap(fp):'',warm?'Warm-up '+lap(warm):''].filter(Boolean);
 return (notice.length?'<aside class="rp-note"><b>Uitslag en start</b> '+notice.join(' ')+'</aside>':'')+
 (q.length||finish.length?'<details class="rp-panel rp-detail"><summary>'+[q.length?'Kwalificatiesessies':'',finish.length?'Finishmarge':''].filter(Boolean).join(' en ').replace('en Finish','en finish')+'</summary>'+q.join('')+finish.join('')+'</details>':'')+
 weatherDetails28(e)+'<details class="rp-panel rp-detail"><summary>'+(practice.length?'Circuit en training':'Circuitgegevens')+'</summary><p>'+h(layout)+' · '+show(length,3)+' km · '+laps+' ronden'+(dir==='CLOCKWISE'?' · met de klok mee':dir==='ANTI_CLOCKWISE'?' · tegen de klok in':'')+'</p>'+
 (practice.length?'<p>'+practice.join(' · ')+'. Trainingsprogramma en brandstof zijn vaak onbekend. Deze tijden geven geen afzonderlijke punten.</p>':'')+
 '<p><a target="_blank" rel="noopener noreferrer" href="'+base+'">Weekendgegevens bij F1DB</a></p></details>';
}
export function summary28(events){
 const q=events.filter(e=>e.qual28?.length),f=events.filter(e=>e.finish28?.length);
 return !q.length&&!f.length?'':'<p>'+[q.length?'Bij '+q.length+(q.length===1?' kwalificatie telt':' kwalificaties telt')+' het gemiddelde van de vergelijkbare sessies.':'',f.length?'In '+f.length+(f.length===1?' race':' races')+' gebruiken we de tijd tussen teamgenoten aan de finish.':''].filter(Boolean).join(' ')+'</p>';
}
