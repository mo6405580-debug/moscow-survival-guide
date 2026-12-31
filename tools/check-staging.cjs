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
   await $('bg').decode()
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
    await shot(sex+'-'+place)
    const problem=await p.evaluate(()=>{
     const id=$('bg').dataset.scene
     if(isCloseShot()){
      if(exploreMap().walk(180,490))return 'walkable portrait'
      return
     }
     const [x0,y0]=curMap().start
     if(!curMap().walk(x0,y0))return 'start outside floor'
     if(!(travelerHeight(id,y0)>80&&travelerHeight(id,530)>travelerHeight(id,305)))return 'perspective'
    })
    assert.ok(!problem,place+': '+problem)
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
  console.log(count+' approaches, '+places.length+' scenes × both travelers, 3 bus stops and panels at 3 sizes passed')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
