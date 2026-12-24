// Render the site's real route templates and worker using a minimal Node event shell.
// This checks content and state transitions. Browser layout is a separate check.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {strongest,combine} from '../docs/ranking.mjs';
import {seasonSensitivity26} from '../docs/evidence.mjs';
import {renderRace} from '../docs/race.mjs';
const docs=new URL('../docs/',import.meta.url), listeners={}, nodes=new Map();
const noop=()=>{};
function element(name){
  if(!nodes.has(name))nodes.set(name,{
    addEventListener:(type,fn)=>listeners[name+type]=fn,scrollIntoView:noop,
    focus:noop,innerHTML:'',value:'',getBoundingClientRect:()=>({top:100,bottom:400})
  });
  return nodes.get(name);
}
let result,raw;
const ready=Promise.withResolvers();
globalThis.document={querySelector:element,querySelectorAll:()=>[],getElementById:()=>null,
  addEventListener:(type,fn)=>listeners['doc'+type]=fn};
globalThis.window={addEventListener:(type,fn)=>listeners[type]=fn,scrollTo:noop,innerHeight:900};
globalThis.history={replaceState:(state,title,url)=>location.hash=url};
globalThis.location={hash:'#coureur?id=max_verstappen&jaar=2024'};
globalThis.fetch=async f=>new Response(readFileSync(new URL(f,docs)));
globalThis.self={};
globalThis.Worker=class {
  constructor(url){this.module=import(url)}
  postMessage(data){
    raw=data.data||raw;
    self.postMessage=reply=>{
      try{
        if(reply.error)throw new Error(reply.error);
        result=reply.result;
        this.onmessage({data:reply});
        ready.resolve();
      }catch(e){ready.reject(e)}
    };
    this.module.then(()=>self.onmessage({data})).catch(e=>ready.reject(e));
  }
};
await import('../docs/app.mjs');
await ready.promise;
const content=()=>element('#content').innerHTML;
function route(hash){
  location.hash='#'+hash;
  listeners.popstate({state:null});
  const html=content();
  assert.ok(!/\bNaN\b|\bundefined\b|javascript:|Laden onderbroken/.test(html),hash);
  return html;
}
const fmt=x=>(x/1000).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
const profile=(ref,y,args='')=>route(`coureur?id=${ref}${y?'&jaar='+y:''}${args}`);
const checkSummary=html=>{
  const facts=html.match(/<ul class="season-facts"[^>]*>(.*?)<\/ul>/s)?.[1];
  assert.ok(facts);
  assert.equal((facts.match(/<li>/g)||[]).length,5);
  for(const label of ['Waarom dit cijfer?', 'Wat viel buiten de beoordeling en waarom?', 'Hoe betrouwbaar is deze vergelijking?'])
    assert.ok(html.includes('<summary>'+label+'</summary>'),label);
  return facts;
};
const first=checkSummary(content());
assert.match(content(),/class="support27"/);
assert.match(content(),/de duels met de gekozen coureur buiten/);
assert.ok(content().includes('Lance Stroll')&&content().includes('29% van het gewicht'));
const influence=result.entries.find(e=>e.year===2024&&e.ref==='max_verstappen'&&e.support27mate)?.support27mate;
assert.ok(influence);
if(influence[3]&&Math.abs(influence[4])>=.05){
 const name=result.drivers.find(d=>d.ref===influence[3]).name;
 assert.ok(content().includes('vergelijking met '+name)&&content().includes('schatten hem dan '+(influence[4]>0?'hoger':'lager')));
}
assert.match(first,/9 van 24/);
const season=result.seasons.find(s=>s.ref==='max_verstappen'&&s.year===2024);
assert.ok(season.duels>0&&season.duelWins===season.duels);
assert.ok(first.includes(`${season.duelWins} van ${season.duels}</strong><span>finishduels`));
assert.match(first,/Sergio Pérez/);
assert.match(first,/21 van 24/);
assert.match(first,/sneller dan/);
listeners['#contentchange']({target:{id:'profile-year',value:'2023'}});
assert.match(checkSummary(content()),/19 van 22/);
assert.ok(location.hash.includes('jaar=2023'));
for(const [modern,w] of [[false,[75,25,0,0]],[true,[76,24,0,0]],[true,[0,100,0,0]],[false,[100,0,0,0]]]){
  const opts=(modern?'&era=modern':'')+'&w='+w.join(',');
  const ranked=strongest(result,modern,'seasons',0,w);
  for(const [d,y] of [['hamilton',2019],['max_verstappen',2024],['alonso',2012],['michael_schumacher',1994]]){
    const row=ranked.find(x=>x.ref===d&&x.year===y);
    const html=profile(d,y,opts);
    const facts=checkSummary(html);
    const {lo,hi}=seasonSensitivity26(result,row,w,modern);
    assert.ok(facts.includes('P'+lo.toLocaleString('nl-NL')+(lo===hi?'':'–'+hi.toLocaleString('nl-NL'))));
    assert.ok(html.includes('<strong>'+fmt(combine(row,w))+'</strong><span>'+row.pos+'e '));
  }
}
for(const hash of ['alle','goat','goat?kort=1','goat?n=0','methode','prestaties?type=drive','seizoenen','seizoenen?era=modern','coureur?id=senna&vs=prost','coureur?id=fangio&jaar=1955','coureur?id=rindt&jaar=1970'])route(hash);
const explanation=route('methode');
assert.ok(explanation.includes('methode-28.md')&&explanation.includes('research27/bronnen.md'));
assert.match(profile('clark',1963),/Vooral uitslagen en kwalificaties/);
assert.match(profile('max_verstappen',2024),/Meestal vier raceonderdelen beschikbaar/);
const sparse=result.seasons.find(x=>x.valid&&x.nRace===3&&x.starts>=5);
assert.ok(sparse);
assert.match(profile(sparse.ref,sparse.year),/Weinig beoordeelde races/);
const partial=result.entries.filter(e=>e.partial26);
assert.ok(partial.length>0,'Missing timed pre-incident data');
if(partial.length){
  const pair=partial.find(e=>e.duelMode25==='partial');
  assert.ok(pair);
  assert.ok(profile(pair.ref,pair.year).includes('tot en met ronde '+pair.partial26.last));
}
for(const e of partial){
  const [gp]=raw.races.filter(r=>r[0]===e.year&&r[1]===e.round);
  const items=result.entries.filter(x=>x.year===e.year&&x.round===e.round);
  const html=renderRace(raw,gp,items,e.ref,false);
  assert.ok(html.includes('rp-partial')&&html.includes('tot en met ronde '+e.partial26.last));
  assert.ok(!/NaN|undefined/.test(html));
  assert.ok(!/teamduel op finishplaatsen|\bNaN\b|\bundefined\b/.test(html));
}
if(process.argv.includes('--all')){
  for(const d of result.drivers)checkSummary(profile(d.ref));
  console.log('Checked',result.drivers.length,'driver profiles');
}
console.log('2.8 UI checks passed,',partial.length,'entries with a partial duel. Max 2024:',first.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '));
