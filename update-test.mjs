import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {webcrypto,createHash} from 'node:crypto';

const read = path => readFileSync(new URL(path,import.meta.url),'utf8');
const base = 'https://example.org/oni-drop/';
const events = {}, worker = {}, files = {'index.html':'HTML','assets/icon.png':'PNG','game.js':'CODE'};
const hashes = Object.fromEntries(Object.entries(files).map(([path,body])=>[path,createHash('sha256').update(body).digest('hex')]));
let stale = true, active = false;
const cache = new Map();
const deleted = [];
runInNewContext(read('sw.js'),{
  URL, crypto:webcrypto, FILES:hashes, RELEASE:'new',
  fetch:async url=>new Response(stale?'OLD':files[url.slice(base.length).split('?')[0]]),
  caches:{
    open:async()=>({put:(key,response)=>cache.set(key,response),match:key=>cache.get(key)?.clone()}),
    keys:async()=>['other-game','oni-drop:'+base+':old','oni-drop:'+base+':new'],
    delete:name=>deleted.push(name)
  },
  self:{
    registration:{scope:base},skipWaiting:()=>active=true,clients:{claim(){}},
    addEventListener:(name,fn)=>worker[name]=fn
  }
});
async function run(name){
  let job;
  worker[name]({waitUntil:promise=>job=promise});
  return job;
}
await assert.rejects(run('install'),/Stale asset/);
assert.equal(active,false);
stale=false;
await run('install');
assert.ok(active);
await run('activate');
assert.deepEqual(deleted,['oni-drop:'+base+':old']);
for(const path of ['','index.html','game.js?release=123','assets/icon.png']){
  let result;
  worker.fetch({request:{method:'GET',url:base+path},respondWith:job=>result=job});
  assert.equal(await (await result).text(),files[path.split('?')[0]||'index.html']);
}
worker.fetch({request:{method:'GET',url:'https://example.org/other-game/index.html'},respondWith:()=>assert.fail()});

let time=100, safe=false, saved=false, reloads=0, attempts=0;
const later={}, reload={}, status={}, timers=[];
const panel={querySelector:()=>status,querySelectorAll:()=>[later,reload]};
const listen=(name,fn)=>events[name]=fn;
const scope={scope:base,active:true,update(){}};
const controller={postMessage(){}};
const page={
  location:{href:base,reload:()=>reloads++}, URL, Date:{now:()=>time},
  window:{addEventListener:listen,canReload:()=>safe,saveGame(){attempts++;return saved}},
  navigator:{onLine:true,serviceWorker:{controller,addEventListener:listen,getRegistration:async()=>scope}},
  document:{addEventListener:listen,documentElement:{dataset:{release:'old'}},createElement:()=>panel,
    querySelectorAll:()=>[],body:{append:p=>p.parentNode=page.document.body}},
  setTimeout:fn=>timers.push(fn),setInterval:(fn,ms)=>events[ms]=fn
};
runInNewContext(read('updates.js'),page);
const tick=async ms=>{time+=ms;events[500]();await new Promise(resolve=>setImmediate(resolve))};
const announce=version=>events.message({source:controller,data:{oniRelease:version}});
announce('new');
assert.equal(panel.hidden,undefined);
events.pointerdown({pointerId:1});
safe=true;
await tick(32000);
assert.equal(panel.hidden,undefined);
events.pointerup({pointerId:1});await tick(100);
assert.equal(panel.hidden,false);
later.onclick();assert.ok(panel.hidden);
await tick(60000);
assert.equal(attempts,0);
assert.equal(await page.window.oniUpdates.check(),'pending');
await reload.onclick();assert.equal(attempts,1);assert.equal(reloads,0);
assert.match(status.textContent,/failed/);
saved=true;
await reload.onclick();assert.equal(reloads,1);
timers.pop()();assert.equal(reload.disabled,false);
announce('newer');
safe=false;await tick(35000);
assert.equal(reloads,1);
safe=true;await tick(1);await tick(29900);
events.keydown();await tick(2000);assert.equal(reloads,1);
await tick(30100);assert.equal(reloads,2);
console.log('Offline cache, stale install, active run, gesture, deferred update, failed save, retry and idle reload passed.');
