// Source register: research28/startcontrole.md. Official entry and distance are distinct.
// No decisions about fault or performance in this register.
const entries={
 '1974-7-schuppan':'reserve','1974-15-schenken':'reserve','1977-11-heyer':'reserve',
 '1984-1-manfred_winkelhock':'pre','1984-12-bellof':'pre','1989-9-weidler':'pre',
 '1989-12-modena':'pre','1990-1-alliot':'pre','1990-6-moreno':'pre'
};
export function status28(y,r,ref,row){
 const state=entries[y+'-'+r+'-'+ref];
 if(state)return state;
 if(row[5]>0&&row[4]==='W')return 'withdrawn';
 if(row[5]>0&&row[4]==='E')return 'excluded';
 return null;
}


// Additional laps confirmed by matched timing, including excluded cars. Display only.
const measured={'2024-21-hulkenberg':30,'2025-2-leclerc':56,'2025-2-hamilton':56,
 '2025-2-gasly':56,'2025-4-hulkenberg':57};
export const distance28=e=>measured[e.year+'-'+e.round+'-'+e.ref]??null;
