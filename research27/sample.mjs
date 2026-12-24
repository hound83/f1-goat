import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {compute} from '../docs/model.mjs';

import {strongest} from '../docs/ranking.mjs';
const a='27';
const packed=n=>JSON.parse(gunzipSync(file(new URL('../docs/'+n+'.json.gz',import.meta.url))));
export const data={...packed('archive-27'),incidents:JSON.parse(file(new URL('../docs/incidenten.json',import.meta.url))),context24:packed('context-'+a),
  facts25:JSON.parse(file(new URL('../docs/feiten27.json',import.meta.url))),measurements25:packed('meting-25'),fit:packed('fit-'+a)};
export const baseline=compute(data),years=strongest(baseline,false,'seasons');
export const mean=a=>a.reduce((p,c)=>p+c,0)/a.length;
export const pct=(a,q)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*q)];
export const rd=(v,k=4)=>v==null?null:+v.toFixed(k);
export const print=a=>console.log(JSON.stringify(a));
