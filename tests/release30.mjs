// Run from the repository root with Node 24. No external dependencies.
import {spawn} from 'node:child_process';
const tasks=[
  "research30/build.mjs --check",
  "tests/sim30.mjs --full",
  "tests/peers30.mjs",
  "tests/drive30.mjs",
  "research30/peers.mjs --check",
  "research30/car.mjs --check",
  "tests/lab30.mjs",
  "tools/metingen25.mjs --check",
  "tests/site_data27.mjs",
  "tests/qualifying.mjs",
  "tests/metingen25.mjs",
  "tests/model-27.mjs",
  "tests/site28.mjs",
  "tests/sources27.mjs",
  "tests/ranking27.mjs",
  "tests/evidence27.mjs",
  "tests/peers23.mjs",
  "tests/peers26.mjs",
  "tests/peers27.mjs",
  "tests/events23.mjs",
  "tests/context.mjs",
  "tests/solo.mjs",
  "tests/partials27.mjs",
  "tests/scale27.mjs",
  "tests/ui30.mjs --all",
  "tests/scale29.mjs",
  "tests/controls28.mjs",
  "research28/pack.mjs --check",
  "research28/qual-check.mjs --check",
  "research28/proef/controle.mjs",
  "research28/weer-test.mjs",
  "research28/auto-toets.mjs",
  "research28/auto-vervanger.mjs",
  "research27/pace-test.mjs",
  "research27/entrants-check.mjs",
  "research27/influence.mjs",
  "research27/history-check.mjs"
];
const pending=[...tasks],failed=[];
async function run(){
  while(pending.length){
    const test=pending.shift();
    const exit=await new Promise((resolve,reject)=>{
      const child=spawn(process.execPath,test.split(' '),{stdio:'inherit',windowsHide:true});
      child.once('error',reject);
      child.once('close',code=>resolve(code));
    });
    if(exit!==0){failed.push(test);console.error('Failed:',test);}
  }
}
await Promise.all([run(),run()]);
if(failed.length)throw Error('Failed '+failed.length+' checks: '+failed.join(', '));
console.log('All',tasks.length,'checks passed for F1 GOAT 3.0');
