const num=x=>x.toLocaleString('nl-NL');
export function positionForSize(page,oldSize,newSize){
  return newSize?1+Math.floor((page-1)*oldSize/newSize):1;
}
export function pageTools({at,total,start,end,page,pages,size,unlimited}){
  if(total<=50)return at==='bottom'&&total>12?'<div class="toplink29"><button data-top="1">↑ Naar boven</button></div>':'';
  const options=[50,100,250,500,1000].filter(n=>n<total||n===size);
  if(total<=1500)options.push(0);
  const current=unlimited&&total<=1500?0:size;
  const sizing=at==='top'?`<label class="size29">Per pagina
    <select id="page-size" data-size="${size}">${options.map(n=>'<option value="'+n+'"'+(n===current?' selected':'')+'>'+(n?num(n):'Alles')+'</option>').join('')}</select></label>`:'';
  const jump=`<form class="jump29" data-size="${size}">
      <label>Ga naar rij <input name="line" type="number" inputmode="numeric" min="1" max="${total}" required placeholder="${start+1}"></label>
      <button class="btn" type="submit">Ga</button></form>`;
  const step=pages>1?`<div class="steps29" role="group" aria-label="Paginanavigatie">
    <button class="btn" type="button" aria-label="Eerste pagina" title="Eerste pagina" data-page="1" ${page===1?'disabled':''}>«</button>
    <button class="btn" type="button" aria-label="Vorige pagina" data-step="-1" ${page===1?'disabled':''}>‹</button>
    <span>${page} / ${pages}</span>
    <button class="btn" type="button" aria-label="Volgende pagina" data-step="1" ${page===pages?'disabled':''}>›</button>
    <button class="btn" type="button" aria-label="Laatste pagina" title="Laatste pagina" data-page="${pages}" ${page===pages?'disabled':''}>»</button></div>`:'';
  return `<div class="pages29 ${at}29"><span class="range29" ${at==='top'?'aria-live="polite"':''}>${num(start+1)}–${num(end)} van ${num(total)}</span>
    ${sizing}${jump}${step}${at==='bottom'?'<button data-top="1" class="up29">↑ Naar boven</button>':''}</div>`;
}
