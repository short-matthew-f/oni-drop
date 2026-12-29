// A single 200 × 320 scenery plate stays behind the active table.
// The shrine, HUD and hit targets stay in place as the light changes.
window.season=(()=>{
 const light=[
  // sky, horizon, foreground, highlights, wind, fall
  null,
  ['#387aed','#00b9de','#071633','#67faff',1,-8],
  ['#662bdc','#dc73ff','#180c2e','#fcb1ff',2,-14],
  ['#7754ef','#ff9220','#21122a','#ffcd70',-26,44],
  ['#d2419b','#ff6882','#28112f','#ff9bc3',4,11],
  ['#09877b','#91dc23','#091d25','#dcff70',3,-2],
  ['#607acc','#82e4ff','#111934','#ceffff',-6,13],
  ['#9e123f','#ff5411','#210d24','#ff8c36',-2,-18],
  ['#00b999','#54fbbb','#092033','#88ffbc',27,6],
  ['#4d31a7','#b095ff','#150e32','#ebccff',-1,1],
  ['#fa4e16','#ffdc39','#2b1227','#ffe78f',1,-10],
  ['#27178a','#6543f4','#0b0924','#ffcb62',-4,-7]
 ];
 const style=document.createElement('style');
 style.textContent=`
 body[data-sky]::before{
  content:"";position:absolute;inset:0;z-index:0;pointer-events:none;
  background-image:linear-gradient(transparent 38%,#0903236b),
    linear-gradient(var(--zenith),var(--dusk) 60%,var(--zenith)),
    url(assets/shrine.png);
  background-blend-mode:normal,color,normal;
  background-position:center;background-size:cover;opacity:.76
 }
 @media(max-aspect-ratio:1/1){body[data-sky]::before{background-position:inherit}}
 body[data-sky] > main{position:relative}
 `;
 document.head.append(style);
 const plate=document.createElement('canvas');
 plate.width=200;plate.height=320;
 const g=plate.getContext('2d'),floor=Math.floor,sin=Math.sin;
 function box(x,y,w,h,c){
  g.fillStyle=c;g.fillRect(floor(x),floor(y),floor(w),floor(h))
 }
 function disk(x,y,r,c){
  for(let dy=-r;dy<=r;dy++){
   const w=Math.round(Math.sqrt(r*r-dy*dy));
   box(x-w,y+dy,2*w+1,1,c)
  }
 }
 function paint(k){
  g.clearRect(0,0,200,320);
  const [sky,rim,dark,lit]=light[k];
  let seed=431+k;
  const rnd=n=>floor((seed=seed*16807%2147483647)/2147483647*n);
  const tint=g.createLinearGradient(0,36,0,320);
  tint.addColorStop(0,sky+'22');tint.addColorStop(.45,sky+'0b');
  tint.addColorStop(.94,rim+'55');tint.addColorStop(1,dark+'cc');
  box(0,35,200,285,tint);
  if(k===1||k===5){
   // Water. Three bands of foam on the coast, calm in the marsh.
   for(let row=0;row<3;row++){
    for(let x=0;x<200;x++){
     const t=x*.078+row*2.2,y=294+row*11+(k===1?sin(t)*7+sin(2*t)*2:0);
     box(x,y,1,36,[sky+'87',dark+'a8',dark][row]);
     if(k===1&&sin(t)<.59)box(x,y,1,1+rnd(2),lit+'92')
    }
    for(let i=0;i<24;i++)box(rnd(200),296+row*10+rnd(9),rnd(8)+1,1,lit+'62')
   }
  }
  if(k===2){
   for(const x of [98,36,170,67,140,4,195]){
    const y=254+rnd(34);
    box(x,y-15,1,20,dark);box(x+1,y-14,9,4,rim+'76');
    for(let j=0;j<4;j++){
     const top=y+12*j,w=6+3*j;
     box(x-w,top,2*w+1,j===3?40:18,dark);
     for(let a=-w+2;a<w;a+=4)box(x+a,top+5,2,4,rnd(3)?lit+'70':sky+'84');
     for(let a=0;a<w+6;a++){
      const h=Math.min(4,floor(a*.55))-Math.max(0,a-w-2);
      for(const d of [-1,1])box(x+d*a,top+h-5,1,5,sky+'b0')
     }
    }
   }
  }
  if(k===3){
   for(const start of [14,185]){
    let x=start;
    for(let y=130+rnd(59);y<280;y+=2){
     x+=(y%43<15?2:-1)+rnd(3)-1;
     box(x,y,3,2,lit+'5e');box(x-4,y,11,2,rim+'24')
    }
   }
   for(let j=0;j<3;j++){
    const clouds=[];
    for(let x=-6;x<216;x+=12)clouds.push([x,294+16*j+rnd(12),10+rnd(12)]);
    for(const [x,y,r] of clouds)disk(x,y-2,r,lit+'67');
    for(const [x,y,r] of clouds)disk(x,y,r,['#41345a','#312142',dark][j])
   }
  }
  if(k===4){
   for(const d of [-1,1]){
    for(let a=0;a<44;a++){
     const x=d===1?a:199-a,y=220+26*d-a*1.25;
     box(x,y,1,10-a/5,dark);
     if(rnd(4)===0){
      disk(x,y-3,6+rnd(8),'#692051');
      for(let i=0;i<40;i++)box(x+rnd(19)-9,y-15+rnd(15),2,2,rnd(3)?sky+'83':lit+'94')
     }
    }
   }
  }
  if(k===5||k===8){
   for(const d of [-1,1])for(let i=0;i<18;i++){
    const x=d===1?rnd(29):199-rnd(29),h=24+rnd(k===8?211:65),w=k===8?2+rnd(3):1;
    for(let j=0;j<h;j++){
     const a=x+d*floor(j*.11),b=320-j;
     box(a,b,w,1,k===8&&j%23===0?rim+'83':dark+'a0');
     if(j%23===1)for(let n=1;n<11;n++)box(a+d*n,b-floor(n*.55),1,n<7?3:1,dark+'c0')
    }
   }
  }
  if(k===9||k===10||k===11){
   const y=275;
   for(let j=5;j>0;j--)disk(100,y,26+j*7,(k===11?lit:rim)+'12');
   disk(100,y,26,lit+'a0');
   if(k!==10)disk(k===11?100:108,k===11?y:y-7,k===11?24:25,dark);
   for(let i=0;i<30;i++)box(32+rnd(140),y+6+rnd(22),4+rnd(26),1,lit+'51')
  }
  if(k>=6&&k!==8){
   for(let row=0;row<2;row++)for(let x=0;x<200;x++){
    const edge=Math.abs(100-x),height=k===7?Math.max(0,42-Math.max(0,edge-10)*.72):edge*.23;
    const y=floor(303+15*row-height+5*sin(.15*x+row*2)+rnd(3));
    box(x,y,1,80,row?dark:dark+'c8');
    if(k===6)box(x,y,1,rnd(6)+1,lit+'8b');
    if(k===7)box(x,y,1,edge<12?3:1,lit+'b3')
   }
  }
 }
 let prev=0;
 return function season(index,ctx,t,motion=true){
  const k=light[index]?index:0;
  if(prev!==k){
   prev=k;
   if(!k)delete document.body.dataset.sky;
   else{
    document.body.style.setProperty('--zenith',light[k][0]);
    document.body.style.setProperty('--dusk',light[k][1]);
    document.body.dataset.sky=String(k);paint(k)
   }
  }
  if(!k)return;
  if(!motion)t=0;
  const [,,,lit,wind,fall]=light[k];
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(2,2);
  ctx.drawImage(plate,0,0);
  ctx.fillStyle=lit;
  for(let i=0;i<33;i++){
   const a=t*(1+i%5*.25),x=floor(((i*83+wind*a+sin(a+i)*5)%200+200)%200);
   const y=36+floor(((i*121+fall*a)%284+284)%284);
   ctx.globalAlpha=.38+.20*sin(a*1.5+i);
   if(k===3){
    for(let j=0;j<3;j++)ctx.fillRect(x-j,y+2*j,1,2)
   }else if(k===1||k===5||k===9||k===11){
    ctx.fillRect(x,y,1,1);
    ctx.globalAlpha*=.35;
    ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)
   }else{
    ctx.fillRect(x,y,k===8?4:2,1);
    if(k===4||k===8)ctx.fillRect(x+1,y-1,2,1)
   }
  }
  ctx.restore()
 }
})();
