'use strict';
const field=document.getElementById('field'),ctx=field.getContext('2d');
const fx=[],flashes=[],rand=Math.random,ink='#100924';
let shake=0,glow=0,danger=0,redraw=true;
function rescale(){
 redraw=true;
 const rect=field.getBoundingClientRect(),d=Math.min(2.5,devicePixelRatio||1);
 field.width=Math.max(1,Math.round(rect.width*d));field.height=Math.max(1,Math.round(rect.height*d));
 ctx.setTransform(field.width/W,0,0,field.height/H,0,0);
 ctx.imageSmoothingEnabled=false
}
new ResizeObserver(rescale).observe(field);rescale();
function logo(){
 const canvas=document.getElementById('logo'),g=canvas.getContext('2d');
 g.imageSmoothingEnabled=false;
 const letters={
 O:['0111110','1100011','1100011','1100011','1100011','1100011','0111110'],
 N:['1100011','1110011','1111011','1101111','1100111','1100011','1100011'],
 I:['1111','0110','0110','0110','0110','0110','1111'],
 D:['1111110','1100011','1100011','1100011','1100011','1100011','1111110'],
 R:['1111110','1100011','1100011','1111110','1111000','1101100','1100111'],
 P:['1111110','1100011','1100011','1111110','1100000','1100000','1100000']};
 function word(w,x,y,dx,dy,colors){
  for(const border of [4,2,0]){
   let left=x;
   for(const ch of w){
    const a=letters[ch];
    a.forEach((line,j)=>[...line].forEach((v,i)=>{
     if(v==='0')return;
     const xx=left+i*dx+6-j,yy=y+j*dy;
     g.fillStyle=border===4?'#0b081f':border?'#722138':colors[j];
     g.fillRect(xx-border,yy-border,dx+border*2,dy+border*2+(border?3:0))
    }));
    left+=(a[0].length+1)*dx+1
   }
  }
 }
 word('ONI',6,6,4,5,['#fff','#fff','#fff','#fff9e3','#fff3d8','#ffdfb3','#ffb878']);
 word('DROP',8,44,3,4,['#fffcae','#ffe663','#ffda44','#ffbf26','#ff9926','#ff7724','#ff502a']);
 g.drawImage(Yokai(0),88,3,40,40)
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function disc(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function sprite(img,x,y,size){ctx.drawImage(img,Math.round(x-size/2),Math.round(y-size/2),size,size)}
function label(txt,x,y,size,c='#fff8e7',weight=4){
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=weight;ctx.strokeStyle=ink;
 ctx.font=size+'px Russo, sans-serif';ctx.strokeText(txt,x,y+1);ctx.fillStyle=c;ctx.fillText(txt,x,y)
}
function halo(color){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const g=canvas.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,color+'b0');grad.addColorStop(.4,color+'40');grad.addColorStop(1,color+'00');
 g.fillStyle=grad;g.fillRect(0,0,96,96);return canvas
}
const lights=['#50cfff','#ffac23','#b448ff','#ff3449','#09ffe6'].map(halo);
const beadColors=['#94e4ff','#ffe867','#eaa8ff','#64ffe0'];
const wicon=['kunai','star','bomb'];
function pearl(x,y,k,light){
 sprite(lights[k],x,y,(k?47:31)+light*25);
 if(k===3){
  disc(x,y,11.5,ink);disc(x,y,10,'#6fffd2');disc(x,y,8,'#153043');
  sprite(icon(road.realms[game.pin].icon),x,y,17+light*5)
 }else if(k)sprite(icon(k===1?'pin':'split'),x,y,23+light*5);
 else{
  rect(x-4,y-7,8,15,ink);rect(x-7,y-4,14,10,ink);rect(x-6,y-6,12,12,ink);
  rect(x-4,y-5,8,11,'#3a79cb');rect(x-5,y-3,10,7,'#5bb0ee');
  rect(x-3,y-5,6,8,'#9de7ff');rect(x-3,y-4,4,4,'#fff');
  rect(x-2,y+4,5,1,'#8ce3ff')
 }
 if(light>0){
  ctx.globalAlpha=light;disc(x,y,7,'#fff');
  ctx.lineWidth=2;ctx.strokeStyle=beadColors[k];ctx.beginPath();ctx.arc(x,y,23-16*light,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1
 }
}
function puff(x,y,c,n=8){
 for(let i=0;i<n;i++){
  const a=rand()*Math.PI*2,v=50+rand()*130;
  addFx('spark',x,y,.2+rand()*.26,c,2+rand()*4,Math.cos(a)*v,Math.sin(a)*v)
 }
}
function addFx(type,x,y,life,a,b,dx=0,dy=0){
 if(fx.length<140||type==='win'||type==='zap')fx.push({type,x,y,life,max:life,a,b,dx,dy})
}
function emit(type,x,y,a,b){
 switch(type){
  case 'revive':puff(x,y,'#ffdf51',25);addFx('win',x,y,1.4,'PHOENIX RISES',null,0,-20);sfx('ascend');break;
  case 'place':
   puff(x,y,'#ff96fc',9);
   if(game.towers.length===3)addFx('txt',x,Math.max(92,y-20),.62,'2×','#7ffff9',0,-24);
   break;
  case 'catch':
   if(fx.length<60)puff(x,y,'#5effed',6);
   if(a<3||a%10===0)addFx('txt',x,566,.56,'RETURN ×3','#60ffec',0,-38);
   break;
  case 'peg':
   flashes[b]=1;
   if(a&&game.bullets.length<42)puff(x,y,beadColors[a],4);
   if(a===1&&game.bullets.length<42)addFx('txt',x,y-12,.48,'×2','#ffe67b',22,-44);
   break;
  case 'stage':
   shake=4;puff(x,y,'#ffae47',14);addFx('win',200,200,.8,a===3?'FINAL STAND':'SECOND WIND',null,0,-22);sfx('boom');break;
  case 'break':puff(x,y,'#6eefff',5);addFx('txt',x,y-12,.4,a?'−1':'BREAK','#91f6ff',0,-48);break;
  case 'boom':addFx('ring',x,y,.33,a,'#ff942b');puff(x,y,'#ffb535',13);shake=Math.max(shake,3);break;
  case 'hit':if(fx.length<52)addFx('txt',x+rand()*12-6,y-14,.51,fmt(a)+(b?'!':''),b?'#ff9f34':'white',0,-55);break;
  case 'gold':if(fx.length<68)addFx('gold',x+12,y,.68,a,'#ffdf54',25,-32);break;
  case 'kill':puff(x,y,['#ff5562','#22ffef','#bc81ff','#ffe67b','#ff69d2','#53ef7f','#ff5252'][a],a===6?36:9);shake=Math.max(shake,a===6?6:1.3);break;
  case 'zap':addFx('zap',x,y,.24,a,b);break;
  case 'storm':glow=1;shake=4;break;
  case 'heal':addFx('txt',x,y,.48,'+','#62ff9b',0,-52);break;
  case 'leak':danger=1;shake=5;puff(x,y,'#ff4862',16);addFx('txt',x,y+35,.7,'−1','#ff526d',0,10);break;
  case 'win':
   addFx('win',x,y,.93,b?'GATE '+a+' CLEAR':'WAVE '+a+' CLEAR',null,0,-18);
   addFx('txt',x,y+27,.93,'+'+((b?3:1)+(game.buff.rebate?1:0))+'s ENERGY','#7ffaff',0,-18);
   break;
  case 'wave':addFx('win',x,y,.83,a%5===0?road.region(a,game.p).boss.toUpperCase():'WAVE '+a,null,0,-22);break
 }
 sfx(type,a)
}
function drawFx(dt){
 for(let i=fx.length-1;i>=0;i--){
  const p=fx[i];p.life-=dt;
  if(p.life<=0){fx.splice(i,1);continue}
  p.x+=dt*p.dx;p.y+=dt*p.dy;
  const {x,y,a,b}=p,f=p.life/p.max;
  ctx.globalAlpha=Math.min(1,f*2);
  switch(p.type){
   case 'spark':p.dy+=dt*285;rect(x,y,b*f+1,b*f+1,a);break;
   case 'gold':sprite(icon('coin'),x-8,y,17);label('+'+fmt(a),x+11,y,14,b);break;
   case 'txt':label(a,x,y,b==='white'?16:20,b);break;
   case 'win':label(a,x,y,Math.min(28,375/a.length*1.45),'#ffde65',7);break;
   case 'zap':
    ctx.beginPath();ctx.moveTo(x,y);
    for(let u=.1;u<1;u+=.12)ctx.lineTo(x+u*(a-x)+rand()*28-14,y+u*(b-y));
    ctx.lineTo(a,b);ctx.lineWidth=7;ctx.strokeStyle='#46b3ff';ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();
    break;
   case 'ring':
    const r=a*Math.sqrt(1-f);
    disc(x,y,r,'#ff8a395f');ctx.strokeStyle=b;ctx.lineWidth=12*f;ctx.stroke();disc(x,y,r*.66,'#fff48688');break
  }
 }
 ctx.globalAlpha=1
}
function guide(game,aim){
 const k=game.p.weapon;
 const fan=game.path===2?[[-11,-166],[11,166]]:[[0,0]];
 for(const [shift,v] of fan)for(const vx of k===1?[v-80,v+80]:[v]){
  const s={x:clamp(aim+shift,13,387),y:41,r:[7,8+game.level('wide')*.85,11][k],vx,vy:k===1?165:160};
  let d=0;
  for(let i=0;i<175&&s.y<297;i++){
   fly(s,game.pegs,STEP);
   d+=Math.hypot(s.vx,s.vy)*STEP;
   if(d>12){ctx.globalAlpha=.92-i/191;disc(s.x,s.y,2.65,'#fff7c1');d=0}
  }
 }
 ctx.globalAlpha=1
}
function launcher(game,aim){
 guide(game,aim);
 const w=game.p.weapon;
 sprite(lights[w===2?1:w===1?2:0],aim,29,79);
 rect(aim-19,7,38,31,ink);rect(aim-16,3,32,40,ink);
 rect(aim-17,8,34,29,'#ffab37');rect(aim-14,5,28,36,'#ffe87d');
 rect(aim-14,10,28,25,'#3a2842');rect(aim-12,7,24,31,'#3a2842');
 sprite(icon(wicon[w]),aim,25,32);
 for(const u of [-1,1])for(let i=0;i<3;i++)rect(aim+u*(22+i*3)-1,15+i*3,3,15-i*6,'#ffd96a');
 for(let j=0;j<4;j++)rect(aim-7+2*j,46+2*j,14-4*j,2,'#ffd557');
}
function paddle(aim){
 const x=Math.round(clamp(aim,52,W-52));
 rect(x-52,595,104,17,ink);rect(x-49,592,98,22,ink);
 rect(x-48,596,96,13,'#136b95');rect(x-50,595,100,4,'#91fff4');
 rect(x-46,600,92,4,'#25e6dc');
 for(const u of [-1,1]){
  rect(x+u*42-5,593,10,18,ink);rect(x+u*42-3,595,6,13,'#ffaf2d');
  for(let j=0;j<3;j++)rect(x+u*(19+j*4)-2,598+j*2,4,3,'#fffcc1')
 }
 sprite(icon('pin'),x,602,21)
}
function turret(game,id){
 const a=game.towers[id],{x,y}=game.pegs[a.id],lit=a.fuel>0;
 if(lit)sprite(lights[2],x,y,62);
 rect(x-18,y-17,36,34,ink);rect(x-15,y-20,30,40,ink);
 rect(x-16,y-15,32,31,lit?'#cb65f6':'#635076');rect(x-14,y-13,28,27,'#261636');
 for(let s=0;s<4;s++)rect(x-19+s*3,y-15-s*2,38-s*6,3,lit?'#ffb4fa':'#856999');
 sprite(icon(wicon[a.k]),x,y,26);
 rect(x-14,y+14,28,4,'#190e28');rect(x-14,y+14,28*a.fuel/7,3,'#71f8ff');
 if(lit){
  rect(x-21,y-19,16,12,ink);label('2×',x-13,y-12,10,'#72ffec',1)
 }
 if(id===0&&game.towers.length===3){
  rect(x+6,y-21,22,18,ink);rect(x+8,y-19,18,14,'#ffcc42');label('#1',x+17,y-11,12,ink,1)
 }
}
function statusStrip(game){
 const h=game.path;
 if(!h)return;
 if(h===3){
  rect(0,0,W,43,'#15102b');sprite(sigil(3),25,22,38);
  const n=game.towers.length;
  const hovering=ptr!==null||!matchMedia('(pointer:coarse)').matches;
  const site=game.site(aim,focusY),occupied=game.towers.some(t=>t.id===site);
  const cursor=hovering&&site>=0;
  const task=n<3?'PLACE TOWERS   '+n+' / 3':'TAP TO REFIT   ·   MOVE #1';
  label(cursor?(occupied?'REFIT':n===3?'MOVE #1':'BUILD')+'   ·   '+weapons[game.p.weapon][0].toUpperCase():task,214,23,17,'#ffc1ff');
  for(let i=0;i<n;i++)turret(game,i);
  if(cursor){
   const {x,y}=game.pegs[site];
   ctx.lineWidth=3;ctx.strokeStyle='#ffeb92';ctx.strokeRect(x-21,y-21,42,42);
   if(!occupied){ctx.globalAlpha=.86;sprite(icon(wicon[game.p.weapon]),x,y,32);ctx.globalAlpha=1}
  }
  if(n<3){
   rect(43,366,314,24,ink);
   label('Pick a weapon and tap a ring',200,379,15,'#fff7df')
  }
 }else if(h===1){
  rect(0,613,93,27,ink);sprite(sigil(1),15,626,23);
  label('×'+game.catches,55,627,16,'#88ffe2')
 }else{
  const ready=game.waiting||game.phase==='ready';
  rect(102,590,196,36,ink);sprite(sigil(2),123,608,32);
  const hint=ready?'AIM & RELEASE':game.phase==='gap'?'WAVE CLEAR':queued!==false?'SHOT READY':'RELOAD  '+game.turn.toFixed(1)+'s';
  label(hint,216,604,15,ready?'#ffde60':'#abebff');
  rect(146,616,140,5,'#4f3850');rect(146,616,140*(1-game.turn/2),5,ready?'#ffcc58':'#69c7fc')

 }
}
function draw(game,aim,t,dt){
 ctx.clearRect(0,0,W,H);ctx.save();
 if(dt&&game.p.motion&&shake>.1)ctx.translate((rand()-.5)*shake*2,(rand()-.5)*shake*2);
 shake*=Math.pow(.00005,dt);
 season(game.realm,ctx,t,game.p.motion);
 if(!game.realm)for(let i=0;i<26;i++){
  const x=(i*89+30+Math.sin(i+t*.6)*24+400)%400,y=(i*145+t*(5+i%9))%620;
  ctx.globalAlpha=.26+.19*Math.sin(t*2+i);
  rect(x,y,2+i%4,2,i%3?'#ff96ad':'#ffcb69')
 }
 ctx.globalAlpha=1;
 // Brass rail, silk cord and gate.
 rect(0,0,W,44,'#14122dd6');rect(0,17,W,10,'#080c20');rect(0,18,W,2,'#a4523a');rect(0,19,W,2,'#ffb94b');
 for(let i=10;i<W;i+=20)rect(i,25,2,4,'#69628a');
 for(let i=0;i<W;i+=14){rect(i,60,9,3,'#e13258');rect(i,60,9,1,'#ffa881')}
 for(const x of [8,392]){
  sprite(lights[3],x,61,50);
  rect(x-7,44,14,31,ink);rect(x-5,46,10,27,'#c5264b');rect(x-5,46,4,27,'#ff5d49');
  rect(x-8,51,16,4,'#ffe477');rect(x-8,65,16,4,'#ffb353')
 }
 game.pegs.forEach(({x,y,k},i)=>{
  const flash=flashes[i]||0;
  pearl(x,y,k,flash);
  if(flash)flashes[i]=Math.max(0,flash-dt*5)
 });
 if(game.path!==3)launcher(game,game.path===1?game.barrel:aim);
 if(game.path===3){
  for(let x=1;x<W;x+=11)rect(x,382,7,2,'#f697fa');
  for(const peg of game.pegs.slice(0,45))if(game.towers.length<3){
   ctx.strokeStyle='#fd9bff91';ctx.lineWidth=1.8;
   ctx.beginPath();ctx.arc(peg.x,peg.y,16,0,Math.PI*2);ctx.stroke()
  }
 }
 // Never hide a mask behind a late-game volley. Use a shorter trail
 // and draw the weapons at their collision diameter on crowded boards.
 const density=clamp((game.bullets.length-20)/65,0,1);
 const trailSize=Math.round(7-5*density);
 for(const s of game.bullets){
  const color=s.returned||s.rune?'#64ffe0':s.power>1?'#ffcd53':weapons[s.k][4];
  if(dt&&!game.waiting){
   s.trail.push([s.x,s.y]);
   if(s.trail.length>trailSize)s.trail.splice(0,s.trail.length-trailSize)
  }
  for(let i=0;i<s.trail.length;i++){
   ctx.globalAlpha=.1+i*.08;
   disc(...s.trail[i],s.r*(.15+i*.11),color)
  }
  ctx.globalAlpha=1-density*.8;
  sprite(lights[s.power>1||s.k===2?1:s.k===1?2:0],s.x,s.y,s.r*5);
  if(s.returned){rect(s.x-2,s.y,4,29,'#82fff5');disc(s.x,s.y,s.r+4,'#7cfffbb2')}
  if(s.spent){disc(s.x,s.y,8,'#02182c');disc(s.x,s.y,6,'#54ebe3');disc(s.x-2,s.y-2,2,'#efffff');ctx.globalAlpha=1;continue}
  ctx.globalAlpha=1-.22*density;
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.k===0?-Math.atan2(s.vx,s.vy):s.spin);
  sprite(icon(wicon[s.k]),0,0,s.r*(2.5-.6*density)+5*(1-density));ctx.restore()
 }
 ctx.globalAlpha=1;
 for(const e of game.enemies){
  if(e.hp<=0||e.y>H+e.r)continue;
  const x=Math.round(e.x),y=Math.round(e.y),k=e.k;
  const size=Math.round(e.r*2.7*(e.hit>0?1.12:1));
  sprite(lights[[3,4,2,1,3,4,1][k]],x,y,size*1.82);
  const frame=Math.floor(t*2.6+e.id*.42)%2;
  sprite(k===6?crown(game.realm,frame):Yokai(k,frame),x,y,size);
  if(e.ward||e.shield){
   ctx.strokeStyle=e.ward?'#88f4ff':'#ffb934';ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(x,y,size*.52,0,Math.PI*2);ctx.stroke();
   if(k===6)label(e.ward?'WARD ×'+e.ward:'GUARDED',x,y-size*.58,13,ctx.strokeStyle)
  }
  if(e.hit>0)disc(x,y,e.r,'#fff7');
  if(e.cold>0)disc(x,y,e.r,'#43edff56');
  if((k===3||k===6&&game.wave>5&&[0,3,7,9,11].includes(game.realm))&&e.action<.7)label('!',x+(k===6?50:0),y-28,20,'#ffcf42');
  const l=e.r*1.7,bh=k===6?7:4,by=y+size*.46;
  rect(x-l/2-2,by-2,l+4,bh+4,ink);rect(x-l/2,by,l,bh,'#4e243e');
  rect(x-l/2,by,l*e.hp/e.max,bh,'#ff405d');rect(x-l/2,by,l*e.hp/e.max,1,'#ff97a2');
  if(e.stages!==undefined)for(const a of [-1,1])rect(x+a*l/6-1,by,2,bh,ink)
 }
 statusStrip(game);
 if(game.path===1)paddle(aim);
 if(game.phase==='ready'&&game.path!==3){
  const y=304+Math.sin(t*3)*2;
  rect(53,y-23,294,46,ink);rect(59,y-27,282,54,ink);
  rect(58,y-20,284,40,'#713644');rect(62,y-23,276,46,'#ffb84c');
  rect(63,y-18,274,36,'#271839');rect(67,y-21,266,42,'#271839');
  rect(126,y-23,148,2,'#fff5a1');
  for(const sign of [-1,1]){
   const x=200+sign*(123+Math.sin(t*4)*3);
   for(let j=-2;j<=2;j++)rect(x+Math.abs(j)*sign*3-2,y+j*3-1,5,3,'#ffb847')
  }
  label(['HOLD & DRAG TO DROP','DRAG TO CATCH','DRAG & RELEASE'][game.path],200,y+1,18,'#fff5cc',2);
  if(game.wave<=5){
   const tip=['Stop the masks at the red gate','Catch a shot to return it at 3× power','Time stops between volleys'][game.path];
   rect(46,334,308,26,'#100924ea');
   label(tip,200,348,15,ascensions.paths[game.path].color)
  }
  if(game.wave>5){
   const boss=game.wave%5===0,pin=road.realms[game.pin];
   label(boss?road.region(game.wave,game.p).boss.toUpperCase():pin.pin.toUpperCase()+' PEG',200,350,16,boss?'#ffdf79':'#7fffe1');
   const hint=boss?'Storm strips the blue ward':pin.desc;
   label(hint,200,370,Math.min(14,640/hint.length),'#fff')
  }
 }
 if(game.phase==='live'&&game.rows){
  const n=game.rows;
  for(let i=0;i<n;i++){
   const x=200+(i-(n-1)*.5)*14;
   rect(x-6,628,12,6,ink);rect(x-5,629,10,4,i<game.packs?'#ffcb52':'#716492')
  }
 }
 if(glow>0||danger>0){
  ctx.globalAlpha=(glow+danger)*.22;rect(0,0,W,H,glow?'#60f6ff':'#ff1431');
  ctx.globalAlpha=1;glow=Math.max(0,glow-dt*4);danger=Math.max(0,danger-dt*4)
 }
 drawFx(dt);
 if(game.phase==='live'&&game.comboTime>0&&game.streak>=3)label(game.streak+'× COMBO',200,85,19,'#ffcf54');
 ctx.restore()
}
