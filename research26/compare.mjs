// Review the full archive using the released weights. Compare like-for-like snapshots.
import {data,baseline as m,years as list,rd,print} from './sample.mjs';
import {seasonSensitivity26} from '../docs/evidence.mjs';
import {strongest,lists} from '../docs/ranking.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const packed=n=>JSON.parse(gunzipSync(readFileSync(new URL('../docs/start-'+n+'.json.gz',import.meta.url))));
const old=packed('25').filter(x=>x.valid).sort((a,b)=>b.score-a.score||a.ref.localeCompare(b.ref,'en'));
const id=s=>s.ref+'/'+s.year;
const positions=xs=>new Map(xs.map((s,i)=>[id(s),i+1]));
const before=positions(old);
const alt=p=>positions(strongest(m,false,'seasons',0,[p,100-p,0,0]));
const left=alt(74),right=alt(76);
const target=s=>s.ref==='max_verstappen'&&s.year>=2020&&s.year<=2025||
 ['rindt/1970','alonso/2012','hamilton/2019','michael_schumacher/1994','michael_schumacher/1995','perez/2024','ascari/1952','fangio/1957','senna/1988'].includes(id(s));
const rows=list.filter(target).map(s=>{
 const {lo,hi}=seasonSensitivity26(m,s);
 const e=m.entries.filter(e=>id(e)===id(s)&&e.gap26!=null);
 return [id(s),before.get(id(s)),s.pos,rd(s.score/1000,3),lo,hi,s.nRace,s.duelWins,s.duels,s.partialDuels26,rd(e.reduce((t,x)=>t+x.gap26,0)/e.length,3),left.get(id(s)),right.get(id(s))];
});
print(['ref/year','old','new','grade','min','max','races','won','duels','partial','mean gap','74','76']);
rows.forEach(print);
for(const [w,r] of [[74,left],[76,right]]){
 const shifts=list.map(s=>Math.abs(s.pos-r.get(id(s))));
 print({w,atLeastTen:shifts.filter(d=>d>=10).length,largest:Math.max(...shifts)});
}
const b=lists(data,m,{modern:false});
print(b.goat.slice(0,10).map(d=>[d.ref,rd(d.value/1000,4),d.selected.map(s=>s.year)]));
const a=m.entries;
const count=f=>a.filter(f).length;
print({drivers:b.all.length,eligible:b.goat.length,seasons:list.length,drives:count(x=>!x.indy&&x.race!=null),faults:count(x=>x.incidentApplied),partial:count(x=>x.duelMode25==='partial'),visible:count(x=>x.partial26)/2,oldApplied:count(x=>x.sparse26),qSource:count(x=>x.qualSource!=null),eligibleGaps:count(x=>x.gap26!=null)});
const drive=strongest(m,false,'drive');
for(const [year,round,ref] of [[2003,16,'barrichello'],[2016,20,'max_verstappen'],[2024,21,'max_verstappen'],[2022,13,'max_verstappen']]){
 const row=drive.find(e=>e.year===year&&e.round===round&&e.ref===ref);
 print([year,round,ref,row?.rank,rd(row?.race/1000,3)]);
}