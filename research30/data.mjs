import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const file=k=>new URL('../docs/'+k,import.meta.url);
const read=k=>JSON.parse(readFileSync(file(k)));
const unzip=k=>JSON.parse(gunzipSync(readFileSync(file(k+'.json.gz'))));
export const inputs=()=>({version28:true,...unzip('archive-27'),incidents:read('incidenten.json'),facts25:read('feiten27.json'),measurements25:unzip('meting-25'),fit:unzip('fit-27'),context24:unzip('context-27')});
export function publish(name,data){
 const s=JSON.stringify(data),gz=name.endsWith('.gz');
 if(process.argv.includes('--check')){
   const ref=readFileSync(file(name));
   assert.ok((gz?gunzipSync(ref):ref).toString()===s,name+' differs');
 }else writeFileSync(file(name),gz?gzipSync(s,{level:9}):s);
}
