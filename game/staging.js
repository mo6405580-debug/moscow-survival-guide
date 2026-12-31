// Heights (hat to sole) in the same 360 × 640 coordinates as the walking map.
// Each room is calibrated twice: distant feet + height, near feet + height.
// Between them the projected height changes continuously with floor depth.
const perspective = {
  // Preserve the height of the distant passengers. Match the near end to the taxi.
  airport: [162,36,520,95], store: [196,68,476,126],
  bus: [286,100,496,172], 'bus-stop': [312,84,420,125],
  courtyard: [302,67,528,109], hall: [346,135,526,165],
  entry: [320,133,514,167], kitchen: [278,115,510,156],
  grocery: [244,99,523,140], market: [253,66,526,119],
  interchange:[302,77,538,135], room41:[319,123,534,160],
  metro: [296,86,524,137], cafe: [322,106,529,152],
  flea: [346,71,530,113], pharmacy: [350,114,528,150],
  press: [408,119,532,148], stall: [381,108,526,133],
  expo: [381,101,526,129], cellar: [362,94,530,129],
  street: [374,85,529,125]
}
const roomAlias = {
  dinner:'kitchen',bakery:'kitchen',porridge:'kitchen',blackout:'kitchen',
  'stall-last':'stall','stall-sold':'stall'
}
// A portrait, tabletop or bed fills these frames. Inspect details in first person.
const closeShots = new Set(['terminal-night','terminal-dawn','airport-aid','bus-depot','bedroom-dawn','buffet','sparrow','bedroom','jazz','windowseat','dinner-sweet','dinner-perfect'])
const isCloseShot = () => closeShots.has($('bg').dataset.scene)
const onFootAtStop = () => !s.w && !s.day && s.scene===2 && !!s.off
const stillMap = {start:[182,418],points:{},walk:()=>false}
const floor = (left,right,back,front,pass=()=>true) => ({
  start:[180,Math.min(front-30,490)],points:{},
  walk:(u,v)=>u>left && u<right && v>back && v<front && pass(u,v)
})
// Reuse the walls from the early chapters, never their story actions.
const revisit = m=>({start:m.start,points:{},walk:m.walk})
// The entrance plaza and the street stall share a floor, but their depth differs.
const plazaFloor=floor(52,301,383,542,(u,v)=>u>86||v>416)
const exploration = {
  airport:revisit(maps[0]),store:revisit(maps[1]),bus:revisit(maps[2]),
  courtyard:revisit(maps[3]),hall:revisit(maps[4]),entry:revisit(maps[5]),
  kitchen:revisit(day2Maps[5]),market:revisit(day2Maps[3]),
  grocery:revisit(day2Maps[1]),metro:revisit(day2Maps[0]),
  room41:floor(61,300,322,545,(u,v)=>u<166||v>380),
  interchange:floor(48,312,307,547,(u,v)=>Math.abs(u-180)<64+(v-305)*.35),
  cafe:floor(60,300,324,548,(u,v)=>u<248||v>372),
  flea:floor(64,296,338,545,(u,v)=>u>181||v>451),
  pharmacy:floor(66,298,348,545,(u,v)=>u>173||v>411),
  press:floor(70,296,410,542,(u,v)=>u>127||v>451),
  cellar:floor(90,270,364,546,(u,v)=>Math.abs(u-180)<48+(v-362)*.23),
  stall:plazaFloor,expo:plazaFloor,
  street:floor(63,297,426,542)
}
function exploreMap(){
  const id=$('bg').dataset.scene
  return exploration[roomAlias[id]||id]||stillMap
}
function travelerHeight(id,v){
  const [back,h1,front,h2]=perspective[roomAlias[id]||id]
  return h1+(h2-h1)*Math.min(1,Math.max(0,(v-back)/(front-back)))
}
// A tall phone stretches the canvas vertically. Compensate width at draw time,
// leaving foot coordinates and hit areas in the original walking map.
let actorAspect=1
new ResizeObserver(([{contentRect:r}])=>{
  if(r.width)actorAspect=r.height/r.width*360/640
}).observe($('world'))
function drawPassenger(){
  if(s.mode==='loop')return
  const pointing=s.remind&&s.station===2
  const img=spriteImages[pointing?'zoya-point':'zoya-seated']
  if(!img.naturalWidth)return
  ctx.fillStyle='#1e112b66'
  ctx.beginPath();ctx.ellipse(248,315,14,3,0,0,2*Math.PI);ctx.fill()
  ctx.drawImage(img,215,202,101,114)
}
function drawBusFront(){
  const rail=spriteImages['bus-rail']
  if(rail.naturalWidth)ctx.drawImage(rail,0,0,360,640)
  const label=['В ЦЕНТР','ПАРК','МУЗЕЙ','ПОЧТА'][s.station]
  ctx.save()
  ctx.fillStyle='#ffb44d';ctx.shadowColor='#ed711b';ctx.shadowBlur=5
  ctx.font='bold 14px monospace';ctx.textAlign='center'
  ctx.fillText('17  '+label,184,89,106)
  ctx.restore()
}
function drawStopName(){
  ctx.save()
  ctx.font='bold 13px system-ui';ctx.textAlign='center'
  ctx.fillStyle='#fff5ce'
  ctx.fillText(['','ПАРК','МУЗЕЙ','ПОЧТА'][s.off],268,181,67)
  ctx.restore()
}

// Keep both feet and suitcase above the actual dialogue, including wrapped
// Russian lines and the extra low-energy warning. Never change saved map data.
let busFootLimit=640
function measureBusPanel(){
  if($('cover').hidden||!panel.classList.contains('bus-panel')){
    busFootLimit=640
    return
  }
  const world=$('world').getBoundingClientRect()
  const freeHeight=panel.getBoundingClientRect().top-world.top-14
  busFootLimit=Math.max(316,640*freeHeight/world.height)
}
const busLayout=new ResizeObserver(measureBusPanel)
busLayout.observe(panel)
busLayout.observe($('world'))

function facingTarget(k){
  if(k==='fridge')return s.day===2?'left':'right'
  if(k==='bread')return s.day===2?'right':'left'
  if(['cab','plug','box','carton','lady','bell','stop','table','cat','seasoning','apples','dairy_stall','samovar'].includes(k))return 'right'
  if(['store','snow','map','fridge_note','jars','fruit_stall','kassa'].includes(k))return 'left'
  return k==='exit'||k==='go_out'?'down':'up'
}
