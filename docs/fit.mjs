// Joint MAP fit. A rank list is ONE Plackett–Luce observation, not n*(n-1)/2
// independent results. All array indices are local to a single fit.
const sum = a=>a.reduce((s,x)=>s+x,0);
const mean = a=>a.length?sum(a)/a.length:0;
const cap=(x,n)=>Math.max(-n,Math.min(n,x));
const dot=(a,b)=>{let v=0; for(let i=0;i<a.length;i++) v+=a[i]*b[i];return v;};
const axpy=(a,b,k)=>{for(let i=0;i<a.length;i++)a[i]+=b[i]*k;};
function minimise(size, objective, diag) {
  // Diagonally preconditioned L-BFGS, with backtracking.
  let x=new Float64Array(size), g=x.slice(), f=objective(x,g);
  const memory=[];
  for(let iter=0;iter<48;iter++){
    const d=g.slice();
    for(let i=memory.length-1;i>=0;i--){
      const m=memory[i];m.a=dot(m.s,d)/m.sy;axpy(d,m.y,-m.a);
    }
    for(let j=0;j<size;j++)d[j]/=diag[j];
    for(const m of memory)axpy(d,m.s,m.a-dot(m.y,d)/m.sy);
    let alpha=1, slope=dot(g,d);
    if(!(slope>1e-8))break;
    const next=x.slice(), h=g.slice();
    let value;
    for(;;){
      for(let j=0;j<size;j++)next[j]=x[j]-alpha*d[j];
      value=objective(next,h);
      if(Number.isFinite(value)&&value<=f-.0001*alpha*slope) break;
      if((alpha*=.5)<.00001)return x;
    }
    const s=next.slice(),y=h.slice();axpy(s,x,-1);axpy(y,g,-1);
    const sy=dot(s,y);
    if(sy>1e-10){memory.push({s,y,sy}); if(memory.length>7)memory.shift();}
    if(f-value<1e-6)return next;
    x=next;g=h;f=value;
  }
  return x;
}

function index(events){
  const ids=new Map(), prec=[], smooth=[];
  function id(key,p,previous,lambda){
    if(ids.has(key))return ids.get(key);
    const ix=prec.length;prec.push(p);ids.set(key,ix);
    if(previous&&ids.has(previous))smooth.push([ids.get(previous),ix,lambda]);
    return ix;
  }
  let n=0;
  for(const g of events){
    const t=g.era==='Indy'?g.year-1950:g.round-1;
    const phase=Math.floor(t/3);
    for(const e of g.rows){
      const car='c/'+g.era+'/'+e.entrant;
      const name='d/'+e.ref+(e.indy?'/Indy':'');
      e.slot=n++;
      e.di=id(name,1.3);
      e.yi=id(name+'/'+e.year,5.0,name+'/'+(e.year-1),1.6);
      e.ci=id(car,.35);
      e.fi=id(car+'/p'+phase,2.4,car+'/p'+(phase-1),2.0);
    }
  }
  return {prec,smooth,n};
}
function fit(events,{prec,smooth,n},fold,scales,options){
  const diag=Float64Array.from(prec);
  const obs=[],duels=[],train=[],counts=new Map();
  for(const [a,b,k] of smooth){diag[a]+=k;diag[b]+=k;}
  function order(rows,w){
    if(rows.length<2||!w)return;
    const slots=Int32Array.from(rows,e=>e.slot);
    obs.push({slots,w});
    for(const e of rows)for(const id of [e.di,e.yi,e.ci,e.fi])diag[id]+=w;
  }
  for(const g of events) {
    if(g.fold===fold)continue;
    const rows=g.rows.filter(e=>!e.shared);
    train.push(...rows);
    const byRace=rows.filter(e=>e.finish&&!e.excluded23).sort((a,b)=>a.pos-b.pos);
    const byQuali=rows.filter(e=>e.qField!=null).sort((a,b)=>+a.r[6]-b.r[6]);
    const byPace=rows.filter(e=>e.pField!=null&&e.start&&!e.excluded23&&!e.duelBlocked).sort((a,b)=>b.pField-a.pField);
    order(byRace,1);order(byQuali,.42);order(byPace,options.paceWeight??.12);
    for(const car of new Set([...byRace,...byQuali,...byPace].map(e=>e.ci)))counts.set(car,(counts.get(car)||0)+1);
    for(const [a,b,q,w] of g.pairs)if(q!=null){
      const k=.52*w;
      duels.push([a.slot,b.slot,cap(.8*q/scales.get(g.era),2.4),k]);
      for(const ix of [a.di,b.di,a.yi,b.yi])diag[ix]+=k;
    }
  }
  const scores=new Float64Array(n),speeds=scores.slice(),gr=scores.slice(),tail=scores.slice();
  function objective(x,grad){
    let loss=0;
    for(let j=0;j<x.length;j++){grad[j]=x[j]*prec[j];loss+=.5*grad[j]*x[j];}
    for(const [a,b,k] of smooth){
      const z=x[a]-x[b];loss+=.5*k*z*z;grad[a]+=k*z;grad[b]-=k*z;
    }
    for(const e of train){
      const z=x[e.di]+x[e.yi]+x[e.ci]+x[e.fi];
      scores[e.slot]=z;speeds[e.slot]=Math.exp(z);gr[e.slot]=0;
    }
    for(const {slots,w} of obs){
      let t=0,inv=0;
      for(let j=slots.length-1;j>=0;j--){t+=speeds[slots[j]];tail[j]=t;}
      for(let j=0;j<slots.length;j++){
        const s=slots[j];
        loss+=w*(Math.log(tail[j])-scores[s]);
        inv+=1/tail[j];
        gr[s]+=w*(speeds[s]*inv-1);
      }
    }
    // Robust loss on relative lap times. Within a team the car term cancels.
    for(const [a,b,target,w] of duels){
      const u=scores[a]-scores[b]-target, r=Math.sqrt(1+u*u/4);
      loss+=w*4*(r-1);gr[a]+=w*u/r;gr[b]-=w*u/r;
    }
    for(const e of train){
      const val=gr[e.slot];
      grad[e.di]+=val;grad[e.yi]+=val;grad[e.ci]+=val;grad[e.fi]+=val;
    }
    return loss;
  }
  return {x:minimise(prec.length,objective,diag),counts};
}
const percentile=(sorted,p)=>{
  const at=p*(sorted.length-1),i=Math.floor(at);
  return sorted[i]+(at-i)*(sorted[Math.ceil(at)]-sorted[i]);
};
// Temporal holdout is blocked in validation. In the published model each
// fifth weekend is held out so both adjacent weekends can inform car form.
export function predict(ctx,options={}){
  const {events}=ctx,ix=index(events),folds=5,cal=new Map();
  for(const g of events)cal.set(g.era,Math.max(cal.get(g.era)||0,g.era==='Indy'?g.year-1949:g.round));
  for(const g of events){
    const i=g.era==='Indy'?g.year-1950:g.round-1;
    g.fold=options.blocked?Math.floor(folds*i/cal.get(g.era)):i%folds;
  }
  for(let f=0;f<folds;f++){
    const diffs=new Map(),refs=new Map();
    for(const g of events){
      if(!diffs.has(g.era))diffs.set(g.era,[]);
      if(g.fold!==f)for(const [,,q] of g.pairs)if(q!=null)diffs.get(g.era).push(Math.abs(q));
    }
    const scales=new Map([...diffs].map(([y,d])=>[y,d.length?Math.max(.15,percentile(d.sort((a,b)=>a-b),.5)):.6]));
    const {x,counts}=fit(events,ix,f,scales,options);
    localForm(events,f,scales,ctx.all,options);
    const mix=options.mix??.5;
    const strength=e=>mix*(x[e.di]+x[e.yi])+(1-mix)*1.55*e.anchor;
    for(const e of ctx.all)if(e.start){
      if(!refs.has(e.era))refs.set(e.era,[]);
      refs.get(e.era).push(strength(e));
    }
    for(const [y,v] of refs){
      v.sort((a,b)=>a-b);
      refs.set(y,{avg:mean(v),good:percentile(v,.75),top:percentile(v,.9)});
    }
    for(const g of events)if(g.fold===f){
      const ref=refs.get(g.era);
      g.scale=scales.get(g.era);
      g.good=ref.good-ref.avg;
      g.top=ref.top-ref.avg;
      for(const e of g.rows){
        e.levelDelta=strength(e)-ref.avg;
        e.power=mix*(x[e.ci]+x[e.fi])+(1-mix)*e.localPower+ref.avg;
        e.carN=counts.get(e.ci)||0;
      }
    }
  }
  return unpackFit(ctx,packFit(ctx));
}

// Ridge-regularised least squares on teammate differences. One long-term
// driver parameter plus one offset per year. No minimum number of starts.
function fitNetwork(rows,edges) {
  const ids=new Map(), id=k=>{if(!ids.has(k))ids.set(k,ids.size);return ids.get(k);};
  for(const e of rows) {
    const key=e.ref+(e.indy?'#Indy':'');
    e.id=id(key); e.seat=id(key+'/'+e.year);
  }
  const b=new Float64Array(ids.size), diag=new Float64Array(ids.size);
  for(const e of rows){diag[e.id]=4;diag[e.seat]=11;}
  const values=new Float64Array(ids.size), links=Array.from(values,()=>[]);
  for(const [a,d,y,w] of edges) {
    const ix=[a.id,a.seat,d.id,d.seat],sign=[1,1,-1,-1];
    for(let i=0;i<4;i++) {
      const k=ix[i];
      diag[k]+=w; b[k]+=sign[i]*w*y;
      for(let j=0;j<4;j++) if(i!==j) links[k].push(ix[j],w*sign[i]*sign[j]);
    }
  }
  for(let turn=0;turn<45;turn++) {
    let move=0;
    for(let i=0;i<values.length;i++) {
      let x=b[i], terms=links[i];
      for(let j=0;j<terms.length;j+=2) x-=terms[j+1]*values[terms[j]];
      x/=diag[i]; move=Math.max(move,Math.abs(x-values[i])); values[i]=x;
    }
    if(move<1e-5) break;
  }
  for(const e of rows) e.anchor=cap(values[e.id]+values[e.seat],1.9);
}
const avg=mean;
function localForm(events,fold,scales,all,options={}) {
  const edges=[];
  for(const g of events)if(g.fold!==fold)for(const [a,b,q,w] of g.pairs){
    if(q!=null)edges.push([a,b,cap(.78*q/scales.get(g.era),2.4),w]);
    if(a.finish&&b.finish&&!a.duelBlocked&&!b.duelBlocked)edges.push([a,b,cap(a.rField-b.rField,2.7),w]);
  }
  fitNetwork(all,edges);
  const history=new Map();
  for(const g of events) for(const [team,rows] of g.teams) {
    const key=g.era+'/'+team, seq=g.era==='Indy'?g.year:g.round;
    if(!history.has(key)) history.set(key,[]);
    let value=0,n=0;
    const drivers=[];
    for(const e of rows) {
      let raw=0,coverage=0;
      // Evaluate context only from other GPs. Minimise bias from missing
      // teammates or a driver who regularly beats a weaker partner.
      for(const [x,w] of [[e.excluded23?null:e.rField,.47],[e.qField,.41],[e.duelBlocked?null:e.pField,.12]]) {
        if(x==null||e.shared)continue;
        value+=w*(cap(x,3.0)-e.anchor); n+=w;
        if(options.balanced){raw+=w*(cap(x,3.0)-e.anchor);coverage+=w}
      }
      if(coverage)drivers.push([raw/coverage,coverage]);
    }
    // Alternative for validation. Pool drivers with partly comparable information
    // more evenly. Still discount weekends with just one contributing car.
    if(options.balanced&&drivers.length>1){
      value=n*sum(drivers.map(([v,c])=>v*Math.sqrt(c)))/sum(drivers.map(([,c])=>Math.sqrt(c)));
    }
    history.get(key).push({rows,seq,fold:g.fold,metric:n ? value/n:null,confidence:Math.min(1,n/1.5)});
  }
  for(const pool of history.values()) for(const a of pool) {
    if(a.fold!==fold)continue;
    let v=0, w=0;
    for(const b of pool) {
      if(b.fold===fold||b.metric==null) continue;
      const weight=b.confidence*Math.exp(-Math.abs(b.seq-a.seq)/(options.decay??4));
      v+=b.metric*weight; w+=weight;
    }
    const power=cap(v/(w+.68*(options.decay??4)/4),2.65);
    for(const e of a.rows) {
      e.localPower=(e.year<1982?1.2:1.55)*power;
    }
  }
}

// Store only out-of-sample estimates. The worker and tests both use this
// same precision. The archive ordering is fixed and covered by the tests.
export function packFit({events}){
  const packed=[],encode=v=>{
    if(!Number.isFinite(v))throw new Error('Invalid fit');
    return Math.round(v*10000);
  };
  for(const g of events){
    packed.push(g.year,g.round,encode(g.scale),encode(g.good),encode(g.top));
    for(const e of g.rows)packed.push(encode(e.power),encode(e.levelDelta),e.carN);
  }
  return packed;
}
export function unpackFit(ctx,packed){
  let j=0;
  if(packed.length!==5*ctx.events.length+3*ctx.all.length)throw Error('Fit length mismatch');
  for(const g of ctx.events){
    if(packed[j++]!==g.year||packed[j++]!==g.round)throw Error('Fit order mismatch');
    g.scale=packed[j++]/10000;g.good=packed[j++]/10000;g.top=packed[j++]/10000;
    for(const e of g.rows){
      e.power=packed[j++]/10000;e.levelDelta=packed[j++]/10000;e.carN=packed[j++];
      e.level=e.levelDelta/1.55;
      e.speed=Math.exp(e.power);
      e.oppSpeed=Math.exp(e.power+e.levelDelta);
      e.good=Math.exp(e.power+g.good);
      e.top=Math.exp(e.power+g.top);
    }
    const cars=[...g.teams.values()].filter(rs=>rs.some(e=>e.start||e.qField!=null));
    for(const e of g.rows){
      e.carRank=1+cars.filter(a=>a[0].power>e.power).length;
      e.weak=e.carRank>3;
    }
  }
  return ctx;
}

