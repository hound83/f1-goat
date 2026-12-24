// Run node research29/races.mjs from the repository root. Read-only experiment.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(process.argv[2]||'.','docs');
const module28=f=>import(pathToFileURL(resolve(root,f)));
const {strongest}=await module28('ranking.mjs');
const {compute}=await module28('model.mjs');
const {indexScore}=await module28('calibration26.mjs');
const {raceValue25}=await module28('performance25.mjs');
const docs=f=>fs.readFileSync(resolve(root,f));
const zfile=n=>JSON.parse(gunzipSync(docs(n+'.json.gz')));
const d={version28:true,...zfile('archive-27'),incidents:JSON.parse(docs('incidenten.json')),context24:zfile('context-27'),facts25:JSON.parse(docs('feiten27.json')),measurements25:zfile('meting-25'),fit:zfile('fit-27')};const m=compute(d);const rs=strongest(m,false,'drive');let watch=['max_verstappen/2025/7','barrichello/2000/11','vettel/2015/10','max_verstappen/2016/20','max_verstappen/2023/20','max_verstappen/2024/21','barrichello/2003/16','hamilton/2021/19'];let key=e=>[e.ref,e.year,e.round].join('/');let ex=watch.map(id=>rs.find(e=>key(e)===id));
// Compare same-signed effects only. e.car is 2.8's analytical reference without a grid.
// Difference with a stored simulation also contains residual Monte Carlo and model differences.
const field=(e,grid)=>{
 const n=e.fieldSize,rank=x=>Math.log((n+.5-x)/(x-.5));
 const f=rank(e.finishRank),meanPos=d.context24[e.year+'-'+e.round].cars[e.ref]?.[5]?.[2];
 const g=rank(Math.max(1,Math.min(n,grid?meanPos??e.car:e.car)));
 return .32*f+.63*(f-g);
};
const cap=(v,k)=>Math.sign(v)*(Math.abs(v)<2.65?Math.abs(v):2.65+(k?k*Math.tanh((Math.abs(v)-2.65)/k):0));
const score=(e,{soft=0,damp=0,overlap=0,hide=false,noGrid=false,noMove=false}={})=>{
 let [f,p,d,m]=e.terms24,s=e.control24;
 if(hide)d=null;
 if(noMove){s=1;m=null}
 f=cap(field(e,!noGrid),soft);
 const wm=15*(1-(s??0));
 if(overlap&&m!=null){
    const gridLift=f-cap(field(e,false),soft);
    if(gridLift*m>0)f-=overlap*Math.sign(gridLift)*Math.min(Math.abs(gridLift),wm*Math.abs(m)/30);
 }
 const [v]=raceValue25(f,p,d,m,s),W=55+wm;
 const val=d==null?v*Math.pow(W/(W+15),damp):v;
 if(!e.sparse26||d==null)return val;
 return .5*(val+(p==null?-.004948+.560765*f+.091371*d:.041420+.358530*f+.393469*p+.120542*d));
};
function ranks(config){
 const bs=rs.map(e=>score(e,config)),moments=new Map();
 for(let i=0;i<rs.length;i++)for(let j=-3;j<=3;j++){
  const id=rs[i].year+j,x=bs[i],a=moments.get(id)??[0,0,0];
  a[0]++;a[1]+=x;a[2]+=x*x;moments.set(id,a);
 }
 return rs.map((e,i)=>{
  const [n,s,ss]=moments.get(e.year);
  return [key(e),indexScore((bs[i]-s/n)/Math.sqrt(ss/n-(s/n)**2)),e.ref,e];
 }).sort((a,b)=>b[1]-a[1]||a[2].localeCompare(b[2],'en'));
}
const original=ranks({});assert.equal(rs.length,15586);
assert.equal(original.filter(a=>a[1]!==a[3].pre25.race).length,0);
for(let e of ex)console.log(key(e),'grid',d.races.find(q=>q[0]===e.year&&q[1]===e.round)[5][e.idx][3],'grid-adjusted raw field',field(e,true),'free raw field',field(e,false),'terms',JSON.stringify(e.terms24),'lead',e.control24);
const both={soft:.5,damp:.5};
console.log('watch',watch.join(' '));
for(let [n,config] of Object.entries({original:{},damp:{damp:.5},soft:{soft:.5},both,noGrid:{noGrid:true},noMove:{noMove:true},halfOverlap:{overlap:.5},fullOverlap:{overlap:1},bothHalfOverlap:{...both,overlap:.5},bothFullOverlap:{...both,overlap:1}})){
 const r=ranks(config);
 console.log('trial',n,'leaders',r.slice(0,5).map(a=>a[0]).join(' '),'ranks',watch.map(w=>r.findIndex(a=>a[0]===w)+1).join(' '),'noduel',r.slice(0,100).filter(a=>a[3].terms24[2]==null).length);
}
const full=rs.filter(e=>e.terms24[2]!=null&&e.terms24[1]!=null&&e.terms24[3]!=null&&!e.sparse26);
for(let cond of [a=>true,a=>a.pos==1,a=>a.year<=2013,a=>a.year>2013,a=>a.year>2013&&a.pos===1]){
 let set=full.filter(cond);let A=set.map(e=>{let base=score(e),masked=score(e,{hide:true}),w=e.terms24[5];return [base,masked,masked*((w-15)/w)**.5,masked*(w-15)/w]});
 function mean(x){return x.reduce((s,v)=>s+v,0)/x.length;}
 console.log('mask',set.length,[1,2,3].map(i=>[mean(A.map(v=>Math.abs(v[0]-v[i]))),mean(A.map(v=>v[i]-v[0])),mean(A.map(v=>(v[0]-v[i])**2))**.5].map(x=>x.toFixed(5)).join('/')).join(' '));
}
