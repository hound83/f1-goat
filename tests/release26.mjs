// Run from the repository root with Node 24.
import {execFileSync} from 'node:child_process';
const tasks=['tools/metingen25.mjs --check','tests/site_data.mjs','tests/qualifying.mjs',
 'tests/metingen25.mjs','tests/model-26.mjs','tests/site26.mjs','tests/ranking.mjs',
 'tests/evidence26.mjs','tests/peers23.mjs','tests/peers26.mjs','tests/events23.mjs',
 'tests/context.mjs','tests/solo.mjs','tests/partials26.mjs','tests/scale26.mjs','tests/ui26.mjs --all'];
for(const test of tasks)execFileSync(process.execPath,test.split(' '),{stdio:'inherit'});
console.log('All',tasks.length,'checks passed for F1 GOAT 2.6');
