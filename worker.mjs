import {compute} from './model.mjs';
let data;
self.onmessage=({data:message})=>{
  try{
    if(message.data)data=message.data;
    const result=compute(data,message.incidents);
    self.postMessage({result,incidents:message.incidents});
  }catch(e){self.postMessage({error:e.message})}
};
