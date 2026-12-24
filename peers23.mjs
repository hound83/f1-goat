// Leave all direct meetings of a pairing out, including other seasons.
// Qualifying has a separate network that never sees race results.
const key=(a,b)=>a<b?a+'/'+b:b+'/'+a;
const clamp=(x,k)=>Math.min(k,Math.max(-k,x));
const median=xs=>{
  xs.sort((a,b)=>a-b);
  return xs.length ? (xs[(xs.length-1)>>1]+xs[xs.length>>1])/2 : null;
};
function seasonScale(rows,omit){
  const values=[];
  for(const z of rows) if(z.k!==omit&&z.q!=null)values.push(Math.abs(z.q));
  return Math.max(.15,median(values)??.6);
}

// LDLᵀ factorization of the regularized graph Laplacian. Cache only the rows
// needed for this season. Sherman-Morrison removes every meeting of the pair.
function estimator(size,links,weight){
  const d=Float64Array.from({length:size},()=>4);
  const a=Array.from({length:size},()=>new Float64Array(size));
  for(const e of links.values()){
    const w=e[weight];
    d[e.a]+=w;d[e.b]+=w;
    a[e.a][e.b]-=w;a[e.b][e.a]-=w;
  }
  const diag=d.slice(),cols=Array.from({length:size},()=>[]),out=new Map();
  for(let i=0;i<size;i++){
    const c=cols[i];
    for(let j=i+1;j<size;j++)if(a[i][j]){
      const v=a[i][j]/diag[i];
      diag[j]-=a[i][j]*v;c.push(j,v);
      for(let k=j+1;k<size;k++)a[j][k]-=a[i][k]*v;
    }
  }
  function row(index){
    if(out.has(index))return out.get(index);
    const x=new Float64Array(size);x[index]=1;
    for(let i=index;i<size;i++)if(x[i]){
      const c=cols[i];
      for(let j=0;j<c.length;j+=2)x[c[j]]-=x[i]*c[j+1];
    }
    for(let i=size-1;i>=0;i--){
      const c=cols[i];x[i]/=diag[i];
      for(let j=0;j<c.length;j+=2)x[i]-=x[c[j]]*c[j+1];
    }
    out.set(index,x);return x;
  }
  const estimate=(i,j,w,b)=>{
    if(i==null||d[i]-w<4+1e-8)return null;
    const r=row(i);
    let s=0,h=0;
    for(let k=0;k<size;k++)s+=r[k]*b[k];
    if(!w)return s;
    const t=row(j);
    for(let k=0;k<size;k++)h+=t[k]*b[k];
    return s+w*(r[i]-r[j])*(s-h)/(1-w*(r[i]+t[j]-2*r[j]));
  };
  estimate.row=row;
  return estimate;
}

// Separate the move along a career from persistent differences between drivers.
// Experience is start coverage of PRIOR calendars. Two half seasons count as
// one season. Never infer age or retirement from how many future races remain.
export function experienceByYear(byYear){
  const years=new Map(),history=new Map();
  for(const [year,rows] of [...byYear].sort(([a],[b])=>a-b)){
    const calendar=new Set(rows.map(e=>e.round)).size;
    const starts=new Map(),levels=new Map();
    for(const e of rows){
      if(!starts.has(e.ref))starts.set(e.ref,new Set());
      if(e.start)starts.get(e.ref).add(e.round);
    }
    let sum=0,n=0;
    for(const [ref,events] of starts){
      const prev=history.get(ref);
      const exp=prev?.experience??0;
      const gap=prev?Math.max(0,year-prev.year-1):0;
      const early=1/(1+exp);
      const late=Math.max(0,Math.min(1,(exp-10)/6));
      const absence=Math.min(1,gap/2);
      // Frozen before the 2005–25 check. This describes the typical change
      // between years of one driver, never a separate scoring component.
      const curve=-early-.4*late-.3*absence;
      levels.set(ref,curve);
      sum+=events.size*curve;
      n+=events.size;
      if(events.size)history.set(ref,{year,experience:exp+events.size/calendar});
    }
    if(n)for(const [ref,v] of levels)levels.set(ref,v-sum/n);
    years.set(year,levels);
  }
  return years;
}

export function fitYear(y,seasons,requested,levels,limit,future,curveDelta=null){
  const ids=new Map(),id=ref=>{
    if(!ids.has(ref))ids.set(ref,ids.size);
    return ids.get(ref);
  };
  const links=new Map(),blocks=[];
  for(const [year,rows] of seasons){
    if(Math.abs(y-year)>9)continue;
    const decay=2**(-Math.abs(y-year)/3)*(year>y?future:1);
    const level=levels?.get(year);
    const block={year,obs:[],keys:new Set(),scale:seasonScale(rows,null)};
    blocks.push(block);
    for(const z of rows){
      const a=id(z.a),b=id(z.b),w=z.weight*decay;
      if(!links.has(z.k))links.set(z.k,{a,b,q:0,w:0,n:0});
      const edge=links.get(z.k);
      block.keys.add(z.k);
      if(z.r!=null)edge.w+=w;
      if(z.q!=null){edge.q+=w;edge.w+=w;}
      edge.n+=z.weight;
      // Fit persistent strength on deviations from expected career development.
      const diff=level?(level.get(z.a)??0)-(level.get(z.b)??0):0;
      block.obs.push({...z,a,b,w,diff,r:z.r==null?null:z.r-diff});
    }
  }
  // Dependence within pairs. Downweight repeated observations jointly.
  // Compute one factor per partnership before removing the target pairing.
  for(const edge of links.values()){
    const factor=(1+24/limit)/(1+edge.w/limit);
    edge.factor=factor;edge.q*=factor;edge.w*=factor;
  }
  for(const block of blocks)for(const z of block.obs)z.w*=links.get(z.k).factor;
  const neighbours=new Map();
  for(const [k,e] of links)for(const [i,j] of [[e.a,e.b],[e.b,e.a]]){
    if(!neighbours.has(i))neighbours.set(i,[]);
    neighbours.get(i).push({k,w:e.w,ref:k.split('/').find(x=>ids.get(x)===j)});
  }
  const size=ids.size,n=new Float64Array(size);
  for(const {a,b,n:count} of links.values()){n[a]+=count;n[b]+=count;}
  const both=estimator(size,links,'w'),qual=estimator(size,links,'q');
  const b=new Float64Array(size),qb=new Float64Array(size);
  const base=b.slice(),baseQ=qb.slice();
  for(const block of blocks)for(const z of block.obs){
    z.value=z.q==null?0:z.w*(clamp(.78*z.q/block.scale,2.4)-z.diff);
    const value=z.value+z.w*(z.r??0);
    const edge=links.get(z.k);
    edge.rhs=(edge.rhs??0)+(z.a===edge.a?value:-value);
    base[z.a]+=value;base[z.b]-=value;
    baseQ[z.a]+=z.value;baseQ[z.b]-=z.value;
  }
  const results=new Map();
  const refs=curveDelta?[...ids.keys()]:null;
  for(const k of requested){
    const edge=links.get(k)??{n:0,w:0,q:0};
    const changes=new Map();
    b.set(base);qb.set(baseQ);
    // Recompute the lap-time spread too, so no scale factor is learned
    // from the very comparison we seek to hold out.
    for(const block of blocks)if(block.keys.has(k)){
      const scale=seasonScale(block.obs,k);
      for(const z of block.obs){
        const q=z.k===k||z.q==null?0:z.w*(clamp(.78*z.q/scale,2.4)-z.diff);
        const delta=q-z.value, diff=delta-(z.k===k?z.w*(z.r??0):0);
        const p=links.get(z.k);
        changes.set(z.k,(changes.get(z.k)??0)+(z.a===p.a?diff:-diff));
        b[z.a]+=diff;b[z.b]-=diff;
        qb[z.a]+=delta;qb[z.b]-=delta;
      }
    }
    // Optional 3.0 correction for coefficients trained without this pair.
    // Only the RHS changes. Reuse the same matrix and exact link deletion.
    const offset=curveDelta?.(k);
    if(offset)for(const block of blocks)for(const z of block.obs){
      if(z.k===k)continue;
      const d=z.w*(offset(block.year,refs[z.b])-offset(block.year,refs[z.a]));
      const q=z.q==null?0:d,delta=q+(z.r==null?0:d);
      const p=links.get(z.k);
      changes.set(z.k,(changes.get(z.k)??0)+(z.a===p.a?delta:-delta));
      b[z.a]+=delta;b[z.b]-=delta;qb[z.a]+=q;qb[z.b]-=q;
    }
    const names=k.split('/'),out=new Map();
    for(const ref of names){
      const i=ids.get(ref),j=ids.get(names[0]===ref?names[1]:names[0]);
      // Add the shift back at the TARGET year, preserving nulls.
      const shift=(levels?.get(y)?.get(ref)??0)+(offset?.(y,ref)??0);
      const level=v=>v==null?null:v+shift;
      const otherLevel=level(both(i,j,edge.w,b)),otherQ=level(qual(i,j,edge.q,qb));
      const peers=(neighbours.get(i)||[]).filter(x=>x.k!==k).sort((a,b)=>b.w-a.w||a.ref.localeCompare(b.ref,'en'));
      const support27=!peers.length?null:[peers[0].ref,peers.length,Math.round(100*peers[0].w/peers.reduce((v,p)=>v+p.w,0))];
      // Test each of this driver's OTHER links after dropping the target pair.
      // Keep the remaining spread and the experience curve fixed. A second
      // rank-one deletion removes the entire link from both matrix and RHS.
      if(peers.length>1&&otherLevel!=null){
        const ri=both.row(i),rj=edge.w?both.row(j):null;
        const alpha=edge.w?edge.w/(1-edge.w*(ri[i]+rj[j]-2*ri[j])):0;
        const xi=otherLevel-shift;
        let worst=0,who=null;
        for(const peer of peers){
          const p=links.get(peer.k),h=ids.get(peer.ref),rh=both.row(h);
          let xh=0;
          for(let l=0;l<size;l++)xh+=rh[l]*b[l];
          if(edge.w)xh+=edge.w*(rh[i]-rh[j])*(xi-(both(j,i,edge.w,b)??0));
          // If j has no other link, its regularized residual level is zero.
          const di=edge.w?ri[i]-ri[j]:0,dh=edge.w?rh[i]-rh[j]:0;
          const c=ri[i]-ri[h]+alpha*di*(di-dh);
          const v=ri[i]+rh[h]-2*ri[h]+alpha*(di-dh)**2;
          const u=(p.rhs+(changes.get(peer.k)??0))*(i===p.a?1:-1);
          const delta=c*(p.w*(xi-xh)-u)/(1-p.w*v);
          if(Math.abs(delta)>Math.abs(worst)){worst=delta;who=peer.ref;}
        }
        if(who)support27.push(who,Math.round(1000*worst)/1000);
      }
      out.set(ref,{otherLevel,otherQ,support27,otherN:i==null?0:Math.max(0,Math.round(n[i]-edge.n))});
    }
    results.set(k,out);
  }
  return results;
}

// The baseline switch is only used by research26/peers.mjs.
export function independentPeers(ctx,{career=true,limit=Infinity,future=1}={}){
  const seasons=new Map(),wanted=new Map(),byYear=new Map();
  for(const e of ctx.all){
    e.otherLevel=e.otherQ=e.peerGap=null;
    e.support27=null;e.otherN=0;e.peerEstimates=null;
    if(e.indy)continue;
    if(!byYear.has(e.year))byYear.set(e.year,[]);
    byYear.get(e.year).push(e);
  }
  for(const g of ctx.events){
    if(g.era==='Indy')continue;
    if(!seasons.has(g.year)){seasons.set(g.year,[]);wanted.set(g.year,new Set());}
    for(const [a,b,gap,weight] of g.pairs){
      const k=key(a.ref,b.ref);
      wanted.get(g.year).add(k);
      const comparable=a.finish&&b.finish&&
        !a.excluded23&&!b.excluded23&&!a.duelBlocked&&!b.duelBlocked;
      const r=comparable?clamp(a.rField-b.rField,2.7):null;
      if(gap!=null||r!=null)seasons.get(g.year).push({a:a.ref,b:b.ref,k,r,q:gap,weight});
    }
  }
  const levels=career?experienceByYear(byYear):null;
  for(const [y,rows] of byYear){
    const results=fitYear(y,seasons,wanted.get(y),levels,limit,future);
    for(const e of rows){
      if(!e.peers.length)continue;
      if(e.peers.length>1)e.peerEstimates=new Map();
      for(const mate of e.peers){
        const info=results.get(key(e.ref,mate.ref))?.get(e.ref);
        if(!info)continue;
        if(mate===e.peers[0])Object.assign(e,info);
        if(e.peerEstimates)e.peerEstimates.set(mate.ref,info);
      }
      if(e.peers.length===1)e.peerGap=e.qopp.find(([o])=>o===e.peers[0])?.[1]??null;
    }
  }
  return ctx;
}
export function otherThan(e,opponentRef,field='otherLevel'){
  if(e.peerEstimates)return e.peerEstimates.get(opponentRef)?.[field]??null;
  if(e.peers?.length===1&&e.peers[0].ref!==opponentRef)return null;
  return e[field]??null;
}

const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const comparable=(a,b)=>a.finish&&b.finish&&!a.duelBlocked&&!b.duelBlocked&&!a.excluded23&&!b.excluded23&&!a.duelFiltered&&!b.duelFiltered;
const matchCache=new WeakMap();
function description(rows){
  const races=rows.filter(([a,b])=>comparable(a,b));
  const q=rows.map(([a])=>a.peerGap).filter(Number.isFinite);
  const ahead=races.filter(([a,b])=>a.pos<b.pos).length;
  const delta=median(q);
  const pace=q.length?'Kwalificatie over '+q.length+' duels (mediaan) '+(Math.abs(delta)<.005?'gelijk':Math.abs(delta).toFixed(2).replace('.',',')+'% '+(delta>0?'sneller':'langzamer')):'Geen tijdsduel';
  return (races.length?ahead+' van '+races.length+' raceduels gewonnen':'Geen vergelijkbare finish')+'. '+pace;
}
function matchRows(model){
  if(matchCache.has(model))return matchCache.get(model);
  const pool=model.entries.filter(x=>!x.indy&&!x.shared);
  const races=new Map();
  for(const x of pool){
    const id=[x.year,x.round,x.entrant??x.team].join('/');
    if(!races.has(id))races.set(id,[]);
    races.get(id).push(x);
  }
  const matches=[];
  for(const rows of races.values()){
    if(rows.length!==2||rows[0].ref===rows[1].ref)continue;
    const [a,b]=rows;
    if(!comparable(a,b)&&!Number.isFinite(a.peerGap))continue;
    matches.push([a,b],[b,a]);
  }
  matchCache.set(model,matches);
  return matches;
}
export function peerPanel(model,ref,year){
  const matches=matchRows(model);
  const chosen=matches.filter(([e])=>e.ref===ref&&e.year===year);
  if(!chosen.length)return '';
  const names=new Map((model.drivers||[]).map(d=>[d.ref,d.name]));
  const name=x=>esc(names.get(x)??x);
  const teams=new Set(chosen.map(([e])=>e.entrant??e.team));
  const mates=[...new Set(chosen.map(([,e])=>e.ref))];
  const timeline=matches.filter(([a,b])=>a.ref===ref&&teams.has(a.entrant??a.team)&&!mates.includes(b.ref));
  const summary=mates.map(m=>{
    const selected=chosen.filter(([,b])=>b.ref===m);
    const counter=selected[0][1];
    const external=matches.filter(([a,b])=>a.ref===m&&b.ref!==ref&&Math.abs(a.year-year)<=9);
    const periods=[-1,1].map(sign=>{
      const part=external.filter(([a])=>Math.sign(a.year-year)===sign);
      if(!part.length)return '';
      const rivals=[...new Set(part.map(([,b])=>b.ref))];
      return '<p><b>'+name(m)+(sign<0?' vóór ':' na ')+year+'</b> tegen '+rivals.map(name).join(', ')+'. '+description(part)+'.</p>';
    }).join('');
    return '<p><b>'+name(ref)+' tegenover '+name(m)+' in '+year+'</b><br>'+description(selected)+'.</p>'+
      (periods||'<p>Er zijn geen andere bruikbare tweemansduels voor deze teamgenoot in omliggende jaren.</p>')+
      (counter.otherLevel==null?'<p>Er ontbreekt een onafhankelijke niveauschatting voor '+name(m)+'.</p>':'');
  }).join('');
  const others=[...new Set(timeline.map(([,b])=>b.ref))].map(m=>{
    const stints=timeline.filter(([,b])=>b.ref===m);
    const ys=[...new Set(stints.map(([a])=>a.year))].sort();
    const span=ys.length===1?ys[0]:ys.length===ys.at(-1)-ys[0]+1?ys[0]+'–'+ys.at(-1):ys.join(', ');
    return '<p><b>'+name(m)+' · '+span+'</b><br>'+description(stints)+'.</p>';
  }).join('');
  return '<details class="fold"><summary>Hoe sterk was de teamgenoot?</summary>'+
    summary+'<p>Voor het niveau van de teamgenoot laten we alle onderlinge duels weg, ook in andere seizoenen. We wegen de omliggende negen jaar aan beide kanten mee. Nabije jaren tellen zwaarder. We houden ook rekening met de ervaring die de teamgenoot toen had en met een eventuele terugkeer na een pauze.</p>'+
    (others?'<details class="fold"><summary>'+name(ref)+' tegen andere teamgenoten bij '+esc([...teams].join(' en '))+'</summary>'+others+'</details>':'')+
    '<p>Alleen vergelijkbare finishes en geldige tijden uit dezelfde kwalificatiesessies. Per weekend telt één onderling verschil. Het percentage is het mediane tijdverschil. In het overzicht met andere teamgenoten geldt het verschil steeds voor '+name(ref)+'. Een ander seizoen kan een andere auto betekenen.</p></details>';
}

