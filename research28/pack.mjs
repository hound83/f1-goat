import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const url=name=>new URL(name,import.meta.url);
const read=name=>JSON.parse(fs.readFileSync(url(name)));
const packed=name=>JSON.parse(gunzipSync(fs.readFileSync(url('../docs/'+name+'.json.gz'))));
const s=read('proef/proefdata.json'),cars=read('proef/chassis.json'),gp=read('proef/grands-prix.json'),pen=read('straffen.json'),ctx=packed('context-27');
const {drivers,races}=packed('archive-27');
const slug=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ +/g,'-');
const aliases=new Map([...drivers.map(d=>[slug(d.name),d.ref]),...Object.entries(s.aliases).map(([k,v])=>[v,k])]);
const refMap=new Map(drivers.map(d=>[d.name,d.ref]));
const raw=new Map(races.map(([y,r,,,,rr])=>[y+'-'+r,new Map(rr.map(row=>[refMap.get(row[0]),row]))]));
const penalties={},finish={},layouts={};
let onGrid=0,after=0;
for(const [y,r,d,k,v] of pen){
 const id=y+'-'+r,ref=aliases.get(d),row=raw.get(id).get(ref);assert(row,id+' / '+d);
 const box=(penalties[id]??={})[ref]??=[null,null];
 assert.equal(box[k==='grid'?0:1],null);
 box[k==='grid'?0:1]=v==='SFB'?'SFB':Number(v);
 if(row[4]!=null&&!['F','W','E'].includes(row[4]))k==='grid'?onGrid++:after++;
}
assert.equal(onGrid,613);assert.equal(after,292);
for(const [y,r,id,length,dir,format,laps,path] of gp.rows)layouts[y+'-'+r]=[id,length,dir,format,laps,path.split('/').pop()];
let rejected=0,strict=0;
s.historical.forEach(([y,r,a,b,ms,total,,neutral,pa,pb],i)=>{
 const car=cars.historical[i];if(car[6]!=='same')return;
 assert.deepEqual(car.slice(0,4),[y,r,a,b]);
 const id=y+'-'+r,packet=ctx[id],tag=packet.tags??[];
 const stop=tag.some(t=>['teamorders','rode vlag','safetycar'].includes(t))||
  packet.notes.some(n=>n.phase==='race'&&(['team_order','position_swap','safety_car','red_flag','restart'].includes(n.kind)||
  ([a,b].includes(n.driver)&&['technical','penalty','collision','damage','crash','puncture'].includes(n.kind))));
 if(stop){rejected++;return}
 const [x,z]=[a,b].map(ref=>raw.get(id).get(ref));
 const lapCount=layouts[id][4];
 assert.equal(x[5],lapCount);assert.equal(z[5],lapCount);
 assert.equal(+x[4],pa);assert.equal(+z[4],pb);assert(ms>=0&&total>0);
 assert(!penalties[id]?.[a]?.[1]&&!penalties[id]?.[b]?.[1]);
 (finish[id]??=[]).push([a,b,ms,total,neutral]);
 if(!neutral)strict++;
});
const text='// Derived from F1DB, CC BY 4.0. See bronnen.md and research28/pack.mjs.\n'+
 Object.entries({finish,penalties,layouts}).map(([name,value])=>'export const '+name+'='+JSON.stringify(value)+';\n').join('');
const file=url('../docs/inputs28.mjs');
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),text);
else fs.writeFileSync(file,text);
console.log({onGrid,after,rejected,strict});


const times=read('auto-training.json').times;
const training='// F1DB, CC BY 4.0. research28/auto-training.json, archive-27 row order.\nexport const training='+JSON.stringify(times)+';\n';
const practice=url('../docs/practice28.mjs');
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(practice,'utf8'),training);
else fs.writeFileSync(practice,training);
