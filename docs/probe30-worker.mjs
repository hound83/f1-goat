import {probe} from './probe30.mjs?v=30';
async function read(path){
 const r=await fetch(new URL(path,import.meta.url));
 if(!r.ok)throw Error('Archief niet bereikbaar');
 const b=await r.arrayBuffer();
 return new Uint8Array(b)[0]===31?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(b));
}
self.onmessage=async({data:spec})=>{
 try{
  const [archive,incidents,context24,facts25,measurements25,fit]=await Promise.all(
   ['archive-27.json.gz','incidenten.json','context-27.json.gz','feiten27.json','meting-25.json.gz','fit-27.json.gz'].map(read));
  const result=probe({...archive,version28:true,incidents,context24,facts25,measurements25,fit},spec);
  self.postMessage({result});
 }catch(e){self.postMessage({error:e.message})}
};
