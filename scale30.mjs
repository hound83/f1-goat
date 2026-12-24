import {map,perfect29} from './scale29.mjs?v=30';
import {knots} from './knots30.mjs?v=30';
export {format29,perfect29} from './scale29.mjs?v=30';
// Keep the 2.9 anchors and solve only the x=1 point against the frozen population.
export function scales([s,r]){
 const years=[[-3,1000],[-1,2000],[0,5000],[1,s],[1.5,9000],[1.95,9750],[2.2,9950],[3,9990]];
 const races=[[-3,1000],[-1,2000],[0,5000],[1,r],[2,9000],[2.4,9750],[3,10000]];
 const season29=(value,row)=>!Number.isFinite(value)?null:value===10000||perfect29(row)?10000:map(value,years);
 const race29=value=>Number.isFinite(value)?map(value,races):null;
 return {season29,race29};
}
export const {season29,race29}=scales(knots);
