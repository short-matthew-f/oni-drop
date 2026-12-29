'use strict';
const $=id=>document.getElementById(id),sheet=$('sheet'),content=$('content');
const key='oni-drop.v1';
let p=fresh();
try{
 const savedRun=JSON.parse(localStorage.getItem(key));
 if(savedRun)p=restoreProfile(savedRun)
}catch{}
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
const fmt=n=>n>=1e9?(n/1e9).toPrecision(3)+'B':n>=1e6?(n/1e6).toFixed(1)+'M':n>=10000?(n/1000).toFixed(1)+'k':n.toLocaleString('en-US');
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
 setText('region',road.title(g.wave));setText('number',String(g.wave).padStart(2,'0'));setText('kills',g.killed+' / '+g.total);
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
$('map').onclick=()=>atlas();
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
 for(const c of content.querySelectorAll('[data-king]'))c.getContext('2d').drawImage(crown(+c.dataset.king),0,0);
 if(!sheet.open)sheet.showModal();
 if(name==='pause')content.querySelector('.gold').focus({preventScroll:true});
 if(name!=='forge')sheet.scrollTop=0
}
const closeBtn='<button class="close" aria-label="Close" data-do="back">'+pic('close')+'</button>';
const action=(key,txt,cls='')=>'<button data-do="'+key+'" class="'+cls+'">'+txt+'</button>';
const coins=n=>'<span class="coins">'+pic('coin')+fmt(n)+'</span>';
const header=(txt,extra='',close=true)=>'<div class="row"><h1>'+txt+'</h1>'+extra+(close?closeBtn:'')+'</div>';
function keeper(id,size=44){
 return '<canvas aria-hidden="true" width="40" height="40" style="width:'+size+'px" data-king="'+id+'"></canvas>'
}
const duration=sec=>Math.floor(sec/3600)+'h '+Math.floor(sec/60)%60+'m';
const pinText=id=>'<div class="legend pininfo">'+pic(road.realms[id].icon)+'<div><b>'+road.realms[id].pin+' peg</b><small>'+road.realms[id].desc+'</small></div></div>';
let fromMap='',viewRealm=0;
function atlas(id){
 if(mode!=='atlas'){
  fromMap=mode;
  viewRealm=active()?game.realm:road.land(p.start)
 }
 if(id!==undefined)viewRealm=id;
 const a=road.realms[viewRealm],start=a.id*road.span+1,end=start+road.span-1;
 const unlocked=p.cleared>=start-1,won=p.cleared>=end;
 const medals=road.realms.map(r=>{
  const done=p.cleared>=(r.id+1)*road.span;
  return action('realm-'+r.id,keeper(r.id)+'<span>'+String(r.id+1).padStart(2,'0')+(done?' ✓':'')+'</span>',
    'medal'+(viewRealm===r.id?' selected':'')+(done?' owned':p.cleared<r.id*road.span?' later':''))
 }).join('');
 const total=Math.min(12,Math.floor(p.cleared/road.span));
 let jump='';
 if(!active()&&unlocked){
  const available=[];
  for(let w=start;w<=Math.min(end,p.cleared+1);w+=5)available.push(w);
  if(p.cleared+1<=end&&!available.includes(p.cleared+1))available.push(p.cleared+1);
  const dest=available.includes(p.start)?p.start:available.at(-1);
  if(p.cleared)jump='<div class="row run"><select aria-label="Starting wave" id="destination">'+available.map(w=>'<option value="'+w+'" '+(w===dest?'selected':'')+'>Wave '+w+'</option>').join('')+'</select>'+action('jump','Play here')+'</div>'
 }
 show('atlas',header('Realms',total+' / 12')+
  '<small>'+(p.cleared>=FINISH?'Campaign complete · Endless unlocked'+(p.record?' · '+duration(p.record.seconds)+' in battle':''):'Clear wave '+FINISH+' to defeat the Eclipse Dragon.')+'</small>'+
  '<div class="medals">'+medals+'</div>'+
  '<div class="realmInfo"><h2>'+a.name+'<small>'+start+'–'+end+'</small></h2>'+
  '<p>'+a.boss+' · '+a.hint+'</p>'+pinText(a.id)+'</div>'+
  (active()?'<small>Change pegs and starting wave between runs.</small>':
    !unlocked?'<small>Unlock by clearing wave '+(start-1)+'.</small>':
    won?action('carry',p.pin===a.id?'Use local pegs':'Carry '+a.pin+' pegs to every realm'):
    '<small>Clear wave '+end+' to carry this peg into other realms.</small>')+
  (p.pin>=0?'<small>Carrying '+road.realms[p.pin].pin+' pegs · replaces the local peg.</small>':'')+
  jump+action(active()?'resume':'latest',active()?'Resume':(p.cleared>=FINISH?'Endless':'Continue')+' · Wave '+(p.cleared+1),'gold'));
}
function pause(){
 const buffs=perks.filter(q=>game.buff[q[0]]);
 show('pause',header(active()?'Paused':'How to play')+
  action('back',active()?'Resume':'Play','gold')+
 action('map',keeper(game.realm,36)+road.title(game.wave)+' · Map')+
 '<p>Hold and drag to rain weapons. Stop the masks at the red line. Each clear saves your place and gives +1s of energy, or +3s for a boss.</p>'+
 (game.wave>=6?pinText(game.pin):'')+
 '<div class="legend">'+pic('pin')+'Gold pegs double damage.'+pic('split')+'Violet pegs copy weapons.'+pic('storm')+'Storm breaks blue wards and hits the board.</div>'+
 (game.wave%5===0?'<p>'+road.region(game.wave).boss+' · '+road.region(game.wave).hint+'</p>':'')+
 '<p>Keep your coins after each run. Buy permanent upgrades in the Forge.</p>'+
 (buffs.length?'<div class="boons">'+buffs.map(q=>'<small>'+q[1]+' · '+q[2]+'</small>').join('')+'</div>':'')+
 '<small class="keys">Move ← → · Drop Space · Weapons 1–3 · Storm X</small>'+
 '<div class="row options">'+action('sound',pic(p.sound?'sound':'mute')+(p.sound?'Sound on':'Muted'))+action('motion','Shake '+(p.motion?'on':'off'))+'</div>'+
 '<small>Best wave '+p.best+' · '+fmt(p.kills)+' kills · '+p.runs+' runs · '+duration(p.seconds)+' in battle</small>'+
 action('update','Check for updates','plain')+
 (active()?action('forge','End run & forge'):''))
}
function openForge(){
 if(game.phase==='gap'&&game.wave%road.span===0&&game.wave<=FINISH){
  game.over(-3);results();return
 }
 if(active()){
  show('bank',header('End run?')+'<p>You keep all '+fmt(game.earned)+' coins earned this run. Run charms expire when you leave.</p>'+action('back','Keep playing')+action('bank','End run & forge','gold'));return
 }
 const next=recommend(p,game);
 selected=next>=0?next:0;
 forge()
}
function forge(){
 let tree='';const advice=recommend(p,game);
 for(let i=0;i<25;i++){
  const path=paths[i%5],y=Math.floor(i/5),node=path[y],rank=p.ranks[node[0]]||0,lock=gate(path,y,p);
  const cls='node'+(i===advice?' advice':'')+(i===selected?' selected':'')+(rank?' owned':'')+(lock&&lock!=='Max'?' locked':!lock&&p.coins>=cost(node,p)?' can':'');
  tree+='<button aria-label="'+node[1]+' rank '+rank+'" class="'+cls+'" data-do="n'+i+'">'+pic(node[6])+'<em>'+(lock&&lock!=='Max'?pic('lock'):rank)+'</em></button>'
 }
 const path=paths[selected%5],y=Math.floor(selected/5),node=path[y],lock=gate(path,y,p),price=cost(node,p),rank=p.ranks[node[0]]||0;
 show('forge',header('Forge',coins(p.coins))+
 '<small>Permanent ranks · Follow each path down. The star marks a suggested upgrade.</small><div class="tree">'+tree+'</div>'+
 '<div class="info"><h2>'+node[1]+' <small>'+rank+' / '+node[3]+'</small></h2><p>'+node[2]+'</p></div>'+
 '<button class="'+(!lock&&p.coins>=price?'gold':'')+'" data-do="buy" '+(lock||price>p.coins?'disabled':'')+'>'+(lock?(lock==='Max'?'Max rank':'Requires '+lock):'Upgrade '+coins(price))+'</button>'+
 '<div class="row run">'+action('map','Map')+action('retry',pic('play')+'Wave '+p.start)+'</div>');
}
function pick(){
 show('pick',header('Pick a charm','',false)+'<p>Lasts until this run ends. Next up, wave '+(game.wave+1)+'.</p>'+
 game.choices.map(key=>{
  const q=perks.find(n=>n[0]===key);return action('perk-'+key,pic(q[3])+'<div>'+q[1]+'<small>'+q[2]+'</small></div>','perk')
 }).join(''))
}
function results(){
 const g=game,a=road.realms[g.realm];
 if(g.why===-3){
  const end=g.wave===FINISH;
  const dest=road.region(p.cleared+1);
  show('over',header(end?'Dawn returns':'Realm cleared','',false)+
    '<div class="victory">'+keeper(g.realm,94)+'<h2>'+a.boss+' defeated</h2><small>'+a.name+' · Wave '+g.wave+'</small></div>'+
    (end?'<p>The Eclipse Dragon falls. Lanterns light the road all the way back to the first gate.</p><small>First clear · '+duration(p.record.seconds)+' in battle · '+p.record.runs+' runs · '+fmt(p.record.kills)+' kills</small>':
    '<p>'+road.title(p.cleared+1)+' lies ahead. '+dest.hint+'</p>')+
    pinText(g.realm)+'<small>You can now carry this peg into any realm from the map.</small>'+
    action('latest',end?'Enter Endless':'Continue · Wave '+(p.cleared+1),'gold')+
    '<div class="row run">'+action('map','Realms')+action('forge','Forge '+coins(p.coins))+'</div>');
  return
 }
 const why=g.why===-1?'Out of energy':g.why===-2?'Coins banked':'Gate broken';
 const n=recommend(p,g);
 const item=n<0?null:paths[n%5][Math.floor(n/5)];
 const boss=g.enemies.find(e=>e.k===6&&e.hp>0);
 const hp=boss?Math.max(1,Math.ceil(100*boss.hp/boss.max)):0;
 const tip=boss?a.boss+' · '+hp+'% HP remaining. '+a.hint:g.why===-1?'Clear waves to recover energy.':foes[g.why]+' got through. '+hints[g.why];
 show('over',header(why,'',false)+
 '<h2 class="score">Wave '+g.wave+' <small>Best '+p.best+'</small></h2>'+
 '<div class="summary"><div>'+coins(g.earned)+'<small>Earned</small></div><div>'+g.kills+'<small>Kills</small></div><div>'+g.bestCombo+'×<small>Best combo</small></div></div><p>'+tip+'</p>'+
 (boss&&hp<100&&p.scar?.wave===g.wave?'<small>Boss damage carries over to your retry.</small>':'')+
 (item?'<small>Try '+item[1]+' · '+item[2]+'</small>':'')+
 action('forge',pic('anvil')+'Forge '+coins(p.coins),item?'gold':'')+action('retry','Retry · Wave '+p.start,item?'':'gold'))
}
function back(){
 if(mode==='pick'||mode==='over')return;
 if(mode==='atlas'){
  if(fromMap==='pause')pause();
  else if(fromMap==='forge')forge();
  else if(fromMap==='over')results();
  else if(active())hide();else retry();
  return
 }
 if(mode==='forge')retry();else hide()
}
sheet.oncancel=e=>{e.preventDefault();back()};
content.onclick=async e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const act=btn.dataset.do;
 sfx('tap');
 if(act==='back')back();
 if(act==='retry')retry();
 if(act==='map')atlas();
 if(act==='resume')hide();
 if(act.startsWith('realm-'))atlas(Number(act.slice(6)));
 if(act==='carry'&&!active()&&p.cleared>=(viewRealm+1)*road.span){
  p.pin=p.pin===viewRealm?-1:viewRealm;game.pin=road.pinOf(game.wave,p);atlas(viewRealm);sfx('buy')
 }
 if(act==='latest'&&!active()){p.start=p.cleared+1;retry()}
 if(act==='jump'&&!active()){p.start=Number($('destination').value);retry()}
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
   const prev=game.shots,phase=game.phase;
   game.step(STEP,aim,ptr!==null||space||queued);
   if(game.shots!==prev)queued=false;
   if(phase==='live'&&game.phase==='gap'){save();autosave=0}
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
