// A new path is a fresh economy, not a deletion of a completed character.
// Every selection and reward is derived from the saved paths themselves.
const ascensions=(()=>{
 const paths=[
  {name:'Classic',color:'#ffdc73',controls:'Hold to drop weapons. Drag to aim and switch weapons at any time.',gift:'Defeat the Eclipse Dragon to ascend.'},
  {name:'Rebound',color:'#62ffdf',controls:'The launcher fires on its own. Drag the paddle to catch falling weapons and return them for triple damage.',gift:'+1 starting heart and +15% damage.'},
  {name:'Volley',color:'#ffcb54',controls:'Drag to aim and release to fire a fan of weapons. Time stops between volleys. Switch weapons or use Storm while aiming.',gift:'+5 seconds per run and +25% coins from kills.'},
  {name:'Watchtower',color:'#fcb5ff',controls:'Arm three pegs to start. Tap a tower to refit it or a free peg to move #1. New and refitted towers fire at 2× speed for 7s.',gift:'+25% Storm charge and +30% Storm damage.'}
 ];
 const end=id=>id?120:780;
 const complete=(book,id)=>book.slots[id]?.cleared>=end(id);
 function sync(book){
  let mask=0;
  for(let i=1;i<4;i++)if(book.slots[i])mask|=1<<i;
  if([1,2,3].every(i=>complete(book,i)))mask|=16;
  for(const p of book.slots)if(p)p.boons=mask;
  return mask
 }
 function load(data,restore){
  const slots=data?.slots||[data||{}];
  const book={current:data?.current||0,slots:slots.map((s,path)=>s?{...restore(s),path}:null)};
  if(!book.slots[book.current])book.current=0;
  sync(book);
  return book
 }
 const pending=book=>[1,2,3].find(i=>book.slots[i]&&!complete(book,i));
 function canStart(book,id){
  return id>=1&&id<=3&&Number.isInteger(id)&&!book.slots[id]&&complete(book,0)&&!pending(book)
 }
 function select(book,id,fresh,confirm=false){
  const p=book.slots[book.current];
  if(p.active||!Number.isInteger(id)||id<0||id>3)return false;
  if(!book.slots[id]){
   if(!confirm||!canStart(book,id))return false;
   book.slots[id]=fresh(id)
  }
  const next=book.slots[id];
  next.sound=p.sound;next.motion=p.motion;
  book.current=id;sync(book);return true
 }
 return {paths,end,complete,load,pending,canStart,select,sync}
})();
if(typeof module!=='undefined')module.exports=ascensions;
