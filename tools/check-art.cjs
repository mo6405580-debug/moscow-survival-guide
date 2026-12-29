// Run with Playwright and Google Chrome installed. Uses a clean, offline browser profile.
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {strict: assert} = require('node:assert')
const {chromium} = require('playwright')
const root=path.join(__dirname, '..')
const pageURL=file=>pathToFileURL(path.join(root,file)).href
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try {
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const problems=[]
  p.on('pageerror',err=>problems.push(err.message))
  p.on('requestfailed',req=>problems.push(req.url().slice(0,180)))
  p.setDefaultTimeout(7000)
  await p.context().setOffline(true)
  await p.goto(pageURL('assets/gallery.html'))
  const files=await p.evaluate(async ()=>{
   const results=[]
   for(const [type,group] of Object.entries(MoscowArt)){
    for(const id of Object.keys(group)){
     const file=artFile(type,id)
     if(type==='audio'){
      const track=new Audio()
      await new Promise((ok,bad)=>{track.onloadedmetadata=ok;track.onerror=()=>bad(Error(file));track.src=file})
      if(track.duration<9 || track.duration>11)throw Error(file)
     }else{
      const img=new Image()
      img.src=file
      await img.decode()
      const size=img.naturalWidth+'x'+img.naturalHeight
      const expected={scenes:'720x1280',portraits:'128x128',badges:'96x96',items:id==='box'?'192x100':'64x64',
        sprites:id==='cat'?'384x256':id==='suitcase'?'63x144':id.endsWith('idle')?'256x320':'384x480'}[type]
      if(size!==expected)throw Error(file+' '+size+' expected '+expected)
     }
     results.push(file)
    }
   }
   return results
  })
  for(const file of files)assert.ok(fs.existsSync(path.join(root,'assets',file)),file)
  console.log(files.length+' gallery assets decoded')
  for(const key of ['scenes','portraits','sprites','items','audio']){
   await p.locator('a[href="#'+key+'"]').click()
   assert.ok(await p.locator('.tile').count())
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  }
  for(const file of ['index.html','game/index.html']){
   const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
   p.on('pageerror',err=>problems.push(err.message))
   p.on('requestfailed',req=>problems.push(req.url().slice(0,180)))
   p.setDefaultTimeout(7000)
   await p.context().setOffline(true)
   await p.goto(pageURL(file))
   const click=async (...steps)=>{
    for(const t of steps){
     const b=t.startsWith('#')||t.startsWith('.') ? p.locator(t) : p.locator('button:visible').filter({hasText:t})
     await b.first().click()
    }
   }
   async function check(id){
    assert.equal(await p.locator('#bg').getAttribute('data-scene'),id)
    await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
   }
   await check('airport')
   await click('.switchTraveler','男主','收起手机，先看看周围','菜单','手动存档','存入当前','返回菜单','.switchTraveler','女主','手动存档','读取此档','菜单')
   assert.match(await p.locator('.switchTraveler').innerText(),/男主/)
   await click('直接试玩第 02 天')
   await check('kitchen')
   await p.reload()
   await click('收下 800','去露天市场')
   await check('market')
   await click('#speaker button','去地铁站办','#peek','#restore')
   await check('metro')
   await click('先不办了')
   const routes=[
    ['porridge',[]],
    ['dinner',['去楼下俄式超市','调味架','买 Сахар','离开超市']],
    ['bakery',['去楼下俄式超市','面包架','不管了，买一条','离开超市']],
    ['dinner',['去露天市场','摊位买苹果','直接按','摊位买鲜牛奶','买一包盐','太冷了，回白天行程']]
   ]
   for(const [id,steps] of routes){
    assert.match(await p.locator('#bar').innerText(),/5500 ₽/)
    await click(...steps,'带着食材回家','查看第 02 天生存报告')
    await check(id)
    assert.match(await p.locator('#bar').innerText(),/19:00/)
    await p.reload()
    await check(id)
    await click('重新体验第 02 天','收下 800')
   }
   console.log(file+' passed selection, save/load, scenery and all four dinners')
  }
  assert.deepEqual(problems,[])
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
