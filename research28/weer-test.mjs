// Run node research28/weer-test.mjs. No files are modified.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {weather28,weatherDetails28} from '../docs/weather28.mjs';
import {weatherRows28 as all,weatherRefs28} from '../docs/weatherRows28.mjs';
import {score} from '../tools/pace27.mjs';
const src=JSON.parse(readFileSync(new URL('./weer-proef.json',import.meta.url)));
const wx=JSON.parse(readFileSync(new URL('./proef/weer.json',import.meta.url)));
const archive=JSON.parse(gunzipSync(readFileSync(new URL('../docs/archive-27.json.gz',import.meta.url))));
const lengths=new Map(archive.races.map(([y,r,,,,cars])=>[y+':'+r,cars.find(c=>+c[4]===1)?.[5]]));
assert.deepEqual(weatherRefs28,wx.commits);
for(const row of wx.rows){
  const {key,name,finished,reportedLaps,allMessages,rain}=row;
  const ok=!!finished&&reportedLaps===lengths.get(key);
  assert.equal(ok,row.ok);
  const wet=rain.filter(t=>t[1]===1).length;
  const changes=rain.filter((t,i)=>i>0&&t[1]!==rain[i-1][1]).length;
  assert.deepEqual(all[key].slice(0,6),[name,+ok,rain.length,wet,changes,allMessages]);
}
const sum=(arr,fn=x=>x)=>arr.reduce((s,x)=>s+fn(x),0);
const checked=Object.values(all).filter(z=>z[1]),rainy=checked.filter(z=>z[3]);
assert.equal(Object.keys(weatherRefs28).length,9);
assert.equal(Object.keys(all).length,195);
assert.equal(checked.length,189);
assert.equal(rainy.length,24);
assert.equal(sum(checked,z=>z[2]),17321);
assert.equal(sum(checked,z=>z[5]),18486);
assert.equal(weather28(2018,1),null);
assert(!weather28(2021,12).ok);
assert.equal(weatherDetails28({year:2013,round:4}),'');
const example={year:2024,round:21,ref:'max_verstappen',teammate:'perez',duelMode25:'tempo',gap26:1};
assert(weatherDetails28(example).includes('0,67% sneller'));
assert(weatherDetails28({...example,ref:'perez',teammate:'max_verstappen'}).includes('0,67% langzamer'));
for(const flag of [{partial26:{}},{duelMode25:'partial'},{gap26:null},{teammate:'unrelated'},{duelBlocked:true},{excluded23:true}]){
  assert(!weatherDetails28({...example,...flag}).includes('sneller'));
}
const strict=x=>x[1]<=7&&!x[2]&&!x[3];
const tests=[],refs=new Set();
for(const [key,a,b,xs] of src){
  const [gp,ok,total,rain,changes,message,pairs=[]]=all[key];
  assert(ok&&rain&&rain<=total);
  assert(!refs.has([key,a,b].join('/')));refs.add([key,a,b].join('/'));
  assert(xs.every(([gap,diff,cross,traffic,wet,lap],i)=>Number.isFinite(gap)&&diff>=0&&
    [cross,traffic,wet].every(x=>x===1||x===0)&&lap>2&&(!i||xs[i-1][5]<lap)));
  const match=pairs.find(x=>x[0]===a&&x[1]===b);
  for(const [w,j] of [[1,2],[0,3]]){
    const same=xs.filter(x=>x[4]===w&&strict(x));
    assert.deepEqual(match?.[j]??null,same.length>=4?[same.length,+score(same,0).toFixed(4)]:null);
  }
  // Estimate a later green-flag lap, keeping at least one full lap out of the training window.
  // Compare identical weighted observations with and without the weather restriction.
  for(const x of xs){
    if(!strict(x))continue;
    const past=xs.filter(p=>p[5]<x[5]-1);
    const same=past.filter(p=>p[4]===x[4]);
    if(past.length<8||same.length<4||past.length-same.length<2)continue;
    tests.push({key,a,b,wet:x[4],base:Math.abs(score(past)-x[0]),byWeather:Math.abs(score(same)-x[0])});
  }
}
assert.equal(src.length,152);
assert.equal(sum(src,r=>r[3].length),2889);
assert.equal(refs.size,src.length);
assert.equal(new Set(src.map(r=>r[0])).size,24);
for(const [k,row] of Object.entries(all))for(const [a,b] of row[6]??[])assert(refs.has([k,a,b].join('/')));
const shown=rainy.flatMap(z=>z[6]??[]);
console.log({qualified:src.length,matched:sum(src,r=>r[3].length),strictLaps:sum(src,r=>r[3].filter(strict).length),withRain:sum(src,r=>r[3].filter(x=>x[4]).length),shown:shown.length,rainShown:shown.filter(z=>z[2]).length,bothShown:shown.filter(z=>z[2]&&z[3]).length});
function measure(rows){
  if(!rows.length)return null;
  const grouped=new Map();
  for(const x of rows){
    if(!grouped.has(x.key))grouped.set(x.key,[0,0]);
    const g=grouped.get(x.key);g[0]+=x.base;g[1]+=x.byWeather;
  }
  const groups=[...grouped.values()],base=sum(rows,x=>x.base)/rows.length,weather=sum(rows,x=>x.byWeather)/rows.length;
  let seed=5473;
  const sample=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return groups[Math.floor(groups.length*seed/4294967296)]};
  const uncertainty=Array.from({length:10000},()=>{
    let p=0,q=0;
    for(let i=0;i<groups.length;i++){
      const [x,y]=sample();p+=x;q+=y;
    }
    return 100*(1-q/p);
  }).sort((a,b)=>a-b);
  return {laps:rows.length,gps:groups.length,pairs:new Set(rows.map(r=>[r.key,r.a,r.b].join('/'))).size,
   base,weather,gain:100*(1-weather/base),interval:[uncertainty[250],uncertainty[9750]]};
}
const findings={all:measure(tests),early:measure(tests.filter(x=>+x.key.slice(0,4)<=2022)),later:measure(tests.filter(x=>+x.key.slice(0,4)>2022)),rain:measure(tests.filter(x=>x.wet))};
console.log(findings);
