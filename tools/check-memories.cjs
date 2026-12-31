// Focused scene fixtures complement the uninterrupted routes in check-season / check-branches.
// Run with Playwright + Chrome, optionally setting SEASON_TEST_OUTPUT for the branch previews.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve(__dirname,'..',process.argv[2]||'index.html')).href
const out=process.env.SEASON_TEST_OUTPUT
if(out)fs.mkdirSync(out,{recursive:true})
async function main(){
 const browser=await chromium.launch({channel:'chrome'})
 const errors=[]
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  await page.context().setOffline(true)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('requestfailed',r=>errors.push(r.url().slice(0,120)))
  page.setDefaultTimeout(5500)
  await page.goto(url)
  const go=(node,flags={},reset=false,items=[])=>page.evaluate(({node,flags,reset,items})=>{
   if(reset){
    s=blank()
    s.d2={budget:true,extras:[]}
    createWeek()
    s.w.bag.push(...items)
   }
   s.day=+node[0]
   s.w.minutes=({3:600,4:750,5:840,6:1230,7:1140})[s.day]
   W.go(node,{flags})
  },{node,flags,reset,items})
  const click=text=>page.locator('button:visible').filter({hasText:text}).first().click()
  const photos=()=>page.evaluate(()=>collectedPictures())
  const stage=()=>page.locator('.moment-stage').getAttribute('data-photo')
  const shot=async name=>{
   const bounds=await page.evaluate(async()=>{
    await Promise.all([...document.images].map(img=>img.decode()))
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
    const pic=document.querySelector('.moment-stage img')?.getBoundingClientRect()
    return [panel.scrollWidth-panel.clientWidth,pic?pic.bottom-panel.getBoundingClientRect().top:0]
   })
   assert.ok(bounds[0]<=1&&bounds[1]<=0,name+' overflow '+bounds)
   assert.deepEqual(errors,[])
   if(out)await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'})
  }
  // Exactly one invitation outcome, even when the same conversation is reopened.
  for(const [invite,visited,met,expected] of [[false,true,false,null],[true,true,true,'meet-oleg'],[true,true,false,'market-photo'],[true,false,false,'empty-bench']]){
   await page.evaluate(([invite,visited,met])=>{
    s={...blank(),day:2,invite,day2End:!visited,bat:100,min:visited?(met?628:639):1213,d2:{budget:true,marketVisited:visited,sharedTrip:met}}
    saveMarketLetter();saveMarketLetter()
    if(invite)marketChat(closePanel)
   },[invite,visited,met])
   assert.deepEqual(await photos(),expected?[expected]:[])
   if(expected){
    await shot(expected)
    await page.locator('[data-photo="'+expected+'"]').first().click()
    await page.locator('.photo-reader[open] .photo-full').evaluate(i=>i.decode())
    await page.keyboard.press('Escape')
   }
  }
  for(const [i,guest] of ['paper','run','phone','gloves','rain'].entries()){
   await go('3.order',{cafeOrders:Array(i).fill([1,1,1,1]),d3Job:'cafe'},true)
   assert.equal(await stage(),'cafe-'+guest)
   await shot('cafe-'+guest)
  }
  await go('3.pay',{cafeOrders:Array(5).fill([1,1,1,1])})
  assert.deepEqual(await photos(),['cafe-cake'])
  for(const [teaGuest,image] of [['cat','tea-cat'],['oleg','kitten-cup'],['anna','tea-anna']]){
   await go('3.light',{teaGuest,d3Job:'feeder',teaTraveler:teaGuest==='cat'?'male':'female'},true)
   await shot(image)
   await click('吹灭蜡烛')
   const sketch=teaGuest==='cat'?'sketch-male':'sketch-female'
   assert.deepEqual(await photos(),[image,sketch])
   await page.evaluate(()=>{s.traveler='male';save()})
   await page.reload()
   assert.deepEqual(await photos(),[image,sketch])
   await shot('sketch-'+teaGuest)
  }
  // Keep one itinerary across the following scenes, including three negatives.
  await go('4.owner',{price4:500})
  await page.evaluate(()=>s.w.bag.push('camera'))
  await click('试一卷胶片')
  for(const [i,key] of ['film-flea','film-market','film-courtyard'].entries()){
   await page.locator('.wd45-film button').nth(i).click()
   assert.equal(await stage(),key)
   await shot(key)
  }
  await go('5.home',{helper5:'anna',paidBy5:'anna'})
  await shot('5-home')
  await go('5.heat',{sharedSoup5:true})
  await shot('5-soup')
  await go('5.cat')
  await shot('5-cat')
  await go('6.envelope',{missed6:[0]})
  const wageBase=await page.evaluate(()=>s.money)
  await shot('6-envelope')
  assert.ok(!(await photos()).includes('expo-photo'))
  await click('收好信封')
  await page.reload()
  assert.equal(await page.evaluate(()=>s.money),wageBase+3000)
  assert.equal((await photos()).filter(id=>id==='expo-photo').length,1)
  await go('6.promise',{choice:'partner'})
  await shot('6-partner')
  await go('7.supper',{bread4:true,examScore:null})
  assert.equal(await stage(),'chop-bread')
  await shot('7-bread')
  const album=await photos()
  for(const key of ['sketch-female','pharmacy-anna','hill-partner','film-courtyard','chop-bread'])assert.ok(album.includes(key),key)
  for(const key of ['ticket-back','stall-sold','pharmacy-paid','hill-love','chop-pea'])assert.ok(!album.includes(key),key)
  await click('到窗边看雪')
  for(const [i,pic] of [null,null,'sketch-female','film-courtyard','pharmacy-anna','hill-partner','chop-bread'].entries()){
   await page.locator('.d7-shots button').nth(i).click()
   assert.equal(await page.locator('.moment-stage').count(),pic?1:0)
   if(pic)assert.equal(await stage(),pic)
   await shot('reel-'+(i+1))
   if(i===3){
    await page.locator('.moment-stage img').click()
    await page.locator('[aria-label="下一张"]').click()
    assert.match(await page.locator('.photo-description').innerText(),/2 \/ 3/)
    await page.keyboard.press('Escape')
    await page.reload()
    assert.equal(await stage(),pic)
   }
  }
  await page.locator('#chapter').click()
  await shot('friends')
  await page.locator('[aria-label^="安娜的手记"]').click()
  await shot('anna')
  await page.locator('#pop .photo-album button').first().click()
  await page.locator('[aria-label="关闭照片"]').click()
  await click('合上这一页')
  await click('随身')
  await shot('bag')
  await click('纪念 ·')
  assert.equal(await page.locator('#cover .photo-album button').count(),album.length)
  await shot('album')
  await click('回到故事')
  await click('写下我的结尾')
  await page.locator('#cover article .option').first().click()
  const preview=()=>page.locator('.d7-thumb img').evaluate(async img=>{await img.decode();return img.src})
  const before=await preview()
  await click('换一条餐桌留言')
  await page.locator('#pop .option').filter({hasText:'奥列格'}).click()
  const after=await preview()
  assert.ok(before!==after)
  assert.equal(await page.evaluate(()=>W.f().note7),'奥列格')
  assert.ok(await page.locator('.d7-info a').evaluate((a,src)=>a.href===src,after))
  await shot('7-report')
  await page.reload()
  assert.equal(await page.evaluate(()=>W.f().note7),'奥列格')
  assert.deepEqual(await photos(),album)

  // Legacy slots can recover confirmed actions without inventing new ones.
  await page.evaluate(()=>{
   delete s.memories;delete s.memoryInfo
   s.w.flags.sold4=true
   s.w.bag=s.w.bag.filter(id=>id!=='camera')
   save()
  })
  const money=await page.evaluate(()=>s.money)
  await page.reload()
  const restored=await photos()
  assert.ok(restored.includes('sketch-female')&&restored.includes('expo-photo'))
  assert.ok(!restored.some(k=>k.startsWith('film-')||['ticket-back','stall-sold'].includes(k)))
  await page.reload()
  assert.equal(await page.evaluate(()=>s.money),money)
  assert.deepEqual(await photos(),restored)

  for(const [choice,bond,key] of [['love',4,'love'],['love',3,'shy'],['partner',5,'partner'],['leave',5,'leave']]){
   await go('6.choice',{},true)
   await page.evaluate(n=>s.w.bonds.anna=n,bond)
   await click({love:'握住她的手',partner:'碰个杯',leave:'告诉她，下周'}[choice])
   assert.deepEqual(await photos(),['hill-'+key])
   await shot('hill-'+key)
  }
  await go('7.start',{},true)
  await click('把手机留在家里')
  assert.deepEqual(await page.evaluate(()=>visibleDetails()),[])
  await page.evaluate(()=>openPhoto('expo-photo'))
  assert.equal(await page.locator('.photo-reader[open]').count(),0)
  await go('7.supper',{examActive:false,examScore:null,bread4:false},true)
  assert.deepEqual(await photos(),['chop-pea'])
  assert.ok(await page.evaluate(()=>visibleDetails().length))
  await shot('7-pea')
  await page.evaluate(()=>{s.entries=[['Привет','你好']];rememberMistake(phrases.d3_hot_coffee);recordNote('Суп','汤');book()})
  await page.locator('.note-filters select').selectOption('dinner')
  assert.equal(await page.locator('.note-card').count(),1)
  await click('错题 ·')
  await shot('corrections')
  assert.equal(await page.locator('.note-card').count(),1)
  assert.equal(await page.evaluate(()=>s.entries.length),2)
  await page.evaluate(()=>openGallery('ach'))
  assert.equal(await page.locator('.badge-grid button').count(),12)
  await page.locator('.badge-grid button').first().click()
  await click('收起')
  await shot('badges')
  await page.setViewportSize({width:320,height:568})
  for(const [node,flags] of [['4.detour',{wrong4:'loop'}],['5.home',{}],['5.heat',{}],['7.supper',{bread4:false}]]){
   await go(node,flags,true)
   await shot('small-'+node)
  }
  assert.deepEqual(errors,[])
  console.log('Passed invitation variants, 5 orders, 3 tea choices, film, receipts, wages, 4 hill replies, both suppers, replay, exam lock, notes, badges, report and reload.')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
