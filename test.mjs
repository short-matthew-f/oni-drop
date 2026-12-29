import assert from 'node:assert/strict';
import engine from './engine.js';
const {Run,fresh,paths,buy,gate,cost,STEP}=engine;
let seed=808;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

for(const weapon of [0,1,2]){
 const p={...fresh(),weapon};
 const run=new Run(p);
 run.step(STEP,200,false);
 assert.equal(run.time,25);
 run.play();
 let picks=0;
 for(let i=0;i<7000&&run.phase!=='over';i++){
  if(run.phase==='pick'){
   assert.equal(new Set(run.choices).size,3);
   run.choose(run.choices[0]);picks++
  }
  if(run.charge>=100)run.storm();
  run.step(STEP,18+Math.abs(364-(run.clock*226)%728),true);
  if(i===360){
   const restored=new Run(p,undefined,JSON.parse(JSON.stringify(run.save())));
   assert.deepEqual(restored.save(),run.save());
   assert.deepEqual(restored.pegs,run.pegs)
  }
 }
 assert.equal(run.phase,'over');
 assert.equal(run.earned,p.coins);
 assert.ok(p.coins>=cost(paths[2][0],p));
 assert.ok(run.bounces>0);
 console.log('Weapon',weapon,'wave',run.wave,'coins',p.coins,'charms',picks);
 const coins=p.coins;
 assert.equal(buy(paths[2],1,p),false);
 assert.equal(buy(paths[2],0,p),true);
 assert.equal(coins-p.coins,14);
 assert.equal(new Run(p).time,27);
 p.active={};assert.equal(buy(paths[2],0,p),false)
}

const p=fresh(),r=new Run(p);
r.play();
const s=r.create(0,200,41);
const gold=r.pegs.findIndex(pin=>pin.k===1);
for(let i=0;i<50;i++)r.bounce(s,r.pegs[gold],gold);
assert.equal(s.b,1);assert.equal(s.power,2);assert.ok(r.charge<2);
const violet=r.pegs.findIndex(pin=>pin.k===2);
r.bounce(s,r.pegs[violet],violet);
assert.equal(r.bullets.length,2);
r.charge=100;assert.ok(r.storm());assert.equal(r.charge,0);
for(let w=1;w<=engine.FINISH+50;w++){
 const g=new Run({...fresh(),start:w});
 while(g.packs<g.rows)g.spawnPack();
 assert.equal(g.enemies.length,g.total);
 assert.ok(g.enemies.every(e=>e.x>=e.r&&e.x<=400-e.r));
 if(w%5===0)assert.equal(g.enemies[0].k,6)
}
const boss=new Run({...fresh(),start:5});
boss.play();boss.enemies[0].y=70;boss.step(STEP,150,false);
assert.equal(boss.phase,'over');assert.equal(boss.hp,0);
const winner=new Run({...fresh(),start:5});
winner.play();winner.enemies.forEach(e=>winner.damage(e,e.hp));winner.step(STEP,150,false);
assert.equal(winner.p.cleared,5);
assert.equal(winner.p.bosses,1);
const rich={...fresh(),coins:1e10,best:10};
for(const path of paths)for(let i=0;i<path.length;i++){
 const node=path[i];
 for(let j=0;j<node[3];j++)assert.ok(buy(path,i,rich));
 assert.equal(gate(path,i,rich),'Max');assert.equal(buy(path,i,rich),false)
}
console.log('Combat, rewards, boss, saves, and all 25 upgrade caps passed.');

const {restoreProfile,road,FINISH}=engine;
const legacy={...fresh(),start:1,cleared:23,best:24,coins:375,ranks:{might:4}};
delete legacy.version;
const live=new Run({...legacy,start:24});live.play();
legacy.active=live.save();
delete legacy.active.packs;delete legacy.active.rows;
const migrated=restoreProfile(legacy);
assert.equal(migrated.start,24);
assert.equal(migrated.ranks.might,4);
assert.equal(migrated.coins,375);
assert.deepEqual(restoreProfile(JSON.parse(JSON.stringify(migrated))),migrated);
const mid=new Run(migrated,undefined,migrated.active);
mid.step(STEP,90,true);
assert.ok(Number.isFinite(mid.p.seconds)&&Number.isFinite(mid.time));
assert.equal(mid.phase,'live');

for(const realm of road.realms){
 const last=(realm.id+1)*road.span;
 const profile={...fresh(),start:last,cleared:last-1};
 let run=new Run(profile);
 run.play();
 const e=run.enemies[0];
 assert.equal(run.realm,realm.id);
 assert.equal(e.k,6);assert.ok(e.ward>0);
 run.damage(e,e.max);assert.equal(e.hp,e.max);
 run.charge=100;run.storm();assert.equal(e.ward,0);
 run.damage(e,e.max);assert.equal(e.stages,1);
 run.over(-1);
 const saved=restoreProfile(JSON.parse(JSON.stringify(profile)));
 run=new Run(saved);
 assert.equal(run.enemies[0].hp,e.hp);
 assert.equal(run.enemies[0].stages,e.stages);
 run.play();
 for(let tick=0;tick<3200&&run.phase!=='over';tick++){
  for(const enemy of run.enemies.slice())run.damage(enemy,enemy.max);
  run.step(STEP,210,false)
 }
 assert.equal(run.why,-3);
 assert.equal(saved.cleared,last);assert.equal(saved.start,last+1);assert.equal(saved.scar,null);
 assert.equal(Boolean(saved.record),last===FINISH);
 saved.pin=realm.id;
 const next=new Run(saved);
 assert.equal(next.pin,realm.id);
 assert.equal(next.wave,last+1);
 const special=next.pegs.findIndex(pin=>pin.k===3);
 assert.ok(special>=0);
 const blade=next.create(0,200,40);
 next.bounce(blade,next.pegs[special],special);
 assert.equal(blade.rune,true);
 next.hit(blade,next.enemies[0]);
 assert.ok(Number.isFinite(next.time+next.charge))
}
const replay={...fresh(),start:1,cleared:91};
const old=new Run(replay);old.play();old.won();
assert.equal(replay.cleared,91);
assert.equal(road.pinOf(80,{pin:9,cleared:75}),1);
assert.equal(road.title(FINISH+1),'Endless');
console.log('Legacy saves, every formation, boss retries, transferable pegs, campaign ending and Endless passed.');
