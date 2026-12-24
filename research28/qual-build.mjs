// node research28/qual-build.mjs /path/to/proefdata.json [--check]
// F1DB, Marcel Overdijk and contributors, CC BY 4.0. See qual.md for transformation.
import {readFileSync,writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const data=JSON.parse(readFileSync(process.argv[2],'utf8'));
assert.equal(data.f1dbCommit,'93ccdefe40fa5e77d3579d5a1f5535a5dbf080e2');
assert.equal(data.qualifying.length,6634);
const sessions={};
for(const [year,round,driver,first,second,existing] of data.qualifying){
  assert(year>=1980&&year<=1995||year===2003||year===2004);
  assert([first,second].every(t=>Number.isSafeInteger(t)&&t>0));
  assert.equal(existing,year<=1995?Math.min(first,second):second);
  const event=sessions[year+'/'+round]??={};
  assert(!Object.hasOwn(event,driver));
  event[driver]=[first,second];
}
const content='// F1DB (Marcel Overdijk and contributors), CC BY 4.0. Sources, changes and licence in research28/qual.md.\n'+
  'export default {\n'+Object.entries(sessions).map(([race,group])=>JSON.stringify(race)+':'+JSON.stringify(group)).join(',\n')+'\n};\n';
const file=new URL('../docs/qrows28.mjs',import.meta.url);
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),content);
else writeFileSync(file,content);

