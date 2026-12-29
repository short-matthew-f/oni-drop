'use strict';
const road=typeof module==='undefined'?journey:require('./campaign.js');
const FINISH=road.finish;
// All positions are in the same 400 by 640 table, even after a rotation.
const W=400,H=640,GATE=61,STEP=1/120;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const weapons=[
 ['Kunai','Fast · Pierces',0.36,10,'#65f6ff'],
 ['Shuriken','Twin blades',0.49,7,'#ce99ff'],
 ['Bomb','Area blast',0.79,26,'#ff934d']
];
const foes=['Oni','Wisp','Ironclad','Nightwing','Kitsune','Kappa','Oni King'];
const hints=['Watch the red gate line. Aim above the leading mask.','Wisps weave. Lead them with twin shuriken.','Armored masks shrug off weak hits. Bomb the pack.','Bats flash gold before they dive. Drop early.','Foxes split into two wisps. Save a Storm for the swarm.','Kappa heal their neighbors. Clear the green masks first.','The King breaks the gate in one hit. Save a Storm for him.'];
// key, title, effect, max ranks, base price, required wave, icon
const paths=[
 [['might','Keen edge','+20% base damage to every weapon',40,12,1,'kunai'],
  ['crit','Dead center','+6% chance to hit for triple damage',10,55,2,'crit'],
  ['bite','Deep cuts','Critical hits deal +100% base damage',8,145,4,'crit'],
  ['finish','Execution','Finish a wounded target below another 4% HP',6,410,6,'kunai'],
  ['rage','Blood moon','+9% damage for every missing heart',10,1050,9,'heart']],
 [['speed','Quick hands','Drop weapons 10% faster',20,16,1,'star'],
  ['pierce','Ghost steel','Kunai pass through one more enemy',5,50,2,'kunai'],
  ['wide','Wild orbit','Shuriken grow by 11% and do 15% more damage',8,92,3,'star'],
  ['blast','Powder keg','+10 blast radius and +15% bomb damage',8,140,4,'bomb'],
  ['fan','Mirror toss','+12% chance to drop an extra volley',8,540,6,'star']],
 [['cell','Spirit well','Start each run with 2 more seconds of energy',25,14,1,'bolt'],
  ['guard','Gatekeeper','Start each run with one more heart',5,56,2,'heart'],
  ['leech','Second wind','Get 0.01s back per kill for 32 kills each wave',10,160,3,'bolt'],
  ['mend','Rebuild','Restore another heart after a boss',4,285,5,'heart'],
  ['snow','Winter wind','Every enemy climbs 4% slower',7,790,7,'ice']],
 [['pegs','Tempered pins','+5% damage per new pin, up to 12 pins',15,18,1,'pin'],
  ['gold','Sun pins','One more gold pin doubles weapon power',9,65,2,'coin'],
  ['clone','Twin pins','One more violet pin can copy a weapon',7,125,3,'split'],
  ['thunder','Stormcaller','Build Storm 15% faster on bounces',9,210,4,'storm'],
  ['spark','Chain strike','Hits gain 6% chance to zap two neighbors',12,515,6,'bolt']],
 [['luck','Bounty','Earn 12% more coins from kills',24,17,1,'coin'],
  ['loot','Gold rush','Gold pin hits have +2.5% chance to pay 1 coin',10,75,2,'pin'],
  ['echo','Recall','Missed weapons have +10% chance to fall again',7,220,4,'split'],
  ['fury','Blast wave','Storm deals 30% more damage',12,360,5,'storm'],
  ['wisp','Spirit blades','An extra kunai falls every 3s at rank 1, faster with each rank',6,720,7,'kunai']]
];
const perks=[
 ['barrage','Rain of steel','Add a volley to every drop. Each volley deals 78% damage.','star'],
 ['freeze','Frostbite','Hits slow enemies by 55% for two seconds.','ice'],
 ['bombs','Firecrackers','Every fourth drop adds two bombs.','bomb'],
 ['rebate','Time thief','Gain 5 seconds now and 1 second per wave.','bolt'],
 ['heart','Kintsugi','Add two hearts and repair all damage.','heart'],
 ['surge','Live wire','Charge Storm twice as fast. A full charge fires automatically.','storm'],
 ['rich','Gold fever','Double kill coins but enemies climb 12% faster.','coin'],
 ['clone','Echo field','Four extra violet pins. Copies can split twice.','split'],
 ['spike','Glass blade','Deal double damage. Lose all but one heart.','crit'],
 ['storm','Static cut','Every third hit chains lightning to two other enemies.','bolt'],
 ['homing','Hunter','Weapons bend toward nearby enemies.','kunai'],
 ['scorch','Sunburst','Every third kill explodes into nearby foes.','pin']
];
const fresh=(path=0)=>({version:3,path,boons:0,ranks:{},coins:0,best:0,kills:0,runs:0,bosses:0,cleared:0,start:1,weapon:0,sound:true,motion:true,active:null,pin:-1,seconds:0,record:null,scar:null});
function restoreProfile(data){
 const p=Object.assign(fresh(),data,{version:3});
 if(!data.version){
  // The first version had no map, and its default retry always reset to wave 1.
  if(p.start===1)p.start=p.cleared+1;
  if(p.active){
   const g=p.active;
   g.rows=g.packs=g.packTime=g.waveTime=0;
   // Carry the fraction of health left on each original mask into the new curve.
   if(g.wave>=6)for(const e of g.enemies){
    const ratio=e.hp/e.max;
    e.max=Math.ceil((e.small?4:[11,8,25,8,14,16,70][e.k])*road.scale(g.wave));
    e.hp=Math.ceil(ratio*e.max)
   }
  }
 }
 return p
}
function cost(node,p){
 const rank=p.ranks[node[0]]||0;
 // Keep the deepest 40-rank path attainable after other branches fill up.
 return Math.round(node[4]*1.56**Math.min(20,rank)*1.17**Math.max(0,rank-20))
}
function gate(path,i,p){
 const n=path[i],prev=path[i-1];
 if((p.ranks[n[0]]||0)>=n[3])return 'Max';
 if(n[5]>Math.max(1,p.best))return 'Wave '+n[5];
 if(prev&&!p.ranks[prev[0]])return prev[1];
 return '';
}
function buy(path,i,p){
 const n=path[i],c=cost(n,p);
 if(gate(path,i,p)||p.coins<c||p.active)return false;
 p.coins-=c;p.ranks[n[0]]=(p.ranks[n[0]]||0)+1;return true
}
function recommend(p,run){
 const priorities={might:2,speed:2,crit:1.25,pegs:1.5,gold:1.6,cell:run?.why===-1?2:1,guard:run?.why>=0?2:.75,luck:1.4,wide:p.weapon===1?1.5:.5,blast:p.weapon===2?1.5:.5};
 let best=-1,price=Infinity;
 paths.forEach((path,x)=>path.forEach((n,y)=>{
  if(gate(path,y,p))return;
  const c=cost(n,p),score=c/(priorities[n[0]]||1);
  if(c<=p.coins&&score<price){best=x+y*5;price=score}
 }));
 return best
}
function pins(wave,rank,buff){
 const a=[],seed=Math.floor((wave-1)/3);
 for(let j=0;j<9;j++)for(let i=0;i<(j%2?8:7);i++){
  const x=200+(i-(j%2?3.5:3))*47+Math.sin(seed*2+j*1.6)*Math.min(7,seed*3);
  a.push({x,y:103+j*51,k:0})
 }
 // The pattern travels with the wave. Each pin has only one effect.
 const next=(offset,i)=>a[(offset+seed*19+i*29)%a.length];
 for(let i=0;i<5+(rank.gold||0);i++)next(10,i).k=1;
 for(let i=0;i<2+(rank.clone||0)+(buff.clone?4:0);i++){
  let n=i,peg=next(26,n);
  while(peg.k)peg=next(26,++n);
  peg.k=2
 }
 if(wave>=6){
  for(let i=0;i<4;i++){
   let n=i,peg=next(3,n);
   while(peg.k)peg=next(3,++n);
   peg.k=3
  }
 }
 return a
}
// Fixed-step circle contacts. The guide calls this exact resolver too.
function fly(s,pegs,dt,bounce){
 s.vy=Math.min(585,s.vy+955*dt);s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(s.x<s.r||s.x>W-s.r){
  s.x=clamp(s.x,s.r,W-s.r);s.vx*=-.86
 }
 const row=Math.round((s.y-103)/51)||0;
 if(row<0||row>8)return;
 const index=Math.floor(row/2)*15+(row%2)*7;
 for(let j=index;j<index+7+row%2;j++){
  const pin=pegs[j],dx=s.x-pin.x,dy=s.y-pin.y,r=Math.min(10,s.r)+(pin.k?8:5.7),d2=dx*dx+dy*dy;
  if(d2>=r*r)continue;
  const d=Math.sqrt(d2)||1,nx=dx/d,ny=dy/d,dot=s.vx*nx+s.vy*ny;
  s.x+=nx*(r-d+.05);s.y+=ny*(r-d+.05);
  if(dot>=0)continue;
  s.vx-=1.46*dot*nx;s.vy-=1.46*dot*ny;
  if(Math.abs(s.vx)<36)s.vx=(nx<0?-1:1)*85;
  s.vx=clamp(s.vx,-315,315);s.vy=Math.max(-125,s.vy);
  if(bounce)bounce(s,pin,j)
 }
}
class Run{
 constructor(profile,emit=()=>{},resume=null){
  this.p=profile;this.fx=emit;this.r=profile.ranks;
  this.towers=[];this.fanRemainder=[0,0,0];this.catches=0;this.turn=0;this.revived=false;
  if(resume)Object.assign(this,resume);
  else{
   this.wave=profile.start;this.maxHP=this.hp=3+this.level('guard')+(this.has(1)?1:0);
   this.maxTime=this.time=25+2*this.level('cell')+(this.has(2)?5:0);
   this.charge=0;this.kills=this.earned=this.bounces=this.victories=this.shots=this.hits=this.clock=0;
   this.streak=this.comboTime=this.bestCombo=this.cool=this.timer=this.spirit=this.uid=0;
   this.bullets=[];this.enemies=[];this.buff={};this.phase='ready';this.choices=[];
   this.populate(true)
  }
  this.pegs=pins(this.wave,this.r,this.buff);this.realm=road.land(this.wave,this.p);this.pin=road.pinOf(this.wave,this.p)
 }
 get path(){return this.p.path||0}
 get span(){return road.spanOf(this.p)}
 get finish(){return road.endOf(this.p)}
 has(i){return !!(this.p.boons&(1<<i))}
 level(k){return this.r[k]||0}
 save(){const {p,fx,r,pegs,...data}=this;return data}
 play(){
  if(this.phase!=='ready')return;
  this.phase='live';this.p.runs++;this.p.best=Math.max(this.wave,this.p.best)
 }
 count(){return Math.min(26,7+Math.floor((this.wave-1)*.85))}
 populate(first=false){
  const w=this.wave,n=this.count(),boss=w%5===0;
  this.pegs=pins(w,this.r,this.buff);this.realm=road.land(w,this.p);this.pin=road.pinOf(w,this.p);
  this.packTime=0;this.packs=0;this.rows=0;this.waveTime=0;
  this.turn=0;
  if(w>=6){
   this.total=0;this.killed=0;this.timer=0;
   this.rows=(boss?4:6)+((w*7+Math.floor(w/5))%3)+(w>45?1:0)+(w>180?2:0)+(w>400?1:0)+(w>640?1:0)-(w<15?2:0);
   for(let j=0;j<this.rows;j++)this.total+=road.formation(w,j,this.p).length;
   if(boss){this.total++;this.mob(6,200,510)}
   this.spawnPack();
   return
  }
  this.total=boss?1+Math.min(12,2+Math.floor(w/4)):n;
  this.killed=0;this.timer=0;
  if(boss){
   this.mob(6,200,first?450:530);
   for(let i=0;i<this.total-1;i++)this.mob(i%3===2?2:0,i%2?334:66,520+Math.floor(i/2)*83)
  }else{
   for(let i=0;i<n;i++){
    let x,y,k=0;
    if(w===1){
     [x,y,k]=[[200,407,0],[94,459,1],[306,459,1],[154,516,0],[246,516,0],[49,570,1],[351,570,1]][i]
    }else{
     const col=i%3,row=Math.floor(i/3);
     x=54+col*146+((row%2)*2-1)*15;
     y=480+row*76+(w%4===2?(col===1?0:45):w%4===3?(i%4)*18:(i%2)*29);
     if(w===4)x=200+(col-1)*86+Math.sin(row*1.8)*74;
     k=[0,1,0,0,1,1,0][(i+3*w)%7];
     if(i%6===1)k=2;
     if(w>=3&&i%5===2)k=3;
     if(w>=4&&i%6===4)k=4
    }
    this.mob(k,clamp(x,25,375),y)
   }
  }
 }
 spawnPack(){
  const row=this.packs++;
  for(const a of road.formation(this.wave,row,this.p)){
   const e=this.mob(a.k,a.x,(row?575:467)+a.y*.56);
   e.drift=a.drift;
   if(this.wave>=25&&e.id%7===0)e.ward=1;
   if(this.wave>=45&&(row+this.wave)%4===1&&a.k===this.realm%6)e.speed*=1.34
  }
  this.packTime=1.38+((this.wave+row)%3)*.14
 }
 mob(k,x,y,small=false){
  const w=this.wave;
  const scale=this.scale;
  const royal=w%this.span===0;
  const hp=Math.ceil((small?4:k===6&&w>5?(royal?275:90):[11,8,25,8,14,16,70][k])*scale);
  const id=++this.uid;
  this.enemies.push({id,k,x,origin:x,y,hp,max:hp,r:small?13:[20,17,23,17,20,20,46][k],small,
   speed:(small?36:[21,24,15,22,21,18,13][k])*(1.54+Math.min(1.55,(w-1)*.019))*(1-.04*this.level('snow'))*(this.buff.rich?1.12:1),
   action:1.5+id%5*.29,cold:0,hit:0,age:0});
  const e=this.enemies.at(-1);
  if(k===6){
   if(w>5)e.speed*=royal?1.45:1.13;
   if(royal)e.stages=2;
   if(w>5)e.ward=(royal?5:1)+Math.floor(Math.min(8,w/125));
   if(this.p.scar?.wave===w){e.hp=Math.min(e.max,this.p.scar.hp);e.ward=this.p.scar.ward||0;if(royal)e.stages=this.p.scar.stages??2}
  }
  return e
 }
 earn(amount,x,y){
  this.p.coins+=amount;this.earned+=amount;this.fx('gold',x,y,amount)
 }
 create(k,x,y,vx=0,vy=160,power=1,depth=0){
  const s={k,x,y,vx,vy,power,depth,r:[7,8+this.level('wide')*.85,11][k],life:0,b:0,trail:[],hit:[],spin:0,copy:false};
  if(this.bullets.length<125)this.bullets.push(s);
  return s
 }
 // In Volley, the simulation clock only advances for two seconds per launch.
 get waiting(){return this.path===2&&this.phase==='live'&&this.turn<=0}
 get barrel(){return this.path===1?200+Math.sin(this.clock*1.83)*165:200}
 launch(x){
  if(!this.waiting)return false;
  this.turn=2;
  const k=this.p.weapon;
  const volleys=2/weapons[k][2]*(1+.10*this.level('speed'))+this.fanRemainder[k];
  const n=Math.max(2,Math.floor(volleys));
  this.fanRemainder[k]=volleys-n;
  for(let i=0;i<n;i++){
   const t=(i-(n-1)*.5)/(n-1);
   this.drop(clamp(x+t*22,13,W-13),k,41,t*332,1,i===0)
  }
  return true
 }
 site(x,y){
  if(y>390||y<60)return -1;
  let id=-1,near=44*44;
  for(let j=0;j<45;j++){
   const a=this.pegs[j],d=(x-a.x)**2+(y-a.y)**2;
   if(d<near){near=d;id=j}
  }
  return id
 }
 place(x,y,k=this.p.weapon){
  if(this.path!==3||this.phase!=='live'||!weapons[k])return false;
  const id=this.site(x,y);
  if(id<0)return false;
  const old=this.towers.findIndex(t=>t.id===id);
  const previous=old>=0?this.towers.splice(old,1)[0]:this.towers.length===3?this.towers.shift():null;
  // Move an existing weapon's reload timer too, so a flurry of taps can't
  // bypass the firing rate. The queue also determines the next replacement.
  this.towers.push({id,k,fuel:7,cool:previous?.cool??0,count:previous?.count??0});
  this.fx('place',this.pegs[id].x,this.pegs[id].y,k);
  return true
 }
 defend(dt){
  for(const t of this.towers){
   t.fuel=Math.max(0,t.fuel-dt);
   t.cool-=dt;
   if(t.cool>0)continue;
   const peg=this.pegs[t.id];
   const arc=Math.sin(++t.count*2.39)*89;
   this.drop(peg.x,t.k,peg.y+21,arc,.95);
   t.cool=this.cool*(t.fuel>0?1.7:3.4)
  }
 }
 drop(aim,k=this.p.weapon,y=41,vx=0,boost=1,sound=true){
  this.shots++;
  const mirror=Math.random()<this.level('fan')*.12;
  const power=(this.buff.barrage?.78:1)*boost;
  const volley=(shift)=>{
   if(k===1){this.create(k,aim,y,vx+shift-80,165,power);this.create(k,aim,y,vx+shift+80,165,power)}
   else this.create(k,aim,y,vx+shift,160,power)
  };
  const side=this.shots%2?136:-136;
  volley(0);
  if(mirror)volley(side);
  if(this.buff.barrage)volley(mirror?-side:side);
  if(this.buff.bombs&&this.shots%4===0)for(let v of [-60,60])this.create(2,aim,y+1,v);
  this.cool=weapons[k][2]/(1+.10*this.level('speed'));
  if(sound)this.fx('drop',aim,y-6,k)
 }
 get power(){return (this.has(1)?1.15:1)*(1+this.level('might')*.2)*(this.buff.spike?2:1)*(1+.09*this.level('rage')*(this.maxHP-this.hp))}
 bounce(s,pin,j){
  // Count each pin once per weapon, even if it rattles or is recalled.
  if(s.b>=12||s.pins?.includes(j))return;
  (s.pins??=[]).push(j);
  s.b++;this.bounces++;
  // Normalize for the number of weapons in a volley and dense late-game boards.
  const charge=(pin.k?1:.5)*(s.k===2?1.6:s.k===1?.8:1)*12/Math.max(12,this.bullets.length);
  this.charge=Math.min(100,this.charge+charge*(this.has(3)?1.25:1)*(this.buff.surge?2:1)*(1+.15*this.level('thunder')));
  this.fx('peg',pin.x,pin.y,pin.k,j);
  if(pin.k===3&&!s.rune){
   s.rune=true;
   if(this.pin===1)this.create(0,400-s.x,s.y,0,245,s.power,2).rune=true;
   if(this.pin===3)this.charge=Math.min(100,this.charge+8);
   if(this.pin===4||this.pin===11){
    for(const dx of [-132,132])this.create(this.pin===4?1:s.k,s.x,s.y,dx,150,s.power,2).rune=true
   }
   if(this.pin===7){
    const bomb=this.create(2,s.x,s.y,0,250,s.power,2);bomb.rune=true;bomb.life=2.4
   }
  }
  if(pin.k===1){
   s.power=Math.min(16,s.power*2);
   if(Math.random()<this.level('loot')*.025)this.earn(1,pin.x,pin.y)
  }
  if(pin.k===2&&!s.copy&&s.depth<(this.buff.clone?2:1)){
   s.copy=true;
   const twin=this.create(s.k,pin.x,pin.y+18,-s.vx||95,136,s.power,s.depth+1);twin.b=s.b;twin.pins=s.pins.slice()
  }
 }
 guardian(e,speed,dt){
  const id=this.realm,low=e.hp<e.max/2;
  e.shield=(id===2||id===10)&&this.enemies.some(a=>a!==e&&a.hp>0&&a.y<e.y+40);
  if(id===1)e.x=200+Math.sin(e.age*1.5)*151;
  if(id===2)e.x=200+Math.sin(e.age*.56)*73;
  if(id===8)e.x=200+Math.tanh(4*Math.sin(e.age*1.6))*125;
  if(id===6||id===11)if(low)e.y-=speed*dt*.85;
  if((id===4||id===11)&&low&&!e.summoned){
   e.summoned=true;
   this.total++;this.mob(4,e.x,e.y+76)
  }
  if([0,3,7,9,11].includes(id)&&e.action<0){
   if(id===7){
    for(const a of this.enemies)if(a!==e)a.y-=34;
    e.action=3.1
   }else{
    if(id===0)e.x+=(200-e.x)*Math.min(1,dt*9);
    e.y-=speed*dt*(id===9?3:1.85);
    if(e.action<-.46)e.action=id===9?2.3:3.6
   }
  }
 }
 damage(e,v,crit=false){
  if(e.hp<=0)return;
  if(e.ward>0){
   e.ward--;e.hit=.12;this.fx('break',e.x,e.y,e.ward);return
  }
  const n=Math.max(1,Math.round(v*(e.shield?.42:1)));
  e.hp-=n;e.hit=.115;
  if(this.buff.freeze)e.cold=2;
  if(e.hp<e.max*this.level('finish')*.04)e.hp=0;
  // Realm guardians break away at the two marks on their life bar.
  // Move the fight across the board and give the next escort a head start.
  if(e.stages>0&&e.hp<=e.max*e.stages/3){
   e.hp=Math.ceil(e.max*e.stages/3);
   e.y=535;e.x=e.origin=e.stages===2?82:318;e.age=0;e.action=1.55;
   e.stages--;e.ward=3;e.cold=0;
   if(this.packs<this.rows)this.spawnPack();
   this.fx('stage',e.x,e.y,3-e.stages)
  }
  this.fx('hit',e.x,e.y,n,crit);
  if(e.hp>0)return;
  this.kills++;this.killed++;this.p.kills++;
  this.comboTime=1.65;this.streak++;this.bestCombo=Math.max(this.streak,this.bestCombo);
  const value=(e.k===6?14:e.small?1:e.k===2?3:2)+Math.floor(this.wave/130);
  // Carry partial coins so a Bounty rank pays even on 2-coin kills.
  const bounty=value*(this.has(2)?1.25:1)*(1+this.level('luck')*.12)*(this.buff.rich?2:1)*(1+Math.min(10,this.streak-1)*.055)+(this.fraction||0);
  const reward=Math.floor(bounty);
  this.fraction=bounty-reward;
  this.earn(reward,e.x,e.y);this.time=Math.min(this.maxTime,this.time+(this.killed<=32?this.level('leech')*.01:0));
  this.fx('kill',e.x,e.y,e.k,this.streak);
  if(e.k===4){
   this.total+=2;
   for(let sign of [-1,1])this.mob(1,clamp(e.x+sign*23,20,380),e.y+36,true)
  }
  if(e.k===6)this.p.bosses++;
  if(this.buff.scorch&&this.kills%3===0)this.boom(e.x,e.y,52,14*this.power*this.stormScale)
 }
 boom(x,y,r,v){
  this.fx('boom',x,y,r);
  for(const e of this.enemies.slice())if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<r+e.r)this.damage(e,v)
 }
 hit(s,e){
  this.hits++;
  const k=s.k,crit=s.rune&&this.pin===10||Math.random()<.06+.06*this.level('crit');
  const effect=s.rune?this.pin:-1;
  if(effect===6)for(const a of this.enemies)if(Math.hypot(a.x-e.x,a.y-e.y)<95)a.cold=Math.max(2,a.cold);
  if(effect===9&&!s.hit.length)this.time=Math.min(this.maxTime,this.time+.045);
  let v=weapons[k][3]*this.power*s.power*(1+(.10+.05*this.level('pegs'))*s.b)*(crit?3+this.level('bite'):1)*(k===1?1+.15*this.level('wide'):k===2?1+.15*this.level('blast'):1);
  if(effect===5)v+=e.hp*.20;
  if(effect===2&&(e.k===2||e.k===6))v*=3;
  const x=e.x,y=e.y;
  if(effect===0)this.boom(x,y,68,v*.7);
  if(k===2)this.boom(x,y,75+this.level('blast')*10,v);
  else this.damage(e,v*(e.k===2&&v<25?.64:1),crit);
  if(Math.random()<this.level('spark')*.06||this.buff.storm&&this.hits%3===0){
   for(const other of this.enemies.filter(a=>a.hp>0&&a!==e&&Math.hypot(a.x-x,a.y-y)<163).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,2)){
    this.fx('zap',x,y,other.x,other.y);this.damage(other,v*.75)
   }
  }
  s.hit.push(e.id);
  return k!==0||s.hit.length>=2+this.level('pierce')
 }
 get scale(){
  const w=this.wave;
  if(!this.path||w<6)return road.scale(w);
  const base=road.scale(Math.min(w,this.finish))*(1+.007*Math.min(w,this.finish));
  return base*1.055**clamp(w-this.finish,0,300)
 }
 get stormScale(){
  return this.wave<=5?1.10**Math.max(0,this.wave-4):.9+this.scale**.64*.075
 }
 storm(){
  if(this.phase!=='live'||this.charge<100||!this.enemies.some(e=>e.hp>0&&e.y<=H+e.r))return false;
  this.charge=0;this.fx('storm',200,324);
  for(const e of this.enemies.slice())if(e.hp>0&&e.y<=H+e.r){
   e.ward=0;this.fx('zap',200,10,e.x,e.y);this.damage(e,24*this.power*(this.has(3)?1.3:1)*(1+.30*this.level('fury'))*this.stormScale)
  }
  return true
 }
 won(){
  this.victories++;
  // Keep the furthest cleared wave for quick retries, even during replays.
  if(this.wave>=this.p.cleared)this.p.start=this.wave+1;
  if(this.p.scar?.wave===this.wave)this.p.scar=null;
  if(this.wave===this.finish&&!this.p.record)this.p.record={runs:this.p.runs,kills:this.p.kills,seconds:this.p.seconds};
  this.p.cleared=Math.max(this.wave,this.p.cleared);
  const boss=this.wave%5===0;
  this.time=Math.min(this.maxTime,this.time+(boss?3:1)+(this.buff.rebate?1:0));
  if(boss)this.hp=Math.min(this.maxHP,this.hp+1+this.level('mend'));
  this.earn(4+Math.min(100,this.wave)+(boss?Math.floor(this.wave*.6):0),200,315);
  this.fx('win',200,275,this.wave,boss);
  this.phase='gap';this.timer=.95
 }
 choose(key){
  if(this.phase!=='pick'||!this.choices.includes(key))return;
  this.buff[key]=true;
  if(key==='rebate')this.time=Math.min(this.maxTime,this.time+5);
  if(key==='heart'){this.maxHP+=2;this.hp=this.maxHP}
  if(key==='spike')this.hp=1;
  this.advance()
 }
 advance(){
  this.wave++;this.p.best=Math.max(this.wave,this.p.best);
  this.phase='live';this.populate();this.fx('wave',200,225,this.wave)
 }
 over(why){
  const boss=this.enemies.find(e=>e.k===6&&e.hp>0);
  if(boss&&this.wave>this.p.cleared)this.p.scar={wave:this.wave,hp:boss.hp,ward:boss.ward,stages:boss.stages};
  this.why=why;this.phase='over';this.p.active=null;this.fx('over',200,300,why)
 }
 step(dt,aim,fire){
  if(this.phase==='gap'){
   this.timer-=dt;
   if(this.timer<=0){
    if(this.wave%this.span===0&&this.wave<=this.finish){
     this.over(-3);return
    }
    if(this.p.trial){this.over(-4);return}
    const options=perks.filter(q=>!this.buff[q[0]]);
    if(options.length&&this.victories%3===0){
     this.choices=[];
     while(options.length&&this.choices.length<3)this.choices.push(options.splice(Math.floor(Math.random()*options.length),1)[0][0]);
     this.phase='pick';this.fx('pick')
    }else this.advance()
   }
   return
  }
  if(this.phase!=='live')return;
  if(this.waiting){
   this.enemies=this.enemies.filter(e=>e.hp>0);
   if(!this.enemies.length&&this.packs>=this.rows)this.won();
   return
  }
  if(this.path===2)this.turn=Math.max(0,this.turn-dt);
  if(this.path===3&&this.towers.length<3)return;
  this.clock+=dt;this.p.seconds+=dt;this.waveTime+=dt;this.time-=dt;this.cool-=dt;
  if((this.comboTime-=dt)<=0)this.streak=0;
  if(this.path===1){
   if(this.cool<=0)this.drop(this.barrel,this.p.weapon,41,0,.68)
  }else if(this.path===3)this.defend(dt);
  else if(!this.path&&fire&&this.cool<=0)this.drop(aim);
  if(this.level('wisp')&&(this.spirit-=dt)<=0){
   this.spirit=3/this.level('wisp');this.create(0,20+Math.random()*360,38)
  }
  if(this.packs<this.rows){
   this.packTime-=dt;
   if(!this.enemies.length)this.packTime=Math.min(.59,this.packTime);
   if(this.packTime<=0)this.spawnPack()
  }
  for(let i=this.bullets.length-1;i>=0;i--){
   const s=this.bullets[i];s.life+=dt;
   if(!s.returned&&!s.spent&&(this.buff.homing||s.rune&&this.pin===8)){
    let d=130,target;
    for(const e of this.enemies){
     const dist=Math.hypot(e.x-s.x,e.y-s.y);
     if(e.hp>0&&e.y>=s.y&&dist<d){d=dist;target=e}
    }
    if(target)s.vx=clamp(s.vx+(target.x-s.x)*dt*18,-280,280)
   }
   if(s.returned){
    s.y+=s.vy*dt;s.x+=s.vx*dt;
    if(s.x<s.r||s.x>W-s.r){s.x=clamp(s.x,s.r,W-s.r);s.vx*=-1}
    if(s.y<GATE){this.bullets.splice(i,1);continue}
   }else if(s.spent)s.y+=dt*460;
   else if(s.life<2.35)fly(s,this.pegs,dt,(o,p,j)=>this.bounce(o,p,j));
   else {s.y+=dt*500;s.x=clamp(s.x,s.r,W-s.r)}
   s.spin+=dt*(s.vx>0?1:-1)*(s.k===1?14:6);
   if(this.path===1&&!s.returned&&!s.passed&&s.y>=595-s.r){
    s.passed=true;
    const offset=s.x-clamp(aim,52,W-52);
    if(Math.abs(offset)<=52+s.r){
     s.y=595-s.r;s.vy=-730;s.vx=offset*4.6;s.returned=true;s.spent=false;
     s.power*=3;s.hit=[];s.trail=[];this.catches++;
     this.charge=Math.min(100,this.charge+3);
     this.time=Math.min(this.maxTime,this.time+.12);
     this.fx('catch',s.x,s.y,this.catches)
    }
   }
   let done=false;
   if(!s.spent)for(const e of this.enemies){
    if(e.hp>0&&e.y<H+e.r&&!s.hit.includes(e.id)&&(s.x-e.x)**2+(s.y-e.y)**2<(s.r+e.r+2)**2&&this.hit(s,e)){done=true;break}
   }
   if(done&&this.path===1&&!s.returned&&!s.passed){s.spent=true;done=false}
   if(s.y>H+s.r){
    if(!s.hit.length&&!s.recalled&&Math.random()<.1*this.level('echo')){s.x=aim;s.y=41;s.recalled=true;s.passed=false;s.life=0;s.vy=180;s.trail=[]}
    else done=true
   }
   if(done)this.bullets.splice(i,1)
  }
  if(this.buff.surge&&this.charge>=100)this.storm();
  for(const e of this.enemies){
   if(e.hp<=0)continue;
   e.hit-=dt;e.cold-=dt;e.action-=dt;
   e.age=(e.age||0)+dt;
   const speed=e.speed*(e.cold>0?.45:1);
   e.y-=dt*speed*(e.k===3&&e.action<0?4:1);
   if(e.k===3&&e.action<-.5)e.action=3.3;
   if(e.k===1||e.k===6||e.k===4){
    const center=e.k===6?200:e.origin;
    const arc=Math.sin(this.clock*(e.k===6?.93:1.85)+e.id)*(e.k===6?122:e.k===4?47:27);
    e.x=clamp(e.origin+(center+arc-e.origin)*Math.min(e.age,1),e.r+2,W-e.r-2)
   }
   if(e.drift)e.x=clamp(e.origin+e.drift*Math.sin(e.age*1.45)*61,23,377);
   if(e.k===6&&this.wave>5)this.guardian(e,speed,dt);
   if(e.k===5&&e.action<=0){
    e.action=3;
    for(const a of this.enemies)if(a.hp>0&&a.hp<a.max&&a!==e&&Math.hypot(a.x-e.x,a.y-e.y)<120){
     a.hp=Math.min(a.stages===undefined?a.max:Math.ceil(a.max*(a.stages+1)/3),a.hp+Math.ceil(a.max*.16));this.fx('heal',a.x,a.y)
    }
   }
   if(e.y-e.r<GATE){
    this.hp-=e.k===6?this.hp:1;
    if(e.k!==6)e.hp=0;this.fx('leak',e.x,GATE);
    if(this.hp<=0){
     if(this.has(4)&&!this.revived){
      this.revived=true;this.hp=this.maxHP;this.charge=100;
      if(e.k===6){e.y=510;e.action=2.4}
      this.fx('revive',200,200)
     }else{this.over(e.k);return}
    }
   }
  }
  this.enemies=this.enemies.filter(e=>e.hp>0);
  if(!this.enemies.length&&!(this.packs<this.rows)){this.won();return}
  if(this.time<=0){this.time=0;this.over(-1)}
 }
}
if(typeof module!=='undefined')module.exports={restoreProfile,FINISH,road,recommend,Run,fresh,paths,cost,buy,perks,gate,STEP,fly};
