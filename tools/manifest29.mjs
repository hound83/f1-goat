// Run from a clean working copy (Node 24). The manifest never includes itself.
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join,relative} from 'node:path';
import assert from 'node:assert/strict';
const dir=fileURLToPath(new URL('../',import.meta.url));
const dest='research29/sha256.json';
function digest(name){
 const value=readFileSync(join(dir,name));
 return [value.length,createHash('sha256').update(value).digest('hex')];
}
function collect(path){
 return readdirSync(path,{withFileTypes:true}).filter(i=>!['.git','.DS_Store','__pycache__','node_modules'].includes(i.name)).flatMap(i=>{
  const x=join(path,i.name);
  return i.isDirectory()?collect(x):i.isFile()?[relative(dir,x).replaceAll('\\','/')]:[];
 });
}
if(process.argv.includes('--write')){
 const names=collect(dir).filter(n=>n!==dest).sort();
 writeFileSync(join(dir,dest),JSON.stringify(Object.fromEntries(names.map(k=>[k,digest(k)])),null,1)+'\n');
}
const records=JSON.parse(readFileSync(join(dir,dest)));
for(const [k,v] of Object.entries(records)){
 assert(!k.split('/').includes('..')&&!k.includes('\\')&&!k.startsWith('/')&&!k.includes(':'));
 assert(statSync(join(dir,k)).isFile());
 assert.deepEqual(digest(k),v,k);
}
console.log('Verified',Object.keys(records).length,'files with SHA-256.');

