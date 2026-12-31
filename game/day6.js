// Wednesday. The stall and the interpreting job each take one of two shifts.
;(()=>{
 const f=()=>W.f()
 const codeReady=()=>W.has('ticket')&&s.w.gifts.includes('coin')&&(s.w.gifts.includes('yarn')||W.has('camera'))
 const pitch=[
  ['安娜把印好的明信片夹到棚沿。“昨天又画了一张。瞧，小橘睡醒了。”第一拨客人正往地铁走，怎么招呼他们？','d6_popup_open',['d6_partner','d6_popup_open','d6_sold_out'],'Мы открылись 是“我们开业了”。'],
  ['架上只剩小橘了。一位女士问：“这是什么香味？”请她尝尝招牌特饮。','d6_try_latte',['d6_try_latte','d6_cheers','d6_leave_soon'],'桂花拿铁里有 латте 这个词。'],
  ['客人指着最后一张小橘明信片，掏出零钱。交给他时，怎么跟安娜说“全卖光了”？','d6_sold_out',['d6_stay','d6_popup_open','d6_sold_out'],'Всё 是“全部”，раскупили 表示“买光了”。']
 ]
 const meeting=[
  ['去会展中心的路上，一位客人停在售票窗前。他想新办一张三套车卡。','d2_troika',['d2_topup','d2_troika','d1_hello'],'卡是 карта，充值是 пополнить。'],
  ['展台前，三位客人托我拍了张合照。戴眼镜的那位指指咖啡柜台。“帮我们点两杯，其中一杯不加糖。”','d7_two_coffee',['d3_hot_coffee','d2_milk','d7_two_coffee'],'一杯还是两杯？注意开头的数字。'],
  ['自助餐台上，两只小罐长得一模一样。替客人找出标签上的“盐”。','d2_salt',['d2_salt','d2_sugar','d2_apples'],'сахар 是糖，соль 才是盐。']
 ]
 // The two jar labels follow the cover crop on tall phones. They use the
 // original preview/confirm buttons, so a tap never bypasses first-try scoring.
 function labelJars(){
  const layer=elem($('world'),'div','wed-jars','')
  const art=elem(layer,'div','','')
  for(const id of ['d2_sugar','d2_salt']){
   const label=elem(art,'button','',W.text(id),()=>panel.querySelector('[data-choice="'+id+'"]').click())
   label.lang='ru'
   label.setAttribute('aria-label','查看调味罐 · '+W.text(id))
  }
  W.onLeave(()=>layer.remove())
 }
 function work(stall){
  const questions=stall?pitch:meeting, n=f().shiftStep
  const [msg,answer,choices,hint]=questions[n]
  const place=stall?(n===0?'stall':'stall-last'):['metro','expo','buffet'][n]
  const prompt=!stall&&n===2&&s.d2?.sugar?'想起那锅甜汤，我又仔细看了一眼。'+msg:msg
  W.scene(place,stall?'街角试营业':'会展随行 · '+['售票窗','咖啡柜台','食品区'][n],prompt,stall?'anna-smile':'me')
  if(stall)panel.classList.add('wed-pitch')
  else if(n===1)storyPhoto('expo-guests',{stage:true})
  else if(n===2){
   panel.classList.add('wed-food')
   labelJars()
  }
  const strip=elem(panel,'div','wed-strip','')
  for(let k=0;k<3;k++)elem(strip,'div',k<=n?'lit':'', (k<n?'✓ ':'')+(stall?['揽客','试饮','收摊']:['车站','饮品','餐桌'])[k])
  const help=elem(panel,'div','wed-help',stall?'挑一句俄语，替安娜招呼客人。':n===2?'点罐子或选下方标签。首次答对多得 500 ₽。':'选出客人要说的话。首次答对每题多得 500 ₽。')
  if(f().missed6.includes(n)){help.textContent=hint;help.classList.add('miss')}
  for(const id of choices)line(id,()=>{
   speakRu(W.text(id))
   if(answer!==id){
    rememberMistake(phrases[answer])
    help.textContent=hint
    help.classList.add('miss')
    if(!f().missed6.includes(n)){
     f().missed6.push(n)
     s.w.mishaps.push(stall?'试营业忙晕了，安娜在摊布底下给我递小抄。':'头一次做随行翻译，客人先替我翻了一遍。')
     save()
    }
    return
   }
   W.go(n===2?(stall?'6.sold':'6.envelope'):s.w.node,{mins:35,learned:[answer],flags:{shiftStep:n+1}})
  })
 }
 function shift(node){
  W.go(node,{at:f().shifts?'14:30':'11:00',flags:{shiftStep:0,missed6:[]}})
 }
 const done=()=>({shifts:(f().shifts||0)+1})
 const wage=()=>3500-500*f().missed6.length
 function hill(label,{flags,...changes}){
  W.go('6.hill',{label,at:'19:30',...changes,flags:{...flags,ride6:label}})
 }
 function answer(choice,ru){
  speakRu(W.text(ru))
  W.go('6.promise',{label:'在麻雀山回答了安娜',at:'20:30',flags:{choice},learned:[ru,'d6_next_winter'],bonds:choice==='leave'?{}:{anna:1}})
 }
 function compareTicket(){
  popup('一张被咬过的票','铜牌和圆戳上，萨克斯的喇叭口都朝左。靠近灯光，手写的字也看清了。')
  const row=elem(pop,'div','wed-match','')
  storyPhoto('door-sax',{parent:row,caption:'门上的铜牌'})
  storyPhoto('ticket-back',{parent:row,caption:'票背的圆戳'})
  elem(pop,'div','wed-code','<b lang="ru">Подвал 17</b>　·　地下室 17')
  btn('记住了',hidePop,'',true,pop)
 }
 Object.assign(weekScenes,{
  '6.start'(){
   const yesterday=f().paidBy5?'昨天帮我垫钱的'+(f().paidBy5==='anna'?'安娜':'奥列格')+'发来一只茶杯的表情。我还欠人家一杯茶。':W.has('scarf')?'佐娅的围巾搭在椅背上，摸起来还是热的。':'隔壁的汤碗已经洗好了，等着还给奥列格。'
   W.scene('entry','一张卷了边的纸','雪停了，头也不疼了。'+yesterday+'\n低头一看，小橘正坐在我的鞋上，嘴里露出半截硬纸。','cat-stare')
   storyPhoto('ticket-cat',{stage:true})
   btn('挠挠小橘的下巴',()=>W.go('6.gift',{label:'和小橘打招呼',bonds:{cat:1},mins:5}),'5 分钟',true)
   btn('伸出手，等它自己过来',()=>W.go('6.gift',{mins:5}))
  },
  '6.gift'(){
   const trust=W.bond('cat')
   if(trust<3){
    const tries=f().brushed6||0
    W.scene('entry','一只谨慎的猫',tries===0?'它看了看我的手，低头把硬纸往门垫底下塞了塞。':tries===1?'梳子刚碰到后颈，它就仰起了下巴。一只爪子还牢牢按着门垫。':'小橘翻了个身，把另一边也送到了梳子底下。票角从门垫下露了出来。',tries?'cat-purr':'cat-stare')
    btn('留下来给它梳毛',()=>W.go('6.gift',{mins:10,bonds:{cat:1},flags:{brushed6:tries+1},label:'给小橘梳毛'}),'花 10 分钟耐心陪它',true)
    btn('让它看家，收拾东西出门',()=>W.go('6.plan'))
    return
   }
   const oldMark=s.w.gifts.includes('coin')?'票沿那两个小洞，跟纪念币上的牙印一样。':'票沿上有两个小牙印。'
   W.scene('entry',s.w.gifts.length===2?'小橘的第三次投递':'一张旧入场券',(f().brushed6?'小橘终于挪开爪子。':'小橘松了口。')+oldMark+'我捋平卷角，摸到背面一小块凹下去的圆戳。','cat-purr')
   storyPhoto('ticket-front',{stage:true})
   let back=false
   const flip=btn('翻到背面，看清圆戳',()=>{
    back=!back
    storyPhoto(back?'ticket-back':'ticket-front',{stage:true})
    flip.querySelector('span').textContent=back?'翻回正面，看金色的图案':'翻到背面，看清圆戳'
    clue.hidden=!back
   })
   const clue=W.ru('d6_ticket_bar')
   clue.hidden=true
   btn('把入场券夹进手记',()=>{
    W.go('6.plan',{label:'收下小橘的爵士入场券',add:['ticket'],learned:['d6_ticket_bar'],bonds:{cat:1}})
    rememberPhoto('ticket-back','cat')
   },'收好票根，随时可以翻看',true)
  },
  '6.plan'(){
   const left=2-(f().shifts||0)
   const plan=!f().shifts&&f().thanked6?'我把洗好的茶杯扣在架子上，抖开桌上的日程表。安娜在傍晚那一栏画了一颗星。':!f().shifts?'安娜在窗玻璃上画了个太阳。“今晚带你去个地方。”'+(f().stall?'门边的纸箱装满了我们印的明信片，手机里还躺着一则临时翻译招募。':'手机弹出一则临时翻译的招募消息。'):left?'还来得及做一件事。安娜给我发来一张手绘地图，终点画了一颗星。':'窗户映出屋里的灯。安娜灌满一壶红茶，把两个纸杯叠起来塞进我大衣的口袋。'
   W.scene(left?'kitchen':'windowseat','雪后的星期三',plan,'anna-smile')
   elem(panel,'div','wed-strip','<div class="'+(left===2?'lit':'')+'">11:00</div><div class="'+(left===1?'lit':'')+'">14:30</div><div class="'+(!left?'lit':'')+'">18:00</div>')
   if(f().helper5&&!f().thanked6){
    const helper=f().helper5,name=helper==='anna'?'安娜':'奥列格'
    btn(item('tea')+'给'+name+'泡杯热茶',()=>W.go('6.thanks',{label:'给'+name+'泡茶道谢',mins:5,bonds:{[helper]:1},flags:{thanked6:helper}}),'谢谢昨天的帮忙 · 5 分钟，不占时段')
   }
   if(left){
    if(f().stall&&!f().stallSuccess)btn(item('postcard')+'去博物馆街出摊',()=>shift('6.pitch'),'两人的第一次试营业',true)
    if(!f().interpreted)btn('接下会展翻译',()=>shift('6.work'),'三句随行俄语 · 临时兼职',!f().stall||f().stallSuccess)
    if(!f().visited)btn(item('tea')+'去 41 室喝茶',()=>shift('6.friends'),W.bond('zoya')?'奥列格说佐娅也在':'还汤碗，认识隔壁的客人')
   }
   btn('复习俄语手记',weekPractice,W.words()+' / 100 词 · 练习不占时段')
   btn('出门看夜景',()=>W.go('6.ride',{label:'和安娜出门',at:'18:00',food:20}),'吃过晚饭 · 结束白天行程',!left)
  },
  '6.thanks'(){
   const anna=f().thanked6==='anna', paidNote=f().paidBy5===f().thanked6?'\n\n我刚提起那 240 ₽ 药钱，'+(anna?'她':'他')+'就笑着摇摇头。“这杯热茶就当两清啦。”':''
   W.scene(anna?'kitchen':'hall','昨天的那份人情',(anna?'安娜接过热茶，先用手背试了试我的额头。“不烫了。”她这才放心喝茶。':'奥列格伸手来接，小橘抢先探出了脑袋。“没有你的份。昨天的电话里，你一句忙也没帮上。”')+paidNote,anna?'anna-smile':'oleg-smile')
   W.ru('d4_thanks')
   btn('收好茶罐，继续今天的安排',()=>W.go('6.plan',{learned:['d4_thanks']}),'',true)
  },
  '6.pitch'(){work(true)},
  '6.work'(){work(false)},
  '6.sold'(){
   W.scene('stall-sold','最后一杯桂花拿铁','安娜把空纸杯叠成一座塔，拍了张照。“以后有了自己的店，我就把这张挂墙上。”\n她把钱数成两摞。我的这一摞有 <b>3,000 ₽</b>。','anna-laugh')
   W.ru('d6_sold_out')
   btn('收好分红',()=>W.go('6.plan',{label:'插画摊试营业分红',money:3000,flags:{...done(),stallSuccess:true},bonds:{anna:1},cold:12,mins:45}),'收进钱包 · +3,000 ₽',true)
  },
  '6.envelope'(){
   W.scene('expo','会展中心的信封','大巴开走了。信封里除了报酬，还有我在展台前拍的那张照片。三个人都签了名，最右边还画了一颗心。',traveler()+'-happy')
   storyPhoto('expo-photo',{stage:true})
   const total=wage(),right=3-f().missed6.length
   elem(panel,'div','wed-slip','<b>随行翻译　/　结算单</b><span>基础报酬</span><span>2000 ₽</span><span>首次答对 '+right+' 题 × 500 ₽</span><span>+'+right*500+' ₽</span><strong>合计　'+total+' ₽</strong>')
   btn('收好信封',()=>{
    W.go('6.plan',{label:'会展随行翻译',money:total,flags:{...done(),interpreted:true},mins:45,food:-10})
    rememberPhoto('expo-photo')
   },'收入 +'+total+' ₽ · 把合影夹进手记',true)
  },
  '6.friends'(){
   const hello=W.has('scarf')?'看我还戴着那条围巾，佐娅满意地把线头塞了回去。':
    s.d2?.jam?'佐娅朝桌上的果酱罐眨眨眼。“尝尝，和早市那罐是一锅熬的。”':
    s.gift?'“这回我请客。”佐娅指了指茶壶，“还你那张车票。”':
    s.remind?'佐娅拍拍身边的椅子。“这回坐稳啦，不用担心错过站。”':
    s.mode==='bus'?'奥列格介绍我认识佐娅。原来，她就是末班车上戴花头巾的奶奶。':'奥列格介绍我认识老邻居佐娅。她拉我坐下，给我倒了杯热茶。'
   const back=f().d3Job==='feeder'?'窗边那台喂猫器还在。奥列格拍拍纸箱。“这个也没舍得扔。”':f().teaGuest==='oleg'?'桌上那只红茶杯，正是小橘小时候睡过的那只。':'奥列格给我挪了把椅子。'
   W.scene('room41','41 室的地址簿','我把洗好的汤碗还给奥列格。'+back+hello+'\n佐娅在我的手记上画了条从地铁站到她家的路。“走丢了就打给我。”','zoya-smile')
   storyPhoto('book41',{stage:true})
   W.line('До встречи!','回头见！')
   btn('把我的号码也写给他们',()=>{
    W.go('6.plan',{label:'和邻居们交换号码',mins:150,bonds:{oleg:2,zoya:2},flags:{...done(),visited:true},food:25})
    rememberPhoto('book41','zoya')
   },'喝完热茶，带上奶奶画的路线',true)
  },
  '6.ride'(){
   const old=s.mode==='taxi',price=old?900:1800
   W.scene('courtyard','去麻雀山',old?'一辆熟悉的出租车摇下窗。维克托看见我，指了指副驾驶。“这次没带大箱子？”':'雪堆旁停着一辆出租车。安娜指指地铁口，说走过去也不远。',old?'viktor':'anna-smile')
   if(old)W.ru('d6_viktor_hi')
   const card=W.has('troika')&&f().balance>=57, cost=card?0:150
   btn('一起坐地铁',s.money>=cost?()=>hill('乘地铁上山',{cold:10,money:-cost,flags:{balance:f().balance-(card?57:0)}}):null,card?'三套车卡 −57 ₽':'单程票 150 ₽',true)
   btn(old?'再搭一次维克托的车':'打车上山',s.money>=price?()=>hill('打车上山',{money:-price,learned:old?['d6_viktor_hi']:[]}):null,(old?'老熟人半价 · ':'')+price+' ₽')
   if(!card&&s.money<150)btn('让安娜先替我买票',()=>hill('安娜请我坐地铁',{cold:10}),'她已经把两张票都买好了',true)
  },
  '6.hill'(){
   const approach=f().ride6==='打车上山'?(s.mode==='taxi'?'维克托摇下车窗喊：“别忘了看夜景！上次你光顾着看门牌了。”':'车停在山脚。安娜指着雪地里的两行脚印，拉我往上走。'):'列车开过莫斯科河，车窗里的灯火抖成一片。出站后，我们沿着河边的小路往上走。'
   W.scene('sparrow','灯火亮起来了',approach+'\n莫斯科大学的尖顶，终于从树梢上露了出来。','anna-smile')
   W.ru('d6_night_view')
   btn('走到观景台',()=>W.go('6.choice',{at:'20:00',label:'在观景台喝热茶',learned:['d6_night_view']}),'安娜有话想说',true)
  },
  '6.choice'(){
   const warm=f().stallSuccess?'“今天小橘的明信片卖得最好。”她拿纸杯碰了碰我的杯沿，忽然换成了中文。':s.d2?.sugar?'安娜在杯盖上画了个糖罐，打了个大叉。她深吸一口气，用中文慢慢地问我。':f().teaGuest==='anna'?'安娜把最热的那杯塞到我手里。“停电那天你也是这样。”接下来，她换成了中文。':'安娜把热茶倒进两个纸杯。她捧着杯子练了两遍，第三遍终于让我听清了。'
   W.scene('sparrow','她换成了中文',warm+'\n\n<b>“明年冬天……也一起吃罗宋汤吗？”</b>','anna-blush')
   btn('握住她的手',()=>answer('love','d6_stay'),W.text('d6_stay'),true)
   btn('碰个杯，咱们是最佳拍档',()=>answer('partner','d6_partner'),W.text('d6_partner'))
   btn('告诉她，下周可能要回国',()=>answer('leave','d6_leave_soon'),W.text('d6_leave_soon'))
  },
  '6.promise'(){
   const c=f().choice
   const together=W.bond('anna')>=5
   const response={love:together?'她把另一只手也伸了过来。“那好。下次换我去买盐。”':'她轻轻回握了一下。“先从明天开始吧。一顿饭，一顿饭地来。”',partner:'纸杯碰在一起。她拿笔画了两个歪歪扭扭的小人，郑重地签上我们俩的名字。',leave:'安娜点点头。过了一会儿，她说，汤的配方一会儿发你，记得回个消息。'}
   W.scene('sparrow','回音',response[c],c==='love'&&together?'anna-blush':'anna-smile')
   storyPhoto('hill-'+(c==='love'&&!together?'shy':c),{stage:true,collect:true,friend:'anna'})
   W.ru({love:'d6_stay',partner:'d6_partner',leave:'d6_leave_soon'}[c])
   btn('送安娜下山',()=>W.go('6.door',{at:'22:00',label:'走回博物馆街',cold:8}),'',true)
  },
  '6.door'(){
   const ready=codeReady()
   const trail=s.w.gifts.includes('yarn')?'栏杆上缠了一截红毛线，和佐娅那团一个颜色。':'我举起泽尼特，调了调焦距。脚印一路通向台阶下的小门。'
   const missed=W.has('ticket')?'我把旧票翻了两遍，始终没找到对应的门牌。下次得多留意小橘带回来的东西。':'街边的店铺已经关了。四楼，安娜把客厅的灯打开了。'
   W.scene(ready?'cellar':'courtyard',ready?'街角的猫脚印':'回到博物馆街',ready?'送安娜回了家，我在街角看见一串猫脚印。'+trail+'\n门上的铜牌，和票背的圆戳一模一样。':missed,'me')
   if(ready)storyPhoto('door-sax',{stage:true})
   if(ready)btn(item('ticket')+'沿着旧票找过去',()=>W.go('6.pass',{at:'22:15'}),'铁门后面传来一阵杯子轻碰的声音',true)
   btn('回 42 室休息',()=>W.go('6.night',{at:'23:00',label:'回家收拾书包'}),'今晚到这里',!ready)
  },
  '6.pass'(){
   if(!codeReady())return W.go('6.door')
   W.scene('cellar','暗门上的铜猫眼','铜盖轻轻一响。门后有人低声问：“Пароль?”\n我摸到口袋里那张卷了边的旧票。','me')
   panel.classList.add('wed-pass')
   storyPhoto('door-sax',{stage:true})
   const note=elem(panel,'div','wed-help','门后的人正等着我报暗号。')
   btn(item('ticket')+'捋平票根，看一眼背面',compareTicket)
   for(const word of ['Подъезд 42','Подвал 17','Подвал 71'])btn(word,()=>{
    speakRu(word)
    if(word!=='Подвал 17'){note.textContent=word==='Подъезд 42'?'这句说的是公寓入口。试试票上的“地下室”。':'对方轻声说：“末班车的号码，别倒着念。”';return}
    W.go('6.jazz',{label:'推开地下酒吧的门',at:'22:30',flags:{jazz:true},learned:['d6_jazz_pass']})
   })
   btn('暂时放弃，回到街角',()=>W.go('6.door'))
  },
  '6.jazz'(){
   W.scene('jazz','Подвал 17','暖光落在一把旧萨克斯上。吧台最高的凳子上，坐着一只橘猫。\n它抬起一只爪子。看来我才是最后一个到的。','cat-purr')
   W.ru('d6_jazz_pass')
   btn('敬莫斯科，也敬新朋友',()=>{speakRu(W.text('d6_cheers'));W.go('6.night',{label:'和小橘一起回家',at:'23:00',learned:['d6_cheers']})},W.text('d6_cheers'),true)
  },
  '6.night'(){
   const note=f().choice==='leave'?'安娜答应发来的配方到了。最后一行写着“临走前，自己买一回菜吧”。':f().choice==='partner'?'安娜把画着两个小人的纸杯摆在桌上。“搭档，明天的采购靠你了。”':'厨房还亮着。安娜在明天的清单旁边，认真地画了一碗汤。'
   W.scene('windowseat','最后一晚的作业',(f().jazz?'把小橘送回 41 室，我踮着脚回到厨房。':'')+note+'\n纸角的翻译器被打了个大叉。“明天，试试靠自己？”',traveler()+'-happy')
   btn('再练几句俄语',weekPractice,'已记 '+W.words()+' 词 · 明早出门前的最后机会')
   btn('进入第 07 天（星期四）',()=>weekNext(7),'无翻译器挑战 · 莫斯科生存周报',true)
  }
 })
})()
