"""Export an offline, read-only view of the race archive and its model outputs."""

import json
import sqlite3
from pathlib import Path


def _data(db):
    races = {key: [year, rnd, title, date, track, []] for key, year, rnd, title, date, track
             in db.execute("""SELECT r.raceId,r.year,r.round,r.name,r.date,c.name
                              FROM races r LEFT JOIN circuits c USING(circuitId)
                              ORDER BY r.year,r.round""")}
    positions = {}
    for race, driver, lap, pos in db.execute(
        "SELECT raceId,driverId,lap,position FROM timing WHERE position>0 ORDER BY raceId,driverId,lap"
    ):
        series = positions.setdefault((race, driver), [])
        if lap > len(series):
            series.extend([None] * (lap - len(series) - 1))
            series.append(pos)

    peaks = {(race, driver, car, length): stats for race, driver, car, length, *stats in db.execute("""
        SELECT r.raceId,w.driver_ref,w.car,w.length,w.start,w.end,w.gain_ms,round(w.gain_pct,6),
               w.faster_laps,w.pit_unknown,w.windows FROM pace_windows w JOIN races r USING(year,round)
        WHERE w.kind='best' AND w.length IN (5,10)""")}
    model = {(race, driver, car): stats for race, driver, car, *stats in db.execute("""
        SELECT race_id,driver_id,number,field_size,round(finish_pct,6),round(car_pct,6),car_n
        FROM finish_model""")}
    # Keep every result, including shared cars, plus entrants with only a qualifying record.
    cursor = db.execute("""
        WITH entrants AS (
            SELECT raceId,driverId,constructorId,number,grid,positionText,laps,positionOrder,resultId
            FROM results UNION ALL
            SELECT raceId,driverId,constructorId,number,NULL,NULL,NULL,NULL,NULL
            FROM qualifying_combined q WHERE NOT EXISTS (
                SELECT 1 FROM results e WHERE e.raceId=q.raceId AND e.driverId=q.driverId)
        )
        SELECT e.raceId,e.driverId,d.driverRef,d.forename||' '||d.surname,c.name,e.number,e.grid,
               e.positionText,e.laps,q.position,q.q1,q.q2,q.q3
        FROM entrants e LEFT JOIN drivers d USING(driverId) LEFT JOIN constructors c USING(constructorId)
        LEFT JOIN qualifying_combined q USING(raceId,driverId,constructorId)
        ORDER BY e.raceId,e.positionOrder NULLS LAST,e.resultId
    """)
    for race, driver, ref, name, team, car, *stats in cursor:
        races[race][-1].append([
            name, team, car, *stats, positions.get((race, driver)), model.get((race, driver, car)),
            peaks.get((race, ref, car, 5)), peaks.get((race, ref, car, 10)),
        ])
    return list(races.values())


def export(db: sqlite3.Connection, path: Path) -> None:
    """Write a standalone document. Dynamic text is never interpreted as markup."""
    data = json.dumps(_data(db), ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    safe = data.replace("&", r"\u0026").replace("<", r"\u003c").replace(">", r"\u003e")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(_PAGE.replace("%%ARCHIVE%%", safe), encoding="utf-8")


_PAGE = r"""<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>F1 · Racearchief</title>
<style>
*{box-sizing:border-box}
:root{--ink:#121e2c;--soft:#536275;--line:#dbe1e6;--teal:#00745f;--red:#bd3823;--orange:#ff6545}
body{margin:0;color:var(--ink);background:#f2f4f6;font:15px/1.45 "Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums}
main,header>div,footer{max-width:1160px;margin:auto;padding-inline:28px}
header{background:#101c2a;color:white}
header>div,.flex{display:flex;align-items:center;justify-content:space-between;gap:14px}
header>div{height:58px}header b{font-size:15px;font-weight:850;letter-spacing:1.9px;display:flex;align-items:center}
header b::before{content:"";width:31px;height:19px;transform:skew(-22deg);margin-right:15px;background:repeating-linear-gradient(90deg,var(--orange) 0 7px,transparent 7px 11px)}
header span{font-size:13px;color:#cbd6e1}
h1,h2,h3,p{margin:0}h1{font-size:clamp(27px,3vw,39px);line-height:1.14;letter-spacing:-1.3px}
h2{font-size:19px;line-height:1.25;letter-spacing:-.4px}h3{font-size:16px}
.sub,p,footer{font-size:13px;color:var(--soft)}p{margin-top:7px;line-height:1.52}
.tag,label{display:block;color:var(--soft);font-size:11px;font-weight:750;letter-spacing:1.35px;text-transform:uppercase}
button,select{cursor:pointer;color:inherit;font:inherit;border:1px solid #c9d1da;background:#fff;border-radius:8px;min-height:38px}
button{padding:5px 12px}button:hover,select:hover{border-color:var(--ink)}button:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #2585e3;outline-offset:3px}
select{display:block;margin-top:5px;padding:7px 26px 7px 10px;width:100%;font-size:15px;text-transform:none;letter-spacing:0;font-weight:600;color:var(--ink)}
label{min-width:0}.controls{display:grid;grid-template-columns:125px 1fr 1fr;gap:14px;margin:20px 0 12px}
nav{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:20px}
nav button{background:transparent;min-height:28px;font-size:12px;border-radius:16px;padding:4px 10px}
nav button[aria-pressed=true]{background:var(--ink);color:white;border-color:var(--ink)}
article,section{background:white;border:1px solid var(--line);border-radius:14px;min-width:0;padding:20px 22px}
article{background:var(--ink);color:white;position:relative;overflow:hidden;padding:22px 24px;border:0}
article .tag{color:#ff997e;margin-bottom:6px}article p{color:#d0dbe8;font-size:14px}
article::before{content:"";background:linear-gradient(110deg,transparent 33%,#203047 80%);position:absolute;inset:0;pointer-events:none}
article>div{position:relative}.places{display:flex;align-items:center;gap:0;flex-shrink:0}
.places div{border-left:1px solid #496075;text-align:center;min-width:104px;padding:0 12px}
.places .tag{font-size:10px;letter-spacing:1px;color:#c3cede}
.places b{font-size:32px;line-height:1.2;font-weight:750;letter-spacing:-1px}
.places div:last-child b{color:#7ee9cc}
.columns{display:grid;grid-template-columns:1.27fr 1fr;gap:14px;margin-top:14px}
.heading{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.switch{padding:3px;border-radius:9px;background:#eef2f4;display:flex;gap:2px}
.switch button{min-height:30px;font-size:13px;font-weight:650;border:0;background:transparent;padding:4px 9px;border-radius:6px}
.switch button[aria-pressed=true]{background:var(--ink);color:white}
.positive{color:var(--teal)}.negative{color:var(--red)}
.hero{font-size:36px;font-weight:780;line-height:1.15;letter-spacing:-1.3px}
.lead{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:15px 0 5px}
.lead strong{font-size:19px;letter-spacing:-.4px}
.range{font-size:13px;color:var(--teal);font-weight:680}
.range::before{content:"";display:inline-block;width:10px;height:10px;margin-right:6px;background:#96e6d1;border:1px solid #30ac92;border-radius:2px}
#chart{margin:9px 0 0;min-height:162px;display:grid;align-items:center}
#chart svg{width:100%;height:174px;display:block;font:12px "Segoe UI",Arial,sans-serif;fill:var(--soft)}
#chart p{text-align:center;padding:35px 20px;background:#f5f7f8;border-radius:10px}
#chartReadout{min-height:20px}
.barrow{margin-top:12px}.barrow>div{font-size:13px}.barrow b{font-size:16px}
.bar{background:#e8edf0;border-radius:5px;overflow:hidden;height:9px;margin-top:5px}
.bar i{display:block;background:var(--ink);height:100%;border-radius:5px}
#actualBar{background:var(--teal)}
table{width:100%;border-collapse:collapse;font-size:13px;margin:12px 0 3px}
th,td{padding:7px 3px;text-align:right;font-variant-numeric:tabular-nums;vertical-align:middle}
th{font-size:11px;color:var(--soft);font-weight:600}
td{border-top:1px solid var(--line)}th:first-child,td:first-child{text-align:left}
td:first-child button{min-height:auto;text-align:left;background:none;border:0;padding:0;font-weight:650;color:#125d8c}
td:first-child button:hover{text-decoration:underline}tr.selected td{font-weight:700}
.break{padding-top:10px;margin-top:12px;border-top:1px solid var(--line)}
details{margin-top:16px;border:1px solid var(--line);border-radius:10px;padding:12px 18px;background:white}
summary{cursor:pointer;font-weight:650;font-size:14px}details p{max-width:88ch}
footer{padding-block:19px 30px;font-size:12px}footer a{color:inherit;text-underline-offset:2px}
@media(max-width:850px){
  .columns{grid-template-columns:1fr}.places div{min-width:85px}.places .tag{font-size:9px}
  .controls{grid-template-columns:105px 1fr}.controls label:last-child{grid-column:span 2}
}
@media(max-width:660px){
  main,header>div,footer{padding-inline:14px}header b{font-size:12px}header span{font-size:11px}
  header b::before{width:21px;height:15px;margin-right:10px}header>div{height:50px}
  article.flex{display:block}article,section{padding:16px}
  .places{margin:18px -8px 0}.places div{flex:1;padding:0 3px}.places div:first-child{border:0}
  .places b{font-size:26px}.places .tag{letter-spacing:.4px}.controls{gap:9px;grid-template-columns:94px 1fr}
  .hero{font-size:31px}.lead strong{font-size:17px}
  nav{margin-bottom:13px}.columns{gap:10px;margin-top:10px}
  th,td{font-size:12px}th{font-size:10px}
}
@media print{body{background:white}nav,.controls,details{display:none}article,section{break-inside:avoid}*{print-color-adjust:exact}}
</style>
</head>
<body>
<header><div><b>F1 RACEARCHIEF</b><span id="total"></span></div></header>
<main>
<noscript>Schakel JavaScript in om de races in dit bestand te bekijken.</noscript>
<div class="controls">
  <label>Seizoen<select id="year"></select></label>
  <label>Grand Prix<select id="race"></select></label>
  <label>Coureur<select id="driver"></select></label>
</div>
<nav aria-label="Uitgelichte races" id="shortcuts"></nav>
<article class="flex" aria-live="polite">
  <div><span class="tag" id="event"></span><h1 id="name"></h1><p id="team"></p></div>
  <div class="places">
    <div><span class="tag">Kwalificatie</span><b id="qual"></b></div>
    <div><span class="tag">Startgrid</span><b id="grid"></b></div>
    <div><span class="tag">Uitslag</span><b id="finish"></b></div>
  </div>
</article>
<div class="columns">
  <section>
    <div class="heading"><h2>Positie per ronde</h2><span class="range" id="highlight"></span></div>
    <div id="chart"></div><div class="sub" id="chartReadout"></div>
  </section>
  <section>
    <div class="heading"><h2>Snelste reeks</h2>
      <div class="switch" aria-label="Lengte van de reeks" role="group">
        <button id="five">5 ronden</button><button id="ten">10 ronden</button>
      </div>
    </div>
    <div class="lead"><span class="hero" id="gain"></span><strong id="seconds"></strong></div>
    <h3 id="pace"></h3><p id="window"></p>
    <p class="break">De vergelijking gebruikt per ronde de snelste andere geldige tijd. De referentie kan dus van coureur wisselen. Een plus betekent tijdwinst.</p>
  </section>
  <section>
    <h2>Hoeveel finishers bleven achter?</h2>
    <div class="barrow"><div class="flex"><span>Werkelijke uitslag</span><b id="actual"></b></div>
      <div class="bar"><i id="actualBar"></i></div></div>
    <div class="barrow"><div class="flex"><span>Schatting voor de auto</span><b id="estimate"></b></div>
      <div class="bar"><i id="estimateBar"></i></div></div>
    <p id="margin"></p><p id="sample"></p>
  </section>
  <section>
    <h2>Bij dezelfde constructeur</h2>
    <table><thead><tr><th>Coureur</th><th>Kwali</th><th>Grid</th><th>Uitslag</th></tr></thead>
      <tbody id="peers"></tbody></table>
    <p id="duel"></p>
  </section>
</div>
<details>
  <summary>Hoe lees ik deze cijfers?</summary>
  <p><b>Grid en uitslag.</b> Straffen of een gewijzigd startveld kunnen de startplek beïnvloeden. Een streepje betekent dat er geen bruikbare waarde is, bijvoorbeeld bij een pitstraatstart. De grafiek toont de positie na iedere geregistreerde ronde. De officiële uitslag kan daarvan afwijken.</p>
  <p><b>Status.</b> DNF betekent uitgevallen, DNS niet gestart, DNQ niet gekwalificeerd, NC niet geklasseerd, DSQ gediskwalificeerd en EX uitgesloten. Een uitgevallen coureur kan officieel toch een plaats krijgen.</p>
  <p><b>Racetempo.</b> Alleen aaneengesloten reeksen met ten minste vijf geldige tegenstanders per ronde tellen mee. De eerste ronde, bekende pitinritten en uitritten, geregistreerde safetycars, virtuele safetycars en rode vlaggen vallen weg. Het percentage is de totale tijdwinst gedeeld door de som van de referentietijden. Van alle reeksen van dezelfde lengte zie je de beste. Meer beschikbare reeksen geven meer kans op een uitschieter.</p>
  <p><b>Plotselinge vertraging.</b> De zoekfunctie slaat een ronde over als de mediane rondetijd van het veld meer dan 20% boven de mediaan van de omliggende rondemedianen ligt. Hiervoor zijn minstens drie andere ronden nodig binnen vier ronden vóór of na de gemeten ronde. Ook een plotselinge regenbui kan zo buiten beeld vallen.</p>
  <p><b>Omstandigheden.</b> Gelijke rondenummers kunnen op andere momenten zijn gereden. De vergelijking corrigeert niet voor verkeer, banden, brandstof, weer, strategie of schade. Ook ontbreken soms pitstops en neutralisaties.</p>
  <p><b>Autoprestatie.</b> Het model telt welk deel van de andere bevestigde finishers de coureur achter zich liet. Uitvallers, onduidelijke gedeelde auto's en onzekere uitslagen vallen buiten die berekening. De schatting voor de constructeur gebruikt andere races uit hetzelfde seizoen en corrigeert voor geschatte coureursverschillen via teamgenoten. Het model gebruikt ook latere jaren. Bij weinig gegevens verschuift de schatting naar 50%.</p>
  <p><b>Interpretatie.</b> Het verschil in procentpunten kan ook door de startplek, strategie of uitval van anderen komen. Auto's van één constructeur kunnen verschillen. Het kwalificatieduel vergelijkt de laatste sessie waarin beiden een tijd hebben. Bij historische formats is dat vaak de enige geregistreerde tijd.</p>
</details>
</main>
<footer>Het bewerkte racearchief gebruikt gegevens van <a href="https://github.com/jolpica/jolpica-f1">Jolpica F1</a>,
<a href="https://github.com/TracingInsights/RaceData">TracingInsights/RaceData</a> en de datasets
<a href="https://www.kaggle.com/datasets/jtrotman/formula-1-race-data">Race Data</a> en
<a href="https://www.kaggle.com/datasets/jtrotman/formula-1-race-events">Race Events</a> van jtrotman op Kaggle en valt onder
<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>.
Aanvullende kwalificatietijden van <a href="https://github.com/f1db/f1db">F1DB</a> zijn gekoppeld onder
<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</footer>
<script type="application/json" id="data">%%ARCHIVE%%</script>
<script>
"use strict";
const $ = id => document.getElementById(id);
const text = (id,value) => { $(id).textContent = value; };
const fmt = (v, n=1, signed=false) => v.toLocaleString("nl-NL", {
  minimumFractionDigits:n, maximumFractionDigits:n, signDisplay:signed ? "exceptZero" : "auto"
});
const pct = v => v == null ? "—" : fmt(v) + "%";
const pos = v => v > 0 ? "P" + v : "—";
const status = s => pos(s) !== "—" ? pos(s) :
  new Map([["D","DSQ"],["E","EX"],["F","DNQ"],["R","DNF"],["W","DNS"],["N","NC"]]).get(s) ?? "—";
const races = JSON.parse($("data").textContent);
const years = Array.from(new Set(races.map(r=>r[0]))).reverse();
text("total",fmt(races.length,0)+" GP’s  ·  "+years.at(-1)+"–"+years[0]);
const option = (id,list) => $(id).replaceChildren(...list.map(([value,label])=>new Option(label,value)));
option("year",years.map(y=>[y,y]));
const highlights = [[1996,7,"Barcelona ’96"],[2008,9,"Silverstone ’08"],[2022,14,"Spa ’22"],
                    [2023,12,"Spa ’23"],[2024,21,"São Paulo ’24"]];
let current, drivers, selected, lengthChoice=5;
for(const [year,round,title] of highlights){
  if(!races.some(r=>r[0]===year && r[1]===round)) continue;
  const b=document.createElement("button");
  b.textContent=title;
  b.onclick=()=>loadYear(year,round);
  b.value=year+"-"+round;
  $("shortcuts").append(b);
}
function loadYear(year,round){
  $("year").value=year;
  const choices=races.filter(r=>r[0]===year);
  option("race",choices.map(r=>[r[1],String(r[1]).padStart(2,"0")+"  ·  "+r[2]]));
  loadRace(choices.find(r=>r[1]===round) || choices[0]);
}
function loadRace(race){
  current=race;
  const [year,round,title,date,circuit,rows]=race;
  $("race").value=round;
  for(const b of $("shortcuts").children) b.setAttribute("aria-pressed",b.value===year+"-"+round);
  text("event",title+"  ·  "+(date ? new Date(date+"T12:00:00Z").toLocaleDateString("nl-NL",
    {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}) : year));
  drivers=rows.map(([name,team,car,grid,rank,laps,q,q1,q2,q3,series,model,five,ten])=>
    ({name,team,car,grid,rank,laps,q,times:[q1,q2,q3],series,model,five,ten}));
  option("driver",drivers.map((d,i)=>[i,status(d.rank)+"  ·  "+d.name+(d.car!=null ? "  #"+d.car : "")]));
  show(Math.max(0,drivers.findIndex(d=>Number(d.rank)===1)));
}
function show(index){
  selected=drivers[index];
  $("driver").value=index;
  const d=selected;
  text("name",d.name);
  text("team",[d.team,d.car==null ? null : "#"+d.car,current[4]].filter(Boolean).join("  ·  "));
  text("qual",pos(d.q)); text("grid",pos(d.grid)); text("finish",status(d.rank));
  drawPace(); drawModel(d); drawPeers(d);
}
function drawModel(d){
  const [field,actual,car,n]=d.model || [];
  for(const [id,value] of [["actual",actual],["estimate",car]]){
    text(id,pct(value));
    $(id+"Bar").style.width=Math.max(0,Math.min(100,value ?? 0))+"%";
  }
  text("margin",actual==null ? "Geen bruikbare finishvergelijking voor deze inschrijving." :
    Math.round(actual*(field-1)/100)+" van de "+(field-1)+" andere finishers verslagen."+
    (car==null ? "" : " Het verschil met de autoschatting is "+fmt(actual-car,1,true)+" procentpunt."));
  text("sample",car==null ? "Ontbrekende gegevens en uitval leveren geen nulscore op." :
    "Schatting op basis van "+n+" andere "+(n===1?"finish":"finishes")+" van "+d.team+
    " in "+current[0]+", met een correctie voor de coureurs.");
}
function clock(t){
  if(!t) return null;
  const [minutes,seconds]=t.split(":");
  return Math.round((Number(minutes)*60+Number(seconds))*1000) || null;
}
function drawPeers(d){
  const body=$("peers");
  body.replaceChildren();
  const team=drivers.filter(p=>p===d || (d.team && p.team===d.team));
  for(const peer of team){
    const row=body.insertRow(), name=row.insertCell();
    if(peer===d){row.className="selected"; name.textContent=peer.name;}
    else {
      const b=document.createElement("button");
      b.textContent=peer.name;
      b.onclick=()=>show(drivers.indexOf(peer));
      name.append(b);
    }
    for(const v of [pos(peer.q),pos(peer.grid),status(peer.rank)]) row.insertCell().textContent=v;
  }
  if(team.length!==2 || team[0].name===team[1].name){
    text("duel","Geen eenduidig kwalificatieduel tussen twee coureurs."); return;
  }
  const other=team.find(p=>p!==d);
  for(let i=2;i>=0;i--){
    const a=clock(d.times[i]), b=clock(other.times[i]);
    if(!a || !b) continue;
    const phase=current[0]<2006 && i===0 ? "de kwalificatie" : "Q"+(i+1);
    const diff=a===b ? "even snel als" : fmt(Math.abs(b-a)/1000,3)+" s "+(b>a ? "sneller" : "langzamer")+" dan";
    text("duel","In "+phase+" was "+d.name+" "+diff+" "+other.name+"."); return;
  }
  text("duel","Er is geen kwalificatiesessie met een geldige tijd voor beide coureurs.");
}
function drawPace(){
  const w=lengthChoice===5 ? selected.five : selected.ten;
  $("five").setAttribute("aria-pressed",lengthChoice===5);
  $("ten").setAttribute("aria-pressed",lengthChoice===10);
  $("highlight").hidden=!w;
  $("gain").className="hero";
  if(w){
    const [start,end,ms,gain,faster,pitUnknown,available]=w;
    text("highlight","Ronde "+start+"–"+end);
    text("gain",fmt(gain,3,true)+"%");
    $("gain").classList.add(ms>=0 ? "positive" : "negative");
    text("seconds",fmt(ms/1000,3,true)+" s");
    text("pace","Ronde "+start+"–"+end+"  ·  "+faster+" van de "+lengthChoice+" ronden sneller");
    text("window", (available===1 ? "Eén geldige reeks." : "Beste van "+available+" geldige reeksen.")+
      (pitUnknown ? " Pitregistratie ontbreekt voor een deel van de vergelijking." : ""));
  } else {
    text("gain","—"); text("seconds",""); text("pace","Geen geldige reeks");
    text("window","Er zijn onvoldoende vergelijkbare rondetijden voor "+lengthChoice+" opeenvolgende ronden.");
  }
  chart(w);
}
function chart(w){
  const host=$("chart"), series=selected.series;
  host.replaceChildren();
  const total=Math.max(...drivers.map(d=>d.series?.length || 0));
  const message=selected.laps>0 ? selected.laps+" officiële "+(selected.laps===1?"ronde":"ronden") : "";
  text("chartReadout",message);
  if(!series){
    const p=document.createElement("p");
    p.textContent=total ? "Geen rondestanden voor deze coureur." : "Voor deze race ontbreken posities per ronde.";
    host.append(p); return;
  }
  const width=Math.max(260,host.clientWidth), left=34, right=width-15, bottom=143;
  const maxPos=Math.max(2,...drivers.flatMap(d=>d.series || []));
  const dx=(right-left)/Math.max(1,total-1);
  const x=lap=>left+dx*(lap-1), y=rank=>12+(bottom-12)*(rank-1)/(maxPos-1);
  function draw(parent,type,attrs,content){
    const e=document.createElementNS("http://www.w3.org/2000/svg",type);
    for(const [name,value] of Object.entries(attrs)) e.setAttribute(name,value);
    if(content!=null) e.textContent=content;
    parent.append(e); return e;
  }
  const svg=draw(host,"svg",{viewBox:"0 0 "+width+" 174",role:"img",
    "aria-label":"Posities van "+selected.name+" per ronde. Eerste bekende positie "+
      pos(series.find(v=>v!=null))+", laatste bekende positie "+pos(series.at(-1))+"."});
  if(w) draw(svg,"rect",{x:x(w[0])-.5*dx,y:4,width:lengthChoice*dx,height:bottom-4,fill:"#c5f4e7",rx:4});
  const ticks=Array.from(new Set([1,5,10,15,20,25].filter(v=>v<=maxPos)));
  if(maxPos-ticks.at(-1)>2) ticks.push(maxPos);
  for(const n of ticks){
    draw(svg,"line",{x1:left,x2:right,y1:y(n),y2:y(n),stroke:"#dce4eb"});
    draw(svg,"text",{x:0,y:y(n)+4},"P"+n);
  }
  const count=Math.min(total-1,Math.floor(width/65));
  for(let i=0;i<=count;i++){
    const n=1+Math.round(i*(total-1)/Math.max(1,count));
    draw(svg,"text",{x:x(n),y:166,"text-anchor":"middle"},n);
  }
  let path="";
  series.forEach((v,i)=>{
    if(v==null) return;
    path+=(series[i-1] ? "H"+x(i+1)+"V" : "M"+x(i+1)+" ")+y(v)+" ";
    if(!series[i-1] || !series[i+1]) draw(svg,"circle",{cx:x(i+1),cy:y(v),r:3.5,fill:"#00745f"});
  });
  draw(svg,"path",{d:path,stroke:"#00745f",fill:"none","stroke-width":2.7,"stroke-linejoin":"round"});
  const cursor=draw(svg,"circle",{r:4.7,fill:"#e84928",stroke:"white","stroke-width":1.5,visibility:"hidden"});
  const hint=[message,"Wijs een ronde aan voor de positie."].filter(Boolean).join("  ·  ");
  text("chartReadout",hint);
  svg.onpointermove=event=>{
    const bounds=svg.getBoundingClientRect();
    const i=Math.max(0,Math.min(total-1,Math.round(((event.clientX-bounds.left)*width/bounds.width-left)/dx)));
    cursor.setAttribute("visibility",series[i] ? "visible" : "hidden");
    if(series[i]){cursor.setAttribute("cx",x(i+1));cursor.setAttribute("cy",y(series[i]));}
    text("chartReadout","Ronde "+(i+1)+"  ·  "+(series[i] ? pos(series[i]) : "Geen positie geregistreerd"));
  };
  svg.onpointerleave=()=>{cursor.setAttribute("visibility","hidden");text("chartReadout",hint);};
}
$("year").onchange=()=>loadYear(Number($("year").value));
$("race").onchange=()=>loadRace(races.find(r=>r[0]===current[0] && r[1]===Number($("race").value)));
$("driver").onchange=()=>show(Number($("driver").value));
$("five").onclick=()=>{lengthChoice=5;drawPace();};
$("ten").onclick=()=>{lengthChoice=10;drawPace();};
window.addEventListener("resize",()=>drawPace());
loadYear(years.includes(2024) ? 2024 : years[0],21);
</script>
</body>
</html>"""
