// The development page uses relative files. The offline build embeds the same assets.
function asset(group,id) {
  const file=artFile(group,id)
  return typeof inlineArt==='undefined' ? '../assets/'+file : inlineArt[file]
}
const nightScenes=['airport','store','bus','courtyard','hall','entry']
const dayScenes={0:'metro',1:'grocery',3:'market',5:'kitchen'}
const spriteImages={}
for(const id of ['female','male','suitcase','cat','zoya-seated','zoya-point','bus-rail']){
  const img=new Image()
  img.src=asset('sprites',id)
  spriteImages[id]=img
}
const boxArt=new Image()
boxArt.src=asset('items','box')
function traveler(){return s.traveler==='male'?'male':'female'}
function assetTag(group,id,cls,alt=''){
  return '<img draggable="false" class="'+cls+'" src="'+asset(group,id)+'" alt="'+alt+'">'
}
function face(id){return assetTag('portraits',id,'portrait')}
function portrait(me=false){return face(me?traveler()+'-focus':'anna-smile')}
function npcFace(title){
  if(s.day===2){
    if(title.includes('初见安娜'))return face('anna-sleep')
    if(title.includes('晚餐')||title.includes('结算'))return face(s.d2?.sugar||s.d2?.bread?'anna-laugh':'anna-smile')
    if(title.includes('购物单'))return face('anna-smile')
    if(title.includes('露天市场')){
      if(s.gift&&!s.d2.jam)return face('zoya-smile')
      if(s.invite)return face('oleg-smile')
    }
    if(title.includes('拿到蓝色')||title.includes('大妈笑了'))return face(traveler()+'-happy')
    if(title.includes('收银台'))return face('clerk')
    if(/超市|星期六|调味品|地铁站|摊|冷柜|面包架/.test(title))return portrait(true)
  }
  if(/比室友先|首夜结局/.test(title))return face(traveler()+([4,5,6].includes(s.outcome)?'-cold':'-happy'))
  if(/Аня|安娜/.test(title))return face(s.sleeping?'anna-worry':'anna-smile')
  if(/Олег/.test(title))return face(title.includes('41')?'oleg-worry':'oleg-smile')
  if(/Зоя|佐娅/.test(title))return face(s.station>=2?'zoya-alert':'zoya-smile')
  if(/Виктор|Такси/.test(title))return face('viktor')
  if(/^Касса|^柜台|^КОФЕ/.test(title))return face('clerk')
  if(/17 路.*发车|^17　/.test(title))return face(s.station===2&&s.remind?'zoya-alert':'driver')
  if((/纸箱|四只爪子/.test(title))&&s.cat==='box')return face('cat-box')
  if(/橘猫|项圈|钥匙转/.test(title))return face(s.pet?'cat-purr':'cat-stare')
  if(/莫斯科　·　第一夜|室外结霜|暖气/.test(title))return face(traveler()+'-cold')
  if(/我|首夜|莫斯科|准备休息|今晚睡在哪/.test(title))return portrait(true)
  return ''
}
const ITEM_INFO={
  key:['🔑 门禁凭证','博物馆街 8 号 2 单元的蓝色门禁扣和 42 室黄铜钥匙，进楼和开门全靠它。'],
  card:['🪪 住处线索','纸质入住卡，印着站名、门牌和房号，手机没电时也能靠它认路。'],
  'bus-ticket':['🎫 单程车票','17 路夜班公交纸质票（150 ₽）。多买一张送给乘客还能结缘。'],
  troika:['🚇 被动省钱','莫斯科三套车交通卡。坐地铁与公交从 150 ₽ 降到 57 ₽，自动扣余额。'],
  water:['💧 暖胃补给','便利店冷柜的矿泉水，喝下后可补充 10 点饱腹。'],
  bread:['🍗 随身补给 · 剧情道具','纸袋里的热面包。在背包吃掉可恢复 25 点饱腹；首夜 42 室门口也能用来引开橘猫。'],
  tea:['☕ 暖身热饮','热腾腾的俄式红茶，零下二十度的最佳续命饮品。'],
  gingerbread:['🍗 随身补给','俄式蜂蜜姜饼（Пряники），在背包里可直接吃掉恢复 25 点饱腹。'],
  list:['📋 采购清单','安娜贴在冰箱上的俄文购物单，记着今晚合租晚餐需要的食材。'],
  milk:['🥛 晚餐食材','一升装鲜牛奶，做俄式薄饼和早餐的必备食材。'],
  apples:['🍎 晚餐食材','新鲜红苹果，记住 без пакета 可以省下塑料袋钱。'],
  salt:['🧂 晚餐食材','食盐（Соль）。和糖长得几乎一模一样，千万别拿错！'],
  sugar:['🍬 晚餐陷阱','白糖（Сахар）。如果不小心当成盐下锅，会做出一锅焦糖风味罗宋汤。'],
  jam:['🍗 随身补给 · 熟人馈赠','佐娅奶奶自制的草莓果酱，晚餐配薄饼绝佳，也可在背包直接吃掉（饱腹 +25）。'],
  borscht:['🍲 暖心大餐','安娜拿手的俄式罗宋汤，喝完浑身暖洋洋的。'],
  pancakes:['🍗 随身补给','刚煎好的俄式薄饼（Блины），在背包里可直接吃掉恢复 25 点饱腹。'],
  candle:['🕯️ 停电应急','房东伊万大爷嘴硬心软塞给你的粗蜡烛，暴雪停电夜全靠它照明。'],
  feeder:['🤖 邻居奇遇','奥列格网购的中国产自动喂猫器，会用他的俄语录音喊小橘吃饭。'],
  scarf:['🛡️ 被动保暖','佐娅奶奶亲手织的厚羊毛围巾。装备后所有户外寒冷消耗减半，Day 05 发烧少走 15 分钟。'],
  medicine:['💊 关键药品','从俄式药店 АПТЕКА 买回来的退烧感冒药（От простуды）。'],
  postcard:['🎨 创业凭证','安娜手绘的莫斯科雪景与小橘明信片，开启周三插画咖啡摊试营业的关键物品。'],
  coin:['🎁 小橘快递 · 1/3','1980 年莫斯科奥运纪念币，边上有两颗小牙印。可在跳蚤市场卖 600 ₽，不影响全收集记录。'],
  yarn:['🎁 小橘快递 · 2/3','小橘叼来的红色毛线球，里面卷着佐娅奶奶的旧车票，还给她有惊喜回礼。'],
  camera:['📷 隐藏相册 · 可转卖','苏联老式泽尼特胶片相机。可留着拍 3 张莫斯科雪景底片，或在咖啡馆卖给收藏家赚 3,000 ₽。'],
  ticket:['🎁 小橘快递 · 3/3','背面写着 Подвал 17 的老式地下爵士酒吧入场券，集齐旧物可在第 6 天深夜解锁隐藏结局。'],
  box:['📦 猫猫陷阱','42 室玄关的大纸箱，一旦被小橘钻进去，连猫带箱都别想轻易分开。']
}
function inspectItem(id){
  const name=MoscowArt.items[id]||id
  const [tag,desc]=ITEM_INFO[id]||['🎒 随身物品','在莫斯科收集到的物品。']
  let extra=''
  if(id==='troika'&&s.w)extra='\n当前卡内余额：<b>'+(W.f().balance||0)+' ₽</b>'
  popup(name,'')
  elem(pop,'div','prop-card',assetTag('items',id,'',name)+'<div><span class="item-skill">'+tag+'</span><b>'+name+'</b><small>'+desc+extra+'</small></div>')
  const keepsake={postcard:'postcard-signed',scarf:'scarf-finish',ticket:'ticket-back',medicine:collectedPictures().find(k=>['pharmacy-paid','pharmacy-anna','pharmacy-oleg'].includes(k)),key:'key-photo',feeder:'feeder-box'}[id]
  if(collectedPictures().includes(keepsake))storyPhoto(keepsake,{parent:pop,caption:photoName(keepsake)})
  if(id==='card')btn('翻看俄文入住卡',()=>{hidePop();inspect()},'',true,pop)
  if(id==='camera'&&s.w&&W.f().photos?.length)btn('翻开泽尼特相册',()=>{hidePop();window.weekAlbum()},'查看已拍底片',true,pop)
  if(id==='bread'&&!s.w&&s.bread==='away'){
    btn('现在吃掉面包',()=>{hidePop();s.bread='eaten';fx('warm',1400);log('吃掉打包的面包',2,0,25);closePanel();itemToast('bread','面包微凉但很顶饱 · 饱腹 +25')},'饱腹 +25 · 2 分钟',true,pop)
  }
  if(s.w&&!W.f().ending&&s.day<7&&s.food<100&&['pancakes','bread','gingerbread','jam'].includes(id)&&W.has(id)){
    btn('现在吃掉'+name,()=>{hidePop();fx('warm',1400);W.go(s.w.node,{food:25,remove:[id],label:'吃掉'+name});itemToast(id,'吃掉'+name+' · 饱腹 +'+Math.min(25,100-s.food))},'饱腹 +'+Math.min(25,100-s.food),true,pop)
  }
  btn('收起',hidePop,'',false,pop)
}
function item(id){return assetTag('items',id,'itemIcon')}
function itemTray(ids){
  const list=elem(panel,'div','itemTray','')
  for(const id of ids.filter(Boolean)){
    const slot=elem(list,'button','itemSlot',item(id)+'<small>'+MoscowArt.items[id]+'</small>',()=>inspectItem(id))
    slot.setAttribute('aria-label','查看 '+MoscowArt.items[id])
    const edible=s.w?!W.f().ending&&s.day<7&&s.food<100&&['pancakes','bread','gingerbread','jam'].includes(id):id==='bread'&&s.bread==='away'
    if(edible||id==='scarf'||id==='card'||id==='camera')elem(slot,'span','use-kind',edible?'可食用':id==='scarf'?'保暖中':'可翻看')
  }
}
function badge(id){return assetTag('badges',id,'badgeIcon')}
function selectTraveler(back){
  show('选择旅人','两位旅人走同一段故事。你也可以在菜单里更换形象。',null,true)
  const row=elem(panel,'div','travelers','')
  for(const id of ['female','male']){
    const label=id==='female'?'女主':'男主'
    const button=elem(row,'button','traveler',assetTag('sprites',id+'-idle','stand')+
      '<b>'+label+'</b><small>'+(id==='female'?'红帽与白色羽绒服':'黄围巾与蓝色大衣')+'</small>',()=>{
        s.traveler=id
        save()
        back()
      })
    button.setAttribute('aria-pressed',String(id===traveler()))
  }
  btn('返回',back)
}
const loops={interchange:'metro',room41:'home','bedroom-dawn':'home','airport-aid':'home','bus-depot':'snow','bus-stop':'snow',street:'snow','stall-last':'snow','stall-sold':'snow',airport:'snow',courtyard:'snow',market:'snow',metro:'metro',cellar:'snow',stall:'snow',sparrow:'snow',flea:'snow'}
const ambiencePool={}
let ambience=null, ambienceId='', audioEnabled=false
function getAmbience(id){
  if(!id)return null
  if(!ambiencePool[id]){
    const a=new Audio(asset('audio',id))
    a.loop=true
    a.volume=.10
    ambiencePool[id]=a
  }
  return ambiencePool[id]
}
function chooseAmbience(id){
  if(ambienceId!==id){
    if(ambience)ambience.pause()
    ambienceId=id
    ambience=getAmbience(id)
  }
  if(!audioEnabled || muted || document.hidden || !ambience){
    ambience?.pause()
    return
  }
  if(ambience.paused)ambience.play().catch(()=>{})
}
function dinnerArt(d){
  if(d.sugar)return 'dinner-sweet'
  if(d.bread)return 'bakery'
  return d.milk&&d.apples&&d.salt?'dinner-perfect':'porridge'
}
function setBackdrop(index){
  if($('stage').classList.contains('week')){
    $('stage').classList.remove('week');delete $('bg').dataset.scene
  }
  const day=s.day===2
  const walkDay2=day && s.d2?.budget && !s.day2End
  const id=day?(s.day2End?dinnerArt(s.d2):dayScenes[index]||'kitchen'):onFootAtStop()?'bus-stop':nightScenes[index]
  $('stage').classList.toggle('daytime',day && !walkDay2)
  if($('bg').dataset.scene!==id){
    document.querySelector('.brand .sub').textContent=day?'第 02 天　/　合租生活':'第 01 夜　/　新室友'
    document.querySelector('.brand p').innerHTML=day?'安娜留下一张俄文购物单。<br>今晚，我们一起做饭。':'来莫斯科合租的第一天。<br>我只记得几个俄文字母。'
    document.querySelector('.brand blockquote').innerHTML=day?'“买盐，别买糖。”<br>我盯着两个几乎一样的纸袋。':'“一个人能找到家吗？”<br>刚才，我跟朋友说能。'
    document.querySelector('.brand .guide').innerHTML=day?'点击地面行走 · 点击货架与小摊互动<br>对照俄文清单买菜 · 别拿错调料！':'点击地面移动 · 点击标记互动<br>方向键行走　空格互动　Esc 返回'
    document.querySelector('section .sub').textContent=day?'今天的足迹':'今晚的足迹'
    document.querySelector('.ticket').lastChild.textContent=day?' 02':' 01'
  }
  $('chapter').innerHTML=day&&s.d2?.budget&&!s.day2End?icon('bag')+' 第 02 天　·　清单':''
  placeScene(id)
}
document.addEventListener('pointerdown',()=>{
  audioEnabled=true
  chooseAmbience(ambienceId)
})
document.addEventListener('visibilitychange',()=>chooseAmbience(ambienceId))
window.addEventListener('pagehide',()=>ambience?.pause())

// Mobile scenery view keeps the entire underlying conversation and scroll position.
function seeScene(on){
  const print=on&&panel.classList.contains('epilogue')&&panel.querySelector('.ending-image')
  if(print)return openPhoto(print.dataset.print)
  $('stage').classList.toggle('scenic',on)
  $('restore').hidden=!on
  $('restore').textContent=s.w?'返回剧情':'返回对话'
  if(s.w){
    route=[];goal='';marks=[];keys={}
    ctx.clearRect(0,0,720,1280)
    if(on && !isCloseShot()){
      ;[x,y]=exploreMap().start
      dir='up'
      startWalking()
    }
  }
  sceneDetails(on)
}
document.getElementById('restore').onclick=()=>seeScene(false)
document.getElementById('peek').onclick=()=>seeScene(true)
document.getElementById('dayMenu').onclick=()=>menu()
document.getElementById('cover').addEventListener('click',ev=>{
  if(ev.target===$('cover') && (s.day>=2||s.w))seeScene(true)
})
// Coordinates here are relative to the soles in the traveler's 70-unit frame.
// Include the handle in the 45% ratio and keep both wheels on the same baseline.
function drawSuitcase(bag,side,moving,projection){
  const height=70*.45, width=height*bag.naturalWidth/bag.naturalHeight
  const nearCat=$('bg').dataset.scene==='hall' && s.cat==='hall' && x>167 && x<253 && y<437
  const behind=(traveler()==='male'?20:19)+(moving?2:0)
  let center=side?-behind:nearCat?-21:21
  const screenX=Math.round(x)+center*projection
  const margin=width/2*Math.abs(projection)+2
  if(screenX<margin||screenX>360-margin)center=-center
  ctx.beginPath();ctx.ellipse(center,0,width/2,1.7,0,0,Math.PI*2);ctx.fill()
  ctx.drawImage(bag,center-width/2,-height,width,height)
}
function hero(t,moving){
  if(isCloseShot())return
  const sheet=spriteImages[traveler()], bag=spriteImages.suitcase
  if(!sheet.complete||!sheet.naturalWidth)return
  const side=dir==='left'||dir==='right', row=side?1:dir==='up'?2:0
  const col=moving?[0,1,0,2][Math.floor(dist/12)%4]:0
  const id=$('bg').dataset.scene
  const footY=!s.w&&!s.day&&s.scene===2?Math.min(y,busFootLimit):y
  const scale=travelerHeight(id,footY)/70
  const projection=(dir==='left'?-1:1)*actorAspect*scale
  ctx.save()
  ctx.translate(Math.round(x),Math.round(footY))
  ctx.scale(projection,scale)
  ctx.fillStyle='#260f3c55'
  ctx.beginPath();ctx.ellipse(0,0,15,3.5,0,0,Math.PI*2);ctx.fill()
  ctx.imageSmoothingEnabled=scale<1.3
  if(!s.day && !s.w && s.scene<5 && bag.naturalWidth)drawSuitcase(bag,side,moving,projection)
  const bob=moving?(col?1:0):Math.round(Math.sin(t/450)*.6)
  ctx.drawImage(sheet,col*128,row*160,128,160,-29.6,-73-bob,59.2,74)
  ctx.restore()
}
function paintCat(c,x,y,f,t,running=false){
  const sheet=spriteImages.cat
  if(!sheet.complete||!sheet.naturalWidth)return
  const col=running?[0,1,2,1][Math.floor(t/98)%4]:t%4800>4380?1:t%4800>2220?2:0
  c.save()
  c.translate(x,y)
  c.scale(f,f)
  c.fillStyle='#26143755'
  c.beginPath();c.ellipse(0,0,17,3,0,0,7);c.fill()
  const size=running?53:37
  c.drawImage(sheet,col*128,running?128:0,128,128,running?-26:-16,running?-40:-36,size,size)
  c.restore()
}
function travelerSwitch(back){
  const label=traveler()==='male'?'男主':'女主'
  elem(panel,'button','switchTraveler',assetTag('sprites',traveler()+'-idle','thumb')+
    '<b>'+label+'</b><span>切换旅人 '+icon('next')+'</span>',()=>selectTraveler(back))
}
