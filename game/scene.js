// Paint snow only outdoors or behind a window. Never rescale the walking hit map.
const scenicLayer=$('weather')
const calmWeather=matchMedia('(prefers-reduced-motion: reduce)')
const windowPanes={bedroom:[.08,.06,.4,.28],windowseat:[.12,.03,.75,.33],blackout:[.46,.13,.29,.18]}
const snowyStreets=['market','flea','cellar','sparrow','courtyard','airport','street','stall','stall-last','stall-sold']
let weatherFrame=0
function snowAt(id){
 cancelAnimationFrame(weatherFrame)
 scenicLayer.hidden=true
 if(calmWeather.matches||document.hidden||!$('stage').classList.contains('daytime'))return
 if(!snowyStreets.includes(id)&&!windowPanes[id])return
 const [x,y,w,h]=windowPanes[id]||[0,0,1,1]
 const c=scenicLayer.getContext('2d')
 const density=windowPanes[id]?20:id==='sparrow'||id==='cellar'?24:48
 const storm=id==='blackout'
 let last=-100
 function draw(t){
  weatherFrame=requestAnimationFrame(draw)
  if(t-last<45)return
  last=t
  c.clearRect(0,0,360,640)
  c.fillStyle='#fff9ed'
  for(let n=1;n<=density;n++){
   const speed=storm?2.25:.55+(n%7)*.12
   const k=(n*.6088+t*.000053*speed/h)%1
   const m=(n*.3187+t*(storm?.00017:.000011)*speed/w+.04*Math.sin(t/2200+n*1.8))%1
   if(m<0)continue
   c.globalAlpha=(.35+n%4*.12)*Math.min(k*8,1,(1-k)*8,m*8,(1-m)*8)
   const size=n%5===1?2:1
   c.fillRect(Math.round(360*(x+m*w)),Math.round(640*(y+k*h)),size,size)
  }
 }
 scenicLayer.hidden=false
 weatherFrame=requestAnimationFrame(draw)
}
function placeScene(id){
 const bg=$('bg')
 if(bg.dataset.scene!==id){
  const src=asset('scenes',id==='bus'&&!s.w?'bus-empty':id)
  bg.dataset.scene=id
  bg.alt=MoscowArt.scenes[id]
  bg.src=src
  $('sky').style.backgroundImage='url('+src+')'
  snowAt(id)
  if(!calmWeather.matches&&bg.animate)bg.animate([{opacity:.63},{opacity:1}],{duration:230,easing:'ease-out'})
 }
 chooseAmbience(loops[id]||'')
 window.Sound?.setScene(id)
 updatePeekBadge()
}
document.addEventListener('visibilitychange',()=>snowAt($('bg').dataset.scene))
calmWeather.addEventListener?.('change',()=>snowAt($('bg').dataset.scene))

// A small scroll cue lives outside the text, so it cannot obscure the last action.
const more=$('moreActions')
function overflowCue(){
 const canScroll=!$('cover').hidden&&!panel.classList.contains('messenger')&&
  panel.scrollHeight-panel.clientHeight-panel.scrollTop>7
 more.hidden=!canScroll
 if(canScroll)more.style.bottom=($('cover').getBoundingClientRect().bottom-panel.getBoundingClientRect().top+4)+'px'
}
more.onclick=()=>panel.scrollBy({top:panel.clientHeight*.72,behavior:calmWeather.matches?'instant':'smooth'})
panel.addEventListener('scroll',overflowCue,{passive:true})
new ResizeObserver(overflowCue).observe(panel)
let pendingLayout
new MutationObserver(()=>{
 if(!pendingLayout)pendingLayout=requestAnimationFrame(()=>{pendingLayout=0;overflowCue()})
}).observe(panel,{childList:true,subtree:true})
function dayQuickView(){
 if(s.w)return weekBag()
 if(s.day!==2)return
 const d=s.d2
 popup('清单 · 星期六',shoppingStatus())
 extraGroceries(pop)
 const cart=groceriesInBag()
 if(cart.length)elem(pop,'div','itemTray',cart.map(id=>'<div class="itemSlot">'+item(id)+'<small>'+MoscowArt.items[id]+'</small></div>').join(''))
 if(bothSeasonings()&&!s.day2End)swapSeasoning(()=>{hidePop();restoreDay2(true)},pop)
 if(s.invite&&!d.marketVisited&&!s.day2End)para(s.min<=623?'奥列格等到 09:10。':'奥列格已经先去市场了。',pop)
 if(!s.day2End)for(const id of ['d2_no_bread','d2_milk','d2_salt','d2_apples'])say(id,false,pop)
 btn('收起清单',hidePop,'',true,pop)
}

// Coordinates in the original 9:16 artwork, before object-fit:cover cropping.
// Keep inspection opt-in. No marker gives away where to click in a challenge.
const details={
 expo:[
  [50,24,'玻璃穹顶','Купол','穹顶','雪从天窗上滑下来。底下的人齐刷刷抬头看了一眼，正好错过合照的倒数。'],
  [51,52,'会展入口','Вход','入口','旋转门里有人冲我招手。我数了一遍，三个人，齐了。']
 ],
 room41:[
  [30,36,'喂猫器','Кормушка','喂食器','猫粮落进碗里，声音像一把小石子。小橘听得见，却只转了转耳朵。'],
  [86,40,'爬架','Когтеточка','猫抓柱','顶上粘了一小片纸箱。奥列格很想知道，它是怎么把自己的新家搬上去的。']
 ],
 buffet:[
  [33,68,'汤碗','Суп','汤','隔着热气，有人把面包篮往我面前推了推。忙了一上午，我终于能坐下吃口热的。'],
  [50,11,'吊灯','Люстра','吊灯','窗上的灯影像一枚架在城市上空的金色纽扣。']
 ],
 interchange:[
  [50,17,'站钟','Часы','钟','秒针挪了一格。脚步声跟着它，从穹顶上落下来，又从身后追上去。'],
  [28,38,'花瓶','Ваза','花瓶','大理石柱脚边摆了两束一样的红果枝。难怪我看哪边都像来过。']
 ],
 'bedroom-dawn':[
  [65,45,'闹钟','Будильник','闹钟','小橘帮我按过一次。那天醒来时，早饭和午饭只能一起吃了。'],
  [24,26,'窗台','Подоконник','窗台','结冰的窗缝里透着一线冷气。安娜把旧围巾卷起来塞在那儿。']
 ],
 'terminal-dawn':[
  [49,34,'车站','Остановка','车站','路灯还亮着，雪上的第一道车辙已经到了窗前。']
 ],
 'bus-depot':[
  [38,49,'热茶','Чай','茶','玻璃杯在杯托里轻轻地响，像公交车刚刚起步。']
 ],
 'airport-aid':[
  [54,74,'毯子','Одеяло','毯子','保安把毯子往我肩上拽了拽，又替我掖住了漏风的那一角。']
 ],
 airport:[
  [84,77,'长椅','Скамейка','长椅','那张我差一点就要睡下去的长椅，积雪上还留着一道行李箱轮印。']
 ],
 bus:[
  [13,31,'线路图','Маршрут','线路','一张图上那么多弯弯绕绕。那晚我只敢盯着其中一条。']
 ],
 store:[
  [83,44,'插座','Розетка','插座','在零下二十度的夜里，手机最需要的可能是这个座位。']
 ],
 courtyard:[
  [48,20,'楼号','Дом восемь','八号楼','从街角就能看见这个金色的八。头一晚它是个地址，现在是回家的方向。'],
  [29,52,'雪人','Снеговик','雪人','雪人每天都站在同一个地方。今天，有人替它把围巾扶正了。']
 ],
 hall:[
  [35,33,'41 室','Сосед','邻居','门里传来轻轻的碰撞声，像有人拿勺子敲了两下猫碗。'],
  [68,53,'红门垫','Коврик','门垫','边缘那几缕毛，怎么拍也拍不干净。小橘大概觉得这是它的第二张床。']
 ],
 entry:[
  [67,35,'小柜子','Ключи','钥匙','安娜在小柜子上给我留了一块地方。钥匙落下去，叮的一响，和隔壁猫牌的声音很像。'],
  [47,87,'地毯','Ковёр','地毯','地毯往门边歪了半寸。每回小橘起跑，它就跟着挪一点。']
 ],
 kitchen:[
  [12,42,'冰箱贴','Список','清单','最底下那颗红色磁扣，专门压着安娜写给我的纸条。'],
  [58,37,'暖气片','Батарея','暖气片','铸铁管偶尔叮一声。伊万说，听到第二声，热水就快到了。']
 ],
 grocery:[
  [83,29,'面包架','Хлеб','面包','闻着像刚出炉的。冰箱上的纸条里也有这个词，不过它后面跟着一个很短的词。'],
  [85,64,'水果筐','Яблоки','苹果','这几只红苹果比我的拳头还大。收银台那边，有人把自己的布袋抖开了。']
 ],
 market:[
  [20,43,'苹果摊','Скидка','折扣','摊主把最后一颗苹果放上秤，举起计算器，等着我也按一个数字。'],
  [83,48,'铜茶炊','Самовар','茶炊','摊主拧开小龙头，白气一下子盖住了她的眼镜。她笑着用围裙擦了擦。']
 ],
 metro:[
  [27,36,'售票窗','Касса','售票处','窗口下方磨出了一小块亮斑，刚好容得下一张蓝色交通卡。'],
  [60,22,'吊灯','Люстра','吊灯','我抬头数了两排吊灯。第三排没数完，就被人群带到了闸机前。']
 ],
 dinner:[
  [88,43,'红汤','Борщ','罗宋汤','安娜说，判断汤好不好喝，要看第二天早晨锅里还剩多少。'],
  [52,26,'天竺葵','Герань','天竺葵','安娜说这盆花过了三个冬天。每年下第一场雪的时候，它都要开一次。']
 ],
 bakery:[[85,43,'面包堆','Пекарня','面包店','安娜把面包垒成一座塔。我扶住最下面那条，她在旁边算还能吃几天。']],
 porridge:[[83,42,'晚饭','Гречка','荞麦','第一口很朴素。吃到第二口，才尝到藏在热气里的黄油香。']],
 cafe:[
  [46,29,'咖啡机','Молоко','牛奶','打奶泡的时候，先听见一声短促的嘶响。客人们说话的声音也跟着大了起来。'],
  [84,36,'靠窗小桌','Здесь','在这里','桌角有两道浅浅的杯底印。坐在这里的人，通常都不赶时间。']
 ],
 blackout:[
  [85,43,'烛光','Свеча','蜡烛','一小截蜡，刚好照亮桌上几只杯子。门缝里钻来一阵风，几个人同时伸手去护火。'],
  [60,38,'冷下来的暖气','Холодно','冷','贴着铁片听了半天，一声也没响。难怪小橘换了个地方睡。']
 ],
 flea:[
  [28,52,'旧相机','Фотоаппарат','照相机','镜头边缘磨掉了一圈黑漆，皮套内侧却擦得一尘不染。'],
  [87,38,'旧钟','Часы','钟表','有两只钟，差了整整一小时。摊主说，一只走夏天，一只走冬天。']
 ],
 pharmacy:[
  [82,13,'绿十字','Аптека','药店','隔着雪，最先看清的是绿色十字。第二眼才读出下面那六个字母。'],
  [24,48,'玻璃柜台','Чек','小票','柜台边有一道细缝。药剂师把纸袋折好，再把小票压到折痕里。']
 ],
 sparrow:[
  [25,32,'远处的尖顶','Университет','大学','安娜顺着河岸比画。那座最高的尖塔，在她的速写本里只有两笔。'],
  [40,55,'纸杯','Тепло','暖和','杯套上画着一只猫。转到背面，还有一只，正伸爪去够第一只的尾巴。']
 ],
 jazz:[
  [50,58,'吧台的熟客','Рыжий','小橘','侍者指了指吧台。“打烊前它帮我看门。报酬嘛，已经在隔壁吃过晚饭了。”'],
  [21,43,'唱片','Пластинка','唱片','纸套的角上有两颗小小的牙印。看来小橘连唱片也想送给我。']
 ],
 press:[
  [46,27,'画里的小橘','Открытка','明信片','安娜画了十几栋大楼。她最先挑出来晾干的，却是一只趴在窗台上的橘猫。'],
  [84,44,'印刷机','Бумага','纸','最上面那页的油墨还没干。安娜用手指点了点两张标价签，问我顺序对不对。']
 ],
 bedroom:[
  [62,44,'玻璃茶杯','Лимон','柠檬','杯子里浮着一片柠檬。安娜给它切了个小口，正好能卡在杯沿上。'],
  [15,42,'黄铜阀门','Отопление','供暖','阀门上有一道铅笔印。伊万平常只拧到那儿，今晚会不会再多拧一点？']
 ],
 stall:[
  [44,27,'最中间的明信片','Кот','猫','安娜坚持把小橘挂在最显眼的地方。第一个停下来的孩子果然指着它喊了起来。'],
  [46,40,'招牌饮料','Латте','拿铁','铜壶旁边的小玻璃罐盛着桂花。我一揭开盖子，前面那位女士就回过头来。']
 ],
 cellar:[
  [50,23,'铜牌','Саксофон','萨克斯','圆牌里刻着一把萨克斯。把旧票举起来，票上的章和它恰好能对上。'],
  [17,54,'栏杆上的线头','Нитка','线','毛线绕着栏杆打了个结。下面还有一串爪印，只有去的，没看见回来的。']
 ],
 windowseat:[
  [44,43,'两只杯子','Чашка','杯子','安娜总用红的。我来的第二天，旁边多了一只蓝花杯。'],
  [47,60,'摊开的手记','Тетрадь','笔记本','第一页的字母写得像画画，一个一个分开。越往后，字挨得越近。']
 ]
}
const points=$('scenePoints'), detailsButton=$('detailsButton')
function visibleDetails(){
 const node=s.w?.node
 if(s.w?.flags.examActive||(node?.startsWith('7.')&&!['7.start','7.supper','7.replay'].includes(node)))return []
 const id=$('bg').dataset.scene
 if(node==='7.supper'&&id==='dinner')return [
  [52,26,'窗上的花','Цветок','花','安娜只剪了一枝，插进果酱瓶。小橘每次伸爪，我们都要抢着把瓶子往里挪。'],
  [63,65,'筷子','Палочки','筷子',W.f().bread4?'安娜给面包片切了个小角。她说，明天换成这么大的一块。':'安娜把那粒豌豆又夹了一遍。这一回，小橘连眼皮都懒得抬。']
 ]
 if(id==='stall-last')return details.stall
 if(id==='stall-sold')return [[44,27,'空夹子','Кот','猫','夹子下面什么都没有了。最后一张卖掉的，正是小橘那张。'],details.stall[1]]
 return details[id]||[]
}
function detailSource(){
 const id=$('bg').dataset.scene
 if(id==='dinner'&&s.w?.node==='7.supper')return 'supper'
 return id==='stall-last'||id==='stall-sold'?'stall':id
}
function updatePeekBadge(){
 const p=$('peek');if(!p)return
 const id=detailSource(), list=visibleDetails()
 const unfound=list.filter((_,i)=>!s.full['place_'+id+'_'+i]).length
 p.textContent=unfound?'🔍 探索场景 · '+unfound:'🔍 探索场景'
 p.classList.toggle('has-unfound',unfound>0)
}
function sceneDetails(on){
 updatePeekBadge()
 const list=visibleDetails()
 detailsButton.hidden=!on
 const help=list.length?'点金色标记探索':'欣赏场景'
 detailsButton.textContent=s.w&&!isCloseShot()?'点地面走动 · '+help:help
 points.replaceChildren()
 if(on&&list.length)showPoints()
}
function showPoints(){
 points.replaceChildren()
 const id=$('bg').dataset.scene
 const box=$('world').getBoundingClientRect()
 const height=Math.max(box.height,box.width*16/9),width=height*9/16
 for(const [i,[u,v,name,ru,zh,note]] of visibleDetails().entries()){
  const key='place_'+detailSource()+'_'+i
  const found=!!s.full[key]
  const b=elem(points,'button','inspect-point','<i></i><span>'+(found?'✓ ':'')+name+'</span>',ev=>{
   ev.stopPropagation()
   // Inspect in place. A popup cancels movement and should not queue a destination.
   popup(name,'')
   const story=id==='bedroom'&&i===1&&s.w?.minutes>=1140?'阀门早就越过那道铅笔印了。伊万临走时，悄悄替我多拧了半圈。':note
   para(story,pop)
   enterPhrase(key,ru,zh)
   const line=elem(pop,'button','week-listen',icon('play')+' '+ru+'　'+zh,()=>speakRu(ru))
   line.setAttribute('aria-label','朗读 '+ru)
   const done=()=>{hidePop();showPoints();updatePeekBadge()}
   if(!s.full[key])btn('记进手记',()=>{learnWeek(key);sync();done()},'免费 · 不消耗电量',true,pop)
   btn(s.full[key]?'已记录，继续探索':'继续探索',done,'',false,pop)
  })
  b.setAttribute('aria-label','查看'+name)
  b.classList.toggle('found',found)
  b.style.left=Math.max(54,Math.min(box.width-54,box.width/2+(u/100-.5)*width))+'px'
  b.style.top=Math.max(32,Math.min(box.height-96,box.height/2+(v/100-.5)*height))+'px'
 }
}
window.addEventListener('resize',()=>{if(points.childElementCount)showPoints()})
