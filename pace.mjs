// Run with node pace.mjs [aim|sweep|casual|bomb|mix|idle] [--seed=1] [--runs]
// aim, bomb and mix track the leader and pick preferred charms. sweep takes
// the first card and taps Storm after 1s. casual swipes without tapping Storm.
// idle just holds the center. All styles shop until no suggestion is affordable.
// Every trial starts from fresh(), with no grants and no shortened physics.
// --pin=0..11 locks an earned pin starting in the next realm.
// --budget=human models reading the report, comparing charms and using the shop.
// --weapon=0|1|2 fixes the loadout. --shop=power prefers damage and income.
// --start=home|latest overrides the default retry only for checkpoint comparisons.
// --goal=N, --limit=N and --stall=N bound the target wave and retry counts.
import engine from './engine.js';
const {Run,fresh,paths,gate,cost,buy,STEP,FINISH=40,recommend}=engine;
const flags=Object.fromEntries(process.argv.slice(2).map(a=>a.replace(/^--/,'').split('=')));
const style=process.argv.slice(2).find(a=>!a.startsWith('--'))||'aim';
if(!['aim','sweep','casual','bomb','mix','idle'].includes(style))throw Error('Unknown style');
const goal=Number(flags.goal??FINISH),limit=Number(flags.limit??600),stall=Number(flags.stall??25);
const realmSize=engine.road?.span??40;
const pin=Number(flags.pin??-1),budget=flags.budget??'fast';
if(!Number.isInteger(pin)||pin< -1||pin>11)throw Error('Use --pin=0 through --pin=11 or omit it');
if(!['human','fast'].includes(budget))throw Error('Use --budget=human or --budget=fast');
const fixed=Number(flags.weapon??(style==='bomb'?2:style==='aim'?1:0));
if(![0,1,2].includes(fixed))throw Error('Use --weapon=0, 1 or 2');
const initialSeed=Number(flags.seed??1);
if(![goal,limit,stall].every(v=>Number.isSafeInteger(v)&&v>0)||!Number.isSafeInteger(initialSeed)){
 throw Error('Expected positive whole wave and run limits and an integer seed')
}
let seed=initialSeed;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

const priority=['might','speed','luck','pegs','gold','crit','cell','thunder','clone','leech','loot','wide','guard','bite','fury','fan','blast','pierce','spark','echo','snow','mend','wisp','finish','rage'];
const charms=['surge','rich','clone','spike','storm','homing','bombs','scorch','barrage'];
const nodes=paths.flatMap((path,col)=>path.map((node,i)=>({path,i,node,id:col+paths.length*i})));
function nextPurchase(p,g){
 if(recommend&&flags.shop!=='power'){
  const id=recommend(p,g);
  return nodes.find(n=>n.id===id)
 }
 // Independent shopper for comparison with the suggestion in the Forge.
 let best,score=Infinity;
 for(const n of nodes){
  if(gate(n.path,n.i,p))continue;
  const price=cost(n.node,p),weight=price*(1+.09*priority.indexOf(n.node[0]));
  if(price<=p.coins&&weight<score){best=n;score=weight}
 }
 return best
}

const p=fresh(),summary=[],total={};
let stalled=0,repeat=0,lastStart=0,status='run limit';
const inc=(row,k,n=1)=>{row[k]=(row[k]||0)+n};
for(let i=1;i<=limit;i++){
 if(flags.start==='home')p.start=1;
 if(flags.start==='latest')p.start=1+5*Math.floor(p.cleared/5);
 p.weapon=fixed;
 if(pin>=0&&p.cleared>=(pin+1)*realmSize)p.pin=pin;
 const start=p.start,previous=p.cleared,g=new Run(p);
 const district=Math.floor(previous/realmSize);
 const realm=summary[district]??={realm:district+1};
 let frame=0,x=200,dest=x,charged=0,picks=0,gaps=0,storms=0;
 const target=['aim','mix','bomb'].includes(style);
 g.play();
 while(g.phase!=='over'&&(p.cleared<goal||g.phase==='gap'&&goal%realmSize===0)){
  if(g.phase==='pick'){
   const pref=target&&charms.find(a=>g.choices.includes(a));
   g.choose(pref||g.choices[0]);
   picks++;
  }
  if(g.phase==='live'){
   if(target&&frame%34===0){
    let front;
    for(const e of g.enemies)if(e.hp>0&&(!front||e.y<front.y))front=e;
    if(front)dest=Math.max(18,Math.min(382,front.x+26*Math.random()-13));
    if(style==='mix'&&!('weapon' in flags))p.weapon=front?.k===6?0:g.enemies.length>7?2:1;
   }
   if(target)x+=Math.sign(dest-x)*Math.min(5,Math.abs(dest-x));
   else if(style!=='idle')x=18+Math.abs(364-(g.clock*226)%728);
   if((target||style==='sweep')&&g.charge>=100&&++charged>(target?26:120)&&g.storm()){
    charged=0;storms++
   }
   frame++;
  }else if(g.phase==='gap')gaps++;
  else throw Error('Unhandled phase '+g.phase);
  g.step(STEP,x,true)
 }
 const finished=p.cleared>=goal;
 const realmClear=g.why===-3;
 const buys=[];
 if(!finished){
  for(;;){
   const n=nextPurchase(p,g);
   if(!n||!buy(n.path,n.i,p))break;
   buys.push(n.node[0])
  }
 }
 stalled=p.cleared>previous?0:stalled+1;
 repeat=lastStart===start?repeat+1:0;lastStart=start;
 const combat=frame*STEP,gap=gaps*STEP;
 // Estimated player decisions in seconds, never added to the simulated clock.
 // Human budget: 5s per charm, 5s to read a loss or 9s to inspect a realm
 // clear, 4s to open and inspect the Forge plus 3s per purchased rank.
 const decisions=budget==='human'
   ?picks*5+(finished?0:realmClear?9:5)+(buys.length?4+buys.length*3:0)
   :picks*2+buys.length*1.5+(finished?0:3);
 for(const row of [realm,total]){
  row.cleared=p.cleared;
  row.ranks=Object.values(p.ranks).reduce((a,b)=>a+b,0);
  row.maxDry=Math.max(stalled,row.maxDry||0);
  row.maxRepeats=Math.max(repeat,row.maxRepeats||0);
  const metrics={runs:1,energy:+(g.why===-1),breach:+(g.why>=0),picks,storms,coins:g.earned,
   kills:g.kills,combat,gap,decisions,combined:combat+gap+decisions};
  for(const [k,v] of Object.entries(metrics))inc(row,k,v);
 }
 if('runs' in flags)console.log(i,start,'->',g.wave,finished?'goal':realmClear?'realm':g.why===-1?'energy':'gate',
  Math.round(combat)+'s',g.earned+'c',buys.join(',')||'save',p.coins+' left');
 if(finished){status='clear';break}
 if(stalled>=stall){status='stalled';break}
}
function minutes(row){
 const {combat,gap,decisions,combined,...stats}=row;
 const min=t=>+(t/60).toFixed(2);
 return {...stats,combatMin:min(combat),gapMin:min(gap),decisionEstMin:min(decisions),totalEstMin:min(combined)}
}
if(!('quiet' in flags))console.table(summary.map(minutes));
console.log(JSON.stringify({style,seed:initialSeed,goal,pin,budget,status,...minutes(total)}))
