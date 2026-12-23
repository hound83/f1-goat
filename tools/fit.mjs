import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {prepare} from '../docs/model.mjs';
import {predict,packFit} from '../docs/fit.mjs';
const file=f=>new URL('../docs/'+f,import.meta.url);
const data=JSON.parse(gunzipSync(readFileSync(file('archive.json.gz'))));
const packed=packFit(predict(prepare(data,false)));
const path=file('fit-23.json.gz');
if(process.argv.includes('--check')){
 if(gunzipSync(readFileSync(path)).toString()!==JSON.stringify(packed))throw Error('Fit no longer matches data and model');
}else writeFileSync(path,gzipSync(JSON.stringify(packed),{level:9}));
console.log('Verified parameters for', data.races.length,'events');
