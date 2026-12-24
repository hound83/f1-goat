import {compute} from './model.mjs?v=30';
import {independentPeers} from './peers30.mjs?v=30';
import {drive30} from './drive30.mjs?v=30';
// Keep the exact 2.9 path callable for independent one-factor comparisons.
export function compute30(data,incidents=true,{peers=true,drive=true,peerOptions={},...other}={}){
 return compute(data,incidents,{...other,peerOptions,
   peersFn:peers?independentPeers:undefined,driveFn:drive?drive30:undefined});
}
