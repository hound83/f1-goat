import {packSim,proxy,trio} from './sim30-engine.mjs?v=30';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=new Intl.NumberFormat('nl-NL'),dec=new Intl.NumberFormat('nl-NL',{maximumFractionDigits:1,minimumFractionDigits:1});
const pct=(k,n)=>k===n?'100%':!k?'0%':k*100/n<.1?'&lt;0,1%':k*100/n>99.9?'&gt;99,9%':dec.format(k*100/n)+'%';
const opts=rows=>rows.map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('');
const control=(key,label,rows)=>'<label>'+label+'<select name="'+key+'">'+opts(rows)+'</select></label>';
const style=`<style>
.sim30{--t:#00685f;--dim:#466074;--edge:#d7e3e5;container-type:inline-size}
.sim30 .panel30{background:#fff;border:1px solid var(--edge);border-radius:16px;padding:clamp(15px,3cqw,26px);margin:14px 0}
.sim30 h2,.sim30 h3{margin:0 0 8px;overflow-wrap:anywhere}
.sim30 p{margin:5px 0;line-height:1.55}
.sim30 form{margin-top:16px}
.sim30 .inputs30{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 20px}
.sim30 label{font-size:16px;font-weight:600;display:grid;gap:6px;min-width:0}
.sim30 select{width:100%;font-size:16px;min-width:0;font-weight:500;min-height:45px}
.sim30 button{background:var(--t);color:white;min-height:46px;font-weight:700;padding:10px 19px;border-radius:10px}
.sim30 button:hover{background:#064d49}
.sim30 .run30{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px}
.sim30 .note30,.sim30 .run30 span{color:var(--dim);font-size:16px}
.sim30 details{border-top:1px solid var(--edge);margin-top:16px}
.sim30 summary{display:flex;align-items:center;justify-content:space-between;font-size:16px;font-weight:650;color:var(--t);padding:13px 0;list-style:none}
.sim30 summary:after{content:"+";font-size:22px;line-height:1}
.sim30 details[open]>summary:after{content:"−"}
.sim30 .hero30{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:15px;background:#e6f4f1;border-radius:12px;margin:12px 0}
.sim30 .hero30 h3{margin:0;font-size:clamp(19px,4cqw,25px)}
.sim30 .hero30 p{grid-column:1/-1;color:#264b4b;margin:0}
.sim30 .hero30 strong{font-size:clamp(24px,6cqw,38px);line-height:1.17;color:var(--t)}
.sim30 .line30{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 8ch 9ch;gap:0 15px;align-items:center;border-top:1px solid var(--edge);padding:14px 0;font-size:16px;text-align:right}
.sim30 .line30>span:first-child{text-align:left;overflow-wrap:anywhere;line-height:1.25}
.sim30 .line30 strong{color:var(--t)}
.sim30 .line30 small{display:block;font-size:15px;font-weight:400;color:var(--dim);margin-top:4px}
.sim30 .line30 i{display:block;height:7px;overflow:hidden;border-radius:4px;background:#ebf1f3;margin-top:8px}
.sim30 .line30 i b{display:block;height:100%;background:#148479}
.sim30 .hint30{color:var(--dim);padding:12px 0;margin-top:16px}
.sim30 .grid30{display:grid;grid-template-columns:1fr repeat(3,minmax(0,1.3fr));align-items:center}
.sim30 .grid30>*{padding:9px 5px;text-align:right;border-top:1px solid var(--edge);font-size:16px}
.sim30 .grid30>*:nth-child(4n+1){text-align:left}
.sim30 .grid30 b{background:#e6f4f1;color:#004e47}
.sim30 .grid30 strong{color:var(--dim)}
.sim30 .grid30 em{font-style:normal;font-weight:700;color:#00534b}
.sim30 .legend30{margin-top:15px}
@container(max-width:540px){
.sim30 .inputs30{grid-template-columns:1fr}
.sim30 .line30{grid-template-columns:minmax(0,1fr) 6.7ch 7.7ch;column-gap:5px}
.sim30 .line30 small{font-size:14px}
.sim30 .grid30>*{padding:9px 2px;font-size:15px}
.sim30 .run30 button{width:100%}
}
</style>`;
const labels={peak:'Top 50 in gelijke auto’s',history:'Historisch seizoen',swap:'Coureur vervangen',series:'Drie titelteams'};
function form30(data){
  const years=Object.keys(data.years).reverse().map(x=>[x,x]);
  const guests=[proxy,...Object.keys(data.peaks).sort((a,b)=>data.names[a].localeCompare(data.names[b],'nl'))].map(id=>[id,data.names[id]]);
  return `<form>
    <div class="inputs30">
      ${control('mode','Experiment',Object.entries(labels))}
      ${control('year','Seizoen',years)}
      ${control('seat','Stoel van',[])}
      ${control('guest','Vervanger op zijn top',guests)}
      ${control('modern','Selectie',[[0,'Alle tijden'],[1,'Vanaf 1982']])}
      ${control('equal','Auto’s',[[0,'Zoals geschat per GP'],[1,'Iedereen dezelfde auto']])}
    </div>
    <p class="note30" data-hint></p>
    <details><summary>Spelregels en aantal simulaties</summary><div class="inputs30">
      ${control('solo','Team van de gekozen coureur',[[0,'Alle auto’s'],[1,'Eén auto tijdens zijn starts']])}
      ${control('rules','Puntentelling', [['current','25–18–15, top tien'],['classic','10–6–4, top zes'],['wins','Alleen overwinningen']])}
      ${control('fixed','Uitval',[[0,'Iedere starter finisht'],[1,'Alleen historische finishers']])}
      ${control('count','Seizoenen per proef',[[2000,'2.000'],[10000,'10.000']])}
    </div></details>
    <div class="run30"><button type="submit">Bereken opnieuw</button><span role="status"></span></div>
  </form>`;
}

function row30(d,n,i,winMode){
  const units=winMode?'Zeges':'Punten';
  return `<div class="line30"><span><b>${i+1}. ${esc(d.name)}</b><i aria-hidden="true"><b style="width:${100*d.titles/n}%"></b></i></span>
    <strong>${pct(d.titles,n)}<small>${num.format(d.titles)}×</small></strong>
    <span title="Gemiddelde en 5e tot 95e percentiel, ${units.toLowerCase()}">${dec.format(d.points)}<small>${d.lo}–${d.hi}</small></span></div>`;
}
const headline=(name,figure,text)=>`<div class="hero30"><h3>${esc(name)}</h3><strong>${figure}</strong><p>${text}</p></div>`;
const seatName=(data,year,id)=>[data.names[id],...new Set(Object.values(data.years[year].entries).flat()
  .filter(e=>e.ref===id&&e.label).map(e=>e.label))].join(' · ');
function showRuns(r,o,data){
  const {rows,count:n,bench:b}=r,first=rows[0],wins=o.rules==='wins',peak=o.mode==='peak';
  const unit=wins?'zeges':'punten';
  const champ=!peak&&r.champion?'<p>Werkelijk wereldkampioen in '+o.year+' was '+esc(data.names[r.champion])+'.</p>':'';
  let lead='',note='';
  if(b){
    const {before:a,after:c}=b;
    lead=headline(c.name,pct(c.titles,n),`Wint ${num.format(c.titles)} van de ${num.format(n)} titels in de stoel van ${esc(a.name)}. Met zijn eigen seizoensvorm wint ${esc(a.name)} ${pct(a.titles,n)}.`);
    const moved=b.exchange?' De oorspronkelijke coureur neemt de vrijgekomen stoel van de vervanger over.':'';
    const team=o.solo?' De andere auto’s van zijn team vallen tijdens die starts weg.':'';
    note=`<p>Gemiddeld ${dec.format(c.points)} tegen ${dec.format(a.points)} ${unit}. Bij gelijk weekendgeluk per stoel scoort de vervanger in <b>${pct(b.better,n)}</b> meer ${unit} en in ${pct(b.tied,n)} evenveel.</p>
      <p class="note30">De wissel geldt voor ${b.starts} starts.${moved}${team} De referentie gebruikt dezelfde spelregels.</p>`;
  }else{
    lead=headline(first.name,pct(first.titles,n),`Wint ${num.format(first.titles)} van de ${num.format(n)} titels met gemiddeld ${dec.format(first.wins)} zeges per seizoen.`);
  }
  const visible=rows.slice(0,5).map((d,i)=>row30(d,n,i,wins)).join('');
  const extra=rows.length>5?`<details><summary>Alle overige ${rows.length-5} coureurs</summary>${rows.slice(5).map((d,i)=>row30(d,n,i+5,wins)).join('')}</details>`:'';
  const desc=peak?'Gelijke auto’s · '+(o.modern?'vanaf 1982':'alle tijden'):
    o.year+' · '+(b?esc(seatName(data,o.year,o.seat)):(o.equal?'gelijke auto’s':'geschatte auto’s'));
  const cover=peak?'Iedere coureur rijdt met de vorm van zijn vijf beste toegelaten seizoenen.':
    `${num.format(r.starters)} starts. ${o.fixed?r.retirements+' historische niet-finishers rijden niet mee.':'Alle starters finishen.'}${r.skipped?' '+r.skipped+' gedeelde of dubbele inschrijvingen weggelaten.':''}`;
  return `<h2>${desc}</h2><p>${r.rounds} GP’s · ${rows.length} coureurs · ${num.format(n)} simulaties</p>
  ${lead}${note}${champ}<div class="line30 hint30"><span>Coureur</span><span>Titels</span><span>${wins?'Zeges':'Punten'}</span></div>
  ${visible}${extra}<p class="note30">Onder het gemiddelde staat de middelste 90% van de uitkomsten. ${cover}</p>`;
}
function showSeries(r,o,data){
  return `<h2>Dezelfde stoel, drie piekprofielen</h2>
  <p>Elke cel geeft de kans op de titel in 2.000 proeven. De onderste rij telt de titelkansen per coureur op tot een verwacht aantal titels. ${o.solo?'De andere teamauto’s vervallen tijdens de gekozen starts.':'Teamgenoten blijven meedoen.'}</p>
  <p class="legend30">MSC · Schumacher &nbsp; HAM · Hamilton &nbsp; VER · Verstappen</p>
  ${r.groups.map(({team,seat,results})=>`
    <h3 style="margin-top:22px">${team} · ${results[0].year}–${results.at(-1).year}</h3>
    <p class="note30">Stoel van ${esc(data.names[seat])}</p>
    <div class="grid30"><strong>Jaar</strong><strong>MSC</strong><strong>HAM</strong><strong>VER</strong>
    ${results.map(({year,chart})=>'<span>'+year+'</span>'+chart.map(x=>'<span>'+pct(x,r.count)+'</span>').join('')).join('')}
    <b>Titels</b>${trio.map((_,i)=>'<b>'+dec.format(results.reduce((sum,z)=>sum+z.chart[i],0)/r.count)+'</b>').join('')}</div>`).join('')}
    <p class="note30">Elke kolom is een apart scenario. Ook de oorspronkelijke coureur gebruikt zijn vijf beste seizoenen. Bij een wissel binnen hetzelfde startveld krijgt de oorspronkelijke coureur de vrijgekomen auto met zijn vorm uit dat jaar.</p>`;
}

export function simReport(r,o,data){
  const rules={current:'25–18–15 voor de top tien',classic:'10–6–4 voor de top zes',wins:'één punt per zege'};
  const {n,driver,car}=r.fit;
  return (r.groups?showSeries(r,o,data):showRuns(r,o,data))+`
    <details><summary>Hoe werkt deze proef?</summary>
      <p>We gebruiken ${rules[o.rules]}. Geen sprints, snelste ronde, schrapresultaten of Indianapolis 500. Bij gelijkspel tellen de meeste zeges, tweede plaatsen en zo verder. Een volledig gelijk resultaat wordt geloot.</p>
      <p>${o.fixed?'Alleen de stoelen die echt finishten doen mee, ook na een wissel.':'Iedere geselecteerde starter rijdt de race uit.'} Bij ontbrekende metingen valt een coureur terug op de beschikbare discipline of het veldgemiddelde.</p>
      <p>De sterkte komt uit de onderliggende seizoensindices met 75% race en 25% kwalificatie. Een piekprofiel gebruikt de vijf beste geldige jaren. De fictieve meervoudig kampioen is de mediaan van ${data.champions.length} zulke profielen met minstens twee titels.</p>
      <p>Per seizoen trekken we 400 keer de weekenden opnieuw, met teruglegging. Coureurs uit hetzelfde jaar krijgen dezelfde steekproef. We gebruiken die spreiding rond het gemeten niveau en loten bovendien voor elke start een nieuwe prestatie. Het vaste startgetal maakt de uitkomst herhaalbaar.</p>
      <p>De verhouding tussen auto en rijder komt uit ${num.format(n)} vergelijkingen tussen finishers. De sterkte per GP is ${driver.toFixed(2).replace('.',',')} × de rijdersindex plus ${car.toFixed(2).replace('.',',')} × de autowaarde. We loten de volgorde met het model van Plackett en Luce. De autowaarden zijn schattingen en blijven per GP vast.</p>
      <p>De percentages gelden binnen dit model. 100% betekent winst in elke simulatie. De proef schat geen teamorders, aanpassing aan een andere auto of extra onzekerheid over historische gegevens. De uitslagen hebben geen invloed op de GOAT-lijst.</p>
    </details>`;
}

export function mountSim(root,model){
  let data;
  try{data=packSim(model)}
  catch(e){root.textContent=e.message;return ()=>{}}
  root.innerHTML=`${style}<section class="sim30"><div class="panel30">
    <h2>Wie wordt er kampioen?</h2>
    <p>Geef een coureur een andere auto of laat de hele top in dezelfde auto rijden.</p>
    ${form30(data)}
  </div><div class="panel30" hidden data-results></div></section>`;
  const form=root.querySelector('form'),fields=form.elements;
  const panel=root.querySelector('[data-results]'),status=form.querySelector('[role=status]'),button=form.querySelector('button');
  const get=k=>fields.namedItem(k),val=k=>get(k).value;
  get('mode').value='swap';get('year').value='2024';get('count').value='10000';
  function seats(){
    const y=data.years[val('year')],ids=[...new Set(Object.values(y.entries).flat().map(x=>x.ref))];
    ids.sort((a,b)=>y.drivers[b].starts-y.drivers[a].starts||data.names[a].localeCompare(data.names[b],'nl'));
    get('seat').innerHTML=opts(ids.map(ref=>[ref,seatName(data,val('year'),ref)]));
    const pick=ids.find(id=>id===y.champion);
    if(pick)get('seat').value=pick;
  }
  function display(){
    const mode=val('mode');
    for(const [k,show] of Object.entries({year:['history','swap'],seat:['swap'],guest:['swap'],modern:['peak'],
      equal:['history'],solo:['swap','series'],fixed:['history','swap','series'],count:['peak','history','swap']}))
      get(k).parentElement.hidden=!show.includes(mode);
    const ref=val('guest');
    form.querySelector('[data-hint]').textContent={
      swap:ref===proxy?'De vervanger rijdt op het mediane piekniveau van meervoudig kampioenen.':
        'De vervanger rijdt op zijn piekniveau uit '+data.peaks[ref].join(', ')+'.',
      peak:'24 races, gelijke auto’s en alle coureurs op hun beste vijf seizoenen.',
      history:'De echte starters en hun seizoensvorm. Vergelijk met een gelijkwaardige auto voor iedereen.',
      series:'Schumacher, Hamilton en Verstappen in de Ferrari, Mercedes en Red Bull van de titelreeksen. 17 jaren, 2.000 simulaties per combinatie.'
    }[mode];
  }
  let worker=null,busy=false;
  const stop=()=>{worker?.terminate();worker=null;busy=false;button.disabled=false};
  function failed(message){
    stop();status.textContent=message;
  }
  function run(){
    if(busy)return;
    const mode=val('mode'),o={mode,year:+val('year'),seat:val('seat'),guest:val('guest'),
      fixed:mode!=='peak'&&val('fixed')==='1',equal:mode==='history'&&val('equal')==='1',
      solo:['swap','series'].includes(mode)&&val('solo')==='1',count:+val('count'),rules:val('rules'),modern:val('modern')==='1'};
    busy=true;button.disabled=true;panel.hidden=true;status.textContent='Seizoenen doorrekenen…';
    try{
      const first=!worker;
      worker??=new Worker(new URL('./sim30-worker.mjs?v=30',import.meta.url),{type:'module'});
      worker.onerror=()=>failed('De proef kon niet starten. Vernieuw de pagina.');
      worker.onmessage=({data:{progress,ready,error}})=>{
        if(error){failed(error);return}
        if(progress){status.textContent='Berekend tot en met '+progress;return}
        busy=false;button.disabled=false;status.textContent='Resultaten staan hieronder.';
        panel.innerHTML=simReport(ready,o,data);panel.hidden=false;
      };
      worker.postMessage({archive:first?data:undefined,options:o});
    }catch(e){failed(e.message)}
  }
  form.addEventListener('change',e=>{
    if(busy)stop();
    if(e.target.name==='year')seats();
    display();panel.hidden=true;status.textContent='Klaar voor een nieuwe berekening.';
  });
  form.addEventListener('submit',e=>{e.preventDefault();run()});
  seats();display();run();
  return stop;
}
