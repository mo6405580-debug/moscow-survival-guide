// The development page uses relative files. The offline build embeds the same assets.
function asset(group,id) {
  const file=artFile(group,id)
  return typeof inlineArt==='undefined' ? '../assets/'+file : inlineArt[file]
}
const nightScenes=['airport','store','bus','courtyard','hall','entry']
const dayScenes={0:'metro',1:'grocery',3:'market',5:'kitchen'}
const spriteImages={}
for(const id of ['female','male','suitcase','cat']){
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
function item(id){return assetTag('items',id,'itemIcon')}
function itemTray(ids){
  const list=elem(panel,'div','itemTray','')
  for(const id of ids.filter(Boolean)){
    elem(list,'div','itemSlot',item(id)+'<small>'+MoscowArt.items[id]+'</small>')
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
const loops={airport:'snow',courtyard:'snow',market:'snow',metro:'metro',cellar:'snow',stall:'snow',sparrow:'snow',flea:'snow'}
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
  if(d.sugar)return 'dinner'
  if(d.bread)return 'bakery'
  return d.milk&&d.apples&&d.salt?'dinner':'porridge'
}
function setBackdrop(index){
  if($('stage').classList.contains('week')){
    $('stage').classList.remove('week');delete $('bg').dataset.scene
  }
  const day=s.day===2
  const id=day?(s.day2End?dinnerArt(s.d2):dayScenes[index]||'kitchen'):nightScenes[index]
  if($('bg').dataset.scene!==id){
    $('stage').classList.toggle('daytime',day)
    document.querySelector('.brand .sub').textContent=day?'第 02 天　/　合租生活':'第 01 夜　/　新室友'
    document.querySelector('.brand p').innerHTML=day?'安娜留下一张俄文购物单。<br>今晚，我们一起做饭。':'来莫斯科合租的第一天。<br>我只记得几个俄文字母。'
    document.querySelector('.brand blockquote').innerHTML=day?'“买盐，别买糖。”<br>我盯着两个几乎一样的纸袋。':'“一个人能找到家吗？”<br>刚才，我跟朋友说能。'
    document.querySelector('.brand .guide').innerHTML=day?'点击俄文查词 · 选择行程<br>点画面上方可收起对话，欣赏场景':'点击地面移动 · 点击标记互动<br>方向键行走　空格互动　Esc 返回'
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
  $('stage').classList.toggle('scenic',on)
  $('restore').hidden=!on
  sceneDetails(on)
}
document.getElementById('restore').onclick=()=>seeScene(false)
document.getElementById('peek').onclick=()=>seeScene(true)
document.getElementById('dayMenu').onclick=()=>menu()
document.getElementById('cover').addEventListener('click',ev=>{
  if(ev.target===$('cover') && (s.day>=2||s.w))seeScene(true)
})
function hero(t,moving){
  const sheet=spriteImages[traveler()], bag=spriteImages.suitcase
  if(!sheet.complete||!sheet.naturalWidth)return
  const side=dir==='left'||dir==='right', row=side?1:dir==='up'?2:0
  const col=moving?[0,1,0,2][Math.floor(dist/12)%4]:0
  const scale=s.scene===0?.72+y/1300:1.04
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(dir==='left'?-scale:scale,scale)
  ctx.fillStyle='#260f3c55'
  ctx.beginPath();ctx.ellipse(0,0,17,4,0,0,Math.PI*2);ctx.fill()
  ctx.imageSmoothingEnabled=true
  if(s.scene<5 && bag.complete && bag.naturalWidth)ctx.drawImage(bag,side?-31:14,-36,16,36)
  const bob=moving?(col?1:0):Math.round(Math.sin(t/450)*.6)
  ctx.drawImage(sheet,col*128,row*160,128,160,-30,-73-bob,60,74)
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
