import {compute30} from './model30.mjs?v=30';
import {strongest,combine,weights} from './ranking.mjs';
import {season29} from './scale30.mjs?v=30';
export function probe(data,{year,ref,peerOptions}){
 const model=compute30(data,true,{peerOptions});
 const row=model.seasons.find(s=>!s.indy&&s.year===year&&s.ref===ref);
 if(!row)return null;
 const rank=strongest(model,false,'seasons').find(x=>x.ref===ref&&x.year===year)?.pos??null;
 return {value:season29(combine(row,weights()),row),rank};
}
