const $=id=>document.getElementById(id);
const year=$('year'),article=$('article'),filter=$('filter');
const sections=['Notes','References','External links','Notes and references','Further reading','Bibliography','Footnotes','Sources','Footnotes and references','Explanatory notes and references'];
const messages={D:'Direct gevonden',d:'Direct · fragment',T:'Mogelijke titelmatch',t:'Titelmatch · fragment',X:'Geen bruikbare tekst',S:'Geen leesbare titelmatch',N:'Onvoldoende zoekgegevens'};
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function anchor(url,title){
  const el=node('a',title);
  if(!url.startsWith('https://'))return node('span',title);
  el.href=url;el.target='_blank';el.rel='noopener noreferrer';
  return el;
}
async function init(){
  const req=await fetch('./bronnen-27.json.gz');
  if(!req.ok)throw Error('missing');
  const bytes=await req.arrayBuffer();
  const data=await new Response(new Uint8Array(bytes)[0]===31?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):bytes).json();
  const years=Object.keys(data).filter(x=>!x.includes('-')).reverse();
  for(const y of years)year.add(new Option(y,y));
  function refresh(){
    const k=article.value,[rev,title,section,status,locations,extra]=data[k];
    const n=status.length,d=status.replace(/[^Dd]/g,'').length,t=status.replace(/[^Tt]/g,'').length;
    $('title').textContent=title?title+' '+year.value:'Seizoensartikel '+year.value;
    $('desc').textContent=n+' vermeldingen · '+d+' direct · '+t+' mogelijke titelmatches · '+(n-t-d)+' open';
    $('links').replaceChildren(anchor('https://en.wikipedia.org/w/index.php?oldid='+rev+'#References','Origineel op Wikipedia ↗'),...extra.map(([url,label])=>anchor(url,label+' ↗')));
    const count={},list=$('list');list.replaceChildren();
    for(let i=0;i<n;i++){
      const s=section[i],code=status[i],u=locations[i];
      count[s]=(count[s]||0)+1;
      if(filter.value&&!filter.value.includes(code))continue;
      const li=node('li',''),label=node('span',sections[+s]+' · '+count[s]);label.className='sub';
      li.append(label,node('strong',messages[code]),u.startsWith('https://')?anchor(u,new URL(u).hostname.replace(/^www\./,'')+' ↗'):node('span',u||'Geen link'));
      list.append(li);
    }
    if(!list.children.length)list.append(node('li','Geen treffers.'));
    history.replaceState(null,'','#'+k);
  }
  function options(k){
    const y=year.value;article.replaceChildren(new Option('Seizoensoverzicht',y));
    for(const id of Object.keys(data).filter(id=>id.startsWith(y+'-')).sort((a,b)=>a.split('-')[1]-b.split('-')[1])){
      article.add(new Option(id.split('-')[1]+' · '+data[id][1],id));
    }
    if(Object.hasOwn(data,k))article.value=k;
    refresh();
  }
  const key=location.hash.slice(1);
  year.value=Object.hasOwn(data,key)?key.split('-')[0]:years[0];
  year.onchange=()=>options(year.value);article.onchange=filter.onchange=refresh;options(key);
}
init().catch(()=>{$('title').textContent='Ophalen mislukt. Probeer de pagina te vernieuwen.'});
