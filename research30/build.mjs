import {inputs,publish} from './data.mjs';
import {compute30} from '../docs/model30.mjs';
import {strongest,lists,combine,weights} from '../docs/ranking.mjs';
import {scales} from '../docs/scale30.mjs';
import {season29 as s29,race29 as r29} from '../docs/scale29.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const data=inputs(),original=JSON.parse(gunzipSync(readFileSync(new URL('../docs/start-28.json.gz',import.meta.url))));
const compact=m=>m.seasons.map(({weekends,raceScale,qualiScale,util,...s})=>s);
const check=process.argv.includes('--check');
function sample(options,isOld=false){
 const model=compute30(data,true,options);
 if(isOld)assert.ok(JSON.stringify(compact(model))===JSON.stringify(original),'2.9 source replay mismatch');
 const s=strongest(model,false,'seasons'),r=strongest(model,false,'drive');
 const keys=lists(data,model,{modern:false}).goat;
 console.log('Replayed',JSON.stringify(options),s.length,'seasons,',r.length,'races');
 return {seasons:model.seasons.map(x=>combine(x,weights())),races:model.entries.map(e=>e.race),goat:keys.map(d=>[d.ref,d.value,d.pos]),
  ranked:[s.map(x=>[x.value,x.ref,x.year]),r.map(x=>[x.value,x.ref,x.year,x.round])],...(options.drive===undefined&&options.peers===undefined?{preview:compact(model)}:{})};
}
const old=sample({peers:false,drive:false},true),network=sample({drive:false}),race=sample({peers:false}),next=sample({});
const variants=[old,network,race,next];
const knots=next.ranked.map((rows,i)=>{
 const f=v=>{let {race29,season29}=scales([v,v]),fn=i?race29:season29;return rows.reduce((a,[x])=>a+fn(x),0)/rows.length};
 const a=f(5500),b=f(8500),v=5500+3000*(5000-a)/(b-a);
 assert.ok(v>5000&&v<9000&&Math.abs(f(v)-5000)<1e-7);return v;
});
const knotFile=new URL('../docs/knots30.mjs',import.meta.url);
const js='export const knots='+JSON.stringify(knots)+';\n';
if(check)assert.equal(readFileSync(knotFile,'utf8').trim(),js.trim());else writeFileSync(knotFile,js);
const {season29:S,race29:R}=scales(knots);
function ranks(v,i){return new Map(v.ranked[i].map(([,ref,year,round],j)=>[[ref,year,round??0].join('/'),j+1]))}
const places=variants.map(x=>[ranks(x,0),ranks(x,1)]);
const id=r=>[r[1],r[2],r[3]??0].join('/');
const score=(x,i,old=false)=>i?(old?r29:R)(x):(old?s29:S)(x);
const row=(x,i)=>[Math.round(score(x[0],i)),x.slice(1).join('/'),...places.map(a=>a[i].get(id(x))??null)];
for(const i of [0,1]){
 const rows=next.ranked[i],valid=new Set(rows.map(id));
 assert.equal(valid.size,rows.length);
 assert.ok(old.ranked[i].every(x=>valid.has(id(x)))&&old.ranked[i].length===rows.length);
 console.log('Top',i,JSON.stringify(rows.slice(0,8).map(x=>row(x,i))));
 const cases=i?['barrichello/2000/11','max_verstappen/2016/20','max_verstappen/2024/21','barrichello/2003/16','hamilton/2021/19']:['max_verstappen/2024','max_verstappen/2021','alonso/2012','hamilton/2019','max_verstappen/2023','michael_schumacher/2002'];
 console.log('Cases',JSON.stringify(cases.map(k=>[k,...variants.map((v,j)=>{let ix=v.ranked[i].findIndex(x=>x.slice(1).join('/')===k);return ix<0?null:[+((score(v.ranked[i][ix][0],i,j===0))/1000).toFixed(3),ix+1]})])));
}
console.log('GOAT',next.goat.slice(0,8).map(([ref,v])=>[ref,Math.round(S(v))]));
const meta=next.ranked.map((rs,i)=>({n:rs.length,elite:rs.filter(x=>score(x[0],i)>=9750).length,
  medianShift:rs.map((x,j)=>Math.abs(j+1-places[0][i].get(id(x)))).sort((a,b)=>a-b)[Math.floor(rs.length/2)]}));
console.log('Calibration',knots,meta);
publish('start-30.json.gz',next.preview);
// Serialize scores by archive position. No name joining or rounding before ranking.
const pack=(field)=>next[field].map((x,i)=>variants.map(v=>v[field][i]));
publish('compare30.json.gz',{meta,seasons:pack('seasons'),races:pack('races'),goat:variants.map(v=>v.goat)});
