// Additional real-click paths for all four early endings and the ordinary traveler.
const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const {pathToFileURL} = require('node:url')
const path = require('node:path')
const fs=require('node:fs')
const out=process.env.SEASON_TEST_OUTPUT
if(out)fs.mkdirSync(out,{recursive:true})
async function check(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage({viewport:{width:1280,height:768}})
 await page.context().setOffline(true)
 page.setDefaultTimeout(4500)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('requestfailed',req=>errors.push(req.url().slice(0,100)))
 let next
 const click=async(...list)=>{
  for(const label of list){
   next=label
   const b=/^[#.\[]/.test(label)?page.locator(label):page.locator('button:visible:not(.sentence):not(.pin):not(#task)').filter({hasText:label})
   await b.first().click()
  }
 }
 const state=()=>page.evaluate(()=>({day:s.day||1,node:s.w?.node,flags:s.w?.flags,photos:s.memories,food:s.food,bag:s.w?.bag,money:s.money,ends:seasonEnds}))
 const report=async id=>{
  await page.locator('.d7-thumb img').evaluate(img=>img.decode())
  if(out){
   const [download]=await Promise.all([page.waitForEvent('download'),page.locator('.d7-info .d7-save').click()])
   await download.saveAs(path.join(out,download.suggestedFilename()))
  }
  const end=await state()
  assert.ok(end.ends.includes(id))
  assert.equal(end.flags.ending,id)
  assert.deepEqual(errors,[])
  await page.reload()
  await page.locator('.d7-thumb img').evaluate(img=>img.decode())
  assert.deepEqual(await state(),end)
  if(id<12)await click('重新启程','从机场重新出发','收起手机，先看看周围')
 }
 try{
  await page.goto(pathToFileURL(path.resolve(__dirname,'..',process.argv[2]||'index.html')).href)
  await click('收起手机，先看看周围','#go-bench','直接躺室外','头铁','迷迷糊糊睁开眼','查看首夜结局','印一份周报')
  await report(1)
  await click('#go-stop','[data-choice="center"]','走这边','[data-choice="two"]','说这句','确认付款上车','把多买的票递给她','向她点头','看看车门','坐到下一站','继续坐一站','继续坐一站','赖在暖气','查看首夜结局','印一份周报')
  await report(2)
  await click('#go-store','进店排队','#go-bread','买下整盒','要这一整盒','答应打工','查看首夜结局','印一份周报')
  await report(3)
  await click('菜单','直接试玩第 02 天','#dayMenu','去机场提前回国','确认提前回国')
  await report(4)
  assert.deepEqual((await state()).ends.sort(),[1,2,3,4])
  console.log('Early endings 01–04 and permanent gallery passed.')
  await click('菜单','.switchTraveler','男主','继续','#go-cab','出示纸质入住卡','付款上车','确认付款','#go-two','刷门禁扣','#go-neighbor','敲门','和他打个招呼','[data-choice="yes"]','说这句','回到 42 室','用钥匙开门','直接关灯睡觉','关灯睡觉')
  await click('进入第 02 天','收下 800','#go-go_out','楼下俄式超市','#go-seasoning','[data-pack=sugar]','离开货架','#go-exit','回 42 室厨房','#go-stove','不等了')
  assert.equal(await page.locator('#bg').getAttribute('data-scene'),'dinner-sweet')
  assert.match(await page.locator('#cover').innerText(),/Сахар/)
  await click('查看第 02 天生存报告','进入第 03 天')
  await click('#chapter','回到故事','#dayMenu','俄语手记','练习俄语')
  const question=(await page.locator('.week-listen').innerText()).trim()
  const answer=await page.evaluate(ru=>Object.values(phrases).find(line=>line.ru===ru).zh,question)
  const oldWords=await page.evaluate(()=>W.words())
  await click(answer,'回到故事')
  assert.ok(await page.evaluate(()=>W.words())>oldWords)
  await click('让它再睡','翻译喂猫器','Таймер','Порция','Запись','播放奥列格','把猫碗推到','去开门','送大爷到门口','收下蜡烛','和奥列格聊聊','吹灭蜡烛','睡到周一')
  await click('陪小橘绕毛线','收好毛线','买一张单程票','③　蓝线','按图走','办完上午','逛伊兹迈洛沃','跟摊主还价','接过相机','试一卷胶片','旧货摊','雪后早市','公寓的窗','背好相机')
  await click('归还毛线','把线球交还','安心念书','围巾往上拉','坐车回','换成一块面包','进入第 05 天')
  const morning=await state()
  assert.equal(morning.flags.photos.length,3)
  assert.deepEqual(morning.photos.filter(k=>k.startsWith('film-')),['film-flea','film-market','film-courtyard'])
  for(const key of ['feeder-box','sketch-male','kitten-cup','scarf-finish'])assert.ok(morning.photos.includes(key),key)
  assert.ok(!morning.photos.includes('postcard-signed'))
  assert.ok(morning.bag.includes('scarf')&&!morning.bag.includes('yarn'))
  await click('穿上外套')
  assert.equal((await state()).food,morning.food-20)
  await click('ПОЧТА','走进隔壁','[data-choice=d5_fever]','说这句','.wd45-vitamin','告诉她发烧','打电话请朋友','打给奥列格','照着复述','付钱','我来洗杯子','隔着门说','捎声谢谢','不动，等它','进入第 06 天')
  await click('挠挠小橘','把入场券夹进手记','给奥列格泡杯热茶','收好茶罐')
  await page.reload()
  assert.equal((await state()).flags.thanked6,'oleg')
  assert.equal(await page.locator('button').filter({hasText:'给奥列格泡杯热茶'}).count(),0)
  await click('出门看夜景')
  const beforeRide=await state()
  await click('再搭一次维克托')
  assert.equal((await state()).money,beforeRide.money-900)
  await click('走到观景台','告诉她，下周','送安娜下山','回 42 室休息','进入第 07 天')
  await click('#dayMenu','手动存档','存入当前','读取此档','把手机留在家里','#tape')
  assert.match(await page.locator('#pop').innerText(),/手机留在家/)
  await click('#popTitle button','Два билета','把卡递进','去咖啡馆','Два чая','оба с сахаром','说出这句','拿购物券','Хлеб','Сахар','Чай','把三样东西')
  assert.equal((await state()).flags.examScore,0)
  await click('回 42 室','到窗边看雪','跳过回放','短暂的冬日旅人')
  const photos=(await state()).photos
  for(const key of ['hill-leave','heat-solo','kitten-scarf','chop-bread'])assert.ok(photos.includes(key),key)
  assert.ok(!photos.some(k=>['stall-sold','expo-photo','hill-love','chop-pea'].includes(k)))
  await report(12)
  await click('#dayMenu','手动存档','读取此档','陪安娜做晚餐','到窗边看雪','跳过回放','短暂的冬日旅人')
  assert.equal((await state()).flags.examScore,null)
  await report(12)
  assert.deepEqual(errors,[])
  console.log('Taxi, feeder, wrong metro, camera roll, scarf, pharmacy help, exam lock, 0/3, skip, ending 12 and reloading passed.')
 }catch(e){
  console.error(next,errors,await state(),(await page.locator('#cover').innerText()).slice(0,280))
  throw e
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})
