// Use the same final driver standings as the WK panel. The historical
// results in wk-data.mjs are independent of rating filters and simulations.
import snapshot from './wk-data.mjs';

const [refs, seasons] = snapshot;
const titles = new Map();
for (const [season, [, rows]] of Object.entries(seasons)) {
  const winners = rows.filter(row => row[2] === 1);
  if (winners.length !== 1 || !refs[winners[0][0]]) {
    throw new Error('Controleer de WK-eindstand van ' + season);
  }
  const ref = refs[winners[0][0]];
  if (!titles.has(ref)) titles.set(ref, []);
  titles.get(ref).push(Number(season));
}

// Return a copy so a profile can reverse the order without changing a list.
export function titles29(ref) {
  return titles.get(ref)?.slice() ?? [];
}
