// Continuity tests deliberately interrupt travel and browse a scene during a task.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')
const entry=pathToFileURL(path.resolve(__dirname,'..',process.argv[2]||'index.html')).href
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const errors=[]
 const dir=process.env.SEASON_TEST_OUTPUT
 if(dir)fs.mkdirSync(dir,{recursive:true})
 let next
 const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',req=>errors.push(req.url().slice(0,120)))
 p.setDefaultTimeout(5000)
 await p.context().setOffline(true)
 const click=async(...steps)=>{
  for(const label of steps){
   next=label
   const b=/^[#.[\]]/.test(label)?p.locator(label):p.locator('button:visible:not(.sentence):not(.pin):not(#task)').filter({hasText:label})
   await b.first().click()
  }
 }
 const story=()=>p.locator('#cover').innerText()
 const snap=async name=>{
  const bounds=await p.evaluate(()=>[panel.clientWidth,panel.scrollWidth])
  assert.ok(bounds[0]+1>=bounds[1],name+' overflow '+bounds)
  if(dir)await p.screenshot({path:path.join(dir,name+'.png')})
 }
 const read=()=>p.evaluate(()=>({time:time(),money:s.money,food:s.food,bat:s.bat,place:s.d2?.place,words:W.words(),scene:$('bg').dataset.scene}))
 try{
  await p.goto(entry)
  await click('收起手机，先看看周围','#go-hall','留在这里睡','睡到早上','收起手机，去赶早班车','进入第 02 天')
  assert.match(await story(),/07:30/)
  assert.equal((await read()).money,4850)
  await click('收下 800','#go-go_out','楼下俄式超市','#go-seasoning','[data-pack=sugar]','离开货架')
  const grocery=await read()
  await p.reload()
  assert.deepEqual(await read(),grocery)
  await click('背包')
  assert.match(await story(),/糖/)
  await click('收好','#task')
  // In walk mode the backdrop above the shopping list opens the scene.
  const explore=()=>p.locator('#cover').click({position:{x:10,y:16}})
  await explore()
  await snap('02-clues')
  await click('[aria-label="查看面包架"]','记进手记','#restore')
  const note=await read()
  assert.equal(note.words,grocery.words+1)
  assert.deepEqual({...note,words:grocery.words},grocery)
  await explore()
  await click('[aria-label="查看面包架"]')
  assert.equal(await p.getByText('记进手记',{exact:true}).count(),0)
  await click('已记录，继续探索','#restore','收起清单','#go-seasoning','[data-pack=salt]')
  const paid=await read()
  assert.equal(paid.money,grocery.money-60)
  await click('晚餐改用 Сахар')
  await p.reload()
  assert.equal(await p.evaluate(()=>s.d2.sugar),true)
  await click('#go-seasoning','晚餐改用 Соль','离开货架')
  assert.deepEqual(await read(),paid)
  await click('#go-exit','回 42 室厨房','#go-stove','不等了')
  assert.match(await story(),/铁罐/)
  await click('查看第 02 天生存报告','重新体验第 02 天')
  assert.equal((await read()).money,4850)
  await click('收下 800','菜单','重新开始','确认重开','收起手机，先看看周围','菜单','直接试玩第 02 天','收下 800','#go-go_out','露天早市')
  assert.equal((await read()).time,'09:15')
  assert.match(await story(),/奥列格/)
  assert.ok(await p.evaluate(()=>s.d2.sharedTrip))
  await p.reload()
  assert.equal((await read()).time,'09:15')
  await click('#go-exit','回 42 室厨房','#go-stove','不等了','查看第 02 天生存报告','重新体验第 02 天','收下 800',
   '#go-go_out','莫斯科地铁站','#go-kassa','[data-choice="d2_troika"]','说这句','收好卡片','#go-exit','楼下俄式超市',
   '#go-fridge','Молоко','关上冷柜','#go-seasoning','[data-pack=salt]','离开货架','#go-bread','Хлеб','忍住，离开面包架','#go-exit','露天早市')
  assert.ok(await p.evaluate(()=>!s.d2.sharedTrip))
  assert.match(await story(),/来晚了/)
  await snap('02-late')
  await click('走进市场逛逛','菜单','重新开始','确认重开','收起手机，先看看周围',
   '#go-stop','[data-choice="center"]','走这边','伸出一根手指','确认付款上车','在车里看看','#go-bell','坐到下一站','在这里下车')
  const foot=await read()
  assert.equal(foot.scene,'bus-stop')
  await snap('01-stop')
  await p.reload()
  assert.deepEqual(await read(),foot)
  assert.match(await story(),/下早了一站/)
  await click('沿路标走到住处','#go-two','刷门禁扣','#go-cat','摸摸它','站起身，继续看门牌','#go-room','[data-choice="ps"]','说这句','#go-knock','[data-choice="not"]','说这句')
  await p.reload()
  assert.match(await story(),/纸箱自己/)
  await click('连箱递给他','关上门，直接睡觉','进入第 02 天')
  assert.match(await story(),/毛绒老鼠/)
  await snap('02-box')
  assert.deepEqual(errors,[])
  console.log('320×568 passed: airport morning, missed/kept appointment, shop recovery, details, bus and cat save points.')
 }catch(e){
  console.error(next,errors,(await story()).slice(0,300))
  throw e
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err.message.slice(0,700));process.exitCode=1})
