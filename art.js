// Oni Drop • 24-pixel armory. All surfaces use hard, single-pixel edges.
window.icon = (() => {
  const palette = {
    k:'140d2c', d:'36214d', b:'424681', s:'767fbd', m:'b1bfff', l:'e7f3ff', w:'fffff7',
    n:'225196', z:'178ace', c:'49e7ff', i:'acffff',
    u:'5421a6', v:'8f47e1', p:'bf7aff', h:'e9baff', j:'fff0ff',
    r:'a31842', e:'ea303e', t:'ff6159', f:'ffad95',
    o:'ae4121', g:'f6811b', y:'ffce2d', a:'fff18d'
  };
  const cache = new Map();
  return function icon(name) {
    if (cache.has(name)) return cache.get(name);
    const image = document.createElement('canvas');
    image.width=image.height=24;
    const ctx=image.getContext('2d'), pixels=Array(576).fill('');
    function ink(x,y,c) {
      if (x>=0 && x<24 && y>=0 && y<24) pixels[y*24+x]=c;
    }
    function rect(x,y,w,h,c) {
      for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) ink(i,j,c);
    }
    function disk(x,y,r,c) {
      for(let j=0;j<24;j++) for(let i=0;i<24;i++) if ((i-x)**2+(j-y)**2<=r*r) ink(i,j,c);
    }
    // Odd-even polygon fill sampled at pixel centers
    function shape(c,...points) {
      for(let y=.5;y<24;y++) for(let x=.5;x<24;x++) {
        let inside=false;
        for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
          const ax=points[i],ay=points[i+1],bx=points[j],by=points[j+1];
          if ((ay>y)!=(by>y) && x<ax+(y-ay)*(bx-ax)/(by-ay)) inside=!inside;
        }
        if (inside) ink(x-.5,y-.5,c);
      }
    }
    function rows(top,lines) {
      lines.forEach((line,y)=>{
        const left=Math.floor((24-line.length)/2);
        for(let x=0;x<line.length;x++) if(line[x]!=='.') ink(left+x,y+top,line[x]);
      });
    }
    function glint(x,y,c) {
      rect(x-1,y,3,1,c);rect(x,y-1,1,3,c);ink(x,y,'w');
    }
    function spin(x,y,c) {
      ink(x,y,c);ink(23-y,x,c);ink(23-x,23-y,c);ink(y,23-x,c);
    }
    function radial(c,...coords) {
      for(let turn=0;turn<4;turn++) {
        shape(c,...coords);
        for(let p=0;p<coords.length;p+=2){
          const x=coords[p];
          coords[p]=24-coords[p+1];
          coords[p+1]=x;
        }
      }
    }
    switch(name) {
      case 'kunai':
        // Flying scarlet sash behind the grip and pommel
        shape('r',10,5, 7,4, 1,6, 3,7, 1,10, 7,7, 10,7);
        shape('t',10,5, 7,4, 1,6, 4,7, 7,5);
        rows(1,[
          'wimm','wlbbms','mkkkkb','bsmmss',
          'fttr','terk','fetr','terk',
          'oayygggo','wiyygggggo','nzziczzn',
          'lwicczbzzc','wiiccznbzzzi','wiicciznbzzzzc',
          'wiicciznbzzzzc','iwiiciznbzzc',
          'iwiicznzzc','iwiicznzzc','iwicznzc','iwcznc','iwzc','ic'
        ]);
        glint(20,9,'i');
        break;
      case 'star':
        // Four swept and beveled blades
        radial('u',15,1, 14,5, 16,10, 12,12, 7,9, 9,5);
        radial('p',15,1, 13,5, 15,9, 12,12, 8,9, 9,5);
        radial('h',15,1, 10,7, 9,9, 8,9, 9,5);
        radial('j',15,1, 9,7, 7,9, 9,5);
        radial('v',13,4, 15,8, 13,8, 11,7);
        spin(14,1,'j');spin(13,2,'j');
        disk(11.5,11.5,5,'u');disk(11.5,11.5,4,'h');disk(11.5,11.5,3,'v');
        rect(10,9,4,1,'w');rect(9,10,1,4,'j');rect(10,14,4,1,'p');
        rect(10,10,4,4,'k');
        break;
      case 'bomb':
        disk(10,14,8.8,'d');disk(10,13,8,'b');disk(10,12,6.7,'s');
        disk(11,14,6.7,'d');
        shape('r',4,18, 8,20, 14,19, 18,13, 17,18, 14,21, 9,22, 6,21);
        rect(16,16,1,2,'t');ink(15,18,'g');rect(14,19,1,1,'t');
        rect(4,10,2,2,'l');rect(5,9,2,1,'m');ink(4,12,'m');
        rect(9,5,6,2,'o');rect(10,5,4,2,'y');rect(9,5,3,1,'a');
        rect(11,3,2,2,'g');rect(12,2,4,2,'y');rect(12,2,2,1,'a');
        shape('e',17,1, 19,3, 21,2, 20,5, 22,8, 18,7, 16,9, 15,5);
        disk(17.5,4.5,2.6,'g');glint(17,4,'a');
        ink(22,4,'y');ink(21,9,'g');ink(13,1,'t');ink(7,2,'g');
        rows(10,[
          '...aaaa.....','..awwwaa....','.awwwwwaa...','.awkkwkka...',
          '.aykkwkka...','..ayyyya....','..y.yy.y....'
        ]);
        break;
      case 'bolt':
      case 'storm': {
        const [shade,base,lit,shine]=name==='bolt'?'ogya':'nzci';
        shape(shade,10,1, 20,1, 14,9, 22,9, 5,23, 9,14, 2,14);
        shape(base,10,1, 20,1, 13,9, 22,9, 6,22, 10,13, 2,13);
        shape(lit,10,1, 18,1, 12,9, 20,9, 8,19, 11,12, 3,12);
        shape(shine,10,1, 17,1, 11,5, 6,10, 4,10);
        shape(shine,12,9, 20,9, 11,11);
        rect(10,1,5,1,'w');ink(9,2,'w');
        if (name==='storm'){glint(4,4,'c');glint(19,17,'c');ink(16,21,'i');}
        break;
      }
      case 'heart':
        rows(2,[
          'tttt....tttt','fttttee..tttttee','ftttttteetteeeeeer',
          'twwwwttteetttteeeeer','tfwwtftttttttttteeeeer',
          'twwfttttttttttttteeeer','twftttttttttttttteeerr',
          'tttttteeeeeetttteeeerr','etteeeeeeeeeeeeeeeeerr','eeeeeeeeeeeeeeeeeeerrr',
          'eeeeeeeeeeeeeeeeeerr','eeeeeeeeeeeeeeeerr','eeeeeeeeeeeeerrr',
          'reeeeeeeeeeerr','reeeeeeeeerr','reeeeeeerr','reeeerrr','reeerr','rrrr','rr'
        ]);
        break;
      case 'pin': {
        const star=[12,1,15,8,23,9,17,14,19,22,12,18,5,22,7,14,1,9,9,8];
        shape('g',...star);
        for(let i=0;i<20;i+=4) {
          shape('y',12,12,...star.slice(i,i+4));
          shape(i<8?'g':'a',12,12,...star.slice(i+2,i+4),star[(i+4)%20],star[(i+5)%20]);
        }
        shape('w',12,2,12,11,10,8);shape('w',2,9,9,8,11,11);glint(11,10,'a');
        break;
      }
      case 'coin':
        disk(11.5,11.5,11,'o');disk(11.5,10.5,10.3,'g');
        disk(11.5,10,9.6,'y');disk(11.5,10,8.4,'a');disk(11.5,10.5,8,'o');
        disk(11.5,11.5,7.4,'g');disk(11.5,11,6.6,'y');
        shape('a',5,10,11,4,16,6,7,15);
        rect(7,6,10,10,'g');rect(8,8,9,9,'a');rect(8,7,8,9,'o');
        rect(9,8,6,6,'k');rect(10,9,4,4,'d');
        rect(9,1,5,1,'a');glint(5,4,'w');ink(18,17,'a');
        break;
      case 'split':
        for(let side=0;side<2;side++){
          const branch=(color,...pts)=>shape(color,...pts.map((p,i)=>side&&!(i%2)?24-p:p));
          branch('u',12,23,9,23,9,15,4,10,1,13,1,2,12,2,8,6,12,10);
          branch('p',12,22,10,22,10,14,4,8,1,11,1,2,11,2,7,6,12,11);
          branch('h',1,2,11,2,7,5,3,5,1,11);
          branch('j',1,2,8,2,1,4);
        }
        rect(10,15,1,6,'h');rect(13,15,1,6,'v');
        break;
      case 'ice':
        for(let i=0;i<10;i++){
          spin(11,1+i,'i');spin(12,1+i,'z');
          spin(3+i,4+i,'z');spin(4+i,4+i,'c');
        }
        for(let i=0;i<4;i++){
          spin(8+i,2+i,'w');spin(15-i,2+i,'c');
          spin(3+i,3,'i');spin(3,3+i,'i');
        }
        disk(11.5,11.5,4,'c');
        for(let i=0;i<4;i++)spin(11,8+i,'w');
        disk(11.5,11.5,2,'w');
        break;
      case 'crit':
        radial('r',12,1, 15,7, 21,3, 17,9, 23,12, 12,12, 7,7);
        radial('e',12,3, 15,9, 19,5, 15,12, 11,12, 9,9);
        disk(11.5,11.5,7,'e');disk(11.5,11.5,5,'g');
        shape('y',2,21,10,11,8,8,13,10,22,2,15,12,16,16,12,15);
        shape('w',3,20,11,10,21,3,13,13);
        break;
      case 'anvil':
        shape('b',1,6,7,6,7,5,23,5,23,10,19,14,17,14,17,17,21,19,21,22,5,22,5,19,10,17,10,14,5,12,1,8);
        rect(7,5,16,2,'m');rect(7,5,13,1,'l');rect(7,7,16,1,'s');
        rect(1,6,6,2,'m');rect(1,6,3,1,'l');shape('s',1,8,7,8,7,12);
        shape('s',8,8,19,8,13,14,10,14,8,13);rect(10,14,7,1,'d');
        rect(11,15,2,3,'s');rect(5,19,16,2,'s');rect(5,19,12,1,'m');
        glint(5,3,'a');ink(9,1,'y');ink(2,1,'y');
        break;
      case 'mute':
      case 'sound':
        shape('m',1,9,6,9,13,3,13,21,6,15,1,15);
        shape('l',1,9,6,9,12,4,12,17,6,13,1,13);
        rect(2,9,4,1,'w');rect(6,9,1,6,'s');
        if (name==='mute'){
          for(let i=0;i<7;i++){rect(15+i,8+i,2,2,'t');rect(15+i,14-i,2,2,'t');}
        } else {
          for(const [x,y] of [[15,8],[18,5]]){
            for(let j=y;j<12;j++){
              const dx=Math.min(Math.floor((j-y)*.75),y===5?3:1);
              rect(x+dx,j,2,1,'l');rect(x+dx,23-j,2,1,'m');
            }
          }
        }
        break;
      case 'pause':
        for(const x of [4,14]){
          rect(x,3,6,18,'s');rect(x,3,6,16,'m');rect(x,3,5,15,'l');rect(x,3,5,3,'w');
        }
        break;
      case 'lock':
        disk(11.5,8,7,'s');disk(11.5,7.5,6.2,'m');disk(11.5,8,4,'');
        rect(3,9,18,13,'b');rect(3,9,18,11,'s');rect(3,9,18,3,'m');rect(3,9,18,1,'l');
        disk(11.5,14,2,'k');rect(11,14,2,4,'k');
        break;
      case 'play':
        shape('s',5,2,22,12,5,22);shape('l',5,2,21,11,5,19);shape('w',5,2,17,9,5,6);
        break;
      case 'close':
        for(let i=0;i<15;i++){
          rect(3+i,3+i,4,4,'l');rect(17-i,3+i,4,4,'l');
        }
        break;
      default: throw new Error('Unknown icon '+name);
    }
    for(let j=0;j<pixels.length;j++) {
      if(!pixels[j]) continue;
      ctx.fillStyle='#'+palette.k;
      ctx.fillRect(j%24-1,Math.floor(j/24)-1,3,3);
    }
    pixels.forEach((c,j)=>{
      if(!c)return;
      ctx.fillStyle='#'+palette[c];ctx.fillRect(j%24,Math.floor(j/24),1,1);
    });
    cache.set(name,image);
    return image;
  };
})();
