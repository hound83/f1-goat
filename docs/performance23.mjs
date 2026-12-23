// Transparent race inputs. None of the season or driver IDs influence the scoring rules.
const mean=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:null;
const cap=(x,n)=>Math.max(-n,Math.min(n,x));
const group=(map,key,value)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(value)};

// Estimate the qualifying baseline from qualifying only, without the weekend under review.
export function qualifyingBaseline(ctx){
  const years=new Map();
  for(const g of ctx.events)for(const [team,drivers] of g.teams){
    const sample=drivers.filter(e=>e.qField!=null&&!e.shared).map(e=>cap(e.qField,3)-(e.otherQ??0));
    group(years,g.era+'/'+team,{drivers,r:g.round,q:mean(sample),n:sample.length});
  }
  for(const events of years.values())for(const row of events){
    let s=0,n=0;
    for(const other of events){
      if(row.r===other.r||other.q==null)continue;
      const weight=Math.min(1,other.n/2)*Math.exp(-Math.abs(row.r-other.r)/4);
      s+=other.q*weight;n+=weight;
    }
    for(const driver of row.drivers)driver.qCar=s/(n+.65);
  }
}

// Reversals must persist. Use two cars observed both before and after the
// crossing, ignoring retirements and short-lived pit cycles. Not an overtake log.
export function prepareExecution(ctx){
  const pools=new Map();
  for(const g of ctx.events){
    const rows=g.rows.filter(e=>!e.shared&&e.start&&!e.duelBlocked&&e.r[10]?.length>=14);
    if(rows.length<6)continue;
    g.changes=0;g.exposure=0;
    for(const e of rows){e.swing=0;e.opportunities=0}
    const laps=Array.from({length:Math.max(...rows.map(e=>e.r[10].length))},(_,j)=>{
      const map=new Map();for(const e of rows){const pos=e.r[10][j];if(pos>0)map.set(pos,e)}
      return map;
    });
    for(let i=3;i<laps.length-4;i++){
      const before=laps[i-1];
      for(const [pos,a] of before){
        const b=before.get(pos+1);if(!b)continue;
        const x=a.r[10],y=b.r[10];
        const diff=j=>x[j]>0&&y[j]>0?x[j]-y[j]:0;
        if(diff(i-2)>=0||!diff(i+3))continue;
        g.exposure++;b.opportunities++;
        if(diff(i)<=0||diff(i+1)<=0||diff(i+2)<=0||diff(i+3)<=0)continue;
        if(Math.abs(x[i]-pos)>2||Math.abs(y[i]-pos-1)>2)continue;
        const credit=1-.5*Math.tanh((b.oppSpeed-a.oppSpeed)/(b.oppSpeed+a.oppSpeed));
        b.swing+=credit;a.swing-=credit;g.changes++;
      }
    }
    group(pools,g.track,g);
  }
  for(const pool of pools.values())for(const g of pool){
    let changes=0,n=0;
    for(const h of pool)if(h!==g&&Math.abs(h.year-g.year)<=5){n+=h.exposure;changes+=h.changes}
    g.difficulty=cap(Math.sqrt(.01*(n+500)/(changes+5)),1.6);
  }
}
export function scoreExecution(e,g){
  if(e.duelBlocked||e.excluded23||!e.finish||e.p0==null)return null;
  const pace=cap(e.p0,2.4);
  const given=Math.max(0,(e.r[6]||0)-e.car);
  const moves=e.swing>0?Math.max(0,e.swing-given):e.swing;
  const traffic=moves&&e.opportunities!=null?cap(moves*g.difficulty/3,1.4):0;
  return cap(pace+.22*traffic,2.5);
}
export function combineSeason(rows,{potential=true,execution=true,duel=true}={}){
  const results=rows.filter(e=>e.field23!=null&&e.expected23!=null);
  const n=results.length;
  const pts=results.reduce((a,e)=>a+e.points23,0);
  const expected=results.reduce((a,e)=>a+e.expected23,0);
  const available=25*n-expected;
  const fraction=n&&available>1e-6?(pts-expected)/available:null;
  const s=potential&&n&&available>1e-6?Math.min(1,expected/(2*n))*available/(available+25):0;
  const utilization=fraction==null?null:cap(2.4*fraction,2.4);
  for(const e of rows){
    if(e.field23==null)continue;
    const field=e.field23;
    const partner=duel?(e.duel23??field):field;
    const executionTerm=execution?(e.execution23??field):field;
    const delta=e.points23-e.expected23;
    const head=25-e.expected23;
    const ws=potential&&head>0?Math.min(1,e.expected23/2)*head/(head+3):0;
    const individual=field+ws*(cap(2.4*delta/Math.max(.001,head),2.4)-field);
    const fixed=(30*field+15*partner+10*executionTerm)/75;
    e.r0=e.baseRace=fixed+20/75*individual;
    e.annual23=fixed+20/75*(field+s*(utilization-field));
    e.without23=fixed+20/75*field;
  }
  return {n,pts,expected,fraction,reliability:s,pace:results.filter(e=>e.execution23!=null).length,duels:results.filter(e=>e.duel23!=null).length};
}
export function redrawRace(weekends,draw){
  let base=0,total=0,n=0,actual=0,expected=0,field=0;
  for(const [round,r,,standalone,f,a,b] of weekends){
    const k=draw[round]||0;
    if(!k||r==null)continue;
    total+=k;base+=k*(standalone??r);
    if(f==null)continue;
    actual+=k*a;expected+=k*b;field+=k*f;n+=k;
  }
  if(!total)return null;
  const available=25*n-expected;
  if(n&&available>1e-6)base+=20/75*Math.min(1,expected/(2*n))*available/(available+25)*(n*cap(2.4*(actual-expected)/available,2.4)-field);
  return base/total;
}
