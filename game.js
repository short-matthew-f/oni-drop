'use strict';
const $=id=>document.getElementById(id),sheet=$('sheet'),content=$('content');
const key='oni-drop.v1';
let p=fresh();
try{Object.assign(p,JSON.parse(localStorage.getItem(key))||{})}catch{}
let game=new Run(p,emit,p.active),mode='',aim=p.active?.aim??208,ptr=null,queued=false,space=false,dir=0;
let last=0,acc=0,elapsed=0,autosave=0,selected=0,noticeTimer,audioCtx,saved=true;
const buttons=[...document.querySelectorAll('.weapon')];
const active=()=>!['ready','over'].includes(game.phase);
function save(){
 p.active=active()?{...game.save(),aim}:null;
 try{localStorage.setItem(key,JSON.stringify(p));saved=true;return true}
 catch{if(saved)notice('Storage unavailable · Keep this tab open');saved=false;return false}
}
window.saveGame=save;
window.canReload=()=>saved&&ptr===null&&!space&&(!mode&&!active()||['pause','over'].includes(mode));
function notice(txt){
 $('notice').textContent=txt;$('notice').hidden=false;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,1650)
}
function unlockAudio(){
 if(!p.sound)return;
 try{
  audioCtx??=new(window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
 }catch{}
}
const mutedUntil={};
function sfx(type,a=0){
 if(!audioCtx||!p.sound)return;
 const c=audioCtx,at=c.currentTime;
 if(mutedUntil[type]>at)return;
 mutedUntil[type]=at+(type==='peg'?.056:.037);
 const tone=(f,to,d,v=.038,w='sine',delay=0)=>{
  const o=c.createOscillator(),g=c.createGain(),t=at+delay;
  o.type=w;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.01)
 };
 switch(type){
  case 'peg':tone(a?1280:740+rand()*220,a?1690:660,.115,a?.043:.018);break;
  case 'drop':tone([510,740,215][a],110,.12,.04,'triangle');break;
  case 'hit':tone(230,48,.08,.05,'square');break;
  case 'kill':tone(420,61,.15,.055,'triangle');tone(1250,1650,.15,.035,'sine',.05);break;
  case 'boom':case 'storm':tone(136,34,.42,.104,'triangle');tone(362,40,.23,.032,'sawtooth');break;
  case 'leak':case 'over':tone(235,55,.5,.067,'triangle');break;
  case 'win':case 'buy':tone(700,705,.16);tone(1090,1130,.25,.044,'sine',.088);break;
  case 'tap':tone(580,850,.07,.038,'triangle');break
 }
}
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=10000?(n/1000).toFixed(1)+'k':n.toLocaleString('en-US');
function picture(name){
 const c=document.createElement('canvas');c.width=c.height=24;c.getContext('2d').drawImage(icon(name),0,0);return c
}
function images(parent){for(const el of parent.querySelectorAll('[data-icon]'))el.replaceChildren(picture(el.dataset.icon))}
const pic=k=>'<i data-icon="'+k+'"></i>';
function setText(id,txt){if($(id).textContent!==String(txt))$(id).textContent=txt}
function fill(id,n){
 const val=Math.min(100,Math.max(0,Math.floor(n)))+'%';
 if($(id).style.getPropertyValue('--fill')!==val)$(id).style.setProperty('--fill',val)
}
function hud(){
 const g=game;
 setText('number',String(g.wave).padStart(2,'0'));setText('kills',g.killed+' / '+g.total);
 setText('time',Math.ceil(g.time)+'s');setText('cash',fmt(p.coins));
 fill('progress',100*g.killed/g.total);fill('bar',100*g.time/g.maxTime);fill('storm',g.charge);
 document.querySelector('main').classList.toggle('low',g.time<=5);
 if($('hearts').dataset.hp!==g.hp+'/'+g.maxHP){
  const h=$('hearts');h.replaceChildren();
  for(let j=0;j<g.maxHP;j++){const c=picture('heart');if(j>=g.hp)c.className='spent';h.append(c)}
  h.dataset.hp=g.hp+'/'+g.maxHP;h.setAttribute('aria-label',h.dataset.hp+' hearts')
 }
 if(g.charge>=100&&!$('storm').classList.contains('ready')&&!g.buff.surge&&p.runs<=2)notice('Storm ready · Tap the blue bolt!');
 $('storm').classList.toggle('ready',g.charge>=100);setText('charge',g.charge>=100?'Ready!':Math.floor(g.charge)+'%')
}
function refresh(){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===p.weapon)));
 $('sound').firstChild.replaceChildren(picture(p.sound?'sound':'mute'));hud()
}
function chooseWeapon(i){
 p.weapon=i;refresh();sfx('tap');save();
 if(matchMedia('(max-aspect-ratio:1/1)').matches)notice(weapons[i][0]+' · '+weapons[i][1])
}
function release(){ptr=null;queued=space=false;dir=0}
function aimAt(e){
 const r=field.getBoundingClientRect();
 aim=clamp((e.clientX-r.left)*W/r.width,17,383)
}
function begin(){if(game.phase==='ready'){game.play();save()}}
field.addEventListener('pointerdown',e=>{
 if(mode||ptr!==null||e.button!==0)return;
 e.preventDefault();unlockAudio();field.setPointerCapture(e.pointerId);ptr=e.pointerId;
 aimAt(e);begin();queued=true
});
field.addEventListener('pointermove',e=>{if(!mode&&(ptr===e.pointerId||ptr===null&&e.pointerType==='mouse'))aimAt(e)});
for(const name of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(name,e=>{if(ptr===e.pointerId)ptr=null});
field.oncontextmenu=e=>e.preventDefault();
window.addEventListener('keydown',e=>{
 if(mode)return;
 if(['Space','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 unlockAudio();
 if(e.code==='Space'){space=queued=true;begin()}
 if(['ArrowLeft','KeyA'].includes(e.code))dir=-1;
 if(['ArrowRight','KeyD'].includes(e.code))dir=1;
 if(['KeyP','Escape'].includes(e.code))pause();
 if(e.code==='KeyF')openForge();
 if(e.code==='KeyS'||e.code==='KeyX')strike();
 if(['1','2','3'].includes(e.key))chooseWeapon(Number(e.key)-1)
});
window.addEventListener('keyup',e=>{
 if(e.code==='Space')space=false;
 if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))dir=0
});
function strike(){
 if(!game.storm())notice(game.charge>=100?'Storm ready for the next wave':'Bounce off pegs to charge Storm')
}
document.addEventListener('pointerdown',unlockAudio,{capture:true});
buttons.forEach((b,i)=>b.onclick=()=>chooseWeapon(i));
$('storm').onclick=strike;
$('forge').onclick=()=>openForge();
$('sound').onclick=toggleSound;
$('pause').onclick=pause;
function toggleSound(){p.sound=!p.sound;unlockAudio();refresh();sfx('tap');save()}
function hide(){
 mode='';sheet.close();content.replaceChildren();last=0;refresh();save()
}
function retry(){
 game=new Run(p,emit);fx.length=flashes.length=0;shake=glow=danger=0;aim=208;
 hide()
}
function show(name,body){
 mode=name;release();$('notice').hidden=true;save();
 content.innerHTML=body;images(content);
 if(!sheet.open)sheet.showModal();
 if(name!=='forge')sheet.scrollTop=0
}
const closeBtn='<button class="close" aria-label="Close" data-do="back">'+pic('close')+'</button>';
const action=(key,txt,cls='')=>'<button data-do="'+key+'" class="'+cls+'">'+txt+'</button>';
const coins=n=>'<span class="coins">'+pic('coin')+fmt(n)+'</span>';
const header=(txt,extra='',close=true)=>'<div class="row"><h1>'+txt+'</h1>'+extra+(close?closeBtn:'')+'</div>';
function pause(){
 const buffs=perks.filter(q=>game.buff[q[0]]);
 show('pause',header(active()?'Paused':'How to play')+
 '<p>Hold and drag to rain weapons. Stop the masks before they reach the red line. Clear a wave for +1s of energy. Beat a boss for +3s and a checkpoint.</p>'+
 '<div class="legend">'+pic('pin')+'Gold pegs double damage.'+pic('split')+'Violet pegs copy weapons.'+pic('storm')+'Tap a full Storm to hit the entire board.</div>'+
 '<p>Keep all coins when a run ends. Spend them in the Forge for permanent upgrades.</p>'+
 (buffs.length?'<div class="boons">'+buffs.map(q=>'<small>'+q[1]+' · '+q[2]+'</small>').join('')+'</div>':'')+
 '<small class="keys">Move ← → · Drop Space · Weapons 1–3 · Storm X</small>'+
 '<div class="row options">'+action('sound',pic(p.sound?'sound':'mute')+(p.sound?'Sound on':'Muted'))+action('motion','Shake '+(p.motion?'on':'off'))+'</div>'+
 '<small>Best wave '+p.best+' · '+fmt(p.kills)+' kills · '+p.runs+' runs · '+p.bosses+' bosses</small>'+
 action('update','Check for updates','plain')+
 (active()?action('forge','End run & forge'):'')+action('back',active()?'Resume':'Play','gold'))
}
function openForge(){
 if(active()){
  show('bank',header('End run?')+'<p>You keep all '+fmt(game.earned)+' coins earned this run. Run charms expire when you leave.</p>'+action('back','Keep playing')+action('bank','End run & forge','gold'));return
 }
 const nodes=paths.flatMap((path,x)=>path.map((n,y)=>({id:x+5*y,price:cost(n,p),open:!gate(path,y,p)})));
 selected=game.phase==='over'&&game.why===-1&&game.level('cell')<25&&p.coins>=cost(paths[2][0],p)?2:(nodes.filter(n=>n.open).sort((a,b)=>a.price-b.price)[0]?.id??0);
 forge()
}
function forge(){
 let tree='';
 for(let i=0;i<25;i++){
  const path=paths[i%5],y=Math.floor(i/5),node=path[y],rank=p.ranks[node[0]]||0,lock=gate(path,y,p);
  const cls='node'+(i===selected?' selected':'')+(rank?' owned':'')+(lock&&lock!=='Max'?' locked':!lock&&p.coins>=cost(node,p)?' can':'');
  tree+='<button aria-label="'+node[1]+' rank '+rank+'" class="'+cls+'" data-do="n'+i+'">'+pic(node[6])+'<em>'+(lock&&lock!=='Max'?pic('lock'):rank)+'</em></button>'
 }
 const path=paths[selected%5],y=Math.floor(selected/5),node=path[y],lock=gate(path,y,p),price=cost(node,p),rank=p.ranks[node[0]]||0;
 const pick=p.cleared<5?'':'<label class="row">Start at wave <select id="checkpoint">'+Array.from({length:Math.floor(p.cleared/5)+1},(_,i)=>'<option '+(p.start===1+i*5?'selected':'')+'>'+(1+i*5)+'</option>').join('')+'</select></label>';
 show('forge',header('Forge',coins(p.coins))+
 '<small>Permanent upgrades · Buy a rank to open the next node.</small><div class="tree">'+tree+'</div>'+
 '<div class="info"><h2>'+node[1]+' <small>'+rank+' / '+node[3]+'</small></h2><p>'+node[2]+'</p></div>'+
 '<button class="'+(!lock&&p.coins>=price?'gold':'')+'" data-do="buy" '+(lock||price>p.coins?'disabled':'')+'>'+(lock?(lock==='Max'?'Max rank':'Requires '+lock):'Upgrade '+coins(price))+'</button>'+
 '<div class="row run">'+pick+action('retry',pic('play')+'Play'+(pick?'':' · Wave 1'))+'</div>');
 if(pick)$('checkpoint').onchange=e=>{p.start=Number(e.target.value);save()}
}
function pick(){
 show('pick',header('Pick a charm','',false)+'<p>Lasts until this run ends. Next up, wave '+(game.wave+1)+'.</p>'+
 game.choices.map(key=>{
  const q=perks.find(n=>n[0]===key);return action('perk-'+key,pic(q[3])+'<div>'+q[1]+'<small>'+q[2]+'</small></div>','perk')
 }).join(''))
}
function results(){
 const g=game;
 const why=g.why===-1?'Out of energy':g.why===-2?'Coins banked':'Gate broken';
 const tip=g.why===-1?(g.level('cell')<25?'Buy Spirit well in the Forge to start with more time. Each wave you clear restores energy.':'Clear waves to restore energy. Boss waves give you three seconds.'):g.why===-2?'Your coins are safe.':foes[g.why]+' got through. '+hints[g.why];
 const checkpoint=1+5*Math.floor(p.cleared/5);
 show('over',header(why,'',false)+
 '<h2 class="score">Wave '+g.wave+' <small>Best '+p.best+'</small></h2>'+
 '<div class="summary"><div>'+coins(g.earned)+'<small>Earned</small></div><div>'+g.kills+'<small>Kills</small></div><div>'+g.bestCombo+'×<small>Best combo</small></div></div><p>'+tip+'</p>'+
 (checkpoint>p.start?'<p>Wave '+checkpoint+' is available in the Forge.</p>':'')+
 action('forge',pic('anvil')+'Forge '+coins(p.coins),'gold')+action('retry','Retry · Wave '+p.start))
}
function back(){
 if(mode==='pick'||mode==='over')return;
 if(mode==='forge')retry();else hide()
}
sheet.oncancel=e=>{e.preventDefault();back()};
content.onclick=async e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const act=btn.dataset.do;
 sfx('tap');
 if(act==='back')back();
 if(act==='retry')retry();
 if(act==='forge')openForge();
 if(act==='bank'){game.over(-2);save();openForge()}
 if(act==='sound'){toggleSound();pause()}
 if(act==='motion'){p.motion=!p.motion;pause()}
 if(act==='update'){
  btn.textContent='Checking…';
  const status=await window.oniUpdates?.check();
  btn.textContent=({current:'Up to date',pending:'Downloading update…',offline:'Offline · Retry',failed:'Check failed · Retry'})[status]||'Updates unavailable'
 }
 if(act[0]==='n'){selected=Number(act.slice(1));forge()}
 if(act==='buy'&&buy(paths[selected%5],Math.floor(selected/5),p)){sfx('buy');forge()}
 if(act.startsWith('perk-')){game.choose(act.slice(5));hide()}
};
function suspend(){
 release();if(!mode&&active())pause();save();last=0
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('pagehide',suspend);
window.addEventListener('blur',suspend);
function tick(now){
 const dt=last?Math.min(.075,(now-last)/1000):0;last=now;
 if(!mode){
  elapsed+=dt;acc+=dt;
  while(acc>=STEP){
   aim=clamp(aim+dir*STEP*295,17,383);
   const prev=game.shots;
   game.step(STEP,aim,ptr!==null||space||queued);
   if(game.shots!==prev)queued=false;
   acc-=STEP
  }
  hud();
  if(game.phase==='over'){sfx('over');results()}
  else if(game.phase==='pick')pick();
  else if(active()&&(autosave+=dt)>1.5){save();autosave=0}
 }
 draw(game,aim,p.motion?elapsed:0,mode?0:dt);
 requestAnimationFrame(tick)
}
images(document);logo();refresh();
if(game.phase==='pick')pick();else if(active())pause();
requestAnimationFrame(tick);
