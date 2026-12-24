import {compute} from './model.mjs?v=26';
let data,inputs;
async function read(path){
  const response=await fetch(new URL(path,import.meta.url));
  if(!response.ok)throw Error('Gegevens voor 2.6 ontbreken: '+path);
  const bytes=await response.arrayBuffer();
  if(new Uint8Array(bytes)[0]!==31)return JSON.parse(new TextDecoder().decode(bytes));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
self.onmessage=async({data:message})=>{
  try{
    if(message.data)data=message.data;
    inputs??=Promise.all([read('./feiten26.json'),read('./meting-25.json.gz'),read('./fit-26.json.gz').catch(()=>null)]);
    [data.facts25,data.measurements25,data.fit]=await inputs;
    const result=compute(data,message.incidents);
    self.postMessage({result,incidents:message.incidents});
  }catch(e){self.postMessage({error:e.message})}
};
