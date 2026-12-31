// Only choices change state. Drawing a scene again must never reapply a reward.
const weekScenes={}
const chapters=[
 null,['星期五','机场初雪'],['星期六','合租生活'],
 ['星期日','暴雪来信','咖啡馆少一双手，隔壁缺一个翻译。','“那个会说中文的机器，是给猫买的？”'],
 ['星期一','地铁迷途','两条地铁线，两个下午时段。','“我认得这个站。刚才好像已经来过一次了。”'],
 ['星期二','有人敲门','在雪地里，找一块写着 Аптека 的招牌。','“我只是发了个烧。怎么半栋楼都来了？”'],
 ['星期三','雪霁之夜','安娜把明信片翻过来，画了一座山。','“站在那儿，大半个莫斯科都看得见。”'],
 ['星期四','最后一课','一张旧车卡，两杯咖啡，三样食材。','“第一晚，你连车站都找不到，还记得吗？”']
]
const seasonTitles=['',...Array.from({length:12},(_,i)=>MoscowArt.endings[String(i+1).padStart(2,'0')])]
const seasonClues=['','在零下二十度的露天广场，有个不太理智的省钱念头…','如果到了终点站，依然舍不得车厢里的暖气…','当口袋见底、连车票都买不起时，便利店的灯还亮着。','有时候，买一张回程机票也是一种选择。','当莫斯科的冬天不再寒冷，也许有人想和你约定下一年。','和室友一起，把画里的咖啡香带到街角。','如果一只橘猫反复把宝贝叼到你门前…','总有一天，你会发现自己不再需要翻译器。','在这一周里，你成了莫斯科最会精打细算的人。','从陌生人到邻居，整栋楼都记住了你的名字。','跟着小橘留下的旧物，去听雪夜地下的声音。','平平安安过完莫斯科的第一周。']
const seasonHints=['','第一夜在室外长椅过夜','17 路坐到终点还不下车','把车费花光，去便利店换宿','第 2 至 6 天从菜单提前回国','安娜好感 5，在麻雀山回应心意','帮安娜印菜单并完成试营业，结余 6,000 ₽','小橘信任 5，收过全部三件礼物','记住 100 个不同的俄语词，独自通过三关','第七天结余 15,000 ₽','四位朋友的好感都至少为 2','收好小橘的旧物，第六天深夜对上暗号','没有特殊结局也能过完平凡的七天']
const friends={anna:['安娜','anna-smile'],oleg:['奥列格','oleg-smile'],zoya:['佐娅','zoya-smile'],ivan:['伊万','ivan-smile'],cat:['小橘','cat-purr']}
const keepsakes=['coin','yarn','ticket']
const inRange=(n,max=100)=>Math.max(0,Math.min(max,n))
const minutesAt=str=>{const [h,m]=str.split(':').map(Number);return 60*h+m}
let weekLeaving=[]
function weekCleanup(){
 const pending=weekLeaving
 weekLeaving=[]
 for(const stop of pending)stop()
}
function recordSeason(ids){
 for(const id of ids)if(!seasonEnds.includes(id))seasonEnds.push(id)
 saveMeta()
}
function createWeek(){
 const d=s.d2||{}, metAtMarket=d.sharedTrip??(s.invite&&d.marketVisited), perfect=d.milk&&d.salt&&d.apples&&!d.sugar&&!d.bread
 const bag=['key','card',d.troika&&'troika',d.jam&&'jam',perfect&&'pancakes',s.gingerHouse&&'gingerbread',(d.bread||s.bread==='away')&&'bread'].filter(Boolean)
 // Carry spoken answers forward even when the player needed no translation.
 s.queries??=count()
 if(d.budget){
  for(const id of ['d1_hello',d.troika&&'d2_troika',d.noBag&&'d2_no_bag',d.bagPaid&&'d2_yes_bag',d.discount&&'d2_cheap'].filter(Boolean))learnWeek(id)
 }
 const mishaps=[]
 if(s.response==='not')mishaps.push('我说没看见猫。身后的纸箱当场动了一下。')
 if(d.sugar)mishaps.push('把白糖当成盐，做了锅焦糖味罗宋汤。')
 else if(d.bread)mishaps.push('冰箱里本来就有四条面包。我又买了一条。')
 s.w={minutes:1367+s.min,bag,gifts:[],mishaps,flags:{balance:d.troika?200:0},
  bonds:{anna:(perfect?2:d.bread||d.sugar?1:0)+Number(s.bread==='shared'),oleg:metAtMarket||s.outcome===7?2:[1,2].includes(s.outcome)?1:0,
    zoya:Number(!!s.gift)+Number(!!d.jam),ivan:0,cat:Number(!!s.pet)+Number(['invite','bread'].includes(s.style))}}
 if(s.invite&&d.budget&&!metAtMarket)mishaps.push(d.marketVisited?'磨蹭到九点多，只等到奥列格从早市发来的照片。':'我忘了早市的约会。奥列格发来一张空凳子的照片。')
 before=null
 delete s.day2Start
}
function weekNext(day){
 if(day!==(s.day||1)+1)return
 if(!s.w)createWeek()
 s.day=day
 s.w.minutes=[0,0,0,540,480,540,600,540][day]
 s.bat=100;s.food=Math.max(55,s.food)
 W.go(day+'.start',{label:'第 0'+day+' 天 · '+chapters[day][1]})
}
function weekBackdrop(id){
 const stage=$('stage'),day=s.day||1, [weekday,name,prompt,quote]=chapters[day]
 stage.classList.add('daytime','week')
 placeScene(id)
 $('chapter').innerHTML=s.w.flags.examActive?'俄语实战　·　0'+(s.w.flags.examMarks?.length+(s.w.node==='7.feedback'?0:1))+' / 03':'第 0'+day+' 天　·　'+weekday+'　'+icon('bag')
 const ending=s.w.node==='7.report'&&s.w.flags.ending
 document.querySelector('.brand .sub').textContent='第 0'+day+' 天　/　'+(ending?'冬日周报':name)
 document.querySelector('.brand p').textContent=ending?'第一季 · 第 '+String(ending).padStart(2,'0')+' 号结局':MoscowArt.scenes[id]+'　·　'+s.w.title
 const recalled={3:s.w.minutes>=1020?'“整条街都暗了，厨房里反倒坐满了人。”':W.f().d3Job==='cafe'?'“这一杯，该用瓷杯还是纸杯？”':quote,4:W.f().wrong4?quote:'“地铁里的吊灯，比剧院的还要亮。”',5:s.w.minutes<840?prompt:quote,6:s.w.minutes<1080?'“雪停了。晚一点，一起去看灯吧。”':quote,7:s.w.minutes<1140?prompt:'“原来，七天里我们已经说过这么多话。”'}
 document.querySelector('.brand blockquote').textContent=ending?'《'+W.titles[ending]+'》':recalled[day]||quote
 document.querySelector('.brand .guide').innerHTML=ending?'点击周报放大 · 保存长图':W.f().examActive?'独立实战中 · 查译和手记已收起':'点俄文查译 · 点播放听发音<br>点日期查看背包与好友'
 document.querySelector('section .sub').textContent='本周的足迹'
 document.querySelector('.ticket').lastChild.textContent=' 0'+day

}
function renderWeek(){
 seeScene(false)
 if(s.w.node==='7.choose')recordSeason(W.endings())
 weekScenes[s.w.node]()
 sync()
}
function weekGo(node,e={}){
 if(!weekScenes[node])throw Error('Missing chapter scene '+node)
 if(s.money+(e.money||0)<0)return popup('卢布不够','手头还有 '+s.money+' ₽，换个办法试试。')
 const w=s.w
 if(e.at)w.minutes=Math.max(w.minutes,minutesAt(e.at))
 w.minutes+=e.mins||0
 s.food=inRange(s.food+(e.food||0)-Math.ceil((e.cold||0)/(W.has('scarf')?2:1)))
 s.money+=e.money||0;s.bat=inRange(s.bat+(e.bat||0))
 Object.assign(w.flags,e.flags)
 for(const [key,value] of Object.entries(e.bonds||{}))w.bonds[key]=inRange(w.bonds[key]+value,5)
 for(const id of e.add||[]){
  if(!W.has(id))w.bag.push(id)
  if(keepsakes.includes(id)&&!w.gifts.includes(id))w.gifts.push(id)
 }
 if(e.remove)w.bag=w.bag.filter(id=>!e.remove.includes(id))
 for(const id of e.learned||[])learnWeek(id)
 if(e.mishap)w.mishaps.push(e.mishap)
 if(e.label)s.log.push([time(),e.label+(e.money?'　'+(e.money>0?'+':'')+e.money+' ₽':'')])
 w.node=node
 renderWeek()
}
function enterPhrase(id,ru,zh,parts=[ru],defs=[zh]){
 phrases[id]={ru,zh,parts:parts.map((r,i)=>({r,z:defs[i],k:r.toLowerCase().replace(/[.,!?«»]/g,'')+'_'+defs[i]}))}
}
for(const p of seasonPhrases)if(!phrases[p.id])enterPhrase(p.id,p.ru_full,p.zh_full,p.ru_parts,p.zh_parts)
function wordSet(){
 return new Set(s.entries.flatMap(([r])=>r.toLowerCase().match(/[а-яё]+/g)||[]))
}
function learnWeek(id){
 const p=phrases[id]
 if(!p)throw Error('Missing phrase '+id)
 if(!s.full[id]&&!s.entries.some(([ru])=>ru===p.ru))recordNote(p.ru,p.zh)
 s.full[id]=true
}
function weekRu(id){
 const row=elem(panel,'div','week-ru','')
 say(id,false,row)
 const listen=elem(row,'button','',icon('play'),()=>speakRu(W.text(id)))
 listen.setAttribute('aria-label','朗读俄语')
 return row
}
function finaleIds(){
 const got=[],f=W.f()
 if(W.bond('anna')>=5&&f.choice==='love')got.push(5)
 if(f.stall&&f.stallSuccess&&s.money>=6000)got.push(6)
 if(W.bond('cat')>=5&&s.w.gifts.length===3)got.push(7)
 if(W.words()>=100&&f.examPerfect)got.push(8)
 if(s.money>=15000)got.push(9)
 if(['anna','oleg','zoya','ivan'].every(id=>W.bond(id)>=2))got.push(10)
 if(f.jazz)got.push(11)
 return got.length?got:[12]
}
const W={
 scene(id,title,msg,who=''){
  s.w.title=title
  weekBackdrop(id)
  show(title,msg,null,true,who==='me'?traveler()+'-focus':who)
  if(id==='cafe'&&['3.order','3.receipt'].includes(s.w.node)){
   const index=(W.f().cafeOrders?.length||0)-Number(s.w.node==='3.receipt')
   storyPhoto(['cafe-paper','cafe-run','cafe-phone','cafe-gloves','cafe-rain'][index],{stage:true})
  }
  if(s.w.node==='3.pay')storyPhoto('cafe-cake',{stage:true,collect:true})
  if(s.w.node==='6.sold')rememberPhoto('stall-sold','anna')
 },
 go:weekGo, f:()=>s.w.flags, bond:id=>s.w.bonds[id], has:id=>s.w.bag.includes(id),
 titles:seasonTitles, endings:finaleIds, known:id=>!!known(id), text:id=>phrases[id].ru,
 ru:weekRu,line(ru,zh){
  const id='custom_'+Array.from(ru,c=>c.codePointAt(0).toString(16)).join('_')
  enterPhrase(id,ru,zh)
  return weekRu(id)
 },
 words:()=>wordSet().size,
 onLeave:fn=>weekLeaving.push(fn), exportArt:(type,id)=>typeof reportArt!=='undefined'?reportArt[artFile(type,id)]:undefined,
 gallery:weekGallery, restart(){
  popup('重新启程？','当前自动存档会被替换。手动存档、结局和成就会保留。')
  btn('从机场重新出发',reset,'',true,pop)
  btn('留下来',hidePop,'',false,pop)
 }
}
function earlyReport(id){
 if(!s.w)createWeek()
 s.w.minutes%=1440
 recordSeason([id])
 W.go('7.report',{flags:{ending:id},label:'结局 · '+W.titles[id]})
}
function earlyFlight(){
 popup('把回程机票改到今天？','使用已经买好的返程票，结束这趟旅行。可以先在菜单里手动存档。')
 btn('确认提前回国',()=>earlyReport(4),'生成本次旅程的周报',false,pop)
 btn('我再多待几天',hidePop,'',true,pop)
}
function weekGallery(reveal=false,back=closePanel){
 if(typeof reveal!=='boolean')reveal=false
 show('第一季 · '+seasonEnds.length+' / 12','点亮的封面可以放大。未解锁的结局可以查看线索。')
 elem(panel,'div','album-cover',assetTag('scenes','windowseat','')+'<div><small>七天　/　十二个结局</small><b>第一季 · 冬日周报</b></div>')
 endingLibrary(false,reveal)
 btn(reveal?'隐藏未解锁攻略提示':'查看未解锁攻略提示（含剧透）',()=>weekGallery(!reveal,back))
 btn(back===closePanel?'返回故事':'返回图鉴',back,'',true)
}
function examLock(){popup('手机留在家了','三站实战结束后，就能重新查看手记。')}
// These notes use this run's events, never another save's gallery.
function friendNote(id){
 const [name,pic]=friends[id],f=W.f(),d=s.d2||{}
 const lines={
  anna:[d.sugar?'一起喝完了一锅甜汤。':d.bread?'她问我是不是准备开家面包店。':d.milk&&d.salt&&d.apples?'第一次吃她做的罗宋汤，她给我看了咖啡馆的草图。':d.budget?'她把橱柜里的荞麦分给了我。':'',
    f.bread4&&'安娜说要从一小块面包开始练用筷子。',
    f.teaGuest==='anna'&&'停电那晚，我把最烫的那杯茶留给了她。',
    f.stall&&(f.stallSuccess?'我们卖出了最后一张明信片。':'菜单印好了。我们约好周三试营业。'),
    f.choice&&({love:W.bond('anna')>=5?'在麻雀山，我们约好了下一个冬天。':'她想先和我约好明天的晚饭。',partner:'两个碰杯的小人，旁边签着我们俩的名字。',leave:'我告诉她，下周可能要回国。'})[f.choice]],
  oleg:[s.sentBox?'第一晚，他从我家抱走了一只装着猫的箱子。':s.outcome===2?'第一晚，我敲了 41 室的门。':'',
    d.sharedTrip?'他在早市教我认盐。':s.invite&&d.marketVisited?'我到得太晚，只收到一张茶炊摊的照片。':s.invite&&s.day2End?'他给我留的座位，先让雪坐了。':'',
    d.marketReply&&(d.sharedTrip?'我说下次换我带路，他说小橘也要来。':d.marketVisited?'我谢过他的照片。他还没忘了提醒我讲价。':'还欠他一杯茶。'),
    f.teaGuest==='oleg'&&'他从钱包里翻出一张小橘小时候的照片。',
    f.d3Job==='feeder'&&'他的声音从喂猫器里冒出来时，小橘吓得钻进了纸箱。',
    s.day>=5&&(s.day>5||s.w.minutes>=1020)&&'他把鸡汤端到了门口。',f.visited&&'去他家还了汤碗，喝了一杯茶。'],
  zoya:[s.gift?'我把多买的车票递给了她。':s.remind?'末班车上，她答应提醒我下车。':'',
    d.jam&&'在市场再碰面，她送给我一罐草莓酱。',W.has('scarf')&&'帮她给孙女回了语音。出门时，我多了一条亲手织的围巾。',
    f.visited&&'她在手记上给我画了一张地图。'],
  ivan:[f.meterRead?'停电那晚，我替他报了水表读数。':f.meterPassed?'我举着手电，他自己抄了表。':'',
    f.catVisit&&'小橘一蹭裤腿，他就忘了板着脸。',
    f.chessWin?'烛光下，我赢了他一盘棋。':f.chessLesson?'他教我用皇后将死黑王。':'',
    s.day>=5&&(s.day>5||s.w.minutes>=1140)&&'听说我发烧，他把暖气阀拧到了头。'],
  cat:[s.pet&&'楼道里，我第一次摸到它的下巴。',
    s.w.gifts.length&&'它送来过'+s.w.gifts.map(k=>MoscowArt.items[k]).join('、')+'。',
    s.day>=5&&(s.day>5||s.w.minutes>=1320)&&'我发烧的时候，它守着我的脚。',
    f.teaGuest==='cat'&&'我给它铺好毯子，它偏挑了我的膝盖。',
    f.jazz&&'在地下酒吧，它居然比我先到。']
 }[id].filter(Boolean)
 if(f.helper5===id)lines.push(f.paidBy5===id?'在药店替我垫付了 240 ₽。':'在电话里帮我向药剂师解释。')
 if(f.thanked6===id)lines.push('病好以后，我亲手泡了杯热茶道谢。')
 popup(name+'　·　'+(id==='cat'?'信任':'好感')+' '+W.bond(id)+' / 5','')
 elem(pop,'div','friend-note',face(pic)+'<div>'+(lines.join('<br>')||'手记的这一页还是空的。')+'</div>')
 photoAlbum(pop,collectedPictures(),id)
 btn('合上这一页',hidePop,'',true,pop)
}
function weekBag(tab='friends'){
 if(!s.w)return
 if(W.f().examActive)return examLock()
 if(typeof tab!=='string')tab='friends'
 const photos=collectedPictures()
 show('旅行手记　·　第 0'+s.day+' 天')
 panel.classList.add('trip-book')
 const tabs=elem(panel,'div','ui-tabs','')
 for(const [key,label] of [['bag','随身'],['photos','纪念 · '+photos.length],['friends','好友']]){
  elem(tabs,'button',tab===key?'on':'',label,()=>weekBag(key)).setAttribute('aria-pressed',String(tab===key))
 }
 if(tab==='photos'){
  photoAlbum(panel,photos)
 }else if(tab==='friends'){
 para('点开头像，看看这几天一起做过的事。')
 const grid=elem(panel,'div','week-friends','')
 for(const [id,[name,pic]] of Object.entries(friends)){
  const n=W.bond(id)
  const b=elem(grid,'button','',face(pic)+'<small>'+name+'</small><span>'+'▮'.repeat(n)+'<i>'+'▮'.repeat(5-n)+'</i></span>',()=>friendNote(id))
  b.setAttribute('aria-label',name+'的手记 '+n+' / 5')
 }
 if(photos.length){
  elem(panel,'div','talkChoices','最近留下的照片')
  photoAlbum(panel,photos.slice(-2))
 }
 }else{
 elem(panel,'div','talkChoices','小橘的快递　'+s.w.gifts.length+' / 3')
 const pack=elem(panel,'div','parcel-book','')
 for(const [i,k] of keepsakes.entries()){
  const received=s.w.gifts.includes(k)
  const status=received?(W.has(k)?'点按查看':k==='coin'?'已经售出':'已还佐娅'):['星期日','星期一','星期三'][i]
  const el=elem(pack,received?'button':'div',received?'':'unseen',(received?item(k):'<b>?</b>')+'<strong>'+(received?MoscowArt.items[k]:'第 '+(i+1)+' 件')+'</strong><small>'+status+'</small>',received?()=>inspectItem(k):null)
  if(received)el.style.cursor='pointer'
 }
 elem(panel,'div','talkChoices','背包'+(W.has('troika')?'　·　卡内余额 '+W.f().balance+' ₽':''))
 itemTray(s.w.bag.filter(id=>!keepsakes.includes(id)))
 extraGroceries(panel)
 if(W.f().photos?.length)btn('翻开泽尼特相册',window.weekAlbum)
 if(!W.f().ending&&s.day<7&&s.food<100){
  for(const id of ['pancakes','bread','gingerbread','jam'])if(W.has(id))
   btn('吃掉'+MoscowArt.items[id],()=>W.go(s.w.node,{food:25,remove:[id],label:'吃掉'+MoscowArt.items[id]}),'饱腹 +'+Math.min(25,100-s.food))
 }
 }
 btn('回到故事',closePanel,'',true)
}
function weekMenu(){
 const f=W.f()
 show('第 0'+(s.day||1)+' 天 · '+s.w.title,$('save').textContent)
 btn('继续',closePanel,'',true)
 btn('手动存档 / 读档（3 槽位）',openSlots)
 if(!f.examActive){
  btn('背包与好友',weekBag,'小橘的快递 '+s.w.gifts.length+' / 3')
  btn('俄语手记　·　'+W.words()+' 词',book,s.day<7&&!f.ending?'查阅与练习':'查阅')
  if(f.photos?.length)btn('翻开泽尼特相册',window.weekAlbum)
  btn('本周收支与足迹',ledger)
  btn('第一季结局　·　'+seasonEnds.length+' / 12',weekGallery)
  btn('首夜图鉴与成就徽章',openGallery)
 }
 btn(muted?'开启声音与朗读':'关闭声音与朗读',()=>{
  muted=!muted;chooseAmbience(ambienceId);window.Sound?.syncMute()
  if(muted)window.speechSynthesis?.cancel()
  weekMenu()
 })
 if(s.day>=2&&s.day<=6&&!f.ending)btn('去机场提前回国',earlyFlight,'结束本周')
 btn('重新开始',W.restart)
}
function weekPractice(){
 if(W.f().examActive||s.day>=7||W.f().ending)return examLock()
 const pool=seasonPhrases.filter(p=>p.day<=s.day)
 const remaining=pool.filter(p=>!W.known(p.id))
 if(!remaining.length){
  show('练习册 · 全部学会','目前出现过的句子都记下了。')
  btn('返回',closePanel,'',true)
  return
 }
 // Prefer cards that introduce new words, with distractors from the same day.
 const words=wordSet()
 const gain=p=>new Set((W.text(p.id).toLowerCase().match(/[а-яё]+/g)||[]).filter(w=>!words.has(w))).size
 const q=remaining.sort((a,b)=>gain(b)-gain(a))[0],answer=phrases[q.id]
 const choices=[answer.zh]
 const candidates=pool.filter(x=>x.day===q.day)
 while(candidates.length){
  const [p]=candidates.splice(Math.floor(Math.random()*candidates.length),1)
  const z=phrases[p.id].zh
  if(!choices.includes(z))choices.push(z)
  if(choices.length===3)break
 }
 show('俄语练习 · '+W.words()+' / 100 词','听录音或读俄语，答对会把整句写进手记。')
 elem(panel,'button','week-listen',icon('play')+' '+answer.ru,()=>speakRu(answer.ru))
 const position=Math.floor(Math.random()*choices.length)
 choices.splice(position,0,choices.shift())
 for(const z of choices){
  const b=btn(z,()=>{
   if(z!==answer.zh){rememberMistake(answer);sfxCard(false);b.querySelector('span').textContent='再想想 · '+z;return}
   learnWeek(q.id);sfxCard(true);sync()
   show('已记入手记 · '+W.words()+' 词',answer.ru+'\n'+z)
   btn('再来一句',weekPractice,'',W.words()<100)
   btn('回到故事',closePanel,'',W.words()>=100)
  })
 }
 btn('收好练习册',closePanel)
}

// A read-only collection after the credits. Browsing never changes the score.
function reviewSeason(day){
 if(s.day!==7||!W.f().ending)return
 if(!day){
  show('全季俄语回顾 · 120 句','点选一天，重听旅途中的对白。复习不改变周报成绩。')
  for(let i=1;i<=7;i++){
   const size=seasonPhrases.filter(p=>p.day===i).length
   btn('0'+i+'　'+chapters[i][1]+'　·　'+size+' 句',()=>reviewSeason(i))
  }
  btn('回到周报',closePanel,'',true)
  return
 }
 show('第 0'+day+' 天 · '+chapters[day][1],'点俄语正常朗读，点右侧按钮慢放。')
 btn('选其他日期',()=>reviewSeason())
 for(const {id,ru_full:ru,zh_full:zh} of seasonPhrases.filter(p=>p.day===day)){
  const row=elem(panel,'div','week-ru','')
  const line=elem(row,'button','receipt week-entry','<b lang="ru">'+ru+'</b><br>'+zh,()=>speakRu(ru))
  line.lang='zh-CN'
  elem(row,'button','slow','0.7×',()=>speakRu(ru,.68)).setAttribute('aria-label','慢速朗读 '+id)
 }
 btn('回到周报',closePanel,'',true)
}
