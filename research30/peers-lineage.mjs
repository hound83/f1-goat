// Team continuity for the 2014+ transfer diagnostic only. The historic
// Renault works team and the 1980s Alfa Romeo are not modern lineages.
export function lineage(name,y){
  if(y>=1991&&['Jordan','MF1','Spyker MF1','Spyker','Force India','Racing Point','Aston Martin'].includes(name))return 'Silverstone';
  if(y>=1993&&['Sauber','BMW Sauber','Alfa Romeo','Audi'].includes(name))return 'Hinwil';
  if(y>=1985&&['Minardi','Toro Rosso','AlphaTauri','RB F1 Team'].includes(name))return 'Faenza';
  if(['Benetton','Lotus F1','Alpine F1 Team'].includes(name)||(name==='Renault'&&y>=2002))return 'Enstone';
  if(['BAR','Brawn','Mercedes'].includes(name)||(name==='Honda'&&y>=2006))return 'Brackley';
  if(['Stewart','Jaguar','Red Bull'].includes(name))return 'Milton Keynes';
  if(['Virgin','Marussia','Manor Marussia'].includes(name))return 'Manor';
  return name;
}
