import {engine} from './sim30-engine.mjs?v=30';
let sim;
self.onmessage=({data:{archive,options}})=>{
  try{
    if(archive)sim=engine(archive);
    const ready=options.mode==='series'?sim.series(options,(team,year)=>self.postMessage({progress:team+' '+year})):sim.run(options);
    self.postMessage({ready});
  }catch(e){self.postMessage({error:e.message})}
};
