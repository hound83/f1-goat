// Render each source page and each status filter through the actual reader.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
const docs=new URL('../docs/',import.meta.url),read=name=>file(new URL(name,docs));
const audit=JSON.parse(read('../research27/coverage.json'));
const packed=JSON.parse(unpack(read('bronnen-27.json.gz')));
const html=read('bronnen27.html').toString();
const filters=[...html.matchAll(/<option value="([^"]*)"/g)].map(m=>m[1]);
assert.deepEqual(filters,['','Dd','Tt','XSN']);
assert.deepEqual(Object.keys(packed).sort(),Object.keys(audit).sort());
const fields={};
class Item {
  constructor(tag){this.tag=tag;this.children=[];this.value=''}
  append(...items){this.children.push(...items)}
  add(item){this.append(item)}
  replaceChildren(...items){this.children=items;if(items[0] instanceof Option)this.value=items[0].value}
}
globalThis.document={createElement:tag=>new Item(tag),getElementById:id=>fields[id]??=new Item(id)};
globalThis.Option=class {constructor(text,value){this.text=text;this.value=value}};
globalThis.location={hash:'#1950-1'};
const ready=Promise.withResolvers();
globalThis.history={replaceState:(state,title,url)=>{location.hash=url;ready.resolve()}};
globalThis.fetch=async f=>new Response(read(f));
const timeout=setTimeout(()=>ready.reject(Error('Source browser failed to initialise')),8000);
await import('../docs/bronnen27.mjs');
await ready.promise;
clearTimeout(timeout);
const {year,article,filter,links,list,title,desc}=fields;
assert.equal(article.value,'1950-1');
assert.equal(year.children.length,77);
const visited=new Set();
let total=0;
for(const {value:y} of year.children){
  year.value=y;year.onchange();
  assert.equal(article.value,y);
  const items=article.children.map(x=>x.value);
  for(const key of items){
    assert.ok(!visited.has(key));visited.add(key);
    const x=audit[key],[revision,name,section,status,locations,extra]=packed[key];
    assert.deepEqual([revision,section,status,extra],[x.rev,x.section,x.status,x.extra],key);
    assert.equal(locations.length,x.refs,key);
    assert.equal(Boolean(name),key.includes('-'),key);
    article.value=key;article.onchange();
    assert.equal(location.hash,'#'+key);
    assert.ok(title.textContent.includes(y)&&title.textContent.includes(name));
    assert.equal(links.children.length,x.extra.length+1,key);
    assert.ok(links.children[0].href.includes('oldid='+x.rev+'#References'));
    for(const [i,[url]] of x.extra.entries())assert.equal(links.children[i+1].href,url);
    assert.ok(desc.textContent.includes(x.refs+' vermeldingen')&&desc.textContent.includes(x.direct+' direct')&&desc.textContent.includes(x.found+' mogelijke titelmatches'),key);
    total+=x.refs;
    for(const [i,n] of [x.refs,x.direct,x.found,x.refs-x.found-x.direct].entries()){
      filter.value=filters[i];filter.onchange();
      assert.equal(list.children.length,n||1,key);
      if(!n)assert.equal(list.children[0].textContent,'Geen treffers.');
      if(i||!n)continue;
      for(const [j,row] of list.children.entries()){
        const [label,code,link]=row.children;
        assert.ok(label.textContent&&!label.textContent.includes('undefined')&&code.textContent,key);
        if(locations[j].startsWith('https://')){
          assert.equal(link.href,locations[j]);
          assert.equal(link.rel,'noopener noreferrer');
        }else assert.equal(link.tag,'span');
      }
    }
  }
}
assert.equal(visited.size,Object.keys(audit).length);
console.log('Source browser checked',visited.size,'articles and',total,'references in all filters');
