// F1 GOAT 3.0 • independent estimates for race and qualifying.
// The old graph solver retains its regularization, window and exact deletion
// of every meeting of the target pair, including from the qualifying scale.
import {fitYear} from './peers23.mjs?v=30';
export {otherThan,peerPanel} from './peers23.mjs?v=30';

export const pairKey=(a,b)=>a<b?a+'/'+b:b+'/'+a;
const clamp=(x,k)=>Math.min(k,Math.max(-k,x));
const plus=(m,k,x)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(x)};
const diff=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);

export function peerData(ctx,{omit=[],omitYear=null}={}){
  const skip=new Set((Array.isArray(omit)?omit:[omit]).filter(Boolean).map(k=>pairKey(...k.split('/'))));
  const people=new Map(),seasons=new Map(),wanted=new Map();
  for(const e of ctx.all)if(!e.indy)plus(people,e.year,e);
  for(const g of ctx.events){
    if(g.era==='Indy')continue;
    if(!wanted.has(g.year)){wanted.set(g.year,new Set());seasons.set(g.year,[])}
    for(const [a,b,q,weight] of g.pairs){
      const k=pairKey(a.ref,b.ref);
      wanted.get(g.year).add(k);
      if(skip.has(k)||g.year===omitYear)continue;
      const clean=a.finish&&b.finish&&!a.excluded23&&!b.excluded23&&!a.duelBlocked&&!b.duelBlocked;
      const r=clean?clamp(a.rField-b.rField,2.7):null;
      if(r!=null||q!=null)seasons.get(g.year).push({a:a.ref,b:b.ref,k,r,q,weight});
    }
  }
  return {people,seasons,wanted};
}

// Three basis functions of calendar exposure *before* each season. The
// coefficients, including the sign of late decline, are estimated below.
function exposure(people){
  const byYear=new Map(),prev=new Map();
  for(const [y,rows] of [...people].sort(([a],[b])=>a-b)){
    const calendar=new Set(rows.map(e=>e.round)).size;
    const starts=new Map(),levels=new Map();
    for(const e of rows){
      if(!starts.has(e.ref))starts.set(e.ref,new Set());
      if(e.start)starts.get(e.ref).add(e.round);
    }
    const total=[0,0,0];let n=0;
    for(const [ref,events] of starts){
      const p=prev.get(ref),x=p?.x??0,off=p?y-p.year-1:0;
      const v=[1/(1+x),Math.min(1,Math.max(0,(x-10)/6)),Math.min(1,off/2)];
      levels.set(ref,v);
      for(let j=0;j<3;j++)total[j]+=v[j]*events.size;
      n+=events.size;
      if(events.size)prev.set(ref,{year:y,x:x+events.size/calendar});
    }
    if(n)for(const [id,v] of levels)levels.set(id,diff(v,total.map(t=>t/n)));
    byYear.set(y,levels);
  }
  return byYear;
}

// Paired first differences remove stable driver and opponent effects.
// Each pair contributes at most one contrast per new shared year. A fixed
// reference in qualifying avoids learning any scale from a held-out pair.
function contrasts(seasons,exps,channel){
  const prev=new Map(),rows=[];
  for(const [y,g] of [...seasons].sort(([a],[b])=>a-b)){
    if(y>2013)break;
    const summary=new Map();
    for(const z of g){
      const v=channel==='r'?z.r:clamp(.78*z.q/.6,2.4);
      const sign=z.a<z.b?1:-1;
      const e=summary.get(z.k)??{n:0,sum:0};
      e.n+=z.weight;e.sum+=sign*z.weight*v;summary.set(z.k,e);
    }
    const f=exps.get(y);
    for(const [k,e] of summary){
      if(e.n<3)continue;
      const [a,b]=k.split('/'),x=diff(f.get(a),f.get(b)),v=e.sum/e.n;
      const p=prev.get(k);
      if(p)rows.push({y,k,x:diff(x,p.x),delta:v-p.v,w:Math.min(e.n,p.n,12)/12});
      prev.set(k,{x,v,n:e.n});
    }
  }
  return rows;
}

// Ridge towards zero (no forced improvement or decline), in units of one
// full contrast. Exact deletion of the target pair also in curve training.
function curve(rows,cutoff,omit){
  const a=Array.from({length:3},(_,i)=>[+(i===0),+(i===1),+(i===2),0]);
  let n=0;
  for(const r of rows){
    if(r.y>=cutoff||r.k===omit)continue;
    n++;
    for(let i=0;i<3;i++){
      for(let j=0;j<3;j++)a[i][j]+=r.w*r.x[i]*r.x[j];
      a[i][3]+=r.w*r.x[i]*r.delta;
    }
  }
  for(let i=0;i<3;i++){
    const d=a[i][i];
    for(let j=i;j<4;j++)a[i][j]/=d;
    for(let h=0;h<3;h++)if(h!==i){
      const s=a[h][i];
      for(let j=i;j<4;j++)a[h][j]-=s*a[i][j];
    }
  }
  return {n,beta:a.map(row=>row[3])};
}

export function preparePeers({seasons,people}){
  const exps=exposure(people), channels={};
  for(const id of ['r','q']){
    const series=new Map([...seasons].map(([year,rows])=>[year,rows.filter(z=>z[id]!=null)
      .map(z=>id==='r'?{...z,q:null}:{...z,r:null})]));
    const training=contrasts(series,exps,id);
    channels[id]={series,training,contributors:new Set(training.map(r=>r.k)),curve:curve(training,2014)};
  }
  return {exps,...channels};
}

export function fitPeers(y,graph,requested,{career=true,limit=30,future=1,pastOnly=false}={}){
  const fit=(channel)=>{
    const {series,training,contributors}=graph[channel];
    const sample=new Map([...series].filter(([year])=>Math.abs(year-y)<=9&&(!(pastOnly||future===0)||year<=y)));
    if(!career)return fitYear(y,sample,requested,null,limit,future);
    const levels=new Map(),{beta}=curve(training,y);
    for(const [yr,x] of graph.exps){
      if(Math.abs(y-yr)>9)continue;
      levels.set(yr,new Map([...x].map(([id,f])=>[id,dot(f,beta)])));
    }
    const change=k=>{
      if(!contributors.has(k))return null;
      const delta=diff(curve(training,y,k).beta,beta);
      if(!delta.some(v=>v!==0))return null;
      return (yr,id)=>{
        const x=graph.exps.get(yr)?.get(id);
        return x?dot(x,delta):0;
      };
    };
    return fitYear(y,sample,requested,levels,limit,future,change);
  };
  const races=fit('r'),quali=fit('q');
  for(const [k,rows] of races)for(const [id,info] of rows){
    const q=quali.get(k).get(id);
    info.otherQ=q.otherQ;info.otherQN=q.otherN;
  }
  return races;
}

export function independentPeers(ctx,options={}){
  const data=peerData(ctx,options),graph=preparePeers(data);
  for(const e of ctx.all){
    e.otherLevel=e.otherQ=e.support27=e.peerGap=e.peerEstimates=e.peerForm30=null;
    e.otherN=e.otherQN=0;
  }
  for(const [y,rows] of data.people){
    const results=fitPeers(y,graph,data.wanted.get(y),options);
    const form=new Map();
    for(const e of rows){
      if(!e.peers.length)continue;
      if(e.peers.length>1)e.peerEstimates=new Map();
      for(const mate of e.peers){
        const pair=results.get(pairKey(e.ref,mate.ref)),info=pair?.get(e.ref);
        if(!info)continue;
        if(mate===e.peers[0])Object.assign(e,info);
        if(e.peerEstimates)e.peerEstimates.set(mate.ref,info);
      }
      if(e.peers.length===1)e.peerGap=e.qopp.find(([o])=>o===e.peers[0])?.[1]??null;
    }
    // Descriptive season residual, never reused in scores or car estimates.
    for(const e of rows){
      const m=e.peers[0];
      if(e.peers.length!==1||m.peers.length!==1||[e,m].some(a=>!a.finish||a.excluded23||a.duelBlocked||a.otherLevel==null))continue;
      plus(form,e.ref,clamp(e.rField-m.rField,2.7)-(e.otherLevel-m.otherLevel));
    }
    for(const e of rows){
      const values=form.get(e.ref);
      if(values)e.peerForm30={n:values.length,gap:values.reduce((a,b)=>a+b,0)/(values.length+5)};
    }
  }
  return ctx;
}

