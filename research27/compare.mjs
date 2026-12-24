// Recompute 2.7 and compare with the 2.6 release snapshot, same defaults.
import {data,baseline,years} from './sample.mjs';
import {compute} from '../docs/model.mjs';
import {strongest,lists} from '../docs/ranking.mjs';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const prev={seasons:JSON.parse(gunzipSync(file(new URL('../docs/start-26.json.gz',import.meta.url))))};
const current=lists(data,baseline,{modern:false}).goat;
const older=lists(data,prev,{modern:false}).goat;
const before=strongest(prev,false,'seasons');
const off=strongest(compute(data,false),false,'seasons');
const valid=s=>s.valid&&!s.indy;
const find=(set,id,yr)=>set.find(r=>r.ref===id&&r.year===yr);
const display=s=>s?[s.pos,+(s.value/1000).toFixed(3)]:null;
const stats=(m)=>[m.seasons.filter(valid).length,m.seasons.filter(x=>!x.indy).reduce((a,s)=>a+s.nRace,0),m.seasons.filter(x=>!x.indy).reduce((a,s)=>a+s.faults25,0)];
const print=(...args)=>console.log(JSON.stringify(args));
print('seasons, scores, deductions',stats(prev),stats(baseline));
print('goat',older.length,current.length,current.slice(0,10).map(d=>[d.ref,display(older.find(s=>s.ref===d.ref)),display(d)]));
for(let [ref,...seasons] of [['max_verstappen',2019,2020,2021,2022,2023,2024,2025,2026],['michael_schumacher',1994,1995,2002,2004],['hamilton',2007,2019],['alonso',2012],['vettel',2013],['fangio',1957],['clark',1963],['rindt',1970],['ascari',1952],['senna',1988],['piastri',2025],['siffert',1969],['hunt',1974]]){
  for(const yr of seasons){
    const row=find(years,ref,yr);
    print(ref,yr,display(find(before,ref,yr)),display(row),display(find(off,ref,yr)),row?.nRace);
  }
}
const entries=baseline.entries.filter(x=>!x.indy);
const gp=x=>x.year+'-'+x.round;
const unique=(entries,criterion)=>new Set(entries.filter(criterion).map(gp)).size;
const note=e=>e.source25||e.qualSource;
print('GP with note',unique(entries,note),unique(entries,e=>note(e)&&e.year>=2025),unique(entries,e=>note(e)&&e.year>=2021&&e.year<=2024));
const pairs=new Map(entries.filter(e=>e.support27mate&&e.teammate&&(e.terms24?.[2]!=null||e.hasQ)).map(e=>[[e.year,e.ref,e.teammate].join('/'),e.support27mate]));
print('support',pairs.size,[...pairs.values()].filter(x=>x[1]===1).length,[...pairs.values()].filter(x=>Math.abs(x[4])>=.05).length,pairs.get('2024/max_verstappen/perez'));
for(let [lo,hi] of [[1950,1981],[1982,1993],[1994,2003],[2004,2026]]){
  const pool=entries.filter(e=>e.year>=lo&&e.year<=hi);
  print(lo,hi,unique(pool,()=>true),unique(pool,note),unique(pool,e=>e.terms24?.[1]!=null),pool.filter(e=>e.start).length,pool.filter(e=>e.race!=null).length);
}
const drives=strongest(baseline,false,'drive');
for(let [ref,year,round] of [['barrichello',2003,16],['max_verstappen',2024,21],['max_verstappen',2016,20],['max_verstappen',2023,20],['max_verstappen',2021,14],['hamilton',2021,14]]){
  const d=drives.find(x=>x.ref===ref&&x.year===year&&x.round===round);
  print(ref,year,round,d?.rank,d?d.value/1000:null);
}
