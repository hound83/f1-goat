import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {archive,eventInput,simulate,draws,seed} from '../tools/sim24.mjs';

const read=p=>readFileSync(new URL('../research24/'+p,import.meta.url));
const sim=JSON.parse(gunzipSync(read('sim-races.json.gz'))),lines=read('sim-seasons.csv').toString().trim().split(/\r?\n/);
assert.equal(sim.seed,seed);assert.equal(sim.draws,draws);
assert.equal(sim.rows.length,1172);
const groups=new Map();
for(const [year,round,mode,cars] of sim.rows){
  assert.ok(['grid','none','rear'].includes(mode));
  assert.ok(cars.length>=3);
  assert.ok(Math.abs(cars.reduce((s,c)=>s+c[4][0],0)-1)<1e-8);
  assert.ok(Math.abs(cars.reduce((s,c)=>s+c[4][1],0)-cars.filter(c=>c[2]<=3).length)<1e-8);
  const pts=pos=>[0,25,18,15,12,10,8,6,4,2,1][pos]||0;
  assert.ok(Math.abs(cars.reduce((s,c)=>s+c[4][6]-pts(c[2]),0))<.001*cars.length);
  for(const [ref,grid,pos,flag,...sets] of cars){
    assert.ok(ref&&pos>0&&[0,1,2].includes(flag));
    for(const [win,pod,mean,a,b,c,x] of sets){
      assert.ok(win>=0&&pod<=1&&win<=pod);
      assert.ok(a>=1&&a<=b&&b<=c&&mean>=1&&mean<=Math.max(...cars.map(z=>z[2])));
      assert.ok(x>=0&&x<=25);
    }
    if(flag)continue;
    const k=year+'/'+ref;
    if(!groups.has(k))groups.set(k,[0,0,0,0,0]);
    const g=groups.get(k);g[0]++;g[1]+=pts(pos);
    sets.forEach((v,i)=>g[i+2]+=v[6]);
  }
}
const csv=new Map();
for(const l of lines.slice(1)){
  const fields=l.split(',');
  assert.equal(fields.length,32);
  const [year,ref]=fields,k=year+'/'+ref;
  if(!csv.has(k))csv.set(k,[0,0,0,0,0]);
  const s=csv.get(k);
  [3,7,8,12,16].forEach((col,i)=>s[i]+=+fields[col]);
  for(let i=8;i<32;i+=4)assert.ok(+fields[i+1]<=+fields[i+2]&&+fields[i+2]<=+fields[i+3]);
}
assert.equal(csv.size,groups.size);
for(const [k,g] of groups)g.forEach((x,i)=>assert.ok(Math.abs(csv.get(k)[i]-x)<.025,k));
const data=archive();
for(const [y,r] of [[1950,1],[1955,1],[2003,16],[2016,20],[2024,9],[2024,21],[2025,23]]){
  const ev=data.events.find(g=>g.year===y&&g.round===r);
  const input=eventInput(ev),stored=sim.rows.find(z=>z[0]===y&&z[1]===r);
  const actual=simulate(input);
  assert.deepEqual(actual,stored[3].map(c=>c.slice(4)));
  if(input.mode==='none')assert.deepEqual(actual,simulate(input,false));
  // Check that the fast single-car reinsertion equals a full independent
  // rerun, using the same Monte Carlo shocks for both calculations.
  for(const i of [0,input.cars.length-1]){
    for(const [j,key] of [[1,'average'],[2,'p90']]){
      const alt=structuredClone(input);alt.cars[i].fitted=alt.cars[i][key];
      assert.deepEqual(actual[i][j],simulate(alt)[i][0]);
    }
  }
}
const gp=sim.rows.find(r=>r[0]===2003&&r[1]===16);
const b=gp[3].find(c=>c[0]==='barrichello');
assert.equal(b[1],1);
assert.ok(Math.abs(b[5][2]-2.92)<.15);
const v=sim.rows.find(r=>r[0]===2024&&r[1]===21)[3].find(c=>c[0]==='max_verstappen');
assert.equal(v[1],17);
assert.ok(Math.abs(v[5][2]-8.76)<.2);
console.log('Sim 2.4 verified',sim.rows.length,'GPs,',lines.length-1,'driver seasons.');

