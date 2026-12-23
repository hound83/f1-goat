// Input: the headings and text paragraphs in reading order. Never store article prose.
export function classify(lines){
  let section='intro',level=2;
  const parsed={race:[],qual:[],intro:[]};
  const action=/\b(?:won|led|lead|overt\w+|retire\w*|crash\w*|laps?|colli\w+|victory|flag\w*|spun|passed|finished|podium|stopped|restarted|abandoned|start\w*)\b/i;
  for(let raw of lines){
    const l=raw.replace(/^L\d+:\s*/,'').replace(/\[\s*\d+\s*\]/g,'').trim();
    const m=/^(#+)\s+(.+)/.exec(l);
    if(m){
      const h=m[2].toLowerCase().replace(/\s*\[edit\]/g,'').trim(),n=m[1].length;
      if(n===1)section='intro';
      else if(/^(race|race report|report|race summary|summary|race overview|race review|race highlights|race day|race description|race recap|race narrative|synopsis)$/.test(h))section='race';
      else if(/^(qualifying|qualifying report|qualifying summary|qualification|time trials)$/.test(h))section='qual';
      else if(n===2||n<=level||/classification|background|practice|sprint|statistics|standings|post.race|after the race|notes|results|reports? after/.test(h))section='';
      else continue;
      level=n;
      continue;
    }
    if(!section||l.length<54||l.includes('|')||/^(Image|This article|This section|The race was scheduled|The race started at|Find sources|From Wikipedia|^https?:)/.test(l))continue;
    if(section==='intro'&&!action.test(l))continue;
    if(!/[a-z]{3,}\s+[a-z]{2,}/i.test(l)||!/[.!?]/.test(l))continue;
    parsed[section].push(l);
  }
  const narrative=parsed.race.join(' '),lead=parsed.intro.join(' '),quali=parsed.qual.join(' ');
  const words=t=>t?t.split(/\s+/).length:0;
  const report=words(narrative)>=50&&action.test(narrative);
  const text=report?narrative:[narrative,lead].join(' ');
  const flags=[
    ['regen',/\b(rain|raining|rainy|rainfall|wet conditions|wet track|heavy showers?|downpour|wet tyres)\b/i],
    ['rode vlag',/\bred[ -]flag\w*|\brace was suspended\b/i],
    ['safetycar',/\bsafety car\b|\bvsc\b/i],
    ['aanrijding',/\bcollid\w+|collision\w*|made contact|tangled with\b/i],
    ['techniek',/\b(?:broken|failed|failure|problem|issue|trouble|fault|broke|overheat\w*)\b.{0,42}\b(?:engine|gearbox|brake\w*|transmission|hydraulic\w*|suspension|power unit|alternator)\b|\b(?:engine|gearbox|brake\w*|transmission|hydraulic\w*|suspension|power unit|alternator|mechanical)\b.{0,36}\b(?:broke|fail\w*|problem\w*|issue\w*|trouble|fault|expired|blew|overheat\w*)\b/i],
    ['bandenschade',/\bpunctur\w+|tyre (?:failure|blew|exploded|delaminat\w*)\b/i],
    ['teamorders',/\bteam orders?\b|\bordered to let\b/i],
    ['straf',/\bpenalt\w+|penali[sz]\w+|disqualif\w+\b/i]
  ];
  const tags=t=>flags.filter(([,re])=>t.split(/[.!?]\s+/).some(s=>re.test(s)&&!/\b(?:no|never|without|did not|avoided|risk of|threat of)\b.{0,22}$/i.test(s.slice(0,s.search(re))))).map(([v])=>v);
  return {coverage:report?'verslag':action.test(text)&&words(text)>=12?'kort':'uitslag',tags:tags(text),qual:tags(quali)};
}
