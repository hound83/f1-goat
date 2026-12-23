// First disrupted qualifying segment, short explanation and independent record.
// No replacement times. Official results and archive rows stay intact.
// See kwalificatie.md for the decision rule and scope of this non-exhaustive log.
const incidents = new Map([
  ['2006/1/raikkonen', [1, 'Ophangingsbreuk in Q1',
    'https://www.autosport.com/f1/news/raikkonen-rues-nightmare-start-4399941/4399941/']],
  ['2006/18/michael_schumacher', [3, 'Probleem met de brandstofdruk in Q3',
    'https://www.autosport.com/f1/news/brazil-saturday-quotes-ferrari-4406821/4406821/']],
  ['2008/15/alonso', [2, 'Defecte brandstofpomp in Q2',
    'https://www.autosport.com/f1/news/disgruntled-alonso-rues-lost-chance-4424274/4424274/']],
  ['2009/10/massa', [3, 'Getroffen door een losgeraakte veer in Q2, geen Q3',
    'https://www.formula1.com/it-IT/latest/article/5-mid-season-driver-swaps-that-paid-off-and-5-that-didnt-as-lawson-steps-up.5gXWp1hLbfZTKREFVwlZeU']],
  ['2011/3/petrov', [3, 'Vermogensverlies na zijn snelle ronde in Q2, geen Q3',
    'https://www.grandprix.com/races/chinese-gp-2011-saturday-team-quotes.html']],
  ['2014/5/vettel', [3, 'Versnellingsbak defect in Q3',
    'https://www.formula1.com/nl-NL/latest/article/qualifying-analysis-mercedes-versus-mercedes.5Mwf7dLdy2Mz9ciO6b7GcJ']],
  ['2014/5/kevin_magnussen', [2, 'Probleem met de aandrijflijn voor Q2',
    'https://www.formula1.com/nl-NL/latest/article/qualifying-analysis-mercedes-versus-mercedes.5Mwf7dLdy2Mz9ciO6b7GcJ']],
  ['2014/11/hamilton', [1, 'Brand door een brandstoflek in Q1',
    'https://www.formula1.com/en/latest/article/qualifying-rosberg-on-pole-as-hamiltons-hopes-go-up-in-flames.1c71tetUeymzwXw7Y7lmwf.1c71tetUeymzwXw7Y7lmwf']],
  ['2015/6/alonso', [2, 'De auto viel stil in Q2',
    'https://www.formula1.com/en/latest/article/qualifying-analysis-communication-glitch-hurts-ricciardo.5lTUzSPLbDKkEuFiylG1sg']],
  ['2015/10/alonso', [2, 'Elektrische storing in Q2',
    'https://www.formula1.com/it-IT/latest/article/in-quotes-saturday-in-budapest.61wkPCNm5SV8SBzBFm33mQ']],
  ['2016/3/hamilton', [1, 'Probleem met de energieterugwinning in Q1',
    'https://www.formula1.com/en/latest/article/qualifying-rosberg-beats-ricciardo-to-pole-in-shanghai.4RM2BX9P54x8VDCy1alpga']],
  ['2016/4/hamilton', [3, 'Technisch defect voor Q3',
    'https://www.formula1.com/en/latest/article/qualifying-rosberg-gifted-sochi-pole-after-hamilton-failure.7brNAldTUvg4zXXmgBylYD.7brNAldTUvg4zXXmgBylYD']],
  ['2016/13/alonso', [1, 'Stilgevallen in de opwarmronde van Q1',
    'https://www.formula1.com/en/latest/article/rosberg-beats-verstappen-to-spa-pole.1yLvYSuZHoL3GteqEmeE4h.1yLvYSuZHoL3GteqEmeE4h.1yLvYSuZHoL3GteqEmeE4h']],
  ['2017/3/alonso', [2, 'Defect aan de MGU-H in Q2',
    'https://www.formula1.com/pt-BR/latest/article/what-the-teams-said-qualifying-in-bahrain.5O7BbQXkVUe8K8WKUoUeCW']],
  ['2017/15/vettel', [1, 'Probleem met de aandrijflijn in Q1',
    'https://www.formula1.com/pt-BR/latest/article/qualifying-hamilton-grabs-sepang-pole-vettel-to-start-last.7JE2BZ88qkKwSE28IgsEwQ']],
  ['2018/11/hamilton', [2, 'Hydraulisch probleem aan het einde van Q1, geen Q2',
    'https://www.formula1.com/en/latest/article/qualifying-vettel-on-pole-heartbreak-for-hamilton-in-germany.3X3zyC5xwkooAiIacyQqiM']],
  ['2018/17/ricciardo', [2, 'Vermogensverlies in Q2',
    'https://www.formula1.com/en/latest/article/%27i-just-can%27t-catch-a-break%27-ricciardo-on-latest-qualifying-setback.1QLS8hA1CAk6s8qWa8E8uI']],
  ['2019/9/vettel', [3, 'Een defecte luchtdrukleiding verhinderde een tijd in Q3',
    'https://www.formula1.com/nl-NL/latest/article/vettel-q3-issue-frustrating-but-we%27ll-have-a-good-day-tomorrow.4sb8VmEldqmk3cK3ecssjy']],
  ['2019/11/vettel', [1, 'Probleem met de luchttoevoer van de turbo in Q1',
    'https://www.formula1.com/pt-BR/latest/article/German-grand-prix-2019-qualifying-report.7heCC9NEGU4pQZaGTm7Jpq']],
  ['2019/11/leclerc', [3, 'Probleem met het brandstofsysteem voor Q3',
    'https://www.formula1.com/pt-BR/latest/article/German-grand-prix-2019-qualifying-report.7heCC9NEGU4pQZaGTm7Jpq']],
  ['2019/20/sainz', [1, 'Motorprobleem in Q1',
    'https://www.formula1.com/pt-BR/latest/article/sainz-predicts-tough-race-after-engine-issue-in-qualifying.1c5qVbCTz8JxA65YmscAHH']],
  ['2020/15/sainz', [2, 'De achterremmen blokkeerden door een defect in Q2',
    'https://www.formula1.com/en/latest/article/sainz-left-very-disappointed-as-technical-problem-causes-huge-spin-and.6h9R3ZUcdgbyuSEC5uHwXR.6h9R3ZUcdgbyuSEC5uHwXR']],
  ['2022/2/tsunoda', [1, 'Teruggeroepen wegens een technisch probleem in Q1',
    'https://www.formula1.com/nl-NL/latest/article/what-the-teams-said-qualifying-in-saudi-arabia-2022.5lzBhrRNY4NZzYX0Lzxwnl']],
  ['2022/3/alonso', [3, 'Hydraulisch probleem in Q3',
    'https://www.formula1.com/en/latest/article/i-could-have-fought-for-pole-alonso-left-ruing-qualifying-crash-at-albert.3ew21x5A6pQC7zwZrdeKhd']],
  ['2022/9/norris', [2, 'Probleem met de aandrijflijn in Q2',
    'https://www.formula1.com/en/latest/article/what-the-teams-said-qualifying-in-canada-2022.5dSvetJHitjnKodbIL3kQe']],
  ['2022/15/stroll', [3, 'Hydraulisch probleem in Q3',
    'https://www.formula1.com/en/latest/article/what-the-teams-said-qualifying-in-the-netherlands.20BtHJsKtp7QUVaTE2hnhH']],
  ['2022/17/max_verstappen', [3, 'Te weinig brandstof om de laatste ronde in Q3 af te maken',
    'https://www.formula1.com/nl-NL/latest/article/completely-understandable-that-verstappen-blew-a-valve-in-singapore.2xDHFdmqc9gRkkJeoNcmP5.2xDHFdmqc9gRkkJeoNcmP5']],
  ['2023/2/max_verstappen', [2, 'Defecte aandrijfas in Q2',
    'https://www.formula1.com/nl-NL/latest/article/must-see-pole-favourite-verstappen-struck-by-very-annoying-mechanical-issue.6GwHPK9bGpubH6GhOKeNoR']],
  ['2024/2/hulkenberg', [2, 'Probleem met de aandrijflijn in Q2',
    'https://www.formula1.com/en/latest/article/what-the-teams-said-qualifying-in-saudi-arabia-2024.6lA4rj9roVgvXhvLjarF3Z']],
  ['2025/8/russell', [2, 'Vermogensverlies in de tunnel in Q2',
    'https://www.formula1.com/nl-NL/latest/article/it-all-went-out-the-window-russell-explains-game-over-moment-as-mercedes-duo.5iJzhQwUWb3Ts5aJHESANR.5iJzhQwUWb3Ts5aJHESANR.5iJzhQwUWb3Ts5aJHESANR']]
]);

const key = e => [e.year, e.round, e.ref].join('/');
const median = xs => {
  const x = xs.sort((a,b) => a-b), n = x.length;
  return (x[(n-1)>>1]+x[n>>1])/2;
};

// Snapshot the whole qualifying group once, before filtering individual rows.
// Each driver is compared to *other* drivers' changes in the very same sessions.
const snapshots = new WeakMap();
function comparisonGroup(rows) {
  if (!snapshots.has(rows)) {
    const changes = [[],[],[]];
    for (const row of rows) {
      const firstInvalid = incidents.get(key(row))?.[0] ?? 4;
      for (let k=1; k<firstInvalid-1; k++) {
        const a = row.times[k-1], b = row.times[k];
        if (a>0 && b>0) changes[k].push([row,100*Math.log(b/a)]);
      }
    }
    snapshots.set(rows,changes);
  }
  return snapshots.get(rows);
}

export function cleanQualifying(e, rows) {
  if (e.year<2006 || e.qualNote) return;
  const incident = incidents.get(key(e));
  if (incident) {
    const [stage,reason,url] = incident;
    e.times.fill(null,stage-1);
    e.ignoreQRank = true;
    e.qualSource = url;
    e.qualNote = reason + '. ' + (stage===1 ? 'Geen kwalificatiescore.' :
      'Alleen tijden uit '+(stage===2?'Q1':'Q1 en Q2')+' blijven bruikbaar. De eindpositie telt niet mee.');
    return;
  }
  if (!rows) return;
  const k = e.times[2]>0 ? 2 : 1;
  if (!(e.times[k-1]>0 && e.times[k]>0)) return;
  const peers = comparisonGroup(rows)[k].filter(([row])=>row!==e).map(([,d])=>d);
  if (peers.length<6) return;
  const centre = median(peers);
  const spread = 1.4826*median(peers.map(x=>Math.abs(x-centre)));
  const change = 100*Math.log(e.times[k]/e.times[k-1]);
  // Use only extreme losses in fairly stable conditions. Never infer fault,
  // remove a fast lap or excuse the official rank from lap times alone.
  if (Math.abs(centre)>2 || change-centre<=Math.max(4,5*spread)) return;
  e.times[k]=null;
  e.qualNote = 'De tijd in Q'+(k+1)+' wijkt sterk af van de ontwikkeling van het veld. Het duel gebruikt de laatste vergelijkbare sessie. De eindpositie blijft meetellen.';
}

