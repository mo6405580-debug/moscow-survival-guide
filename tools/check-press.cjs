// Offline fixture checks for the illustrated endings and the printable newspaper.
// node tools/check-press.cjs [index.html|game/index.html]
// SEASON_TEST_OUTPUT optionally collects screenshots and all 12 downloaded PNGs.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const file=process.argv[2]||'index.html'
const url=pathToFileURL(path.resolve(__dirname,'..',file)).href
const out=process.env.SEASON_TEST_OUTPUT
if(out)fs.mkdirSync(out,{recursive:true})
const night=['night-01','night-02','night-03','night-04','01','02','03','night-08']
const season=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'))

// Observe the real draw calls so a correctly sized PNG with a cropped, missing,
// or mismatched illustration fails too. Never substitute the renderer.
function watchPress(){
 const draw=CanvasRenderingContext2D.prototype.drawImage
 const write=CanvasRenderingContext2D.prototype.fillText
 CanvasRenderingContext2D.prototype.fillText=function(text,...args){
  if(this.canvas.width===1080&&this.canvas.height===1620){
   if(this.canvas!==window.currentSheet){
    window.currentSheet=this.canvas
    window.printLabels=[]
   }
   window.printLabels.push(text)
  }
  return write.call(this,text,...args)
 }
 CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
  if(this.canvas.width===1080&&this.canvas.height===1620&&image.naturalWidth===1200){
   const [x,y,w,h]=args.length===8?args.slice(4):args
   window.printFrame={
    key:Object.keys(MoscowArt.endings).find(k=>image.src===(W.exportArt('endings',k)||asset('endings',k))),
    full:args.length===4||(args.length===8&&args[0]===0&&args[1]===0&&args[2]===image.naturalWidth&&args[3]===image.naturalHeight),
    inside:x>=0&&y>=0&&x+w<=1080&&y+h<=1620&&w>0&&h>0,
    proportional:Math.abs(w-2*h)<=1
   }
  }
  return draw.call(this,image,...args)
 }
}

async function check(browser,width,height){
 const phone=width<600
 const page=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('requestfailed',req=>errors.push(req.url().slice(0,140)))
 page.setDefaultTimeout(8000)
 await page.context().setOffline(true)
 await page.addInitScript(watchPress)
 await page.goto(url)
 const shot=async label=>{
  assert.deepEqual(errors,[],label+' browser errors '+errors.join(' '))
  const overflow=await page.evaluate(()=>Math.max(document.documentElement.scrollWidth-innerWidth,panel.scrollWidth-panel.clientWidth))
  assert.ok(overflow<=1,label+' overflow '+overflow)
  if(out)await page.screenshot({path:path.join(out,width+'-'+label+'.png'),animations:'disabled'})
 }
 const artwork=async(key,label)=>{
  const button=page.locator('button.ending-image')
  assert.equal(await button.getAttribute('data-print'),key,label)
  const result=await button.locator('img').evaluate(async(img,id)=>{
   await img.decode()
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   const box=img.getBoundingClientRect(),host=img.parentElement.getBoundingClientRect()
   return {
    matches:img.getAttribute('src')===asset('endings',id),
    dimensions:[img.naturalWidth,img.naturalHeight],
    visible:box.width>0&&box.height>0&&box.width<=host.width+1&&box.height<=host.height+1,
    uncropped:Math.abs(box.width-box.height*2)<=2||getComputedStyle(img).objectFit==='contain'
   }
  },key)
  assert.deepEqual(result,{matches:true,dimensions:[1200,600],visible:true,uncropped:true},label+' '+JSON.stringify(result))
  return button
 }
 const closePhoto=async key=>{
  const viewer=page.locator('.photo-reader[open]')
  assert.ok(await viewer.locator('.photo-full').evaluate(async(img,k)=>{
   await img.decode()
   return img.getAttribute('src')===asset('endings',k)
  },key))
  await viewer.locator('[aria-label="关闭照片"]').click()
 }
 const library=async(isNight,keys)=>{
  const label=isNight?'first-night':'season'
  await page.evaluate(first=>{
   historyEnds=[titles[0],titles.at(-1)]
   seasonEnds=[1,12]
   if(first)openGallery('ends')
   else weekGallery()
  },isNight)
  const grid=page.locator('.ending-library')
  const sealed=grid.locator('.sealed')
  const unlocked=grid.locator('.unlocked')
  assert.equal(await sealed.count(),keys.length-2)
  assert.equal(await grid.locator('.sealed img,.sealed[data-print]').count(),0)
  assert.deepEqual(await unlocked.evaluateAll(cards=>cards.map(b=>b.dataset.print)),[keys[0],keys.at(-1)])
  await shot('library-'+label)
  await sealed.first().click()
  const pop=page.locator('#pop')
  assert.match(await pop.innerText(),/未解锁/)
  assert.equal(await pop.locator('img').count(),0)
  await pop.locator('.option').last().click()
  await unlocked.first().click()
  await pop.locator('.ending-unlocked').click()
  await page.locator('.photo-reader [aria-label="下一张"]').click()
  await closePhoto(keys.at(-1))
  await pop.locator('.option').last().click()
  await page.evaluate(first=>{
   historyEnds=[...titles]
   seasonEnds=Array.from({length:12},(_,i)=>i+1)
   if(first)openGallery('ends')
   else weekGallery()
  },isNight)
  assert.deepEqual(await unlocked.evaluateAll(async cards=>Promise.all(cards.map(async b=>{
   const img=b.querySelector('img')
   await img.decode()
   return img.getAttribute('src')===asset('endings',b.dataset.print)?b.dataset.print:null
  }))),keys)
  await shot('unlocked-'+label)
 }
 const preview=async(key,guest)=>{
  const thumb=page.locator('.d7-thumb img')
  const state=await thumb.evaluate(async(img,{key,guest})=>{
   await img.decode()
   const link=document.querySelector('.d7-info a.d7-save')
   return {png:img.src.startsWith('data:image/png;base64,'),dimensions:[img.naturalWidth,img.naturalHeight],
    same:img.src===link.href,filename:link.download,frame:window.printFrame,
    title:window.printLabels.includes(W.titles[Number(key)]),note:window.printLabels.includes(guest+'留言')}
  },{key,guest:guest||['','巡逻保安','公交司机','便利店员'][Number(key)]||'安娜'})
  assert.ok(state.png&&state.same,key+' download and preview differ')
  assert.ok(state.title&&state.note,key+' printed title or guest missing')
  assert.deepEqual(state.dimensions,[1080,1620])
  assert.ok(state.filename.includes('-'+key+'-')&&state.filename.endsWith('.png'),state.filename)
  assert.deepEqual(state.frame,{key,full:true,inside:true,proportional:true})
 }
 const modal=async key=>{
  await page.locator('.d7-thumb').click()
  const dialog=page.locator('.d7-enlarged[open]')
  const img=dialog.locator('.d7-print img')
  assert.ok(await img.evaluate(async i=>{
   await i.decode()
   return i.src===document.querySelector('.d7-thumb img').src&&i.src===document.querySelector('.d7-row a.d7-save').href
  }))
  const controls=dialog.locator('.d7-row button')
  const before=await img.boundingBox()
  await controls.nth(1).click()
  const after=await img.boundingBox()
  assert.ok(after.width>before.width,'Zoom must enlarge the report on '+width+'px screens')
  await controls.nth(1).click()
  assert.ok(Math.abs((await img.boundingBox()).width-before.width)<1,'Zoom reset')
  if(width===390){
   const [download]=await Promise.all([page.waitForEvent('download'),dialog.locator('.d7-save').click()])
   const data=fs.readFileSync(await download.path())
   assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
   assert.equal(data.readUInt32BE(16),1080)
   assert.equal(data.readUInt32BE(20),1620)
   if(out)await download.saveAs(path.join(out,'report-'+key+'.png'))
  }
  await controls.first().click()
  await dialog.waitFor({state:'detached'})
 }
 const checkIssue=async key=>{
  const button=await artwork(key,'season-'+key)
  await preview(key)
  await shot('season-'+key)
  await button.click()
  await closePhoto(key)
  await modal(key)
 }
 try{
  await library(true,night)
  await library(false,season)
  for(const [n,key] of night.entries()){
   await page.evaluate(n=>{
    const mode=['hall','bus','bus','taxi','ice','loop','broke','bus'][n]
    window.printFrame=null
    s={...blank(),scene:[0,5,4,5,0,2,1,5][n],end:titles[n],outcome:n,mode,arrival:'00:15',
      min:[433,104,100,93,25,108,253,104][n],money:[5000,4850,4850,3200,5000,4850,100,4850][n],
      firstAid:n===4,gingerHouse:n===6,food:n===4?0:45,
      off:mode==='bus'?2:0,tickets:mode==='bus'||mode==='loop'?1:0,traveler:n%2?'male':'female',
      pet:n===7,style:n===7?'invite':'',response:n===7?'not':'',sentBox:[1,7].includes(n)}
    resume()
   },n)
   const label='night-'+(n+1)
   const button=await artwork(key,label)
   await shot(label)
   await button.click()
   await closePhoto(key)
   if(season.slice(0,3).includes(key)){
    await page.locator('button').filter({hasText:'以此结局印一份周报'}).click()
    await checkIssue(key)
   }
  }
  for(const key of season.slice(3)){
   const id=Number(key)
   await page.evaluate(id=>{
    window.printFrame=null
    s={...blank(),traveler:id%2?'female':'male',mode:'bus',tickets:1,off:2,
     money:id===4?4850:id===9?15465:6870,day:id===4?2:7,d2:{budget:true,extras:[],jam:id===10}}
    if(id===4)return earlyReport(id)
    createWeek()
    s.w.minutes=1260
    const f=W.f()
    f.choice=id===5?'love':id===12?'leave':'partner'
    f.examScore=id===12?null:3
    if(id===5)s.w.bonds.anna=5
    if(id===6)f.stall=f.stallSuccess=true
    if(id===7||id===11){s.w.gifts=['coin','yarn','ticket'];s.w.bag.push(...s.w.gifts)}
    if(id===7)s.w.bonds.cat=5
    if(id===8){f.examPerfect=true;for(const q of seasonPhrases)learnWeek(q.id)}
    if(id===9)f.sold4=true
    if(id===10)Object.assign(s.w.bonds,{anna:3,oleg:2,zoya:3,ivan:2})
    if(id===11)f.jazz=true
    W.go('7.choose')
   },id)
   if(id>4){
    await artwork('editor','editor')
    const cards=page.locator('.edition-choice')
    assert.deepEqual(await cards.evaluateAll(list=>list.map(b=>b.dataset.print)),[key])
    await cards.first().click()
   }
   await checkIssue(key)
   if(id===5){
    await page.evaluate(()=>{window.previousIssue=document.querySelector('.d7-thumb img').src;window.printFrame=null})
    await page.locator('button').filter({hasText:'换一条餐桌留言'}).click()
    await page.locator('#pop .option').filter({hasText:'奥列格'}).click()
    await preview(key,'奥列格')
    assert.ok(await page.evaluate(()=>W.f().note7==='奥列格'&&document.querySelector('.d7-thumb img').src!==window.previousIssue))
    await page.reload()
    await preview(key,'奥列格')
    assert.equal(await page.evaluate(()=>W.f().note7),'奥列格')
    // The same week qualifies for two front pages. Switching the headline
    // should redraw the matching cover without discarding the selected note.
    await page.evaluate(()=>W.go('7.choose',{flags:{stall:true,stallSuccess:true}}))
    assert.deepEqual(await page.locator('.edition-choice').evaluateAll(list=>list.map(b=>b.dataset.print)),['05','06'])
    await shot('edition-picker')
    for(const chosen of ['06','05']){
     await page.locator('.edition-choice[data-print="'+chosen+'"]').click()
     await artwork(chosen,'switch-'+chosen)
     await preview(chosen,'奥列格')
     if(chosen==='06')await page.locator('button').filter({hasText:'换一个结局上头版'}).click()
    }
   }
  }
  assert.deepEqual(errors,[])
  console.log(file+' '+width+'×'+height+': 8 first nights, 12 newspaper illustrations, libraries, note change, zoom and PNGs passed.')
 }catch(error){
  const state=await page.evaluate(()=>({scene:s.w?.node,ending:s.w?.flags.ending??s.outcome})).catch(()=>null)
  console.error({file,width,height,state,errors})
  if(out)await page.screenshot({path:path.join(out,width+'-failure.png')})
  throw error
 }finally{await page.close()}
}

async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  for(const [width,height] of [[320,568],[390,844],[1280,768]])await check(browser,width,height)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
