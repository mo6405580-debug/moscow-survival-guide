// Check scene registration, approach paths, portrait close-ups and the three stops.
// node tools/check-staging.cjs [index.html|game/index.html]
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const pageURL=pathToFileURL(path.resolve(__dirname,'..',process.argv[2]||'index.html')).href
const output=process.env.SEASON_TEST_OUTPUT
if(output)fs.mkdirSync(output,{recursive:true})
// Sample the game's own sprite draws in map units, including the sign of mirror
// transforms. Run synchronously between animation frames, leaving the scene intact.
function checkSprites([id,sex]){
 const check=(ok,detail)=>{if(!ok)throw Error(id+' / '+sex+' / '+dir+' @ '+x+','+y+': '+detail)}
 const map=curMap(),[cx,cy]=map.start
 const luggage=['airport','store','bus','bus-stop','courtyard','hall'].includes(id)&&!s.w
 check($('bg').dataset.scene===id,'wrong scene')
 if(id==='bus'&&!s.w)check($('bg').getAttribute('src')===asset('scenes','bus-empty'),'wrong bus plate')
 const previous=[x,y,dir,dist]
 const aspect=$('world').clientWidth/$('world').clientHeight*640/360
 let actor,bag
 ctx.save()
 ctx.resetTransform()
 ctx.beginPath();ctx.clip()
 ctx.drawImage=(img,...args)=>{
  const [u,v,w,h]=args.slice(-4),{a,d,e,f}=ctx.getTransform()
  if(img===spriteImages[sex])actor={width:a*w,height:d*h,feet:f+d*(v+h*158/160)}
  if(img===spriteImages.suitcase)bag={left:e+a*u,right:e+a*(u+w),height:d*h,feet:f+d*(v+h)}
 }
 try{
  const anchors=perspective[roomAlias[id]||id]
  check(!!anchors!==isCloseShot(),'expected either scale anchors or a first-person scene')
  if(isCloseShot()){
   hero(0,false)
   check(!actor&&!bag&&!map.walk(cx,cy),'walkable or overprinted close-up')
   return
  }
  const [back,far,front,near]=anchors
  check(front>back&&near>far&&far>0&&travelerHeight(id,cy)>80&&travelerHeight(id,530)>travelerHeight(id,305),'perspective')
  check(id==='bus-stop'||map.walk(cx,cy),'start outside floor')
  function pose(px,py,facing,moving=false){
   x=px;y=py;dir=facing;dist=moving?12:0
   actor=bag=null
   hero(0,moving)
   const feet=s.scene===2&&!s.day&&!s.w?Math.min(py,busFootLimit):py
   const h=travelerHeight(id,feet)
   // The sprites include transparent margins and soles on source row 157.
   check(actor&&Math.abs(actor.height/h-1.05)<.07&&Math.abs(actor.feet-feet)<4,'traveler height or baseline')
   check((actor.width<0)===(facing==='left'),'traveler facing')
   check(!!bag===luggage,'unexpected or absent luggage')
   if(!bag)return
   check(bag.height/h>=.40&&bag.height/h<=.49&&Math.abs(bag.feet-feet)<2,'suitcase height or baseline')
   check(Math.abs(Math.abs(bag.right-bag.left)*aspect/bag.height-63/144)<.02,'stretched suitcase')
   check(Math.min(bag.left,bag.right)>=0&&Math.max(bag.left,bag.right)<=360,'clipped suitcase')
  }
  pose(x,y,dir)
  if(id==='bus-stop')return
  if(id==='airport'){
   const [,,,tx,ty]=map.points.cab
   pose(tx,ty,'right')
   const h=travelerHeight(id,ty)
   check(h>=66&&h<=77,'traveler out of scale next to taxi driver')
  }
  // Walkable extremes differ from the perspective anchors in several rooms.
  let lo=cy,hi=cy,left=cx,right=cx
  while(lo>0&&map.walk(cx,lo-1))lo--
  while(hi<640&&map.walk(cx,hi+1))hi++
  while(left>0&&map.walk(left-1,hi))left--
  while(right<360&&map.walk(right+1,hi))right++
  pose(cx,lo,'down')
  pose(left,hi,'right',true)
  pose(right,hi,'left',true)
 }finally{
  delete ctx.drawImage
  ctx.restore()
  ;[x,y,dir,dist]=previous
 }
}

async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.setDefaultTimeout(6000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url().slice(0,120)))
  await p.context().setOffline(true)
  await p.goto(pageURL)
  const settle=()=>p.evaluate(async()=>{
   await Promise.all([$('bg'),...Object.values(spriteImages)].map(im=>im.decode()))
   $('bg').getAnimations().forEach(a=>a.finish())
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  })
  async function shot(name){
   await settle()
   if(output)await p.screenshot({path:path.join(output,name+'.png'),animations:'disabled'})
  }
  const count=await p.evaluate(async()=>{
   await Promise.all(Object.values(spriteImages).map(im=>im.decode()))
   const approaches=[...maps.map((m,i)=>[m,i,0]),...Object.entries(day2Maps).map(([i,m])=>[m,+i,2])]
   let n=0
   for(const [map,scene,day] of approaches){
    s={...blank(),scene,day}
    if(day===2)s.d2={budget:true}
    $('cover').hidden=true
    ;[x,y]=map.start
    for(const [id,[,,,tx,ty]] of Object.entries(map.points)){
     go(id)
     const stop=route[0]
     if(!stop||Math.hypot(stop[0]-tx,stop[1]-ty)>7)throw Error('Unreachable '+id)
     route=[];goal='';n++
    }
   }
   return n
  })
  assert.ok(count>=38)
  const places=await p.evaluate(()=>Object.keys(MoscowArt.scenes).filter(id=>id!=='bus-empty'&&id!=='bus-stop'))
  for(const [width,height] of [[390,844],[320,568]]){
   await p.setViewportSize({width,height})
   for(const sex of ['female','male']){
    for(const place of places){
     await p.evaluate(([sex,id])=>{
      seeScene(false)
      s={...blank(),traveler:sex}
      $('cover').hidden=true
      if(nightScenes.includes(id)){
       startWalking();enter(nightScenes.indexOf(id));closePanel()
      }else if(Object.values(dayScenes).includes(id)){
       s.day=2;s.d2={budget:true};startWalking()
       enter(+Object.keys(dayScenes).find(k=>dayScenes[k]===id));closePanel()
      }else{
       createWeek();s.day=5;s.w.node='5.start';weekBackdrop(id);seeScene(true)
      }
     },[sex,place])
     await shot((width===390?'':width+'-')+sex+'-'+place)
     await p.evaluate(checkSprites,[place,sex])
    }
   }
  }
  for(const [width,height] of [[390,844],[320,568],[1280,720]]){
   await p.setViewportSize({width,height})
   for(const i of [1,2,3]){
    await p.evaluate(i=>{
     seeScene(false)
     s={...blank(),mode:'bus',traveler:i===2?'male':'female',remind:true,station:i,min:[0,53,68,78][i],food:i===1?28:21}
     enter(2);startWalking();station()
    },i)
    const verifyBus=async outside=>{
     await shot('17-'+width+'-'+i+(outside?'-stop':'-inside'))
     const state=await p.evaluate(()=>{
      const box=$('world').getBoundingClientRect()
      const feet=box.y+Math.min(y,busFootLimit)*box.height/640
      return {id:$('bg').dataset.scene,clearance:panel.getBoundingClientRect().top-feet,
       pins:$('pins').childElementCount,overflow:panel.scrollWidth-panel.clientWidth,off:s.off}
     })
     assert.equal(state.id,outside?'bus-stop':'bus')
     await p.evaluate(checkSprites,[state.id,i===2?'male':'female'])
     assert.equal(state.pins,outside?0:3)
     assert.ok(state.clearance>=7,JSON.stringify({width,i,state}))
     assert.ok(state.overflow<=1)
     if(outside)assert.equal(state.off,i)
    }
    await verifyBus(false)
    await p.locator('#cover .bus-actions .hot').click()
    await verifyBus(true)
    await p.reload()
    await settle()
    assert.equal(await p.locator('#bg').getAttribute('data-scene'),'bus-stop')
    assert.equal(await p.locator('#pins button').count(),0)
    await p.evaluate(()=>undo())
    assert.equal(await p.locator('#bg').getAttribute('data-scene'),'bus')
   }
   for(const node of ['3.order','4.menu']){
    await p.evaluate(node=>{
     s=blank();createWeek();s.day=Number(node[0]);s.w.node=node
     s.w.minutes=600;s.w.flags.cafeOrders=[];renderWeek()
    },node)
    await shot(node+'-'+width)
    const boxes=await p.locator('#dayTools button').evaluateAll(bb=>bb.map(b=>b.getBoundingClientRect().toJSON()))
    assert.ok(boxes.every((rect,i)=>!i||boxes[i-1].right<=rect.left),'top row overlap')
    if(node==='4.menu'){
     await p.locator('.wd45-sticker').first().click()
     await p.locator('.wd45-sticker').last().click()
     assert.equal(await p.evaluate(()=>s.w.flags.swapped4),false)
    }
   }
  }
  assert.deepEqual(errors,[])
  console.log(count+' approaches, '+places.length+' scenes × both travelers at 2 sizes, suitcase and 3 stops at 3 sizes passed')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
