// Build from the three frozen summaries in the 2.5 research bundle:
//   node tools/metingen25.mjs <directory> [--check]
//   node tools/metingen25.mjs --check          (validate shipped data only)
//
// TracingInsights/RaceData, https://github.com/TracingInsights/RaceData/tree/main/data
// Git blobs in this sample:
// lap_times.csv d1f7e2c2bc7d3552e19a7be073f33a0fdd5a5448
// pit_stops.csv 4e4aa017259e4bf9f84be4fb76801be39f234b09
// drivers.csv   5f1c7e86d9ea0c6e615980c15bac49d6a18e7f32
// races.csv     c7dd9eb0d70c96fc7689f5e53ae0fd99895262bf
// results.csv   79c7947c5657e6f7f8cc03edbb52480f554a32ac
// Each observation is a measurement, not an eligibility decision. In particular
// no incident labels, forecast, qualifying result or driver rating enter this file.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const file=name=>new URL('../docs/'+name+'.json.gz',import.meta.url);
const read=name=>JSON.parse(gunzipSync(readFileSync(file(name))));
const finite=Number.isFinite;
const bounded=(x,n)=>finite(x)&&Math.abs(x)<=n;
const order=(a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0;

// [pace against the field, paired gap %, teammate ref, progress, lead fraction,
//  progress ignoring teammates]. A measured zero must survive every step.
export function pack(pace,duels,moves){
  const events=new Map();
  function at(gp,ref){
    if(!events.has(gp))events.set(gp,new Map());
    const rows=events.get(gp);
    if(!rows.has(ref))rows.set(ref,Array(6).fill(null));
    return rows.get(ref);
  }
  // Field pace was standardized across the event after removing pit laps,
  // flagged laps, the first two laps and extreme times. At least four other
  // comparable drivers per lap and six usable summaries per event.
  for(const [gp,rows] of Object.entries(pace)){
    assert(Object.keys(rows).length>=6,gp);
    for(const [ref,[paceValue,n,available]] of Object.entries(rows)){
      assert(Number.isInteger(n)&&Number.isInteger(available)&&n<=available&&
        n>=Math.max(8,available*.2)&&bounded(paceValue,3),gp+' '+ref);
      at(gp,ref)[0]=paceValue;
    }
  }
  // Same lap number, at least eight common filtered laps. The source delta
  // is median(200*(timeB-timeA)/(timeA+timeB)). Positive means A was faster.
  for(const [gp,a,b,n,,,,delta] of duels){
    assert(a!==b&&Number.isInteger(n)&&n>=8&&finite(delta),gp);
    const x=at(gp,a),y=at(gp,b);
    assert(x[2]===null&&y[2]===null,'Dubbel duel '+gp+' '+a+' '+b);
    x[1]=delta||0;x[2]=b;
    y[1]=-delta||0;y[2]=a;
  }
  // Position changes exclude pits and repeated passes of the same opponent.
  // The external value is available independently of any recorded team order.
  for(const [k,{value,share,external}] of Object.entries(moves)){
    const [year,round,ref]=k.split(':');
    assert(bounded(value,2.5)&&bounded(external,2.5)&&bounded(share,1)&&share>=0,k);
    const row=at(year+':'+round,ref);
    row[3]=value;row[4]=share;row[5]=external;
  }
  return Object.fromEntries([...events].sort(order).map(([k,rows])=>[k,Object.fromEntries([...rows].sort(order))]));
}

export function inspect(data,archive=read('archive')){
  const refs=new Map(archive.drivers.map(d=>[d.name,d.ref]));
  const teams=new Map(archive.races.map(([y,r,,,,rows])=>[y+':'+r,new Map(rows.map(d=>[refs.get(d[0]),d[1]]))]));
  const counts={events:0,driversAtEvents:0,pace:0,duels:0,moves:0};
  for(const [gp,rows] of Object.entries(data)){
    const grid=teams.get(gp);
    assert(grid,'Onbekende race '+gp);
    let sample=0;
    for(const [ref,row] of Object.entries(rows)){
      const key=gp+' '+ref;
      assert(grid.has(ref)&&Array.isArray(row)&&row.length===6,key);
      const [pace,d,peer,move,share,external]=row;
      assert(pace!==null||d!==null||move!==null,key);
      if(pace!==null){assert(bounded(pace,3),key);sample++;}
      if(peer===null)assert.equal(d,null,key);
      else{
        assert(peer!==ref&&grid.get(peer)===grid.get(ref)&&finite(d),key);
        assert(rows[peer]?.[2]===ref&&rows[peer][1]===-d,key);
        if(peer<ref)counts.duels++;
      }
      if(move!==null){
        assert(bounded(move,2.5)&&bounded(share,1)&&share>=0&&bounded(external,2.5),key);
        counts.moves++;
      }else assert(share===null&&external===null,key);
      counts.driversAtEvents++;
    }
    assert(sample===0||sample>=6,gp);
    counts.events++;counts.pace+=sample;
  }
  return counts;
}
function main(args){
  const check=args.includes('--check'),src=args.filter(arg=>arg!=='--check');
  assert(src.length===1||check&&src.length===0,'Gebruik node tools/metingen25.mjs [bronmap] [--check]');
  const from=f=>JSON.parse(readFileSync(resolve(src[0],f+'.json')));
  const data=src.length?pack(from('cleaned'),from('alleduels'),from('moves')):read('meting-25');
  const counts=inspect(data);
  assert(counts.events>0&&counts.pace>0&&counts.duels>0&&counts.moves>0);
  if(check&&src.length)assert.deepEqual(data,read('meting-25'));
  if(!check)writeFileSync(file('meting-25'),gzipSync(JSON.stringify(data),{level:9}));
  console.log(counts);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main(process.argv.slice(2));

