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
      const expected={endings:'1200x600',scenes:'720x1280',portraits:'128x128',badges:'96x96',items:id==='box'?'192x100':['salt-pack','sugar-pack','jam-open'].includes(id)?'256x256':'64x64',
        sprites:id==='bus-rail'?'720x1280':id.startsWith('zoya-')?'252x280':id==='cat'?'384x256':id==='suitcase'?'63x144':id.endsWith('idle')?'256x320':'384x480'}[type]
      if(type==='moments'){
       if(Math.min(img.naturalWidth,img.naturalHeight)<96)throw Error(file+' too small '+size)
      }else if(size!==expected)throw Error(file+' '+size+' expected '+expected)
     }
     results.push(file)
    }
   }
   return results
  })
  for(const file of files)assert.ok(fs.existsSync(path.join(root,'assets',file)),file)
  console.log(files.length+' gallery assets decoded')
  for(const key of ['scenes','moments','endings','portraits','sprites','items','audio']){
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
     const b=/^[#.\[]/.test(t) ? p.locator(t) : p.locator('button:visible:not(.pin):not(.sentence)').filter({hasText:t})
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
   await click('收下 800','#go-go_out','露天早市')
   await check('market')
   await click('走进市场逛逛','#go-exit','莫斯科地铁站','#go-kassa')
   await check('metro')
   await p.locator('#cover').click({position:{x:10,y:16}})
   await click('#restore','先不办了','#go-exit','回 42 室厨房')
   const routes=[
    ['porridge',[]],
    ['dinner-sweet',['#go-go_out','楼下俄式超市','#go-seasoning','[data-pack=sugar]','离开货架','#go-exit','回 42 室厨房']],
    ['bakery',['#go-go_out','楼下俄式超市','#go-bread','Хлеб','忍住，离开面包架','#go-exit','回 42 室厨房']],
    ['dinner-perfect',['#go-go_out','露天早市','走进市场逛逛','#go-fruit_stall','Яблоки','直接按',
      '#go-dairy_stall','Молоко','离开奶制品摊','#go-spice_stall','[data-pack=salt]','离开调味摊','#go-exit','回 42 室厨房']]
   ]
   for(const [id,steps] of routes){
    assert.match(await p.locator('#bar').innerText(),/5500 ₽/)
    await click(...steps,'#go-stove',id==='dinner-perfect'?'开始做合租晚餐':'不等了','查看第 02 天生存报告')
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
