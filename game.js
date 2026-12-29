'use strict';
const $=id=>document.getElementById(id),sheet=$('sheet'),content=$('content');
const key='oni-drop.paths.v3',legacyKey='oni-drop.v1';
let book,lastRaw=null,stale=false,unreadable=false;
try{
 lastRaw=localStorage.getItem(key);
 book=ascensions.load(JSON.parse(lastRaw??localStorage.getItem(legacyKey)),restoreProfile)
}catch{unreadable=true;book=ascensions.load(null,restoreProfile)}
let p=book.slots[book.current];
let game=new Run(p,emit,p.active),mode='',aim=p.active?.aim??208,ptr=null,queued=false,space=false,dir=0;
let focusY=205;
let last=0,acc=0,elapsed=0,autosave=0,selected=0,noticeTimer,audioCtx,saved=true;
const buttons=[...document.querySelectorAll('.weapon')];
const active=()=>!['ready','over'].includes(game.phase);
// Older clients can still write their single path on pagehide. Keep
// their import untouched, and never overwrite a more recent tab's progress.
function changedElsewhere(){
 if(stale)return;
 stale=true;saved=false;
 queueMicrotask(()=>{
  release();mode=sheet.dataset.mode='stale';
  content.innerHTML='<h1 id="sheetTitle">Newer save found</h1><p>Oni Drop was played in another tab. Reload to continue from its save.</p>'+action('reload','Load latest save','gold');
  if(!sheet.open)sheet.showModal()
 })
}
addEventListener('storage',e=>{if(e.key===key&&e.newValue!==lastRaw)changedElsewhere()});
function persist(next){
 if(stale||unreadable)return false;
 try{
  if(localStorage.getItem(key)!==lastRaw){changedElsewhere();return false}
  const raw=JSON.stringify(next);
  if(raw!==lastRaw)localStorage.setItem(key,raw);
  lastRaw=raw;saved=true;return true
 }catch{return false}
}
function save(){
 if(p.trial)return true;
 ascensions.sync(book);
 p.active=active()?{...game.save(),aim}:null;
 if(persist(book))return true;
 if(saved)notice('Storage unavailable · Keep this tab open');
 saved=false;return false
}
window.saveGame=save;
window.canReload=()=>saved&&!p.trial&&!stale&&ptr===null&&!space&&(!mode&&!active()||['pause','over'].includes(mode));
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
  case 'over':if(a<0&&a!==-1)break;
  case 'leak':tone(235,55,.5,.067,'triangle');break;
  case 'win':case 'buy':tone(700,705,.16);tone(1090,1130,.25,.044,'sine',.088);break;
  case 'ascend':tone(355,700,.35);tone(690,1380,.45,.06,'triangle',.12);break;
  case 'charged':tone(530,1220,.22,.047,'triangle');tone(1220,1300,.17,.033,'sine',.12);break;
  case 'catch':tone(340,1030,.19,.045,'triangle');break;
  case 'place':tone(540,420,.14,.038,'square');break;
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
 setText('region',p.trial?ascensions.paths[p.path].name:road.title(g.wave,p));setText('number',String(g.wave).padStart(2,'0'));setText('kills',g.killed+' / '+g.total);
 setText('time',Math.ceil(g.time)+'s');
 if($('cash').dataset.value!==String(p.coins)){
  $('cash').dataset.value=p.coins;setText('cash',fmt(p.coins));
  if(active()&&!mode&&p.motion)pulse($('cash'))
 }
 fill('progress',100*g.killed/g.total);fill('bar',100*g.time/g.maxTime);fill('storm',g.charge);
 document.querySelector('main').classList.toggle('low',g.time<=5);
 if($('hearts').dataset.hp!==g.hp+'/'+g.maxHP){
  const h=$('hearts');h.replaceChildren();
  for(let j=0;j<g.maxHP;j++){const c=picture('heart');if(j>=g.hp)c.className='spent';h.append(c)}
  h.dataset.hp=g.hp+'/'+g.maxHP;h.setAttribute('aria-label',h.dataset.hp+' hearts')
 }
 const ready=g.charge>=100;
 if(ready&&!$('storm').classList.contains('ready')&&!g.buff.surge&&!mode)sfx('charged');
 $('storm').classList.toggle('ready',ready);setText('charge',ready?'Ready':Math.floor(g.charge)+'%')
}
function pulse(el){
 if(p.motion&&el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  el.getAnimations().forEach(a=>a.cancel());
  el.animate([{transform:'scale(1)'},{transform:'scale(1.15)',filter:'brightness(1.4)'},{transform:'scale(1)'}],{duration:220})
 }
}
function refresh(){
 document.body.dataset.path=p.path;
 field.setAttribute('aria-label',ascensions.paths[p.path].controls);
 $('forge').firstChild.replaceChildren(picture(p.trial?'close':'anvil'));
 $('forge').lastChild.textContent=p.trial?'Exit':'Forge';
 $('map').setAttribute('aria-label',p.trial?'Trial menu':'Map and ascensions');
 setText('mapLabel',p.trial?'Trial':'Map');
 $('sound').setAttribute('aria-pressed',String(p.sound));
 buttons.forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===p.weapon));
  b.setAttribute('aria-label',weapons[i][0]+' · '+weapons[i][1])
 });
 $('sound').firstChild.replaceChildren(picture(p.sound?'sound':'mute'));hud()
}
function chooseWeapon(i){
 p.weapon=i;refresh();pulse(buttons[i].firstChild);sfx('tap');save();
 if(matchMedia('(max-aspect-ratio:1/1)').matches){
  // A short caption in the button leaves the aim and tower preview unobstructed.
  const label=buttons[i].querySelector('div');
  clearTimeout(label.timer);
  label.firstChild.data=['Pierce','Twin shot','Blast'][i];
  label.timer=setTimeout(()=>label.firstChild.data=weapons[i][0],950)
 }
}
function release(){
 const id=ptr;
 ptr=null;queued=space=false;dir=0;
 if(id!==null&&field.hasPointerCapture(id))field.releasePointerCapture(id)
}
function aimAt(e){
 const r=field.getBoundingClientRect();
 aim=clamp((e.clientX-r.left)*W/r.width,17,383);
 focusY=clamp((e.clientY-r.top)*H/r.height,0,H);
 return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
}
function begin(){if(game.phase==='ready'){game.play();save()}}
function deploy(){
 if(game.phase==='gap')return;
 if(game.site(aim,focusY)<0){notice('Tap a peg above the pink line');return}
 begin();
 game.place(aim,focusY);save()
}
function fireVolley(){
 if(game.phase==='live'&&!game.waiting){
  // Forgive an early release at the end of the animation. Never autoplay a turn.
  if(game.turn<=.32)queued=aim;
  else notice('Hold your aim · Release on gold');
  return
 }
 begin();
 if(game.launch(aim))save()
}
field.addEventListener('pointerdown',e=>{
 if(mode||ptr!==null||e.button!==0)return;
 $('notice').hidden=true;
 e.preventDefault();unlockAudio();field.setPointerCapture(e.pointerId);ptr=e.pointerId;
 aimAt(e);
 queued=false;
 if(p.path===3||p.path===2)return;
 begin();if(!p.path)queued=aim
});
field.addEventListener('pointermove',e=>{if(!mode&&(ptr===e.pointerId||ptr===null&&queued===false&&e.pointerType==='mouse'&&p.path!==1))aimAt(e)});
field.addEventListener('pointerup',e=>{
 if(e.pointerId!==ptr)return;
 const inside=aimAt(e);ptr=null;
 if(mode||!inside){queued=false;return}
 if(!p.path&&queued!==false)queued=aim;
 if(p.path===2)fireVolley();
 if(p.path===3)deploy()
});
for(const name of ['pointercancel','lostpointercapture'])field.addEventListener(name,e=>{if(ptr===e.pointerId)release()});
// A pointer captured before rotation must not commit in the new coordinate space.
window.addEventListener('resize',release);
window.addEventListener('orientationchange',release);
field.oncontextmenu=e=>e.preventDefault();
window.addEventListener('keydown',e=>{
 if(mode||e.code==='Space'&&e.target.matches?.('button:focus-visible'))return;
 if(['Space','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))e.preventDefault();
 if(p.path===3&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
  e.preventDefault();
  const dx=['ArrowLeft','KeyA'].includes(e.code)?-47:['ArrowRight','KeyD'].includes(e.code)?47:0;
  const dy=e.code==='ArrowDown'?51:e.code==='ArrowUp'?-51:0;
  const index=game.site(clamp(aim+dx,24,376),clamp(focusY+dy,103,358));
  if(index>=0){aim=game.pegs[index].x;focusY=game.pegs[index].y}
  return
 }
 if(e.repeat)return;
 unlockAudio();
 if(e.code==='Space'){
  if(p.path===3)deploy();
  else if(p.path===2)space=true;
  else{space=true;if(!p.path)queued=aim;begin()}
 }
 if(['ArrowLeft','KeyA'].includes(e.code))dir=-1;
 if(['ArrowRight','KeyD'].includes(e.code))dir=1;
 if(['KeyP','Escape'].includes(e.code))pause();
 if(e.code==='KeyF')openForge();
 if(e.code==='KeyS'||e.code==='KeyX')strike();
 if(['1','2','3'].includes(e.key))chooseWeapon(Number(e.key)-1)
});
window.addEventListener('keyup',e=>{
 if(e.code==='Space'){
  if(space&&!mode&&p.path===2)fireVolley();
  space=false
 }
 if(dir===-1&&['KeyA','ArrowLeft'].includes(e.code)||dir===1&&['KeyD','ArrowRight'].includes(e.code))dir=0
});
function strike(){
 if(game.storm()){pulse($('storm').firstChild);save()}else notice(game.charge>=100?'Storm ready for the next wave':'Bounce off pegs to charge Storm')
}
document.addEventListener('pointerdown',unlockAudio,{capture:true});
// Secondary touches don't synthesize clicks. Allow a second thumb to play
// the controls without interrupting the first thumb's captured drag.
function combatControl(button,act){
 button.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&!e.isPrimary&&!mode){
   e.preventDefault();act()
  }
 });
 button.onclick=act
}
buttons.forEach((b,i)=>combatControl(b,()=>chooseWeapon(i)));
combatControl($('storm'),strike);
$('forge').onclick=()=>openForge();
$('sound').onclick=toggleSound;
$('pause').onclick=pause;
$('map').onclick=()=>atlas();
function toggleSound(){p.sound=!p.sound;unlockAudio();refresh();sfx('tap');save()}
function hide(){
 mode='';sheet.close();content.replaceChildren();last=0;
 field.focus({preventScroll:true});refresh();save()
}
function retry(){
 release();focusY=205;acc=0;game=new Run(p,emit);fx.length=flashes.length=0;shake=glow=danger=0;aim=208;
 hide()
}
function show(name,body){
 const same=mode===name,scroll=same?sheet.scrollTop:0;
 const focused=same&&document.activeElement?.dataset.do;
 redraw=true;mode=sheet.dataset.mode=name;release();$('notice').hidden=true;save();
 content.innerHTML=body;images(content);
 for(const el of content.querySelectorAll('.node,.medal,.seal'))el.setAttribute('aria-pressed',String(el.matches('.selected,.on')));
 for(const c of content.querySelectorAll('[data-sigil]'))c.getContext('2d').drawImage(sigil(+c.dataset.sigil),0,0,36,36);
 for(const c of content.querySelectorAll('[data-king]'))c.getContext('2d').drawImage(crown(+c.dataset.king),0,0);
 if(!sheet.open)sheet.showModal();
 const focus=focused&&content.querySelector('[data-do="'+focused+'"]:enabled')||
  (name==='pause'?content.querySelector('.gold'):name==='forge'?content.querySelector('.node.selected'):null);
 focus?.focus({preventScroll:true});
 sheet.scrollTop=scroll
}
const closeBtn='<button class="close" aria-label="Close" data-do="back">'+pic('close')+'</button>';
const action=(key,txt,cls='')=>'<button data-do="'+key+'" class="'+cls+'">'+txt+'</button>';
const coins=n=>'<span class="coins">'+pic('coin')+fmt(n)+'</span>';
const header=(txt,extra='',close=true)=>'<div class="head row"><h1 id="sheetTitle">'+txt+'</h1>'+extra+(close?closeBtn:'')+'</div>';
function keeper(id,size=44){
 return '<canvas aria-hidden="true" width="40" height="40" style="width:'+size+'px" data-king="'+id+'"></canvas>'
}
const emblem=id=>'<canvas class="sigil" width="36" height="36" aria-hidden="true" data-sigil="'+id+'"></canvas>';
let beforeHall='',inspected=1;
const hallButton=()=>action('hall',emblem(4)+'Ascensions','hallLink');
function hall(id){
 if(!['hall','confirm'].includes(mode))beforeHall=mode;
 const pending=ascensions.pending(book);
 inspected=id??pending??[1,2,3].find(i=>!book.slots[i])??p.path;
 const entry=ascensions.paths[inspected],slot=book.slots[inspected],earned=book.slots.filter(Boolean).length-1;
 const chooser=ascensions.paths.map((a,i)=>action('view-'+i,emblem(i)+a.name,'seal'+(i===inspected?' on':''))).join('');
 const available=ascensions.canStart(book,inspected);
 let goal;
 if(active())goal='End this run to switch paths.';
 else if(slot)goal=slot===p?'Current path · Wave '+p.start:'Wave '+slot.start+' · '+fmt(slot.coins)+' coins saved';
 else if(!available)goal=pending?'Finish '+ascensions.paths[pending].name+' to ascend again.':'Beat Classic wave '+FINISH+' to ascend.';
 else goal='Ready to ascend.';
 const gifts=ascensions.paths.slice(1).filter((a,i)=>book.slots[i+1]).map(a=>'<small><b>'+a.name+'</b> · '+a.gift+'</small>').join('');
 let links='';
 if(!active()&&slot)links=action(slot===p?'return':'switch',slot===p?'Return to game':'Switch to '+entry.name,'gold');
 if(!active()&&available)links=action('review','Ascend','gold');
 if(inspected&&(!slot||active()))links+=action('trial',links?'Practice':'Try one wave',links?'':'gold');
 if(active()&&!inspected)links=action('resume','Resume run','gold');
 show('hall',header('Ascensions',earned+' / 3')+
  '<section class="catalog"><div class="seals">'+chooser+'</div>'+
  '<div class="gifts">'+(gifts?'<b>Bonuses on all paths</b>'+gifts:'')+
  '<small>'+(p.boons&16?'Phoenix · A broken gate restores hearts and Storm once per run.':'Finish all three paths to revive once per run.')+'</small></div></section>'+
  '<section class="details"><div class="pathInfo" style="--tint:'+entry.color+'"><h2>'+entry.name+'<small>'+(slot?Math.min(slot.cleared,ascensions.end(inspected))+' / ':'')+ascensions.end(inspected)+' waves</small></h2>'+
  '<p>'+entry.controls+'</p>'+(inspected?'<div>'+(slot?'Permanent · ':'On ascension · ')+entry.gift+'</div>':'')+'</div>'+
  '<small>'+goal+'</small><div class="row run">'+links+'</div></section>')
}
function confirmPath(){
 const a=ascensions.paths[inspected];
 show('confirm',header('Ascend?')+'<section class="catalog">'+
  '<div class="victory">'+emblem(inspected)+'<h2>'+a.name+'</h2></div>'+
  '<p>Begin at wave 1 with zero coins and a fresh Forge. Your other paths keep their waves, coins, upgrades and Endless records.</p>'+
  '</section><section class="details"><p>All paths permanently gain '+a.gift+'</p>'+
  '<small>You can switch back between runs. Finish this path before choosing another new one.</small>'+
  action('cancel','Go back')+action('ascend','Begin '+a.name,'gold')+'</section>')
}
function switchPath(confirm){
 if(active()||p.trial)return;
 const next=ascensions.load(JSON.parse(JSON.stringify(book)),restoreProfile);
 if(!ascensions.select(next,inspected,fresh,confirm))return;
 if(!persist(next)){show('confirm',header('Save unavailable')+'<p>Your path is unchanged. Free some browser storage before switching.</p>'+action('cancel','Go back'));return}
 book=next;p=book.slots[book.current];retry();sfx('ascend')
}
// Keep the exact suspended board, including an unfinished turn or placement.
// The demo has its own wallet and can never write to the path slots.
let suspendedRun;
function trial(){
 if(inspected<1)return;
 if(!p.trial)suspendedRun={game,aim,focusY};
 p={...fresh(inspected),trial:true,boons:p.boons|1<<inspected,sound:p.sound,motion:p.motion};
 retry()
}
function endTrial(){
 if(!p.trial)return;
 const id=p.path;
 ({game,aim,focusY}=suspendedRun);suspendedRun=null;
 p=game.p;acc=0;release();fx.length=flashes.length=0;shake=glow=danger=0;
 refresh();mode='hall';hall(id)
}
function leaveHall(){
 if(beforeHall==='pause'){pause();return}
 if(beforeHall==='over'){results();return}
 if(beforeHall==='atlas'){mode='atlas';atlas(viewRealm);return}
 if(beforeHall==='forge'){forge();return}
 hide()
}
const duration=sec=>sec<60?Math.floor(sec)+'s':(sec>=3600?Math.floor(sec/3600)+'h ':'')+Math.floor(sec/60)%60+'m';
const pinText=id=>'<div class="legend pininfo">'+pic(road.realms[id].icon)+'<div><b>'+road.realms[id].pin+' peg</b><small>'+road.realms[id].desc+'</small></div></div>';
let fromMap='',viewRealm=0;
function atlas(id){
 if(p.trial){pause();return}
 if(mode!=='atlas'){
  fromMap=mode;
  viewRealm=active()?game.realm:road.land(p.start,p)
 }
 if(id!==undefined)viewRealm=id;
 const a=road.realms[viewRealm],start=a.id*game.span+1,end=start+game.span-1;
 const unlocked=p.cleared>=start-1,won=p.cleared>=end;
 const medals=road.realms.map(r=>{
  const done=p.cleared>=(r.id+1)*game.span;
  return action('realm-'+r.id,keeper(r.id)+'<span>'+String(r.id+1).padStart(2,'0')+(done?' ✓':'')+'</span>',
    'medal'+(viewRealm===r.id?' selected':'')+(done?' owned':p.cleared<r.id*game.span?' later':''))
 }).join('');
 const total=Math.min(12,Math.floor(p.cleared/game.span));
 let jump='';
 if(!active()&&unlocked){
  const available=[];
  for(let w=start;w<=Math.min(end,p.cleared);w+=5)available.push(w);
  const dest=available.includes(p.start)?p.start:available.at(-1);
  if(available.length)jump='<div class="row run"><select aria-label="Starting wave" id="destination">'+available.map(w=>'<option value="'+w+'" '+(w===dest?'selected':'')+'>Wave '+w+'</option>').join('')+'</select>'+action('jump','Replay')+'</div>'
 }
 const carry=p.pin===a.id?'Use local pegs':'Carry '+a.pin+' pegs';
 const peg=won&&!active()?action('carry',pic(a.icon)+'<div>'+carry+'<small>'+a.desc+'</small></div>','legend pininfo'):
  pinText(a.id)+'<small class="unlock">'+(active()?'Change pegs and waves between runs.':
  unlocked?'Win wave '+end+' to carry this peg.':'Clear wave '+(start-1)+' to unlock.')+'</small>';
 const progress=p.cleared>=game.finish?'Endless unlocked'+(p.record?' · '+duration(p.record.seconds)+' to clear':''):'Eclipse Dragon · Wave '+game.finish;
 show('atlas',header('Realms',total+' / 12')+
  '<section class="catalog"><div class="medals">'+medals+'</div>'+hallButton()+
  '<small class="mapNote'+(p.pin>=0?' equipped':'')+'">'+(p.pin>=0?'All realms · '+road.realms[p.pin].pin+' pegs':progress)+'</small></section>'+
  '<section class="details"><div class="realmInfo"><h2>'+a.name+'<small>'+start+'–'+end+'</small></h2>'+
  '<p>'+a.boss+' · '+a.hint+'</p>'+peg+'</div>'+
  jump+action(active()?'resume':'latest',active()?'Resume run':(p.cleared>=game.finish?'Endless':'Continue')+' · Wave '+(p.cleared+1),'gold')+'</section>');
}
function pause(){
 const a=road.region(game.wave,p);
 const title=p.trial?'Practice':active()?'Paused':'Oni Drop';
 const path=ascensions.paths[p.path];
 show('pause',header(title)+
  '<section class="catalog"><div class="banner">'+keeper(game.realm,68)+
  '<div><small>'+path.name+' · Wave '+game.wave+'</small><h2>'+road.title(game.wave,p)+'</h2>'+
  '<span>'+game.killed+' / '+game.total+' defeated</span></div></div>'+
  '<p>'+(game.wave%5===0?a.boss+' · '+a.hint:shortTip())+'</p>'+
  (p.trial?'<small>Practice rewards stay in this trial.</small>':p.runs?'<small>Best wave '+p.best+' · '+fmt(p.kills)+' kills · '+p.runs+' runs · '+duration(p.seconds)+'</small>':'')+
  '<div class="row options">'+action('sound',pic(p.sound?'sound':'mute')+(p.sound?'Sound on':'Muted'))+action('motion','Shake '+(p.motion?'on':'off'))+'</div>'+
  action('update','Check for updates','plain')+'</section>'+
  '<section class="details">'+action('back',pic('play')+(active()?'Resume':'Play'),'gold')+
  action('help','How to play'+(Object.keys(game.buff).length?' & charms':''))+
  (p.trial?action('leaveTrial','Exit trial'):'<div class="row options">'+action('map','Map')+hallButton()+'</div>'+
   action('forge',pic('anvil')+(active()?'End run & forge':'Forge'),active()?'bankLink':''))+'</section>')
}
function shortTip(){
 return ['Hold and drag to drop weapons. Stop the masks before they reach the red gate.',
  'Drag the paddle under falling shots to return them for triple damage.',
  'Aim while time stands still. Release to fire, then wait for the gold fan.',
  'Tap a tower to change its weapon and refill its speed boost. Tap an empty peg to move #1.'][p.path]
}
function help(){
 const buffs=perks.filter(q=>game.buff[q[0]]);
 show('help',header('How to play')+
  '<p>'+ascensions.paths[p.path].controls+' Defend the red gate.</p>'+
  (buffs.length?'<div class="boons"><h2>Run charms</h2>'+buffs.map(q=>'<small><b>'+q[1]+'</b> · '+q[2]+'</small>').join('')+'</div>':'')+
  '<div class="legend">'+pic('kunai')+'Kunai pierce a line of masks.'+pic('star')+'Twin shuriken cover two lanes.'+pic('bomb')+'Bombs blast groups and armor.</div>'+
  '<div class="legend">'+pic('pin')+'Gold pegs double damage.'+pic('split')+'Violet pegs copy weapons.'+pic('storm')+'Bounces charge Storm. Tap the bolt to hit every mask and break blue wards.</div>'+
  (game.wave>=6?pinText(game.pin):'')+
  '<p>Each clear saves your wave and refills 1s of energy, or 3s for a boss. Spend coins on permanent upgrades between runs.</p>'+
  '<small class="keys">Move '+(p.path===3?'with arrows':'← →')+' · Space to '+(['drop','start','fire','build'][p.path])+' · Weapons 1–3 · Storm X · Pause P · Forge F</small>'+
  action('back','Back to menu','gold'))
}
let bankFromPause=false;
function openForge(){
 if(p.trial){endTrial();return}
 if(game.phase==='gap'&&game.wave%game.span===0&&game.wave<=game.finish){
  game.over(-3);results();return
 }
 if(active()){
  bankFromPause=mode==='pause';
  show('bank',header('End run?')+'<p>You keep all '+fmt(game.earned)+' coins earned this run. Run charms expire when you leave.</p>'+action('keep','Keep playing')+action('bank','End run & forge','gold'));return
 }
 const next=recommend(p,game);
 selected=next>=0?next:0;
 forge()
}
function effectOf(node){
 if(p.path===2&&node[0]==='speed')return 'Fire 10% more shots across volleys';
 return node[2]
}
function forge(){
 let tree='';const advice=recommend(p,game);
 for(let i=0;i<25;i++){
  const path=paths[i%5],y=Math.floor(i/5),node=path[y],rank=p.ranks[node[0]]||0,lock=gate(path,y,p);
  const cls='node'+(i===advice?' advice':'')+(i===selected?' selected':'')+(rank?' owned':'')+(lock&&lock!=='Max'?' locked':!lock&&p.coins>=cost(node,p)?' can':'');
  tree+='<button aria-label="'+node[1]+' rank '+rank+'" class="'+cls+'" data-do="n'+i+'">'+pic(node[6])+'<em>'+(lock&&lock!=='Max'?pic('lock'):rank)+'</em></button>'
 }
 const path=paths[selected%5],y=Math.floor(selected/5),node=path[y],lock=gate(path,y,p),price=cost(node,p),rank=p.ranks[node[0]]||0;
 const afford=p.coins>=price;
 const previous=lock&&y&&lock===path[y-1][1];
 const label=lock?(lock==='Max'?'Max rank':previous?'View '+lock:'Reach '+lock):afford?'Upgrade '+coins(price):coins(price)+' · '+fmt(price-p.coins)+' short';
 show('forge',header('Forge',coins(p.coins))+
 '<section class="catalog"><div class="tree">'+tree+'</div></section>'+
 '<section class="details"><small class="treeKey">'+(advice>=0?'<b>★</b> Suggested · ':'')+'Buy ranks from top to bottom</small>'+
 '<div class="info"><h2>'+node[1]+' <small>'+rank+' / '+node[3]+'</small></h2><p>'+effectOf(node)+'</p></div>'+
 (previous?action('previous',label):'<button class="'+(!lock&&afford?'gold':'')+'" data-do="buy" '+(lock||!afford?'disabled':'')+'>'+label+'</button>')+
 '<div class="row run">'+action('map','Map')+action('retry',pic('play')+'Wave '+p.start,advice<0?'gold':'')+'</div></section>');
}
function pick(){
 show('pick',header('Pick a charm','',false)+
 '<section class="catalog"><div class="banner">'+keeper(road.land(game.wave+1,p),58)+'<div><small>Up next · Wave '+(game.wave+1)+'</small><h2>'+road.title(game.wave+1,p)+'</h2><span>Charms last until this run ends.</span></div></div></section><section class="details">'+
 game.choices.map(key=>{
  const q=perks.find(n=>n[0]===key);return action('perk-'+key,pic(q[3])+'<div>'+q[1]+'<small>'+q[2]+'</small></div>','perk')
 }).join('')+'</section>')
}
function results(){
 const g=game,a=road.realms[g.realm];
 if(p.trial){
  const stat=p.path===1?[g.catches,'Catches']:p.path===2?[g.shots,'Drops']:[g.towers.length,'Towers'];
  show('over',header(g.why===-4?'Trial clear':'Trial ended','',false)+
   '<section class="catalog"><div class="victory">'+emblem(p.path)+'<h2>'+ascensions.paths[p.path].name+'</h2></div>'+
   '<div class="summary"><div>'+stat[0]+'<small>'+stat[1]+'</small></div><div>'+g.kills+'<small>Kills</small></div><div>'+g.bestCombo+'×<small>Best combo</small></div></div>'+
   '</section><section class="details"><p>'+shortTip()+'</p><small>Practice only · Your campaign is unchanged.</small>'+
   action('leaveTrial','Ascensions','gold')+action('trial','Try again')+'</section>');
  return
 }
 if(g.why===-3){
  const end=g.wave===g.finish;
  const dest=road.region(p.cleared+1,p);
  show('over',header(end?'Dawn returns':'Realm cleared','',false)+
    '<section class="catalog"><div class="victory">'+keeper(g.realm,94)+'<h2>'+a.boss+' defeated</h2><small>'+a.name+' · Wave '+g.wave+'</small></div>'+
    (end?'<p>Lanterns light the road back to the first gate.</p><small>First clear · '+duration(p.record.seconds)+' · '+p.record.runs+' runs · '+fmt(p.record.kills)+' kills</small>':
    '<p>'+road.title(p.cleared+1,p)+' lies ahead. '+dest.hint+'</p>')+
    '</section><section class="details">'+pinText(g.realm)+(end?'':'<small>Carry this peg to any realm from the map.</small>')+
    (end?'<p class="reward">'+(p.boons&16?'Phoenix unlocked · The gate revives once per run on every path.':ascensions.pending(book)?'Your ascension is waiting.':'Ascend to grant a permanent bonus to all paths.')+'</p>'+hallButton():'')+
    action('latest',end?'Enter Endless':'Continue · Wave '+(p.cleared+1),'gold')+
    '<div class="row run">'+action('map','Realms')+action('forge','Forge '+coins(p.coins))+'</div></section>');
  return
 }
 const why=g.why===-1?'Out of energy':g.why===-2?'Coins banked':'Gate broken';
 const n=recommend(p,g);
 const item=n<0?null:paths[n%5][Math.floor(n/5)];
 const boss=g.enemies.find(e=>e.k===6&&e.hp>0);
 const hp=boss?Math.max(1,Math.ceil(100*boss.hp/boss.max)):0;
 const tip=boss?a.boss+' · '+hp+'% HP remaining. '+a.hint:g.why===-1?'Clear waves to recover energy.':foes[g.why]+' got through. '+hints[g.why];
 show('over',header(why,'',false)+
 '<section class="catalog"><h2 class="score">Wave '+g.wave+' <small>Best '+p.best+'</small></h2>'+
 '<div class="summary"><div>'+coins(g.earned)+'<small>Earned</small></div><div>'+g.kills+'<small>Kills</small></div><div>'+g.bestCombo+'×<small>Best combo</small></div></div><p>'+tip+'</p>'+
 (boss&&hp<100&&p.scar?.wave===g.wave?'<small>Boss damage carries over to your retry.</small>':'')+'</section><section class="details">'+
 (item?'<small>Try '+item[1]+' · '+effectOf(item)+'</small>':'')+
 action('forge',pic('anvil')+'Forge '+coins(p.coins),item?'gold':'')+action('retry','Retry · Wave '+p.start,item?'':'gold')+'</section>')
}
function back(){
 if(mode==='pick'||mode==='over'||stale)return;
 if(mode==='help'||mode==='bank'&&bankFromPause){pause();return}
 if(mode==='confirm'){hall(inspected);return}
 if(mode==='hall'){leaveHall();return}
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
 if(stale){if(act==='reload')location.reload();return}
 sfx('tap');
 if(act==='back')back();
 if(act==='hall')hall();
 if(act==='help')help();
 if(act.startsWith('view-'))hall(Number(act.slice(5)));
 if(act==='review')confirmPath();
 if(act==='cancel')hall(inspected);
 if(act==='ascend')switchPath(true);
 if(act==='switch')switchPath(false);
 if(act==='return')retry();
 if(act==='trial')trial();
 if(act==='leaveTrial')endTrial();
 if(act==='retry')retry();
 if(act==='map')atlas();
 if(act==='resume')hide();
 if(act.startsWith('realm-'))atlas(Number(act.slice(6)));
 if(act==='carry'&&!active()&&p.cleared>=(viewRealm+1)*game.span){
  p.pin=p.pin===viewRealm?-1:viewRealm;game.pin=road.pinOf(game.wave,p);atlas(viewRealm);sfx('buy')
 }
 if(act==='latest'&&!active()){p.start=p.cleared+1;retry()}
 if(act==='jump'&&!active()){p.start=Number($('destination').value);retry()}
 if(act==='forge')openForge();
 if(act==='keep')hide();
 if(act==='bank'){game.over(-2);save();openForge()}
 if(act==='sound'){toggleSound();pause()}
 if(act==='motion'){p.motion=!p.motion;pause()}
 if(act==='update'){
  btn.textContent='Checking…';
  const status=await window.oniUpdates?.check();
  btn.textContent=({current:'Up to date',pending:'Downloading update…',offline:'Offline · Retry',failed:'Check failed · Retry'})[status]||'Updates unavailable'
 }
 if(act==='previous'){selected-=5;forge()}
 if(act[0]==='n'){selected=Number(act.slice(1));forge()}
 if(act==='buy'&&buy(paths[selected%5],Math.floor(selected/5),p)){sfx('buy');forge();pulse(content.querySelector('.selected i'))}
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
   if(p.path===2&&queued!==false&&game.waiting){game.launch(queued);queued=false;save()}
   const held=ptr!==null||space;
   game.step(STEP,held||queued===false?aim:queued,held||queued!==false);
   if(game.shots!==prev)queued=false;
   if(phase==='live'&&game.phase==='gap'){queued=false;save();autosave=0}
   acc-=STEP
  }
  hud();
  if(game.phase==='over'){results()}
  else if(game.phase==='pick')pick();
  else if(active()&&(autosave+=dt)>1.5){save();autosave=0}
 }
 if(!mode||redraw){draw(game,aim,p.motion?elapsed:0,mode?0:dt);redraw=false}
 requestAnimationFrame(tick)
}
images(document);logo();refresh();
if(unreadable)notice('Save unavailable · Changes will not persist');
if(game.phase==='pick')pick();else if(active())pause();
requestAnimationFrame(tick);
