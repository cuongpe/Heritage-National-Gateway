import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readdirSync,readFileSync} from 'node:fs';
const root=new URL('../dist/', import.meta.url);
const origin='https://heritage-imap.motionmediavn.com';
test('Published assets and links stay on the configured domain',()=>{
  const files=readdirSync(root,{recursive:true,encoding:'utf8'});
  for(const file of files.filter(f=>/\.(html|js|css|json|svg)$/.test(f))){
    const content=readFileSync(new URL(file,root),'utf8');
    assert(!content.includes('chatgpt.site'),file);
    if(!file.endsWith('.html'))continue;
    for(const [,value] of content.matchAll(/(?:href|src)="([^"]+)"/g)){
      const url=new URL(value,origin+'/'+file);
      if(url.origin!==origin)continue;
      assert(existsSync(new URL('.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''),root)),file+' -> '+value);
    }
  }
  for(const route of ['','en/','haiphong/','hanoi/','hanoi/map/','hanoi/heritage-mach-ban/']){
    assert(existsSync(new URL(route+'index.html',root)),route);
  }
});
