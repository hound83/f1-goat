const el=id=>document.getElementById(id);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const unit=v=>v==null?'–':(v/1000).toFixed(3).replace('.',',');
const score=(v,p)=>v==null?'–':unit(v)+'<small>P'+p+'</small>';
const delta=r=>r[2]==null||r[4]==null?null:r[4]-r[2];
const total=20;
let data,people,events,page=0;
function render(){
 const kind=el('type').value,g=kind==='g',y=g?'':el('year').value,s=norm(el('search').value),sort=el('sort').value;
 el('year').disabled=g;
 const rows=data[kind].filter(r=>{
   const [id,yr,rnd]=r[0].split('/');
   return (!y||yr===y)&&(!s||norm([people.get(id),yr,events.get(yr+'-'+rnd)].join(' ')).includes(s));
 });
 if(sort!=='rank')rows.sort((a,b)=>delta(a)==null?delta(b)==null?0:1:delta(b)==null?-1:(sort==='up'?-1:1)*(delta(a)-delta(b)));
 const max=Math.max(1,Math.ceil(rows.length/total));
 page=Math.max(0,Math.min(max-1,page));
 el('status').textContent=rows.length?rows.length.toLocaleString('nl-NL')+' resultaten · plaatsen over alle jaren':'Geen resultaten voor deze selectie.';
 el('prev').disabled=!page;el('next').disabled=page===max-1;
 el('page').textContent=(page+1)+' / '+max;
 el('results').innerHTML=rows.slice(page*total,(page+1)*total).map(r=>{
  const [id,yr,round]=r[0].split('/'),key=yr+'-'+round;
  const href='./?v=2.8#'+(round?'archief?id='+encodeURIComponent(id)+'&amp;gp='+key:'coureur?id='+encodeURIComponent(id)+(yr?'&amp;jaar='+yr:''));
  const d=delta(r),label=d==null?'–':Math.abs(d)<.5?'0,000':(d>0?'+':'')+unit(d);
  return '<tr><th scope="row"><a href="'+href+'">'+esc(people.get(id))+(yr?' · '+yr:'')+'</a>'+(round?'<small>'+esc(events.get(key))+'</small>':'')+
    '<details><summary>Per wijziging</summary><div class="diff"><span>Alleen kwalificatie '+unit(r[6])+'</span><span>Alleen finishmarge '+unit(r[5])+'</span><span>Alleen starts '+unit(r[7])+'</span><span>Ruimere variant '+unit(r[8])+'</span></div>'+
    (kind==='s'?'<small>Grootste invloed van één weekend<br>2.7 · '+unit(r[9])+' &nbsp; 2.8 · '+unit(r[10])+'</small>':'')+'</details></th>'+
    '<td data-label="Versie 2.7">'+score(r[2],r[1])+'</td><td data-label="Versie 2.8"><b>'+score(r[4],r[3])+'</b></td><td data-label="Verschil">'+label+'</td></tr>';
 }).join('');
}
try{
 const res=await fetch('./vergelijk-28.json.gz?v=28');
 if(!res.ok)throw Error('missing');
 const raw=await res.arrayBuffer();
 data=new Uint8Array(raw)[0]===31?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(raw));
 people=new Map(data.drivers);events=new Map(data.races);
 for(let y=2026;y>=1950;y--)el('year').add(new Option(String(y),String(y)));
 for(const id of ['search','type','year','sort'])el(id).addEventListener('input',()=>{page=0;render()});
 for(const [id,n] of [['prev',-1],['next',1]])el(id).onclick=()=>{page+=n;render();el('status').scrollIntoView({block:'start'})};
 render();
}catch(err){el('status').textContent='De vergelijking kon niet geladen worden. Vernieuw de pagina of open het onderzoek hieronder.'}

