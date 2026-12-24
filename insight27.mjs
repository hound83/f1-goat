import {history27} from './history27.mjs?v=27';
const esc = s => String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const pct=n=>Math.abs(n).toFixed(2).replace('.',',')+'%';
const driver=(drivers,id)=>esc(drivers.get(id)?.name||id);
const car=s=>esc(s.replaceAll('-',' ').toUpperCase());
const say=(n,m)=>n+' van '+m;
export function support27(s,events,drivers){
  const valid=events.filter(e=>e.race!=null);
  const timed=valid.filter(e=>e.duelMode25==='tempo'||e.duelMode25==='partial');
  const complete=valid.filter(e=>e.terms24?.slice(0,4).every(v=>v!=null));
  const checked=new Set(events.filter(e=>e.source25||e.qualSource).map(e=>e.round)).size;
  const links=new Map();
  for(const e of events)if(e.teammate&&(e.terms24?.[2]!=null||e.hasQ)&&e.support27mate)links.set(e.teammate,e.support27mate);
  const paragraphs=[...links].map(([mate,[other,n,share,who,delta]])=>{
    const lead=driver(drivers,mate);
    const desc=n===1?'Voor '+lead+' is '+driver(drivers,other)+' de enige andere vergelijkingspartner.':'Voor '+lead+' komt '+share+'% van het gewicht van de directe vergelijkingen met '+n+' andere coureurs uit de duels met '+driver(drivers,other)+'.';
    const sensitivity=who&&Math.abs(delta)>=.05?' Laten we de vergelijking met '+driver(drivers,who)+' weg, dan verandert de schatting voor '+lead+' het sterkst. We schatten hem dan '+(delta>0?'hoger':'lager')+' in.':'';
    return '<p>'+desc+sensitivity+(n===1||share>=60?' Daardoor hangt de schatting sterk af van dat duo.':'')+'</p>';
  });
  const sparse=s.nRace<5||s.nRace<s.starts/2;
  const heading=sparse?'Weinig beoordeelde races':!s.nPace?'Vooral uitslagen en kwalificaties':complete.length>=.6*s.nRace?'Meestal vier raceonderdelen beschikbaar':'Gedeeltelijk vergelijkbare races';
  const label=sparse?'Bij zo weinig metingen kan één weekend relatief veel verschil maken. ':''; 
  return '<div class="support27"><h3>'+heading+'</h3><p>'+label+'Bij '+say(complete.length,s.nRace)+' racecijfers zijn resultaat, veldtempo, teamduel en opmars beschikbaar. Het teamduel berust bij '+timed.length+' racecijfers op rondetijden.</p>'+
    (paragraphs.length?paragraphs.join('')+'<p class="footnote">We laten de duels met de gekozen coureur buiten de schatting van zijn teamgenoot. Ook latere jaren kunnen als bewijs meetellen.</p>':'')+
    '<p class="footnote">Voor deze coureur staat bij '+checked+' weekenden een specifieke bron over een verstoring. Een ontbrekende notitie betekent geen bewezen foutloze race.</p></div>';
}
export function details27(e){
  const stats=[],hist=history27(e.year,e.round,e.ref);
  if(e.chassis){
    stats.push('Ingeschreven chassis <b>'+car(e.chassis)+'</b>.'+(e.mateChassis&&e.mateChassis!==e.chassis?' De teamgenoot stond met een ander type ingeschreven ('+car(e.mateChassis)+'). De uitvoering kan verschillen.':''));
  }
  if(e.entrant&&e.team!==e.entrant)stats.push('Afzonderlijke inschrijving voor de teamvergelijking · '+esc(e.entrant.replaceAll('-',' '))+'.');
  if(e.coverage27){const [n,total]=e.coverage27;stats.push('<b>Afwijkende tijdreeks</b> · '+n+' ronden in de meting bij een afstand van '+total+'. Het veldtempo en de opmars zijn weggelaten.');}
  if(e.strategic27&&Number.isFinite(e.gap26)){
    const [raw,n,like,traffic,observed]=e.strategic27;
    const desc=v=>Math.abs(v)<.005?'vrijwel gelijk':pct(v)+(v>0?' sneller':' langzamer');
    stats.push('<b>Teamtempo</b> · '+desc(e.gap26)+' na weging, '+desc(raw)+' zonder weging. In '+say(like,n)+' ronden waren banden of stintlengte vergelijkbaar. Bij '+traffic+' ronden zat alleen één van beiden dicht achter een andere auto.'+(observed<n?' Bij '+(n-observed)+' ronden gebruiken we de tijd sinds de laatste stop als benadering voor bandenleeftijd.':''));
  }
  if(!stats.length&&!hist)return '';
  return '<details class="rp-panel rp-detail"><summary>'+(hist?'Raceverloop en materiaal':'Materiaal en rondetijden')+'</summary>'+
    (hist?'<p><b>'+hist.changes+' leiderswisselingen</b> op '+hist.laps+' gemeten ronden. '+(hist.complete?'':'De rondetabel is onvolledig. ')+(hist.leaderOnly?'De tabel vermeldt uitsluitend de leider. ':'')+esc(e.name)+' lag '+hist.led+' ronden aan de leiding.</p>'+
    (hist.first&&hist.last?'<p>Eerste doorkomst P'+hist.first+' · Hoogste positie P'+hist.best+' · Laatste doorkomst P'+hist.last+'.</p>':'')+
    (hist.progress==null?'':'<p>Na ronde één '+(hist.progress===0?'bleef de netto positie gelijk':(hist.progress>0?'won':'verloor')+' deze coureur netto '+Math.abs(hist.progress)+' '+(Math.abs(hist.progress)===1?'plaats':'plaatsen'))+' binnen de groep van '+hist.peers+' vergelijkbare finishers. Pitstops kunnen daarin meespelen. Deze vergelijking geeft geen extra punten.</p>')+
    '<p><a target="_blank" rel="noopener noreferrer" href="'+esc(hist.url)+'">Rondetabel bij STATS F1 ↗</a></p>':'')+
    stats.map(x=>'<p>'+x+'</p>').join('')+'</details>';
}

