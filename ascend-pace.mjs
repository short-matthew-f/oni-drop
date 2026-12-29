// node ascend-pace.mjs [1|2|3] [seed] [normal|casual|sweep|kunai|shuriken|bomb] [--runs]
// Each path starts as the first ascension, with only its own permanent bonus.
// Casual uses the first charm, skips Storm, and lets the initial towers run dry.
// Combat excludes decision time. In particular, Volley takes no aim time here.
import engine from './engine.js';
const {fresh,Run,buy,paths,recommend,STEP}=engine;
const args=process.argv.slice(2);
const [route='1',seed='1',variant='normal']=args.filter(a=>!a.startsWith('--'));
const path=Number(route),casual=variant==='casual';
const fixed=['kunai','shuriken','bomb'].indexOf(variant);
if(![1,2,3].includes(path)||!Number.isSafeInteger(+seed)||
   (fixed<0&&!['normal','casual','sweep'].includes(variant)))throw Error('See ascend-pace.mjs for usage');
let random=+seed;
Math.random=()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/4294967296);
const player=fresh(path);
if(player.path!==path)throw Error('Missing ascension profile');
const goal=engine.road.endOf(player);
player.boons=1<<path;
const stats={path,seed:+seed,variant,energy:0,breaches:0,dry:0,longestDry:0,storms:0,charms:0,
             catches:0,volleys:0,placements:0,coins:0,ranks:0};
const charms=['surge','rich','clone','storm','homing','bombs','scorch','barrage'];
let gaps=0,dry=0;
const sweep=seconds=>18+Math.abs(364-(seconds*226)%728);
function front(g){
 let first;
 for(const e of g.enemies)if(e.hp>0&&(!first||e.y<first.y))first=e;
 return first
}

for(let run=1;run<=300&&player.cleared<goal;run++){
 const before=player.cleared,start=player.start;
 player.weapon=fixed>=0?fixed:casual?0:1;
 const g=new Run(player);
 let x=200,target=x,frame=0,nextBuild=0,placements=0,ready=0;
 g.play();
 for(let ticks=0;g.phase!=='over';ticks++){
  if(ticks>1200/STEP)throw Error('Run time limit at wave '+g.wave);
  if(g.phase==='pick'){
   const pick=casual?null:charms.find(k=>g.choices.includes(k));
   g.choose(pick||g.choices[0]);
   stats.charms++;
   continue
  }
  if(g.phase==='gap'){
   g.step(STEP,x,false);gaps++;continue
  }
  if(g.phase!=='live')throw Error('Unexpected phase '+g.phase);
  if(!casual&&g.charge>=100&&++ready*STEP>.25&&g.storm()){ready=0;stats.storms++}
  if(path===1){
   if(casual||variant==='sweep')x=sweep(frame*STEP);
   else {
    if(frame%10===0){
     let nearest;
     for(const s of g.bullets)if(!s.returned&&s.vy>0&&s.y<595&&(!nearest||s.y>nearest.y))nearest=s;
     target=nearest?.x??sweep(frame*STEP)
    }
    x+=Math.max(-6,Math.min(6,target-x))
   }
  }else if(path===2&&g.waiting){
   const e=front(g);
   x=variant==='sweep'||casual?sweep(frame*STEP):Math.min(382,Math.max(18,(e?.x??200)+26*Math.random()-13));
   if(fixed<0&&!casual)player.weapon=e?.k===6?0:g.enemies.length>=6?2:1;
   if(!g.launch(x))throw Error('Launch rejected while waiting');
   stats.volleys++
  }else if(path===3&&(frame>=nextBuild||!g.towers.length)){
   const towers=g.towers;
   const column=placements%3;
   const aim=placements<3?[90,200,310][column]:variant==='sweep'?sweep(frame*STEP):front(g)?.x??200;
   const y=103+51*((placements+1)%3);
   let peg,distance=Infinity;
   for(const a of g.pegs){
    const d=Math.hypot(a.x-aim,a.y-y);
    if(d<distance&&!towers.some(t=>g.pegs[t.id]===a)){peg=a;distance=d}
   }
   const weapon=fixed>=0?fixed:column;
   if(!g.place(peg.x,peg.y,weapon))throw Error('Placement rejected at '+peg.x+', '+peg.y);
   stats.placements++;placements++;
   nextBuild=frame+(towers.length<3 ? .2 : casual ? Infinity : 2.1)/STEP
  }
  g.step(STEP,x,path===1);frame++
 }
 if(g.why===-1)stats.energy++;
 else if(g.why>=0)stats.breaches++;
 else if(g.why!==-3)throw Error('Unexpected end '+g.why);
 stats.coins+=g.earned;
 stats.catches+=g.catches||0;
 if(before===player.cleared){dry++;stats.dry++}else dry=0;
 stats.longestDry=Math.max(stats.longestDry,dry);
 const buys=[];
 if(player.cleared<goal)for(;;){
  const id=recommend(player,g);
  if(id<0)break;
  const branch=paths[id%paths.length],row=Math.floor(id/paths.length);
  if(!buy(branch,row,player)||buys.length>500)throw Error('Invalid recommended upgrade '+id);
  buys.push(branch[row][0]);stats.ranks++
 }
 if(args.includes('--runs'))console.log(run,start,'->',g.wave,g.why===-3?'realm':g.why===-1?'energy':'gate',
  Math.round(g.clock)+'s',g.earned+'c',g.kills+' kills',buys.join(',')||'save',player.coins+'c left');
 if(dry>=12)break
}
console.log(JSON.stringify({...stats,cleared:player.cleared,runs:player.runs,kills:player.kills,wallet:player.coins,
 combatMin:+(player.seconds/60).toFixed(2),gapMin:+(gaps*STEP/60).toFixed(2)}));
if(player.cleared<goal||!player.record)process.exitCode=1;
