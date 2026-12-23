import {compute} from './model.mjs?v=23';
let data,fitPromise;
async function parameters(){
  const response=await fetch(new URL('./fit-23.json.gz',import.meta.url));
  if(!response.ok)throw Error('Geen vooraf berekende coëfficiënten');
  const buf=await response.arrayBuffer();
  if(new Uint8Array(buf)[0]!==31)return JSON.parse(new TextDecoder().decode(buf));
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
self.onmessage=async({data:message})=>{
  try{
    if(message.data)data=message.data;
    // The compressed estimate is only an acceleration. The fit remains
    // reproducible locally if this optional request fails.
    fitPromise??=parameters().catch(()=>null);
    data.fit=await fitPromise;
    const result=compute(data,message.incidents);
    self.postMessage({result,incidents:message.incidents});
  }catch(e){self.postMessage({error:e.message})}
};
