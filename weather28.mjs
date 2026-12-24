// F1 GOAT 2.8. Supplementary observations, never a rating multiplier.
import {weatherRows28,weatherRefs28} from './weatherRows28.mjs?v=28';
export function weather28(year,round){
  const x=weatherRows28[year+':'+round];
  if(!x)return null;
  const [gp,ok,samples,rain,changes,messages,pairs]=x;
  return {gp,ok:!!ok,samples,rain,changes,messages,pairs};
}
const describe=d=>Math.abs(d)<.005?'vrijwel gelijk':Math.abs(d).toFixed(2).replace('.',',')+'% '+(d>0?'sneller':'langzamer');
export function weatherDetails28(e){
  const info=weather28(e.year,e.round);
  if(!info)return '';
  const {gp,ok,samples,rain,changes,messages,pairs}=info;
  const base='https://github.com/TracingInsights/'+e.year+'/tree/'+weatherRefs28[e.year]+'/'+encodeURIComponent(gp)+'/Race';
  const lines=[];
  if(!ok){
    lines.push('De geregistreerde raceafstand of eindstatus wijkt af. De weergegevens blijven buiten de vergelijking.');
  }else{
    lines.push((rain?'De sensor meldde regen bij <b>'+rain+' van '+samples+' metingen</b> tijdens actieve racefasen.':'De sensor meldde geen regen bij '+samples+' metingen tijdens actieve racefasen.')+
      (changes?' Het regensignaal wisselde '+changes+' keer.':'')+' Een meting staat los van het rondenummer en zegt op zichzelf weinig over hoe nat het asfalt was.');
    if(rain&&e.duelMode25==='tempo'&&Number.isFinite(e.gap26)&&!e.duelBlocked&&!e.excluded23&&!e.partial26){
      const pair=pairs?.find(([a,b])=>(e.ref===a&&e.teammate===b)||(e.ref===b&&e.teammate===a));
      if(pair){
        const [a,b,wet,dry]=pair;
        const sign=e.ref===a?1:-1;
        const phrases=[];
        for(const [sample,label] of [[wet,'Met regensignaal'],[dry,'Zonder regensignaal']]){
          if(sample)phrases.push(label+' <b>'+describe(sign*sample[1])+'</b> dan de teamgenoot ('+sample[0]+' ronden).');
        }
        if(phrases.length)lines.push(phrases.join(' ').replaceAll('vrijwel gelijk</b> dan','vrijwel gelijk</b> aan')+
          ' Alleen vergelijkbare ronden onder groen met hetzelfde type band tellen hier mee. Per situatie zijn minimaal vier ronden nodig. Deze uitsplitsing geeft geen extra punten.');
      }
    }
  }
  return '<details class="rp-panel rp-detail"><summary>'+(!ok?'Weergegevens buiten de selectie':rain?'Regen en racetempo':'Weer tijdens de race')+'</summary>'+
    lines.map(s=>'<p>'+s+'</p>').join('')+'<p class="footnote"><a href="'+base+'" target="_blank" rel="noopener noreferrer">Meetgegevens bij TracingInsights</a> · '+messages+' meldingen van de wedstrijdleiding in de volledige sessie.</p></details>';
}
