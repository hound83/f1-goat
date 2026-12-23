// Historical highlights only. No scoring function depends on these results.
const cache=new WeakMap();
const points=[25,18,15,12,10,8,6,4,2,1];
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const blank=id=>({id,points:0,counts:[]});
function compare(a,b){
  if(a.points!==b.points)return b.points-a.points;
  for(let i=0;i<Math.max(a.counts.length,b.counts.length);i++){
    const d=(b.counts[i]||0)-(a.counts[i]||0);
    if(d)return d;
  }
  return 0;
}
function add(r,p){
  r.points+=points[p-1]||0;
  r.counts[p-1]=(r.counts[p-1]||0)+1;
}
const standings=m=>Array.from(m.values()).sort(compare);
const rank=(rows,r)=>1+rows.filter(x=>compare(x,r)<0).length;
const table=keys=>new Map(Array.from(keys,id=>[id,blank(id)]));
function season(data,year){
  if(!cache.has(data))cache.set(data,new Map());
  const years=cache.get(data);
  if(years.has(year))return years.get(year);
  const names=new Map(data.drivers.map(d=>[d.name,d.ref]));
  const grid=new Map(),refs=new Set(),races=[],skipped=[];
  for(const [y,round,title,,,raw] of data.races){
    if(year!==y||title==='Indianapolis 500')continue;
    const starters=raw.filter(r=>r[4]!=null&&!['F','W','E'].includes(r[4]));
    const cars=new Set(),people=new Set(),places=new Set(),order=[];
    let ambiguous=false;
    for(const [name,team,num,,status] of starters){
      const car=team+'/'+num,ref=names.get(name),pos=Number(status);
      if(!grid.has(team))grid.set(team,new Map());
      grid.get(team).set(ref,name);refs.add(ref);
      if(!ref||cars.has(car)||people.has(ref)||(pos>0&&places.has(pos)))ambiguous=true;
      cars.add(car);people.add(ref);
      if(pos>0){places.add(pos);order.push({team,ref,pos})}
    }
    if(ambiguous||!places.has(1)){skipped.push(round);continue}
    races.push(order.sort((a,b)=>a.pos-b.pos));
  }
  const base=table(grid.keys()),original=table(refs);
  const seats=new Map([...grid].map(([t,roster])=>[t,table(roster.keys())]));
  for(const rows of races)for(const d of rows){
    add(base.get(d.team),d.pos);
    add(original.get(d.ref),d.pos);
    add(seats.get(d.team).get(d.ref),d.pos);
  }
  const overall=standings(base),drivers=standings(original);
  const teams=[];
  for(const [team,roster] of grid){
    const t=base.get(team),k=rank(overall,t);
    const rival=drivers.find(x=>!roster.has(x.id))?.id??null;
    const rows=standings(seats.get(team)).map(s=>{
      const ref=s.id,m=table(grid.keys()),wdc=table(refs);
      for(const finish of races){
        let deleted=0;
        for(const d of finish){
          if(d.team===team&&d.ref!==ref){deleted++;continue}
          add(m.get(d.team),d.pos-deleted);
          add(wdc.get(d.ref),d.pos-deleted);
        }
      }
      const list=standings(m),one=m.get(team),p=rank(list,one);
      const target=list.filter(x=>x.id!==team)[k-1];
      return {ref,name:roster.get(ref),original:s.points,share:t.points?s.points/t.points:null,
        points:one.points,rank:p,held:k<=4&&p===k,rival,rivalPoints:wdc.get(rival)?.points,
        benchmark:target?.id,benchmarkPoints:target?.points,margin:target?one.points-target.points:null};
    });
    teams.push({team,year,points:t.points,rank:k,skipped,rows,comparable:races.length});
  }
  const sorted=teams.sort((a,b)=>a.rank-b.rank);
  years.set(year,sorted);return sorted;
}
export function soloTeams(data,ref,year){
  return season(data,+year).filter(t=>t.rows.length>=2&&t.comparable&&t.rows.some(r=>r.ref===ref));
}
export function soloHighlights(data,year){
  return season(data,+year).filter(t=>t.rank<=4&&t.comparable&&t.rows.length>=2);
}
function details(data,t,ref){
  const selected=t.rows.find(r=>r.ref===ref);
  const share=selected.share==null?'':' '+esc(selected.name)+' haalde daarvan '+selected.original+' ('+(100*selected.share).toFixed(1).replace('.',',')+'%).';
  const lines=t.rows.map(r=>{
    const margin=r.margin==null?'':(r.margin>0?'+':'')+r.margin+' ten opzichte van '+esc(r.benchmark)+' ('+r.benchmarkPoints+') voor behoud van P'+t.rank+'.';
    return '<p><b>Alleen '+esc(r.name)+' · P'+r.rank+'</b> met '+r.points+' punten.'+(margin?'<br>'+margin:'')+'</p>';
  }).join('');
  const rival=data.drivers.find(d=>d.ref===selected.rival)?.name;
  const common=rival?'<p>In het rijdersklassement vergelijken we beiden met '+esc(rival)+', de beste oorspronkelijke rivaal buiten dit team. '+t.rows.map(r=>esc(r.name)+' komt op '+r.points+' tegen '+r.rivalPoints+' punten').join('. ')+'.</p>':'';
  return '<h3>'+esc(t.team)+' · P'+t.rank+' met de volledige bezetting</h3><p>Samen behaalden de rijders '+t.points+' GP-punten.'+share+'</p>'+lines+common;
}
export function soloPanel(data,ref,year){
  const teams=soloTeams(data,ref,year);
  if(!teams.length)return '';
  const best=teams.find(t=>t.rows.some(r=>r.ref===ref&&r.held));
  const title=best&&+year>=1958?esc(best.team)+' behoudt P'+best.rank+' met alleen '+esc(best.rows.find(r=>r.ref===ref).name):'Wat als het team met één auto reed?';
  const skip=teams[0].skipped;
  return '<details class="fold"><summary>'+title+'</summary>'+
    '<p>Alleen de gekozen rijder blijft voor dit team rijden. Iedereen achter een geschrapte auto schuift op. De proef verandert het cijfer niet.</p>'+
    teams.map(t=>details(data,t,ref)).join('')+
    '<details class="fold"><summary>Hoe werkt deze proef?</summary>'+
    '<p>Als de gekozen rijder niet deelneemt, scoort zijn team die GP geen punten. De marge geldt tegenover het team dat de oorspronkelijke plek zou innemen. Dat kan per scenario verschillen. Bij gelijke punten tellen de meeste zeges, dan tweede plaatsen en zo verder.</p>'+
    '<p>Voor alle jaren geldt dezelfde schaal van 25, 18, 15, 12, 10, 8, 6, 4, 2 en 1 punt. Sprints, bonussen, aparte teamstraffen, schrapresultaten en Indianapolis blijven buiten beschouwing.</p></details>'+
    (+year<1982?'<p>Bij oudere seizoenen kunnen privéteams onder dezelfde constructeur vallen.'+(+year<1958?' Dit jaar kende nog geen officieel constructeurskampioenschap.':'')+'</p>':'')+
    (skip.length?'<p>De vergelijking is onvolledig. Ronden met een gedeelde auto of onduidelijke uitslag zijn weggelaten ('+skip.join(', ')+').</p>':'')+'</details>';
}
