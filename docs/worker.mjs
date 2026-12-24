import {compute30 as compute} from './model30.mjs?v=30';
let data,inputs;
async function read(path){
  const response=await fetch(new URL(path,import.meta.url));
  if(!response.ok)throw Error('Gegevens voor 3.0 ontbreken bij '+path);
  const bytes=await response.arrayBuffer();
  if(new Uint8Array(bytes)[0]!==31)return JSON.parse(new TextDecoder().decode(bytes));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
self.onmessage=async({data:message})=>{
  try{
    if(message.data)data=message.data;
    inputs??=Promise.all([read('./feiten27.json'),read('./meting-25.json.gz'),read('./fit-27.json.gz').catch(()=>null)]);
    [data.facts25,data.measurements25,data.fit]=await inputs;
    data.version28=true;
    const result=compute(data,message.incidents);
    self.postMessage({result,incidents:message.incidents});
  }catch(e){self.postMessage({error:e.message})}
};
