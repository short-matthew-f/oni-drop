// 36px Ascension badges. The ink pass separates overlapping silhouettes.
window.sigil=(()=>{
 const palette={
  '#':'140c2c',k:'351837',d:'432853',s:'755988',l:'beb1ea',w:'fffffa',
  m:'93143c',r:'e4263a',t:'ff5e4c',f:'ffad94',o:'bc471b',g:'ff8721',y:'ffcc30',a:'ffef82',
  b:'204799',n:'137cac',z:'07bcb6',c:'36ffe4',i:'c6ffff',
  v:'6b238d',u:'b22396',p:'f04fb8',h:'ff9be3',j:'fff2fc'
 };
 const cache=[];
 return function sigil(id){
  if(cache[id])return cache[id];
  const image=document.createElement('canvas');
  image.width=image.height=36;
  const ctx=image.getContext('2d'),grid=Array(36*36);
  function dot(x,y,c){if(x>=0&&x<36&&y>=0&&y<36)grid[x+y*36]=c}
  function box(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)dot(i,j,c)}
  function pair(x,y,w,h,c){
   box(x,y,w,h,c);box(36-x-w,y,w,h,c)
  }
  function half(y,lines){
   lines.forEach((line,j)=>{
    for(let x=0;x<line.length;x++)if(line[x]!=='.')pair(x,y+j,1,1,line[x])
   })
  }
  function gem(x,y,c){
   box(x-1,y,3,1,c);box(x,y-1,1,3,c);dot(x,y,'w')
  }
  function outline(){
   const old=grid.slice();
   old.forEach((c,k)=>{
    if(c==='#')return;
    for(const d of [-36,-1,1,36])if(!old[k+d])dot((k+d)%36,Math.floor((k+d)/36),'#')
   })
  }
  if(id===0){
   // A vermilion gate in front of the setting sun.
   for(let y=1;y<28;y++){
    const n=Math.round(Math.sqrt(14**2-(14-y)**2));
    box(18-n,y,n*2,1,y<4?'a':y<8?'y':y<15?'g':y<21?'t':'r')
   }
   box(12,18,12,3,'y');box(12,21,12,3,'g');box(12,24,12,2,'t');
   box(12,26,12,2,'r');box(13,23,5,1,'y');box(19,19,5,1,'a');
   box(12,26,4,1,'t');box(18,25,6,1,'g');
   pair(1,20,5,1,'t');pair(3,24,5,1,'r');pair(1,26,8,1,'m');
   pair(11,28,7,1,'g');pair(14,30,4,1,'t');pair(16,32,2,1,'m');
   pair(7,9,5,24,'#');pair(8,11,3,21,'m');pair(8,11,2,19,'r');
   pair(8,19,1,9,'t');pair(7,26,5,2,'#');pair(8,26,3,1,'y');
   pair(6,31,7,3,'#');pair(7,31,5,2,'d');pair(7,31,3,1,'s');
   pair(5,33,9,1,'s');
   half(4,[
    '.ga...............',
    '.oyaaa............',
    '.#dggyyaaaaaaaaaaa',
    '..##ddgggggggggggg',
    '...trr############',
    '....mttttttttttttt',
    '.....mrrrrrrrrrrrr',
    '......m###########',
    '...............#gy',
    '...............#yg',
    '...#############yg',
    '...tttttttttttt#oy',
    '...rrrrrrrrrrrr###',
    '...###############'
   ]);
   gem(4,11,'a');gem(30,23,'a')
  }
  if(id===1){
   // Radiant ricochet and a crystal paddle with flared end caps.
   for(let j=0;j<17;j++){
    const x=18+Math.floor(j*.37),y=26-j;
    box(x-2,y,7,1,'b');box(x-1,y,5,1,'z');box(x,y,3,1,'c');dot(x+1,y,'w');
    if(j<11)box(18-j,y,2,1,'z')
   }
   half(18,[
    '...c..............',
    '....i...cc........',
    '.....c....ic......',
    '..........cci.....',
    '.......c.....c....',
    '.......ici........',
    '..........ci.....w',
    '...iccc.....c.cwwi',
    '..iwwiiccccciiwwww',
    '.iwwiibzcccccccccc',
    '.ciznbziiwwwwwwwww',
    '.znnbzcicccccccccc',
    '..nnbnzzzzzzzzzzzz',
    '...bbbnnnnnnnnnnnn',
    '.......bbbbbbbbbbb'
   ]);
   gem(5,10,'c');gem(11,5,'i');gem(31,18,'i');outline();
   const blade=[
    '.............wa',
    '...........wayg',
    '.........wayyg#',
    '.......#wayygg#',
    '......#wayygggo',
    '......#ayyyyygo',
    '.....#wayyggyyg',
    '....#waygygoggg',
    '....waygooogggo',
    '.....ygogooooo'
   ];
   for(let j=0;j<blade.length;j++)for(let i=0;i<blade[j].length;i++){
    const c=blade[j][i];if(c==='.')continue;
    let x=i-9,y=j-9;
    for(let n=0;n<4;n++){dot(24+x,10+y,c);[x,y]=[-y,x]}
   }
   box(20,8,9,5,'o');box(22,6,5,9,'o');
   box(21,8,7,5,'a');box(22,7,5,7,'y');
   box(22,9,5,3,'#');box(23,8,3,5,'#');box(23,9,3,3,'d');
   box(22,7,3,1,'w');box(21,8,1,2,'w');dot(26,13,'g')
  }
  if(id===2){
   // Three kunai in a fan. Mirroring keeps their gold edges distinct.
   half(8,[
    '.wa...............',
    '.wwyaa............',
    '..wayyya..........',
    '..waygyyya........',
    '..wayggggyy.......',
    '...wygggggyy......',
    '...ayyyggggy......',
    '....ayyaaggo......',
    '....ayyywaaog.....',
    '.....ayyywwoo.....',
    '......aggyyoo.....',
    '.......oooggyg....',
    '..........ggttr...',
    '..........ytrrrm..',
    '...........ormttr.',
    '............#trrrm',
    '.............#rmtt',
    '..............#rrr'
   ]);
   gem(5,4,'y');gem(29,23,'a');pair(2,21,2,1,'r');pair(6,24,2,2,'g');
   pair(11,7,1,2,'a');pair(2,25,1,1,'a');pair(12,4,1,1,'g');
   outline();
   half(1,[
    '.................w',
    '.................w',
    '................wa',
    '................wa',
    '...............way',
    '...............way',
    '..............wayg',
    '..............wayg',
    '.............wayyg',
    '.............wayyg',
    '............wayygg',
    '............wayygg',
    '............wayygg',
    '...........#wayygg',
    '...........#wayygg',
    '............wayygg',
    '.............wayyg',
    '..............wayy',
    '...............waa',
    '............#waayy',
    '............#gyygg',
    '...............#tt',
    '...............#rm',
    '...............#tt',
    '...............#rm',
    '...............#tt',
    '...............#rm',
    '..............#waa',
    '.............#aygg',
    '.............#yg##',
    '.............#yg##',
    '.............#gg##',
    '..............#gyy',
    '...............#go'
   ]);
   for(let j=0;j<18;j++){
    const w=Math.min(6,Math.floor(j/2)+1,20-j);
    box(18,1+j,w,1,'o');box(18,1+j,w-1,1,'g');dot(18,1+j,'y')
   }
   box(18,1,1,2,'a');box(14,21,4,1,'a')
  }
  if(id===3){
   // The watchtower's curled eaves protect a stack of glowing windows.
   pair(16,3,2,7,'y');pair(17,1,1,9,'a');
   pair(15,5,3,1,'g');pair(16,4,2,1,'w');
   for(let row=0;row<3;row++){
    const y=7+row*8,offset=5-row*2;
    const width=8+row*2;
    pair(18-width,y+5,width,7,'#');
    pair(19-width,y+6,width-1,5,'u');
    pair(20-width,y+6,width-2,5,'k');
    pair(21-width,y+7,2,4,'g');pair(21-width,y+8,2,3,'y');
    pair(15,y+7,2,3,'a');pair(16,y+8,1,2,'w');
    for(let x=offset;x<18;x++){
     const j=Math.min(4,Math.floor((17-x)/2))-Math.max(0,offset+2-x);
     box(x,y+j,1,4,'#');dot(x,y+j,x<offset+4?'j':'h');dot(x,y+j+1,'p');
     dot(x,y+j+2,'v');
     const xr=35-x;
     box(xr,y+j,1,4,'#');dot(xr,y+j,'p');dot(xr,y+j+1,'u');dot(xr,y+j+2,'v')
    }
    pair(offset+2,y+6,2,1,'y')
   }
   pair(5,33,13,1,'h');pair(4,34,14,1,'v');
   gem(5,5,'h');gem(29,3,'p');gem(32,14,'h')
  }
  if(id===4){
   // Ascending firebird. The turned head breaks the wing symmetry.
   half(2,[
    '.a................',
    '.wa...............',
    '.waa..............',
    '.waay.............',
    '.wayya............',
    '.wayyya...........',
    '.waygyyya.........',
    '.wayggyyaa........',
    '..ayyoggyya.......',
    '..gaygoogyaa......',
    '..gyaygoogyaa.....',
    '.a.oyayggogyaa....',
    '.wa.oyayggogya....',
    '..ayggyaygggyya...',
    '..gyyyggyaayyya...',
    '...ogyyyyyyyyyayya',
    '....oogggggyyaywaa',
    '..a....ooggayaaway',
    '...ayggggoyyawwayy',
    '....gyyyygyaywwayg',
    '.....ogggggyawayo#',
    '......ooooggyayo..',
    '....g......oyyo...',
    '.....yggo..oyyo...',
    '......oyggggyyo...',
    '........ooggyygo..',
    '.......gyyyyyggo..',
    '.....gyyyggogyggo.',
    '....gygo...ogyygo.',
    '...rgo.....ogyyyo.',
    '...o.......ogygro.',
    '............ogro..',
    '.............ro...'
   ]);
   half(16,[
    '.............yayaa',
    '.............gaywa',
    '.............gaywa',
    '.............ogawa',
    '..............ogaw',
    '...............oga',
    '...............rgg',
    '................rg',
    '.............gyyga',
    '............gygyga',
    '..............oyga',
    '..............oyga',
    '...............gya',
    '...............gyy',
    '................gy',
    '................og',
    '.................g',
    '.................r'
   ]);
   const head=[
    '..y...y......',
    '..ga..ay.....',
    '...yyggay....',
    '...gyyyyyya..',
    '..gayaaaaaya.',
    '..gayww#ygggo',
    '..gayayggaay.',
    '..gaygggoo.o.',
    '..aayygg.....',
    '.waayyo......',
    '.waayyyo.....',
    '.aawaaay.....',
    '...wayay.....'
   ];
   head.forEach((line,j)=>[...line].forEach((c,i)=>{if(c!=='.')dot(13+i,4+j,c)}));
   box(18,10,2,1,'#');dot(18,9,'w');
   gem(10,4,'y');gem(27,24,'a');gem(7,25,'g')
  }
  outline();
  grid.forEach((c,i)=>{ctx.fillStyle='#'+palette[c];ctx.fillRect(i%36,Math.floor(i/36),1,1)});
  cache[id]=image;return image
 }
})();
