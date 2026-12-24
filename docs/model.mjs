import {status28} from './starts28.mjs?v=28';
import {qualGap28} from './qual28.mjs?v=28';
import {applyPace27} from './pace27.mjs?v=27';
import {entrant27,chassis27} from './entrants27.mjs?v=27';
// F1 GOAT 2.6. Selection precedes all fitted comparisons.
import {predict,unpackFit,packFit} from './fit.mjs?v=27';
import {register25,select25} from './selection25.mjs?v=27';
import {independentPeers,otherThan} from './peers23.mjs?v=27';
import {qualifyingBaseline} from './performance23.mjs?v=27';
import {attach25,summary25,paceScales25,duel25} from './performance25.mjs?v=28';
import {seasonal25,indexScore,grades25} from './calibration26.mjs?v=27';
import {centre26,raceWidth,adjustSparse26} from './centre26.mjs?v=27';
export {indexScore};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const cap = (x, a) => clamp(x, -a, a);
const sum = xs => xs.reduce((a,b) => a+b, 0);
const avg = xs => xs.length ? sum(xs) / xs.length : null;
const median = xs => {
  const b = [...xs].sort((a,b)=>a-b), n = b.length;
  return n ? (b[(n-1)>>1] + b[n>>1]) / 2 : null;
};
function group(xs, key) {
  const result = new Map();
  for(const x of xs) {
    const k = key(x);
    if(!result.has(k)) result.set(k, []);
    result.get(k).push(x);
  }
  return result;
}
const logRank = (rank,n) => Math.log((n+.5-clamp(rank,1,n)) / (clamp(rank,1,n)-.5));
function seconds(s) {
  if(!s) return null;
  const t = String(s).split(':').reduce((n,x)=>60*n+Number(x), 0);
  return t>0 && Number.isFinite(t) ? t : null;
}
function gap(a,b) {
  for (let k=2;k>=0;k--) {
    if(a.lostStage25!==b.lostStage25 && k+1>=Math.min(a.lostStage25??4,b.lostStage25??4))continue;
    const x=a.times[k], y=b.times[k];
    if(x && y && Math.max(x,y)/Math.min(x,y) < 1.3) return 200*(y-x)/(x+y);
  }
  return null;
}
// Gauss-Legendre on (0,1). Conditional on the reference driver's exponential
// arrival time the probabilities of beating each rival are independent.
const quad = [
  [.009219683,.023587668],[.047941372,.053469663],[.115048663,.080039164],
  [.206341023,.101583713],[.316084251,.116746268],[.437383296,.124573523]
].flatMap(([u,w])=>[[Math.log(u),w],[Math.log(1-u),w]]);
const points23=[25,18,15,12,10,8,6,4,2,1];
const scale = y => y<1961?[]:y<=1990?[9,6,4,3,2,1]:y<=2002?[10,6,4,3,2,1]:
  y<=2009?[10,8,6,5,4,3,2,1]:[25,18,15,12,10,8,6,4,2,1];
// First draw the winning team, then its winning car. Conditional on the
// winner, finish order among remaining cars follows ordinary Plackett–Luce.
export function firstChances(strengths,teams,year) {
  const members=group(strengths.map((_,i)=>i),i=>teams[i]);
  const b=year<1982?2:1.55, out=Array(strengths.length);
  let total=0;
  for(const ids of members.values()){
    const team=sum(ids.map(i=>strengths[i]))**1.35;
    const denom=sum(ids.map(i=>strengths[i]**b));
    total+=team;
    for(const i of ids)out[i]=team*(strengths[i]**b)/denom;
  }
  return out.map(x=>x/total);
}
function distribution(strength, rivals, chances, rank, year) {
  const win=chances[0],n=rivals.length;
  // Expected place conditional on someone else winning. The winning
  // opponent is already ahead, all remaining opponents race for P2.
  let expected=1;
  for(let i=0;i<n;i++){
    const p=rivals[i]/(strength+rivals[i]);
    expected+=chances[i+1]+(1-win-chances[i+1])*p;
  }
  if(!rank) return {win,expected,points:null,modern:null};
  const points=scale(year);
  const a=new Float64Array(n+1),c=new Float64Array(n+1),prob=new Float64Array(n+1);
  prob[0]=win;
  // A is the ordinary count distribution of faster rivals. C is its
  // mixture with exactly one rival (the winner) excluded. Updating both
  // polynomials together avoids repeating the quadrature for each winner.
  for(const [logu,w] of quad) {
    a.fill(0);c.fill(0);a[0]=1;
    for(let i=0;i<n;i++){
      const p=Math.exp(logu*rivals[i]/strength);
      for(let j=i+1;j>0;j--){
        c[j]=c[j]*p+c[j-1]*(1-p)+chances[i+1]*a[j];
        a[j]=a[j]*p+a[j-1]*(1-p);
      }
      c[0]=c[0]*p+chances[i+1]*a[0];a[0]*=p;
    }
    for(let j=0;j<n;j++)prob[j+1]+=w*c[j];
  }
  let expectedPoints=0,modern=0;
  for(let i=0;i<prob.length;i++){
    modern+=prob[i]*(points23[i]||0);
    expectedPoints+=prob[i]*(points[i]||0);
  }
  return {win,expected,modern,points:points.length?expectedPoints:null};
}

export function prepare(data,incidents,options={}) {
  const active=!!data.version28;
  const names=new Map(data.drivers.map(d=>[d.name,d.ref]));
  const facts=register25(data);
  const events=[], all=[], diffs=new Map();
  for(const [year,round,name,,,raw] of data.races) {
    const indy=name==='Indianapolis 500', era=indy?'Indy':year;
    const rows=raw.map((r,idx)=>{
      const [driver,team,number,,status]=r;
      const ref=names.get(driver);
      if(!ref) throw new Error('Onbekende coureur '+driver);
      const entry28=active&&options.start28!==false?status28(year,round,ref,r):null;
      const tookPart28=!!(entry28&&r[5]>0);
      const start=entry28?['withdrawn','excluded'].includes(entry28):status!=null&&!['W','E','F'].includes(status);
      const pos=+status>0 ? +status : null;
      const finish=!!(pos && r[11]?.[0]>=2);
      return {entry28,tookPart28,useFinish28:active&&(options.finish28??true),ref,year,round,idx,name:driver,team,number,status,start,finish,pos,indy,
        entrant:entrant27(year,round,team,ref),chassis:chassis27(year,round,team,ref),
        r,times:r.slice(7,10).map(seconds),qopp:[],era};
    });
    const packet=data.context24?.[year+'-'+round];
    select25(rows,facts,packet,incidents);
    const laps25=data.measurements25?.[year+':'+round];
    const carKey=e=>e.team+'/'+(e.number??('row'+e.idx));
    const cars=group(rows.filter(e=>e.start),carKey), repeats=group(rows.filter(e=>e.start),e=>e.ref);
    // Each car reaching the flag contributes one opponent, even on a shared drive.
    // Finish status alone cannot override exclusions (e.g. BAR Melbourne 2005).
    for(const e of rows) {
      const same=cars.get(carKey(e))||[];
      e.shared=e.start&&(same.length>1||repeats.get(e.ref)?.length>1);
      const crew=same.filter(x=>x.pos===e.pos);
      const reached=e.pos&&/^(Finished|\+\d+ Laps?)$/.test(e.r[14]);
      const numberCollision=rows.some(x=>x!==e&&x.number===e.number&&(x.team!==e.team||!x.start));
      if(reached&&!e.shared&&numberCollision&&!e.excluded23)e.finish=true;
      e.carFinish=e.finish||!!(reached&&crew.length>1);
      if(e.shared)e.finish=false;
      if(e.shared||e.finish){e.incidentApplied=false;e.spinApplied=false;}
    }
    const finishCars=[...group(rows.filter(e=>e.carFinish),e=>e.pos+'/'+carKey(e)).values()];
    for(const e of rows)e.fieldSize=finishCars.length;
    const nq=Math.max(2,...rows.map(e=>Number(e.r[6])||0));
    const starters=rows.filter(e=>e.start).length;
    for(const e of rows) {
      const r=e.r;

      e.qField=!e.ignoreQRank&&r[6]>0&&e.times.some(Boolean) ? logRank(+r[6],nq) : null;
      // Sparse archive only. Never count proxies as proper qualifying duels.
      e.proxy=null;
      if(e.qField==null&&!e.shared&&!e.ignoreQRank){
        if(r[6]>0) e.proxy=.26*logRank(r[6],nq);
        else if(year<1982&&e.start&&r[3]>0) e.proxy=.14*logRank(r[3],starters);
        else if(e.status==='F') e.proxy=-.4;
      }
      e.rField=e.finish?logRank(1+finishCars.filter(c=>c[0].pos<e.pos).length,finishCars.length):null;
    }
    if(!diffs.has(era))diffs.set(era,[]);
    const teams=group(rows,e=>e.entrant),pairs=[];
    for(const mates of teams.values()){
      for(let i=0;i<mates.length;i++) for(let j=i+1;j<mates.length;j++) {
        const a=mates[i],b=mates[j];
        if(a.shared||b.shared||a.ref===b.ref)continue;
        const initial=gap(a,b);
        const q=active&&options.qual28!==false?qualGap28(a,b,initial):initial;
        if(q!=null) {
          diffs.get(era).push(Math.abs(q));
          a.qopp.push([b,q]); b.qopp.push([a,-q]);
        }
        pairs.push([a,b,q,1/(mates.length-1)]);
      }
    }
    // Robust comparison of the two published, filtered stint lengths.
    for(const key of [12,13]) {
      const valid=rows.filter(e=>!e.paceBlocked25&&Number.isFinite(e.r[key]?.[3]));
      if(valid.length<6)continue;
      const gains=valid.map(e=>e.r[key][3]),center=median(gains);
      const sd=Math.max(.35,1.4826*median(gains.map(g=>Math.abs(g-center))));
      for(const e of valid)e['p'+key]=cap((e.r[key][3]-center)/sd,3);
    }
    for(const e of rows){
      e.lap25=laps25?.[e.ref]??null;
      if(laps25)e.p12=e.p13=e.lap25?.[0]??null;
      e.pField=!e.paceBlocked25&&e.p12!=null&&e.p13!=null?(e.p12+e.p13)/2:null;
    }
    applyPace27(rows,year,round);
    events.push({year,round,era,rows,teams,pairs,finishCars,track:data.races[events.length][4]});
    all.push(...rows);
  }
  const scales=new Map();
  for(const [era,xs] of diffs) scales.set(era,Math.max(.15,median(xs)||.6));
  const edges=[];
  for(const g of events){
    const scale=scales.get(g.era);
    for(const [a,b,q,w] of g.pairs) {
      if(q!=null) edges.push([a,b,cap(.78*q/scale,2.4),w]);
      if(a.finish&&b.finish&&!a.duelBlocked&&!b.duelBlocked)edges.push([a,b,cap(a.rField-b.rField,2.7),w]);
    }
    for(const e of g.rows) {
      const mates=g.teams.get(e.entrant).filter(t=>t!==e&&!t.shared&&!e.shared);
      e.peers=mates;
      const rivals=mates.filter(t=>e.finish&&t.finish).sort((a,b)=>a.pos-b.pos);
      e.teammate=(rivals[0]||e.qopp[0]?.[0]||mates[0])?.ref??null;
      e.duel=rivals.length ? +(e.pos<rivals[0].pos) : null;
      e.hasQ=e.qopp.length>0;
    }
  }

  return {events,all,scales,edges};
}

function controlMetric(e, laps, field) {
  const loop=e.r[10];
  if(!loop || loop.length<Math.max(14,laps*.45) || field<6 || !e.start)return null;
  let net=0, n=0;
  // Disjoint four-lap windows; the start and the classification are left out.
  for(let i=3;i+4<Math.min(loop.length-1,laps-1);i+=4) {
    if(!(loop[i]>0 && loop[i+4]>0))continue;
    const gain=cap(loop[i]-loop[i+4],2);
    // Holding position well above the car's expectation scores better than
    // doing so behind it. This proxy cannot identify close fights or pit stops.
    net+=gain+.55*cap((e.car-loop[i])/Math.max(4,field/3),1.5);
    n++;
  }
  return n>=3?net/(n+3):null;
}
function evaluate(ctx) {
  const {events}=ctx,medians=paceScales25(ctx);
  for(const g of events) {
    const finishers=g.finishCars.map(crew=>({crew,pos:crew[0].pos,oppSpeed:avg(crew.map(x=>x.oppSpeed))}));
    const field=g.rows.filter(e=>e.start).length;
    const laps=Math.max(...g.rows.map(e=>e.r[5]||0));
    const scale=g.scale;
    const actual=firstChances(finishers.map(x=>x.oppSpeed),finishers.map(x=>x.crew[0].entrant),g.year);
    const teamProbs=new Map();
    finishers.forEach((car,i)=>{
      const key=car.crew[0].entrant;
      teamProbs.set(key,(teamProbs.get(key)||0)+actual[i]);
    });
    const center=avg(g.rows.filter(x=>x.start).map(x=>x.power))||0;
    for(const e of g.rows) {
      const rest=finishers.filter(x=>!x.crew.includes(e));
      const rank=e.finish?1+rest.filter(x=>x.pos<e.pos).length:null;
      const strengths=rest.map(x=>x.oppSpeed),teams=[e.entrant,...rest.map(x=>x.crew[0].entrant)];
      const chance=s=>firstChances([s,...strengths],teams,e.year);
      const est=distribution(e.speed,strengths,chance(e.speed),rank,e.year);
      const team=finishers.filter(x=>x.crew[0].entrant===e.entrant);
      e.teamWin=teamProbs.get(e.entrant)??0;
      e.win75=chance(e.good)[0];e.win90=chance(e.top)[0];
      e.winPair=e.finish&&team.length===2&&team.every(x=>x.crew.length===1&&!x.crew[0].shared)?
        firstChances([e.speed,...rest.map((x,i)=>teams[i+1]===e.entrant?e.speed:x.oppSpeed)],teams,e.year)[0]:null;
      e.finishRank=rank;
      e.expectedPoints=est.points;
      e.car=est.expected; e.win=est.win;
      const peers=e.peers.filter(x=>x.finish&&e.finish&&!x.duelBlocked&&!e.duelBlocked);
      const dr=duel25(e,peers,medians.get(e.year));
      e.duelFiltered=e.duel!=null&&dr==null;
      e.duel23=dr;
      if(e.peers.length===1){
        const mate=e.peers[0];
        e.support27mate=mate.support27;
        e.mateChassis=mate.chassis;
      }
      const dq=avg(e.qopp.map(([o,q])=>2.4*Math.tanh(.78*q/(scale*2.4))+(otherThan(o,e.ref,'otherQ')??0)));
      const duelShare=e.qualNote&&!e.ignoreQRank ? .45 : .76;
      e.q0=dq==null?(e.qField==null?e.proxy:.45*(e.qField-e.qCar)):
        duelShare*dq+(1-duelShare)*(e.qField==null?dq:e.qField-e.qCar);
      e.baseRace=e.r0=null;
      const carSignal=(e.power-center)/1.55;
      e.p0=e.pField==null||!e.finish||e.excluded23?null:e.pField-.6*carSignal;
      e.c0=e.excluded23||!e.finish?null:controlMetric(e,laps,field);
      if(rank!=null&&!e.excluded23){
        // External order excludes the teammate. The replacement uses the
        // teammate estimate with this entire pairing removed.
        const others=rest.filter(x=>x.crew[0].entrant!==e.entrant);
        const external=others.map(x=>x.oppSpeed);
        const ref=distribution(e.speed,external,
          firstChances([e.speed,...external],[e.entrant,...others.map(a=>a.crew[0].entrant)],g.year),null,g.year);
        const achieved=1+others.filter(x=>x.pos<e.pos).length;
        const actualRank=logRank(achieved,external.length+1);
        const expectedRank=logRank(ref.expected,external.length+1);
        e.field23=cap(.36*actualRank+.62*(actualRank-expectedRank),2.65);
        const prior=rest.map(x=>{
          const mate=x.crew[0];
          if(mate.entrant!==e.entrant||x.crew.length!==1)return x.oppSpeed;
          return mate.speed*Math.exp(1.55*cap(otherThan(mate,e.ref)??0,1.8));
        });
        const adj=firstChances([e.speed,...prior],teams,g.year);
        e.expected23=distribution(e.speed,prior,adj,rank,g.year).modern;
        e.points23=points23[e.pos-1]??0;
        if(peers.length===1&&team.length===2&&otherThan(peers[0],e.ref)!=null){
          const j=rest.findIndex(x=>x.crew.includes(peers[0]));
          if(j>=0){
            const powers=[e.speed,...prior], k=j+1;
            [powers[0],powers[k]]=[powers[k],powers[0]];
            [adj[0],adj[k]]=[adj[k],adj[0]];
            e.mateExpected23=distribution(powers[0],powers.slice(1),adj,rank,g.year).modern;
          }
        }
        e.r0=e.field23;
      }
      e.neutral=[e.r0,e.q0].every(x=>x==null);
    }
  }
}
const channels=[['r0','race'],['q0','quali'],['p0','pace'],['c0','control']];
function calibrate(groups, forYear, reference,seasonScale) {
  // A separate reference distribution for a race score and a season score.
  for(const [k,part] of channels) {
    const stats=new Map(), baseline=k==='r0'?'baseRace':k;
    for(const [yr,rows] of groups) {
      const xs=rows.filter(o=>o[baseline]!=null&&(!forYear || yr==='Indy'||o.counts[baseline]>=3));
      stats.set(yr,[xs.length,sum(xs.map(o=>o[baseline])),sum(xs.map(o=>o[baseline]*o[baseline]))]);
    }
    let rms=0, count=0;
    // Preserve local qualifying calibration. For race results, all finishers form the benchmark.
    const pool=forYear&&k==='r0'&&seasonScale!=='local';
    if(pool){
      for(const [yr,rows] of groups){
        if(yr==='Indy')continue;
        const {center,sd}=reference.get(yr+'/'+k);
        for(const row of rows)if(row[baseline]!=null&&row.counts[baseline]>=3) {
          rms+=((row[baseline]-center)/sd)**2; count++;
        }
      }
    }
    for(const [yr,rows] of groups) {
      let n=0,s=0,ss=0;
      for(const [y,vals] of stats) {
        if(y!==yr && !(Math.abs(y-yr)<=3))continue;
        n+=vals[0]; s+=vals[1]; ss+=vals[2];
      }
      let center=n>5?s/n:0, sd=n>5?Math.max(.09,Math.sqrt(Math.max(0,ss/n-center*center))):1;
      const key=yr+'/'+k;
      if(!forYear)reference.set(key,{center,sd});
      if(pool&&yr!=='Indy'&&count>0) {
        const base=reference.get(key);
        center=base.center;
        const sharedScale=base.sd*Math.max(.09,Math.sqrt(rms/count));
        sd=seasonScale==='pooled'?sharedScale:(sharedScale+sd)/2;
      }
      for(const o of rows) {
        const sample=forYear ? o.counts[k] : 1;
        const z=o[k]==null?null:(o[k]-center)/sd;
        if(forYear&&(part==='race'||part==='quali'))o[part+'Scale']=[center,sd];
        o[part]=forYear?seasonal25(z,sample,part):indexScore(z);
      }
    }
  }
}
function seasonRows(all,events,options){
  const calendar=group(events,g=>g.era);
  const years=[];
  for(const rows of group(all,e=>e.ref+'/'+e.year+'/'+e.indy).values()) {
    const {ref,year,era,indy}=rows[0],calendarN=indy?1:calendar.get(era).length;
    const unique=test=>new Set(rows.filter(test).map(e=>e.round)).size;
    const starts=unique(e=>e.start),wins=unique(e=>e.pos===1);
    const nRace=unique(e=>e.terms24!=null),nQuali=unique(e=>e.hasQ),nPace=unique(e=>e.p0!=null);
    const nControl=unique(e=>e.c0!=null),duels=unique(e=>e.duel23!=null&&e.duelMode25!=='partial'&&e.duel!=null),duelWins=unique(e=>e.duel23!=null&&e.duelMode25!=='partial'&&e.duel===1);
    const valid=!indy&&3*starts>=2*calendarN&&nRace>=3&&nQuali>=3;
    const o={ref,year,era,indy,starts,wins,nRace,nQuali,nPace,nControl,duels,duelWins,valid,
      validModern:valid&&year>=1982,calendar:calendarN,
      car:avg(rows.filter(e=>e.start).map(e=>e.car)),
      carRank:avg(rows.filter(e=>e.start).map(e=>e.carRank)),counts:{},
      neutral:rows.every(e=>e.neutral)};
    o.util=summary25(rows);
    o.partialDuels26=unique(e=>e.partial26!=null);
    o.sparse26=unique(e=>e.sparse26);
    o.faults25=unique(e=>e.incidentApplied);
    const rounds=[...group(rows,e=>e.round).values()];
    for(const [k] of [...channels,['baseRace']]) {
      const samples=rounds.map(g=>avg(g.map(e=>e[k]).filter(x=>x!=null))).filter(x=>x!=null);
      o[k]=centre26(samples,(k==='r0'||k==='baseRace')?(options.raceWidth??raceWidth):Infinity);o.counts[k]=samples.length;
    }
    if(!indy&&o.starts)o.weekends=rounds.map(g=>[g[0].round,
      ...['r0','q0'].map(k=>avg(g.filter(e=>e[k]!=null).map(e=>e[k]))),g.some(e=>e.incidentApplied)]);
    years.push(o);
  }
  return years;
}
const expose = e => {
  const {ref,year,round,idx,name,team,number,status,start,finish,pos,indy,shared,fieldSize,finishRank,incident,incidentApplied,
    spinApplied,teammate,duel,hasQ,car,win,carRank,carN,weak,neutral,race,quali,pace,control,score,modern}=e;
  return {ref,year,round,idx,name,team,number,status,start,finish,pos,indy,shared,fieldSize,finishRank,incident,incidentApplied,
    power:e.power,drive30:e.drive30,peerForm30:e.peerForm30,otherQN:e.otherQN,
    spinApplied,teammate,duel,duelFiltered:e.duelFiltered,otherLevel:e.otherLevel,otherQ:e.otherQ,otherN:e.otherN,peerGap:e.peerGap,excluded23:e.excluded23,duelBlocked:e.duelBlocked,expected23:e.expected23,mateExpected23:e.mateExpected23,points23:e.points23,hasQ,entrant:e.entrant,chassis:e.chassis,mateChassis:e.mateChassis,support27mate:e.support27mate,coverage27:e.coverage27,strategic27:e.strategic27,qualNote:e.qualNote,qualSource:e.qualSource,levelDelta:e.levelDelta,
    entry28:e.entry28??undefined,tookPart28:e.tookPart28||undefined,qual28:e.qual28,finish28:e.finish28,partial26:e.partial26??null,gap26:e.partial26?.gap??(e.duelMode25==='tempo'?e.lap25?.[1]??null:null),sparse26:!!e.sparse26,
    reason25:e.reason25,source25:e.source25,second27:e.second27,duelMode25:e.duelMode25,pre25:e.pre25,contact25:e.contact25,
    terms24:e.terms24,recovery24:e.recovery24,start24:e.start24,control24:e.control24,win75:e.win75,win90:e.win90,winPair:e.winPair,teamWin:e.teamWin,expectedPoints:e.expectedPoints,qualProxy:e.proxy!=null,car,win,carRank,carN,weak,neutral,race,quali,pace,control,score,modern};
};
export function compute(data, incidents=true, options={}) {
  const {seasonScale='partial'}=options;
  const ctx=prepare(data,incidents,options);
  // The separate car control uses the validated original inputs, including when rebuilding offline.
  unpackFit(ctx,data.fit??packFit(predict(data.version28?prepare({...data,version28:false},true):ctx)));
  (options.peersFn??independentPeers)(ctx,{career:options.career??true,limit:options.limit??30,...options.peerOptions});
  qualifyingBaseline(ctx);
  evaluate(ctx);
  attach25(ctx,data.context24);
  if(options.sparse!==false)adjustSparse26(ctx.all);
  if(options.driveFn)options.driveFn(ctx,data.context24,options);
  const years=seasonRows(ctx.all,ctx.events,options);
  const reference=new Map();
  calibrate(group(ctx.all,o=>o.era),false,reference);
  calibrate(group(years,o=>o.era),true,reference,seasonScale);
  grades25(ctx.all,false);
  grades25(years,true);
  for(const e of [...ctx.all,...years])e.modern=e.year>=1982?e.score:null;
  const ids=new Map(data.drivers.map((d,i)=>[d.ref,i]));
  const network=ctx.edges.filter(([a])=>!a.indy).map(([a,b,z,w])=>[ids.get(a.ref),ids.get(b.ref),a.year,z,w]);
  return {drivers:data.drivers.map(({ref,name})=>({ref,name})),network,entries:ctx.all.map(expose),seasons:years.map(({r0,q0,p0,c0,baseRace,counts,era,...rest})=>rest)};
}

