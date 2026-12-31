// node tools/check-season.cjs [index.html|game/index.html] — Playwright + Chrome.
// Optional SEASON_TEST_OUTPUT=... saves representative views and the downloaded PNG.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')
const path = require('node:path')
const fs = require('node:fs')
const file = path.resolve(__dirname, '..', process.argv[2] || 'index.html')
const out = process.env.SEASON_TEST_OUTPUT
if(out) fs.mkdirSync(out, {recursive:true})

async function wednesdayRoute(click,shot,checkpoint,place){
  await click('挠挠小橘的下巴','把入场券夹进手记','去博物馆街出摊')
  await place('stall','06-stall')
  await click('Мы открылись!','说这句')
  await place('stall-last','06-stall-last')
  await click('Попробуйте латте','说这句','Всё раскупили!','说这句')
  await place('stall-sold','06-stall-sold')
  await click('收好分红','接下会展翻译','Карту','说这句','Два кофе','说这句','Соль','说这句',
    '收好信封','出门看夜景','一起坐地铁','走到观景台')
  await place('sparrow','06-sparrow')
  await click('握住她的手','送安娜下山','沿着旧票找过去')
  await place('cellar','06-cellar')
  await click('Подъезд 42','捋平票根','记住了','Подвал 17')
  await shot('06-jazz')
  await click('敬莫斯科','进入第 07 天')
  const thursday = await checkpoint('7.start')
  assert.ok(thursday.flags.stallSuccess && thursday.flags.jazz && thursday.flags.choice==='love')
  for(const key of ['ticket-back','hill-love','stall-sold','expo-photo','sketch-female','pharmacy-paid','heat-shared'])assert.ok(thursday.photos.includes(key),key)
  assert.equal(new Set(thursday.photos).size,thursday.photos.length)
  assert.deepEqual(thursday.gifts,['coin','yarn','ticket'])
}

async function play(){
  const browser = await chromium.launch({channel:'chrome',headless:true})
  const page = await browser.newPage({
    viewport:{width:390,height:844}, isMobile:true, hasTouch:true, acceptDownloads:true
  })
  const problems = []
  page.on('pageerror', e => problems.push(e.message))
  page.on('console', m => { if(m.type()==='error') problems.push(m.text().slice(0,200)) })
  page.on('requestfailed', req => problems.push(req.url().slice(0,160)))
  page.setDefaultTimeout(8500)
  let step = 'launch'
  const shot = async name => {
    if(out) await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'})
  }
  const place=async(id,name)=>{
    await page.locator('#bg').evaluate(img=>img.decode())
    assert.equal(await page.locator('#bg').getAttribute('data-scene'),id)
    await shot(name)
  }
  const click = async (...steps) => {
    for(const target of steps){
      step = target
      const button = /^[#.\[]/.test(target) ? page.locator(target) :
        page.locator('button:visible:not(.sentence):not(.pin):not(#task)').filter({hasText:target})
      await button.first().click()
    }
  }
  // Inspect state without changing the player's inventory, answers or saved game.
  const state = () => page.evaluate(() => ({
    day:s.day, node:s.w?.node, money:s.money, food:s.food, battery:s.bat,
    flags:s.w?.flags, photos:s.memories, items:s.w?.bag, bonds:s.w?.bonds, gifts:s.w?.gifts, mishaps:s.w?.mishaps
  }))
  const checkpoint = async node => {
    step = node
    const current = await state()
    assert.equal(current.node, node)
    assert.equal(current.day, Number(node[0]))
    assert.ok(current.money >= 0 && current.food >= 0 && current.food <= 100 && current.battery >= 0 && current.battery <= 100)
    await page.locator('#bg').evaluate(img=>img.decode())
    assert.deepEqual(problems, [])
    return current
  }
  const reload = async node => {
    const before = await checkpoint(node)
    await page.reload()
    assert.deepEqual(await checkpoint(node), before, 'Loading should not replay rewards or costs')
  }
  try {
    await page.context().setOffline(true)
    await page.goto(pathToFileURL(file).href)
    await click('收起手机，先看看周围')
    await shot('01-airport')
    await click('#go-stop','[data-choice="center"]','走这边','[data-choice="two"]','说这句',
      '确认付款上车','把多买的票递给她','向她点头','看看车门','坐到下一站','继续坐一站',
      '在这里下车','沿路标走到住处','#go-two','刷门禁扣','#go-neighbor','敲门','和他打个招呼',
      '[data-choice="yes"]','说这句','回到 42 室','用钥匙开门','直接关灯睡觉','关灯睡觉')
    await page.getByText('进入第 02 天',{exact:false}).first().waitFor({state:'visible'})
    assert.match(await page.locator('#cover').innerText(), /比室友先认识了邻居/)

    await click('进入第 02 天','收下 800')
    await place('kitchen','02-kitchen')
    await click('#go-fridge_note','[data-ru="d2_no_bread"]','免费翻译整句','#pop button[aria-label="关闭"]','切换出门地点','露天早市','走进市场逛逛')
    await place('market','02-market')
    await click('#go-samovar','道谢并收下','#go-fruit_stall','Яблоки','[data-choice="d2_cheap"]','说这句','继续逛早市',
      '#go-dairy_stall','Молоко','离开奶制品摊','#go-spice_stall','[data-pack=salt]','离开调味摊',
      '#go-exit','莫斯科地铁站','#go-kassa','[data-choice="d2_troika"]','说这句','收好卡片',
      '#go-exit','回 42 室厨房','#go-stove','开始做合租晚餐','查看第 02 天生存报告')
    assert.match(await page.locator('#cover').innerText(), /完美的莫斯科合租晚餐/)
    await place('dinner-perfect','02-dinner')
    await click('进入第 03 天')
    await click('#chapter','[aria-label^="奥列格的手记"]')
    assert.match(await page.locator('#pop').innerText(),/早市/)
    await click('合上这一页','回到故事')
    await click('#peek')
    await shot('03-hotspot')
    await click('#restore')
    const morning = await checkpoint('3.start')
    assert.ok(morning.items.includes('troika'))
    await click('挠挠','收进','顶班','第一单')
    const orders = ['1111','2232','1122','2111','1222']
    for(const [i,choices] of orders.entries()){
      await checkpoint('3.order')
      if(i===1) await reload('3.order')
      if(await page.locator('.d3-caption').isHidden()) await click('看字幕')
      await click('听点单')
      for(const [j,choice] of [...choices].entries()){
        await page.locator('.d3-row').nth(j).locator('button').nth(Number(choice)-1).click()
      }
      if(i===1){
        await reload('3.order')
        assert.equal(await page.locator('.d3-row [aria-pressed=true]').count(),4)
        await shot('03-coffee')
      }
      await click('递给客人')
      assert.match(await page.locator('#cover').innerText(), /这一杯对了/)
      await click(i===4?'拿工资':'接下一单')
    }
    assert.equal((await checkpoint('3.pay')).money,morning.money+1800)
    await reload('3.pay')
    await click('蜂蜜蛋糕','去开门','打开手电')
    await page.locator('.d3-focus').fill('70')
    await click('Два, ноль, четыре','让小橘','摆开棋盘')
    await shot('03-chess')
    await click('g7','送大爷','收下蜡烛','最热的','吹灭')
    await place('windowseat','03-window')
    await click('睡到')
    const monday = await checkpoint('4.start')
    assert.ok(monday.flags.meterRead && monday.flags.chessWin && monday.gifts.includes('coin'))
    await click('陪小橘绕毛线','收好毛线','刷三套车卡','.wd45-turns .wd45-red','直走','左转',
      '办完上午','去印刷店')
    await place('press','04-press')
    await click('一起排双语','上下对调','确认印刷','把明信片夹进','逛伊兹迈洛沃')
    await place('flea','04-camera')
    await click('跟摊主还价','接过相机','转卖给收藏家','写下地址')
    const sold = await checkpoint('4.hub')
    assert.ok(sold.photos.includes('postcard-signed')&&!sold.photos.some(id=>id.startsWith('film-')))
    assert.ok(sold.flags.stall && sold.flags.sold4 && !sold.items.includes('camera'))
    assert.equal(sold.flags.balance,143)
    assert.equal(sold.money,monday.money+2500)
    await click('#dayMenu','手动存档','存入当前','读取此档')
    assert.deepEqual(await checkpoint('4.hub'),sold)
    await click('坐车回 42','教她把下面','进入第 05 天')
    await checkpoint('5.start')
    await place('bedroom-dawn','05-dawn')
    await click('穿上外套')
    await place('street','05-street')
    await click('АПТЕКА','[data-choice=d5_fever]','说这句')
    await shot('05-store')
    await click('.wd45-cold','付钱，收好纸袋')
    await place('bedroom','05-bedroom')
    await click('腾出床边','请他留下来','给伊万也倒杯热茶',
      '把被角')
    await checkpoint('5.night')
    // Use the shipped language deck, not the randomized position of the answer.
    const deck=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/phrases_season1.json'),'utf8'))
    let words=await page.evaluate(()=>W.words())
    if(words<100){
      await click('#dayMenu','俄语手记','练习俄语')
      while(words<100){
        const question=(await page.locator('.week-listen').innerText()).trim()
        const answer=deck.find(p=>p.ru_full===question)
        assert.ok(answer,'Card missing from the deck: '+question)
        await click(answer.zh_full)
        const updated=await page.evaluate(()=>W.words())
        assert.ok(updated>words,'Learning should add new words')
        words=updated
        await click(words>=100?'回到故事':'再来一句')
      }
    }
    await click('进入第 06 天')
    const wednesday = await checkpoint('6.start')
    assert.ok(wednesday.items.includes('medicine') && wednesday.bonds.cat>=3)
    await wednesdayRoute(click,shot,checkpoint,place)
    await click('把手机留在家里','Пополните','把卡递进','去咖啡馆','Два кофе')
    await reload('7.test1')
    await click('#peek')
    // The scenery hint may remain visible. Exam answers must never be reachable here.
    assert.equal(await page.locator('.inspect-point').count(),0)
    assert.doesNotMatch(await page.locator('#detailsButton').innerText(),/金色标记/)
    await click('#restore','один без сахара')
    assert.ok((await checkpoint('7.test1')).flags.examActive)
    await shot('07-exam')
    await click('说出这句','拿购物券','Молоко','Яблоки','Соль','把三样东西')
    const exam = await checkpoint('7.feedback')
    assert.ok(!exam.flags.examActive && exam.flags.examPerfect && exam.flags.examScore===3)
    await click('回 42 室','到窗边看雪')
    assert.equal(await page.locator('.d7-shots button').count(),7)
    await click('.d7-shots button:nth-child(6)')
    await place('jazz','07-ticket')
    assert.equal(await page.locator('.moment-stage').getAttribute('data-photo'),'ticket-back')
    await page.locator('.moment-stage img').click()
    assert.match(await page.locator('.photo-description').innerText(),/旧票背后/)
    await page.keyboard.press('Escape')
    await click('.d7-shots button:last-child')
    await place('windowseat','07-window')
    await click('写下我的结尾')
    await shot('07-endings')
    await checkpoint('7.choose')
    assert.deepEqual(await page.evaluate(()=>W.endings()),[5,6,7,8,9,10,11])
    await click('莫斯科的冬天不太冷')
    await reload('7.report')
    await page.locator('.d7-thumb img').evaluate(img=>img.decode())
    await shot('07-report')
    await click('.d7-thumb')
    await shot('07-poster')
    const [download]=await Promise.all([
      page.waitForEvent('download'),page.locator('.d7-print .d7-save').click()
    ])
    assert.match(download.suggestedFilename(),/周报-05-.*\.png$/)
    const png=fs.readFileSync(await download.path())
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
    assert.equal(png.readUInt32BE(16),1080)
    assert.equal(png.readUInt32BE(20),1620)
    if(out) await download.saveAs(path.join(out,download.suggestedFilename()))
    await click('.d7-row button')
    await page.locator('.d7-enlarged').waitFor({state:'detached'})
    const end=await checkpoint('7.report')
    assert.equal(end.flags.ending,5)
    assert.equal(end.money,15465)
    assert.deepEqual(end.mishaps,[])
    for(let i=6;i<=11;i++){
      await click('换一个结局上头版','结局 '+String(i).padStart(2,'0'))
      await page.locator('.d7-thumb img').evaluate(img=>img.decode())
      assert.equal((await checkpoint('7.report')).flags.ending,i)
      const reader={7:'奥列格',8:'佐娅',9:'伊万',10:'小橘',11:'小橘'}[i]
      if(reader){
        await click('换一条餐桌留言')
        await page.locator('#pop .option').filter({hasText:reader}).click()
        await page.locator('.d7-thumb img').evaluate(img=>img.decode())
        assert.equal((await checkpoint('7.report')).flags.note7,reader)
      }
      if(i===10)await shot('07-friends')
      if(out){
        const [edition]=await Promise.all([page.waitForEvent('download'),page.locator('.d7-info .d7-save').click()])
        await edition.saveAs(path.join(out,edition.suggestedFilename()))
      }
    }
    await click('全季俄语回顾')
    let rows=0
    for(let i=1;i<=7;i++){
      await page.locator('#cover .option').nth(i-1).click()
      rows+=await page.locator('#cover .week-entry').count()
      await click('选其他日期')
    }
    assert.equal(rows,120)
    await click('回到周报')
    assert.equal((await checkpoint('7.report')).money,end.money)
    console.log(path.relative(path.resolve(__dirname,'..'),file)+': 7 days, 5/5 orders, 3/3 exam, endings 05–11, saved game and PNG report passed.')
  } catch(error) {
    console.error('Stopped at',step, problems, (await page.locator('#cover').innerText().catch(()=>'')).slice(0,300))
    await shot('failure').catch(()=>{})
    throw error
  } finally {
    await browser.close()
  }
}
play().catch(error=>{console.error(error.message.slice(0,800));process.exitCode=1})
