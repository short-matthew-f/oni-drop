// Each realm owns an enemy mix, a special peg and a different guardian.
const journey = (() => {
 const realms=[
  ['Lantern Pass','Oni King','Ember','bomb','Shots explode on contact.','Watch his horns. He lunges up the middle.',[0,0,1,2,3,4]],
  ['Saltwater Steps','Tide Serpent','Undertow','split','Pull a second blade into the next lane.','The serpent swims from wall to wall. Lead it with twin blades.',[1,1,0,3,5,4]],
  ['Iron Keep','Iron Shogun','Anvil','anvil','Triple the next hit against armor or a boss.','His armor cracks when you clear his two guards.',[2,0,2,0,5,3]],
  ['Storm Spire','Thunder Roc','Spark','storm','Each charged peg gives 8 extra Storm charge.','Save Storm for the dive after the warning flash.',[3,1,3,0,2,4]],
  ['Blossom Maze','Fox Queen','Petal','star','Release a pair of spinning stars.','Another fox appears at half health. Bomb the litter.',[4,1,3,4,0,2]],
  ['Moss Hollow','Marsh Titan','Briar','crit','A hit cuts another 20% of current health.','Kappa heal the Titan. Take out green masks first.',[5,5,0,2,3,4]],
  ['Snowbound Peak','Frost Wolf','Rime','ice','Freeze a struck pack for two seconds.','The wolf speeds up as it loses health.',[2,3,1,0,3,5]],
  ['Caldera','Lava Beast','Meteor','bomb','Release a bomb that falls straight down.','The Beast pushes its whole pack up the board when it roars.',[2,2,3,4,0,0]],
  ['Bamboo Heights','Wind Mantis','Gale','kunai','Weapons curve toward the closest mask.','The mantis dodges across three lanes. Cover the middle.',[1,3,1,5,3,4]],
  ['Moonlit Pools','Moon Rabbit','Moon','bolt','The first hit restores a sliver of energy.','The rabbit bounds up the board between rests.',[4,3,4,0,1,5]],
  ['Golden Terrace','Sun Lion','Dawn','pin','Make every hit a critical hit.','Clear its escorts to remove the golden shield.',[2,5,4,2,3,0]],
  ['Last Eclipse','Eclipse Dragon','Eclipse','split','A charged shot splits into three.','The dragon dives, summons foxes and surges at half health.',[3,2,5,4,1,2]]
 ].map(([name,boss,pin,icon,desc,hint,mix],id)=>({id,name,boss,pin,icon,desc,hint,mix}));
 const span=65,finish=span*realms.length;
 const spanOf=p=>p?.path?10:span;
 const endOf=p=>spanOf(p)*realms.length;
 const land=(w,p)=>Math.floor((w-1)/spanOf(p))%realms.length;
 const region=(w,p)=>realms[land(w,p)];
 const title=(w,p)=>w>endOf(p)?'Endless':region(w,p).name;
 const pinOf=(w,p)=>p.pin>=0&&p.pin<realms.length&&(p.pin+1)*spanOf(p)<=p.cleared?p.pin:land(w,p);
 // Difficulty is a function of the wave alone. A forge purchase always buys
 // the same advantage whether the player reached this fight early or late.
 function scale(w){
  if(w<=5)return (2.2+.92*(w-1))*1.13**(w-1);
  const points=[[5,7],[10,9],[20,18],[40,39],[80,120],[160,460],[320,1700],[640,5200],[finish,7100]];
  for(let i=1;i<points.length;i++){
   const [b,y]=points[i],[a,x]=points[i-1];
   if(w<=b)return x*(y/x)**((w-a)/(b-a))
  }
  return 7100*1.025**Math.min(500,w-finish)
 }
 // A column, fork, crossing pair, spiral, fan, chevron, sweep, or flanking rush.
 // Columns are splayed within each pack to leave lanes under the pegs.
 function formation(w,row,p){
  const id=land(w,p),g=region(w,p),boss=w%5===0;
  const pattern=(Math.floor((w-1)/5)*3+(w-1)%5+id)%8;
  const width=boss?2+(w>90?1:0):Math.min(6,2+((row+w)%3)+(w>24?1:0)+(w>240?1:0));
  const pack=[];
  for(let j=0;j<width;j++){
   const f=j/(width-1),alt=row%2?1:-1;
   let x=40+320*f,y=0;
   switch(pattern){
    case 0:x=200+alt*66+(f-.5)*Math.min(210,62*width);y=j*20;break;
    case 1:x=200+(f-.5)*(row%3===0?285:198);y=80*Math.abs(f-.5);break;
    case 2:x=40+320*f;y=(j%2)*36;break;
    case 3:x=200+Math.cos(row*1.6+w)*61+(f-.5)*212;y=(1-f)*50;break;
    case 4:x=200+(f-.5)*(200+row%3*62);y=50*Math.sin(f*Math.PI);break;
    case 5:y=140*Math.abs(f-.5);break;
    case 6:x=200+75*Math.sin(row+w)+(f-.5)*200;y=f*70;break;
    case 7:x=200+Math.sign(f-.5)*65+(f-.5)*200;y=(j%2)*40;break
   }
   if(boss){x=j===2?200:j===1?337:63;y=j===2?60:0}
   let k=g.mix[(w*3+row*5+j+Math.floor(w/5))%g.mix.length];
   if(!boss&&j===0&&row%3===2)k=(w+row)%6;
   if(id===0&&w>12&&row%3===1&&j===1)k=5;
   pack.push({k,x:Math.max(26,Math.min(374,x)),y,drift:pattern===2||id===1||id===8?alt*(j%2?1:-1):0})
  }
  return pack
 }
 return {realms,span,finish,spanOf,endOf,land,region,title,pinOf,scale,formation}
})();
if(typeof module!=='undefined')module.exports=journey;
