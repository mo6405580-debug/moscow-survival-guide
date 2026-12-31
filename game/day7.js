;(() => {
  const two = n => String(n).padStart(2,'0')
  const playerFace = emotion => traveler()+'-'+emotion
  const nextWinter = () => W.f().choice==='love' && W.bond('anna')>=5
  const questions = [
    {
      scene:'metro', title:'地铁售票窗', icon:'troika',
      task:'窗口的喇叭响了。给安娜的旧卡充 200 卢布，该怎么开口？',
      groups:[['Два билета, пожалуйста.','Пополните «Тройку» на двести рублей.','Карту «Тройка», пожалуйста.']],
      answer:[1], learn:['d2_topup'], submit:'把卡递进窗口',
      fix:'Пополните «Тройку» на двести рублей.', zh:'请给三套车卡充两百卢布。'
    },
    {
      scene:'cafe', title:'拐角咖啡馆', icon:'tea',
      task:'把两张咖啡券递给店员。两杯咖啡，其中一杯不要糖。把两段话拼成一句。',
      groups:[['Два кофе,','Один кофе,','Два чая,'],['оба без сахара.','оба с сахаром.','один без сахара.']],
      answer:[0,2], learn:['d7_two_coffee'], submit:'说出这句',
      fix:'Два кофе, один без сахара.', zh:'两杯咖啡，其中一杯不要糖。'
    },
    {
      scene:'grocery', title:'熟悉的调味架', icon:'list',
      task:'购物券换三样东西。把牛奶、盐和苹果放进篮子，再点一次可以放回去。',
      groups:[['Хлеб','Молоко','Сахар','Яблоки','Чай','Соль']],
      answer:[1,3,5], learn:['d2_milk','d2_salt','d2_apples'], submit:'把三样东西放上收银台',
      fix:'Молоко, соль, яблоки.', zh:'牛奶、盐、苹果。'
    }
  ]
  const shelf = ['bread','milk','sugar','apples','tea','salt']
  const singular = ['без сахара.','с сахаром.','с молоком.']

  function responseFor(i,picks,ok){
    const f=W.f()
    if(i===0){
      if(!ok) return picks[0]===0 ?
        '我张口就要两张票。售票员把卡从窗口推回来一点。我指着旧卡，重说了一次。' :
        '差点给安娜办了张新卡。售票员把两张卡摆在一起，问我是不是在集邮。'
      return s.d2?.troika ? '上回在这个窗口办卡。今天收据都拿到手了，才想起自己连柜台上的字都没看。' :
        '小票吐了出来。上面写着「+200 ₽」。我把它夹进卡套，给身后的人让开位置。'
    }
    if(i===1){
      if(picks[0]===1)return '两张兑换券，我却只要了一杯咖啡。咖啡师捏起多出来的那张，等我把第二杯说完。'
      if(picks[0]===2)return '我在咖啡馆点了两杯茶。咖啡师瞄了眼咖啡券，笑着指了指磨豆机。我赶紧改口。'
      if(!ok)return (picks[1]===0?'两杯都被我说成了无糖。':'两杯都被我说成了加糖。')+'我把一块方糖推到两个杯子中间。咖啡师点点头。'
      return f.d3Job==='cafe' ? '“这回轮到你点单了。”店长在两个杯套上各画了一只猫，有糖那只笑得特别开心。' :
        '咖啡师在一个杯套上画了只猫，另一个画了块划掉的方糖。这一回，我连手势都没比。'
    }
    if(!ok){
      const extra=picks.filter(i=>!questions[2].answer.includes(i)).map(i=>MoscowArt.items[shelf[i]])
      return '篮子里多了'+extra.join('、')+'。收银员对照清单帮我换好，顺手把两包白色调料分得老远。'
    }
    if(s.d2?.sugar)return '我把盐袋翻过来又看了一眼。这次把 Соль 拍在收银台上，才敢松口气。今晚的汤终于不用当甜品了。'
    if(s.d2?.bread)return '面包架旁边，我深吸一口气。很好，今天只带走了香味。'
    return '收银员把袋子递过来。我隔着纸摸到盐袋的棱角，连看都没看第二眼。'
  }

  function exam(index) {
    const q=questions[index], basket=index===2
    W.scene(q.scene,q.title,q.task,basket?'clerk':'me')
    const draft=W.f().examDraft
    const chosen=draft?.index===index ? draft.picks.slice() : [], rows=[]
    const words=(r,i)=>index===1 && r===1 && chosen[0]===1 ? singular[i] : q.groups[r][i]
    const spoken=()=>basket ? chosen.map(i=>words(0,i)).join(', ') :
      q.groups.map((_,r)=>words(r,chosen[r])||'…').join(' ')
    const route=elem(panel,'div','d7-route','')
    questions.forEach((q,k)=>elem(route,'span',k===index?'here':'',
      item(q.icon)+(k<index?'✓ ':'')+['充值','点单','采购'][k]))
    const preview=elem(panel,'div','d7-preview','')
    const text=elem(preview,'div','','')
    text.lang='ru'
    text.setAttribute('aria-live','polite')
    const listen=elem(preview,'button','',icon('play'),()=>speakRu(spoken(),.85))
    listen.setAttribute('aria-label','听听我的选择')
    listen.hidden=muted
    W.onLeave(()=>window.speechSynthesis?.cancel())
    for(const [r,options] of q.groups.entries()){
      const row=elem(panel,'div','d7-answers d7-answers-'+index,'')
      rows.push(row)
      options.forEach((label,i)=>{
        const choice=elem(row,'button','',label,()=>{
          if(basket){
            const slot=chosen.indexOf(i)
            if(slot!==-1)chosen.splice(slot,1)
            else if(chosen.length<3)chosen.push(i)
          }else{
            if(index===1&&r===0&&((chosen[0]===1)!==(i===1)))chosen[1]=null
            chosen[r]=i
          }
          W.f().examDraft={index,picks:chosen.slice()}
          save()
          update()
        })
        choice.lang='ru'
      })
    }
    const submit=elem(panel,'button','d7-submit',q.submit,()=>{
      const ok=q.answer.every((a,i)=>basket?chosen.includes(a):chosen[i]===a)
      const note=responseFor(index,chosen,ok)
      const examined=[...(W.f().examMarks||[]),ok]
      if(!ok)rememberMistake({ru:q.fix,zh:q.zh})
      const score=examined.filter(Boolean).length
      W.go('7.feedback',{
        at:['09:40','10:30','11:30'][index],label:q.title+(ok?' · 独立完成':' · 有人帮忙'),
        flags:{examMarks:examined,examScore:score,examActive:!basket,examDraft:null,
          examPerfect:score===3,examNote:note,examText:spoken()},
        ...(ok ? {learned:q.learn} : {mishap:note.split('。')[0]+'。'})
      })
      sfxCard(ok)
    })
    function update(){
      rows.forEach((row,r)=>[...row.children].forEach((b,i)=>{
        const picked=basket?chosen.includes(i):chosen[r]===i
        b.textContent=words(r,i)
        b.setAttribute('aria-pressed',String(picked))
        b.disabled=basket&&!picked&&chosen.length===3
      }))
      const ready=basket?chosen.length===3:q.groups.every((_,r)=>chosen[r]!=null)
      submit.disabled=!ready
      listen.disabled=!chosen.some(v=>v!=null)
      if(basket)submit.textContent=ready?q.submit:'选满三样　'+chosen.length+'/3'
      text.textContent=chosen.length?spoken():['Тройка　·　100 ₽ + 100 ₽','… ,　… .','—　 /　 —　 /　 —'][index]
    }
    update()
  }

  function feedback(){
    const f=W.f(), n=f.examMarks.length, q=questions[n-1], ok=f.examMarks[n-1]
    W.scene(q.scene,ok?['充值成功','两杯，刚刚好','一样也没落下'][n-1]:'换个说法',f.examNote,
      ok?playerFace('happy'):n===3?'clerk':'me')
    const slip=elem(panel,'div','d7-slip','')
    elem(slip,'div','d7-slip-line','<b>'+['КАССА','КОФЕ','ПРОДУКТЫ'][n-1]+'</b><span>'+time()+'　·　'+n+'/3</span>')
    if(!ok&&f.examText){
      elem(slip,'div','d7-correction','').textContent=f.examText
    }
    if(n===3){
      const shelf=elem(slip,'div','d7-goods','')
      for(const id of ['milk','salt','apples'])elem(shelf,'span','',item(id))
    }
    const sample=elem(slip,'button','d7-example','<b lang="ru">'+q.fix+'</b><span>'+q.zh+'</span>'+(muted?'':icon('play')),()=>speakRu(q.fix))
    sample.setAttribute('aria-label','朗读 '+q.fix)
    if(n<3){
      btn(n===1?'去咖啡馆':'拿购物券去超市',()=>W.go('7.test'+n),'下一站 · '+questions[n].title,true)
    }else{
      para('<strong>独立完成 '+f.examScore+' / 3</strong>　'+(f.examPerfect ?
        '第一夜还像天书一样的西里尔字母，现在全都在向你微笑。':'有几句话得比划第二次。可手机还在家里，三件事都办成了。'))
      btn('回 42 室做晚餐',()=>W.go('7.supper',{label:'带着食材回家',at:'19:00',food:40,learned:f.examPerfect?['d7_no_problem']:[]}), '翻译器与手记已恢复',true)
    }
  }

  function notes(){
    const f=W.f(), d=s.d2||{}
    const replies={
      love:nextWinter()?'下个冬天的第一锅汤，我来买盐。你负责把手给我。':'明天的饭也一起吃吧。慢慢来，一顿一顿地来。',
      partner:f.stallSuccess?'那张纸杯塔的照片，开店以后挂在你那边。':'纸杯上的两个小人，一个是我，一个是我的最佳拍档。',
      leave:'配方发过去了。到家先回消息，再做汤。'
    }
    const list=[
      ['安娜',nextWinter()?'anna-blush':'anna-smile',replies[f.choice]||'下回换我夹豌豆，你负责看着猫。'],
      ['奥列格','oleg-smile',f.d3Job==='feeder'?'喂猫器会说我的话了。猫倒好，只听你的。':
        f.helper5==='oleg'?'电话不用只在药店打。想喝鸡汤了也能打。':
        d.sharedTrip?'下个周六，还是九点在楼下碰头。上回那个摊主认得你了。':
        s.response==='not'?'你说没看见猫那天，纸箱可不这么说。':f.visited?'碗收到了，下次带你去喝我家乡的汤。':
        f.sharedSoup5?'下次多煮一锅。上回咱俩都没喝够。':'下次我来敲两下门，记得带着汤碗出来。'],
      ['伊万','ivan-smile',f.chessWin?'我把棋盘摆回去了。上回那步棋，明晚让我再试试。':
        f.chessLesson?'皇后那步还记得吗？下次停电考你。':
        f.catVisit?'下次查表，让那只橘色的来接待我。':f.meterRead?'2047，这回我写在本子上了。':
        f.ivanTea5?'你们家的茶够浓。下回去查表，我带方糖。':'暖气片还响就来敲门。我听得见。'],
      ['小橘','cat-purr',f.jazz?'（票根上多了一枚小小的梅花爪印。）':
        f.d3Job==='feeder'?'（小橘把喂猫器的说明书叼进了纸箱。）':
        s.sentBox?'（一截尾巴从熟悉的纸箱里伸了出来。）':'（暖了两只脚的小毛团，今天压住了半张报纸。）']
    ]
    if(W.has('scarf')||d.jam||f.visited||s.gift||s.remind)list.splice(2,0,['佐娅','zoya-smile',
      W.has('scarf')?'围巾绕两圈。我孙女说，那条语音她听了好几遍。':
      d.jam?'空罐子下次带来，换一瓶满的。':f.visited?'地址簿别丢。走错路了就打电话来。':s.gift?'上回那张车票，我一直夹在书里呢。':s.alerted?'这次记得在哪站下车了吧？':'上回还没来得及叫你，你就先下车了。'])
    return list
  }
  const pickedNote=()=>notes().find(([name])=>name===W.f().note7)||notes()[0]

  function supper(){
    const f=W.f()
    let greeting=f.examScore==null?'我们一起在厨房磨蹭了一下午。':
      f.examPerfect?'安娜摊开收据，抬头看了眼一动没动的手机。“三件事，全办好了？”':
      '我把路上说岔的话演给安娜看。她看懂了，还要我把手势再演一遍。'
    greeting+=f.bread4?'安娜用筷子稳稳夹起面包。小橘瞥了她一眼。“明天挑战豌豆！”':'安娜终于用筷子夹起了那粒豌豆。小橘扒着桌沿，白等了一场。'
    W.scene('dinner','再添一副碗筷',greeting,'anna-smile')
    storyPhoto(f.bread4?'chop-bread':'chop-pea',{stage:true,collect:true,friend:'anna'})
    W.ru('d7_one_week')
    elem(panel,'div','d7-dedication','选一条餐桌留言，印进今晚的周报')
    const faces=elem(panel,'div','d7-faces','')
    const quote=elem(panel,'div','d7-quote','')
    quote.setAttribute('aria-live','polite')
    function select([name,,msg]){
      for(const b of faces.children)b.setAttribute('aria-pressed',String(b.textContent===name))
      quote.textContent=msg
    }
    for(const row of notes()){
      const [name,pic]=row
      elem(faces,'button','',face(pic)+'<span>'+name+'</span>',()=>{
        f.note7=name
        save()
        select(row)
      })
    }
    select(pickedNote())
    btn('到窗边看雪',()=>W.go('7.replay',{label:'翻看七天手记',at:'20:45',flags:{reelAt:0},learned:['d7_one_week','d7_thanks_moscow']}),'七句俄语，七天的回忆',true)
  }

  // A learned phrase can come from practice. Memories use the route, never the word list.
  // Each entry is [scene, phrase, speaker, the detail that brought this line back].
  function memories(){
    const f=W.f(), d=s.d2||{}
    const album=collectedPictures()
    function firstNight(){
      if(s.quickJump||(s.mode==='bus'&&!s.tickets))return ['airport','d1_hello','出发前','那时，我只记得这一句。']
      if(s.response==='not')return ['entry','not','我','“没看见猫。”纸箱当场往前挪了一截。']
      if(s.mode==='taxi')return ['airport','fare','维克托','他在窗上的雾气里写下车费。我一算，够买十二张公交票。']
      if(s.mode==='hall')return ['terminal-dawn','hall','候车厅的牌子','在机场醒来时，手机里多了一张橘猫的照片。']
      if(s.mode==='ice')return ['airport-aid','center','我','保安把姜茶递给我。杯沿凉下来，我的手指才暖过来。']
      if(s.mode==='broke')return ['store','coffee','便利店的柜台','那晚我擦了一夜桌子，换来两个热面包。']
      if(s.mode==='loop')return ['bus-depot','post','17 路的最后一站','我舍不得暖气，跟着司机回了总站。']
      if(s.alerted)return ['bus','now','佐娅','博物馆站到了。有人轻轻拉了一下我的袖子。']
      if(s.gift)return ['bus','ticket','佐娅','我递过去一张票，她指了指我的入住卡。']
      if(s.sentBox)return ['entry','return','奥列格','他把猫带回了隔壁，连箱子一起。']
      if(s.mode==='bus')return ['airport','howmany','17 路司机','那时买张车票，都得先在心里演练一遍。']
      return ['airport','d1_hello','出发前','那时，我只记得这一句。']
    }
    function saturday(){
      if(album.includes('empty-bench'))return ['market',null,'奥列格的照片',d.marketReply?'凳子上的雪积了半寸。欠奥列格的那杯茶，我在手记里画了颗星。':'我没去早市。奥列格说，留给我的座位，让雪先坐了。','Скамейка','长凳']
      if(album.includes('market-photo'))return ['market',null,'奥列格的照片','我到晚了。摊位的照片上，茶炊冒出的白气刚好遮住了价签。','Самовар','茶炊']
      if(d.sugar)return ['dinner-sweet','d2_sweet','安娜','我记住了糖和盐的区别。代价是一锅汤。']
      if(d.bread)return ['bakery','d2_bakery','安娜','一打开橱柜，我就知道手里这条面包多余了。']
      if(d.discount)return ['market','d2_cheap','我','水果摊边，这几个字帮我省了三十卢布。']
      if(d.jam)return ['market','d2_jam','佐娅','在早市重逢时，她塞给我一罐草莓酱。']
      if(d.noBag||d.bagPaid)return ['grocery',d.noBag?'d2_no_bag':'d2_yes_bag','我',
        d.noBag?'苹果装进自己的袋子，又省下一点零钱。':'一只塑料袋，十五卢布。我看懂了收据。']
      if(d.sharedTrip)return ['market','d2_salt','奥列格','他在掌心比画着撒盐的动作。一个词，我就听懂了。']
      if(d.troika)return ['metro','d2_troika','我','出门时口袋里多了一张蓝色的小卡片。']
      if(d.noBreadRead)return ['kitchen','d2_no_bread','冰箱上的字条','原来只看懂“面包”还不够。']
      if(d.salt)return [s.log.some(([,line])=>line.includes('超市买了 Соль'))||!d.marketVisited?'grocery':'market','d2_salt','调味品的标签','厨房里真正缺的，是这包白色晶体。']
      if(s.d2Title?.includes('凑合'))return ['porridge',null,'餐桌上的晚饭','那天没买齐东西。安娜把家里的荞麦粥热了热。','Гречка','荞麦粥。']
      const downstairs=s.morningRide||[0,4,5,6].includes(s.outcome)
      return [downstairs?'courtyard':'kitchen',null,'安娜的名字',downstairs?'早班车把我送进了城。她在二单元门口等我。':'刚下夜班的安娜，把对面那杯热茶推给了我。','Аня','安娜。']
    }
    function monday(){
      const film=album.findLast(id=>id.startsWith('film-'))
      if(film)return [film.slice(5),'d4_beautiful','取景器里的莫斯科',{
        'film-flea':'我蹲下来，跟摊上的旧相机对看了一会儿。快门响了。',
        'film-market':'隔着镜头我才发现，苹果皮上也映着一整排小灯。',
        'film-courtyard':'按下快门的那一刻，楼上的窗子亮了。原来在楼下就能看见家的灯。'
      }[film]]
      if(album.includes('postcard-signed'))return ['press','d4_postcard','安娜','换好纸签，按下印刷键。第一张明信片背面有两个签名，还有一枚爪印。']
      if(W.has('scarf'))return ['market','d4_scarf','佐娅','我替她给孙女回了语音，换来一条暖和的围巾。']
      if(f.sold4||W.has('camera'))return ['flea','d4_deal','旧货摊主',
        f.sold4?'相机转了手。收藏家说，要替我拍一张。':'背起泽尼特，取景器里的雪也跟着动了。']
      if(f.stall)return ['press','d4_postcard','安娜','把两张标签对调，终于能放心送印了。']
      if(f.wrong4)return ['interchange','d4_transfer','地铁换乘指示',f.wrong4==='blue'?'要去红线，先坐上了蓝线。':f.wrong4==='loop'?'绕了个圈，又见到了那个提琴的姑娘。':'换乘通道里，我不知怎么就走回了街面。']
      return ['dinner','d4_chopstick','安娜',f.bread4?'她夹起的第一块面包，比那粒豌豆大多了。':'小橘一伸爪，按住了从筷子尖蹦出去的豌豆。']
    }
    function tuesday(){
      if(f.paidBy5)return ['pharmacy',null,'我，隔着药店的玻璃','那天，'+(f.paidBy5==='anna'?'安娜':'奥列格')+'在电话那头，替我付了药钱。','Двести сорок рублей, верно?','两百四十卢布，对吗？']
      if(album.includes('kitten-scarf')||album.includes('kitten-quilt'))return ['bedroom','d5_cat_warm','我',f.tucked5?'我替小橘掖好被角。过了一会儿，它又把暖烘烘的爪子搭回我脚上。':'我一直没敢翻身。暖气响了一声，小橘在我脚边睡着了。']
      if(f.helper5)return ['pharmacy','d5_cold_med','我，跟着'+(f.helper5==='anna'?'安娜':'奥列格')+'复述','电话那边念一句，我就跟着念一句。']
      if(f.door5)return ['street','d5_pharmacy','街角的招牌','发着烧，先闯进了'+(typeof f.door5==='string'?f.door5:'隔壁的店')+'。药店在旁边。']
      if(f.miss5)return ['pharmacy','d5_fever','我','我摸了摸自己的额头，重新说了一遍。']
      if(f.cup5)return ['bedroom','d5_rest','安娜','她把蜂蜜和柠檬放下了。我只被允许洗个杯子。']
      return ['bedroom','d5_cat_warm','我','脚背上沉甸甸的。小橘的尾巴离我那么近。']
    }
    const wednesday={
      love:['d6_stay',nextWinter()?'麻雀山的风很冷。她把另一只手也伸了过来。':'她轻轻回握了一下。先从明天开始，一顿饭，一顿饭地来。'],
      partner:['d6_partner','纸杯一碰。她画了两个小人，签上我们俩的名字。'],
      leave:['d6_leave_soon','我说下周可能回国。她答应发我一份汤的配方。']
    }[f.choice]
    return [
      firstNight(),saturday(),
      album.some(id=>id.startsWith('sketch-'))?['blackout','d3_light_on','厨房里的三个人',{
        anna:'安娜把毯子分给我一半。灯亮时，她照着窗上的影子画下了我们。',
        oleg:'我们刚看完小橘小时候的照片，灯就亮了。安娜画的这张合照上，小橘已经霸占了半扇窗。',
        cat:'膝盖上的小橘呼噜呼噜。灯亮起来，安娜连它的胡子也画进了合照。'
      }[f.teaGuest]||'灯亮起来。安娜把购物单翻过来，画下我们和小橘。']:
      f.d3Job==='feeder'?['room41','d3_cat_eat','奥列格的录音','喂猫器一开口，小橘连猫带箱滑出半米。']:
      f.d3Job==='cafe'?['cafe','d3_hot_coffee','第一位客人','他点单的时候，眼睛都没离开过报纸。']:
      ['blackout','d3_candle','伊万','临走前，房东把一盒蜡烛放到了我手心里。'],
      monday(),tuesday(),
      f.jazz&&album.includes('ticket-back')?['jazz','d6_ticket_bar','小橘送来的旧票',(f.stallSuccess?'白天卖光了最后一张明信片。':'')+'夜里我翻过旧票，认出了门上的圆戳。推开门，小橘竟然先到了。']:
      f.stallSuccess?['stall-sold','d6_sold_out','安娜拍下的纸杯塔','我们卖掉了最后一张明信片。'+(wednesday?'后来在麻雀山，'+wednesday[1]:'')]:
      wednesday?['sparrow',wednesday[0],'我',wednesday[1]]:['sparrow','d6_night_view','观景台','那晚，安娜带我去看雪后的莫斯科。'],
      ['windowseat','d7_thanks_moscow','我写下的最后一句','窗上最后一小块雾气，刚好够写下它。']
    ]
  }

  function replay(){
    const moments=memories()
    // A run can have several pictures per day. A later change of avatar must
    // never redraw the sketch, and a gallery unlock in another run is irrelevant.
    const album=collectedPictures().filter(id=>id!=='ticket-back'||W.f().jazz)
    const covers=[[],[],['sketch-female','sketch-male'],[album.findLast(k=>k.startsWith('film-')),'postcard-signed','scarf-finish'],
      ['pharmacy-anna','pharmacy-oleg','kitten-scarf','kitten-quilt'],['ticket-back','hill-love','hill-shy','hill-partner','hill-leave'],[]]
    const days=covers.map((priority,i)=>{
      const ids=album.filter(k=>s.memoryInfo?.[k]?.day===i+1).reverse()
      const pic=priority.find(k=>ids.includes(k))||ids[0]
      return {pic,ids}
    })
    W.scene('windowseat','窗玻璃上的七句话','','')
    panel.classList.add('d7-reel')
    const film=elem(panel,'div','d7-film','')
    film.setAttribute('aria-live','polite')
    const shots=elem(panel,'div','d7-shots','')
    const at=W.f().reelAt||0
    let index=0, timer, paused=at>0||matchMedia('(prefers-reduced-motion: reduce)').matches
    const buttons=moments.map(([place],i)=>{
      const id=days[i].pic||place
      const thumb=elem(shots,'button','',assetTag(photoGroup(id),id,'')+'<span>'+two(i+1)+'</span>',()=>{pause();render(i)})
      thumb.setAttribute('aria-label','第 '+(i+1)+' 天 · '+photoName(id))
      return thumb
    })
    const row=elem(panel,'div','d7-playback','')
    const toggle=elem(row,'button','','',()=>{
      if(index===moments.length-1){paused=false;render(0);return}
      paused=!paused
      if(paused)pause()
      else render(index)
    })
    if(!muted)elem(row,'button','',icon('play')+' 重听',()=>render(index))
    const finish=btn('跳过回放',()=>W.go('7.choose',{at:'21:00'}),'',false,row)
    function pause(){
      clearTimeout(timer)
      paused=true
      window.speechSynthesis?.cancel()
      if(index<6)toggle.textContent='继续放映'
    }
    function visibility(){if(document.hidden)pause()}
    function render(i){
      clearTimeout(timer)
      index=i
      if(W.f().reelAt!==i){W.f().reelAt=i;save()}
      const [place,id,speaker,detail,custom,translation]=moments[i]
      const ru=id?W.text(id):custom, zh=id?phrases[id].zh:translation
      weekBackdrop(place)
      clearStagePhoto()
      const {pic,ids}=days[i]
      if(pic&&photoGroup(pic)!=='scenes') {
        const link=storyPhoto(pic,{stage:true,caption:ids.length>1?'翻看当天的 '+ids.length+' 张照片　›':''})
        link.onclick=()=>{pause();openPhoto(pic,ids)}
      }
      buttons.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)))
      film.replaceChildren()
      const frame=elem(film,'div','','')
      elem(frame,'small','','第 '+two(i+1)+' 天　/　'+speaker)
      elem(frame,'b','',ru).lang='ru'
      elem(frame,'span','',zh)
      elem(frame,'p','',detail)
      if(pic&&photoGroup(pic)==='scenes')elem(frame,'button','reel-photo','翻看当天的照片',()=>{pause();openPhoto(pic,ids)})
      if(!document.hidden)speakRu(ru,.9)
      const last=i===moments.length-1
      toggle.textContent=last?'从头看':paused?'继续放映':'暂停'
      finish.querySelector('span').textContent=last?'写下我的结尾':'跳过回放'
      finish.classList.toggle('hot',last)
      if(!last&&!paused)timer=setTimeout(()=>render(i+1),Math.max(4800,ru.length*147))
    }
    document.addEventListener('visibilitychange',visibility)
    const observer=new MutationObserver(()=>{if($('stage').classList.contains('scenic'))pause()})
    observer.observe($('stage'),{attributes:true,attributeFilter:['class']})
    W.onLeave(()=>{
      document.removeEventListener('visibilitychange',visibility)
      observer.disconnect()
      pause()
    })
    render(at)
  }

  function endingStory(id) {
    const f=W.f(), d=s.d2||{}
    const firstBus=s.mode==='bus'||s.mode==='loop'
    const walkedHome=s.mode==='bus'&&!!s.off
    const farewell=f.choice==='leave'
    const romance=f.choice==='love'
    const story=(scene,text,lead)=>({scene,text,lead})
    switch(id){
      case 1:return story('airport-aid','保安用毯子把我裹成一只粽子，往我手里塞了一杯姜茶。我问他长椅上能不能睡。他指指我睫毛上的冰，问我觉得呢。','机场长椅迎来首位冰雕模特。展览只持续了二十分钟。')
      case 2:return story('bus-depot','司机在总站沏了两杯茶。他指着空荡荡的车厢说，今晚这班车，连乘客都要跟他一起交班。',s.gift?'多买的那张票送给了佐娅。自己这张，却一直坐到了总站。':'一张车票坐到收车，附赠司机的热茶和一堂俚语课。')
      case 3:return story('store','我擦完最后一张桌子，店员递来两只面包。她教我说“带走”。我摇摇头，在暖气边的椅子上坐下了。',s.gingerHouse?'一整盒姜饼，外加一夜的活。下次，先把车票钱留好。':'零钱不够买车票，我在机场的便利店换来一个落脚点。')
      case 4:return story('airport',s.day>2?'安娜发来一张照片，纸箱里露着两只猫耳朵。她说，客房先租给这位了。':'我把钥匙放在冰箱上的纸条旁边。安娜发来一句“到家说一声”。',s.day>2?'归程比计划早了一些，手机里多了一张来自 42 室的猫照。':'合租的第一周提前结束。去机场的路上，安娜发来一条消息。')
      case 5:return story('windowseat',(d.sugar?'安娜翻到明年的日历，写下“买盐”。想了想，又添了一句“别买糖”。':'安娜在日历上往后翻了一年，写下两个小字，买盐。')+'我在旁边画了两只碗。她接过笔，又补了一只小的。','麻雀山上许的约，写进了厨房的日历。明年冬天，两人一猫。')
      case 6:return story('stall-sold','安娜把那张纸杯塔的照片贴上了墙。'+(farewell?'“你回国以后，这个位置给你留着。”她指了指菜单上还没写的下一杯。':romance?'相框旁边压着一张便条。'+(nextWinter()?'下个冬天，打烊后一起煮汤。':'明天打烊后，记得一起吃饭。'):'旁边多了两个碰杯的小人，底下签着我们俩的名字。'),'从一张双语校样到最后一杯桂花拿铁，博物馆街的客人已经开始打听下次开摊的日子。')
      case 7:return story('hall',(s.response==='not'?'我再也不敢当着纸箱的面说没有猫了。':f.d3Job==='feeder'?'喂猫器归奥列格管。小橘自己选了我，专管纸箱。':'奥列格拿着卷尺敲门，量了量我的纸箱。')+'第二天，41 室门口也多了一只一模一样的箱子。','纪念币、毛线球、旧门票，三件礼物换来一份差事。小橘亲自任命了第二位铲屎官。')
      case 8:return story('metro','有人把问路的纸条递给我。我说，直走，再左转。'+(f.wrong4?'我没告诉他，周一我在这儿也走错过。':'等他道完谢，我才发现，刚才那句是用俄语说的。'),'充卡、点单、采购，独自办完三件事。我回到厨房，翻译器还在睡觉。')
      case 9:return story(f.sold4?'flea':'windowseat',(f.sold4?'卖掉相机的那笔钱下面，我画了个小相框，等收藏家把照片寄过来。':'我把这周的收据铺开，一张一张数到最后。')+'明天的账本上已经有了第一笔开支，请大家吃饭。','这周剩下 '+s.money.toLocaleString('zh-CN')+' 卢布。明天的第一笔开支，留给 42 室的朋友们。')
      case 10:return story('dinner',(f.chessWin?'伊万带来一副棋盘，说吃完要扳回一局。':'伊万多带了一把折叠椅。')+(d.jam?'佐娅又带了一罐草莓酱。':'佐娅来摆碗。')+'奥列格去拿杯子。安娜说，人齐了。一双猫耳朵从桌沿冒了出来。“喵！”','四位朋友挤进了 42 室。最后到场的那一位，长着四只爪子。')
      case 11:return story('jazz',(firstBus&&!s.quickJump?'第一晚的车票上有个 17。':'我把旧票根翻过来，背面印着 17。')+'昨晚，铁门后也亮着这个数字。吧台上那只橘猫朝我抬起爪子，像个等我很久的老朋友。','小橘藏了一个星期的秘密，在昨夜的地下酒吧揭晓。')
      default:return story('courtyard',(farewell?'安娜昨晚发来的配方，我抄在了入住卡背面。':romance?'“明天早点回来吃饭。”安娜把入住卡塞回我口袋里。':'安娜举起画着两个小人的纸杯。“搭档，今天你带路。”')+(walkedHome?'到了第二个门洞，我已经不用再看入住卡了。':'楼下第三盏灯一亮，我就认出了家的方向。'),farewell?'准备回国的行李里，多了一张写着罗宋汤配方的入住卡。':'旅人收起纸质入住卡。那条陌生的回家路，已经记在心里。')
    }
  }

  Object.assign(weekScenes,{
    '7.start'(){
      W.scene('kitchen','今天，自己来','安娜递来她的交通卡、两张百元钞票、咖啡券和购物券。\n“跑三趟，敢不敢把手机留在家里？”','anna-smile')
      W.ru('d7_exam_start')
      btn('把手机留在家里',()=>W.go('7.test0',{label:'独自出门',flags:{examActive:true,examDraft:null,examMarks:[],examScore:0,examPerfect:false},learned:['d7_exam_start']}),'三站实战 · 暂停查译和手记 · 不花自己的钱',true)
      btn('陪安娜做晚餐',()=>W.go('7.supper',{label:'一起准备晚餐',at:'19:00',food:40,flags:{examActive:false,examDraft:null,examPerfect:false,examScore:null}}),'跳过实战，本局不再评选「俄语奇迹」')
    },
    '7.test0':()=>exam(0),'7.test1':()=>exam(1),'7.test2':()=>exam(2),
    '7.feedback':feedback,
    '7.supper':supper,
    '7.replay':replay,
    '7.choose'(){
      const ids=W.endings()
      W.scene('windowseat','今晚的头版',ids.length>1?'安娜把红铅笔交给我。“主编，挑一篇放头版吧。”':'安娜铺开一张纸。“主编，把这个冬天印下来吧。”')
      endingHeading('editor','冬日篇　/　编辑室',ids.length+' 篇可刊登')
      panel.classList.add('edition-picker')
      for(const id of ids){
        const key=two(id)
        const b=btn(W.titles[id],()=>W.go('7.report',{flags:{ending:id}}),'结局 '+key+'　·　'+editionSections[id],ids.length===1)
        b.classList.add('edition-choice')
        b.querySelector('span').insertAdjacentHTML('beforebegin',assetTag('endings',key,''))
        b.dataset.print=key
      }
      btn('重温七句话',()=>W.go('7.replay',{flags:{reelAt:0}}))
    },
    '7.report'(){weekReport(W.f().ending)}
  })

  // Early editions come from the people who were there, even before the first dinner.
  function dispatch(id){
    if(id===1)return ['巡逻保安','guard','姜茶慢慢喝。下回要等天亮，候机厅最里头有一排暖气。']
    if(id===2)return ['公交司机','driver','看清了，Музей。下次车一停，我就在后视镜里找你那只行李箱。']
    if(id===3)return ['便利店员','clerk','带走叫 с собой。再说一遍，明早那只面包就是你的了。']
    if(id===4)return ['安娜','anna-smile',s.day>2?'小橘已经住进你的纸箱了。房租？它说用呼噜声付。':'钥匙我收好啦。落地记得说一声，哪怕只发个句号。']
    return pickedNote()
  }

  function fieldNote(id){
    const f=W.f()
    const mishap=s.w.mishaps?.at(-1)
    if(mishap)return ['本周翻车现场',mishap]
    const entries=[
      '',
      '我学会了两个词，室内和室外。下次睡觉前先分清楚。',
      '司机说到站了。我以为他说的是博物馆，结果是他下班了。',
      '以后买东西，先把车票钱装进另一只口袋。',
      '旅行箱重新扣上了。下次来莫斯科，会从哪一站开始？',
      s.d2?.sugar?'糖罐搬到了最高的那层。明年再做汤，我闭着眼也摸得到盐。':'日历翻回这一页的时候，小橘还会记得那只小碗吗？',
      '卖掉最后一张明信片时，安娜把空夹子都数了一遍。',
      '小橘给我的三件宝贝里，最轻的那张旧票根，我收得最仔细。',
      '出门时把手机留在厨房。到了第三站，连掏口袋的动作都忘了。',
      f.sold4?'相机换成了钞票。收藏家答应寄来的照片，我已经留好了地方。':'我把零钱一枚一枚排好。明天该去买一张大一点的桌布了。',
      f.chessWin?'伊万又摆起了棋。安娜压低声音问我，能不能让他赢一回？':'四个人一起教我说“再来一碗”。谁也没等我说完就给我添满了。',
      '那扇铁门上没有招牌。要是没有小橘，路过多少次我也不会敲。',
      f.choice==='leave'?'回家以后，想试着做一锅跟这里一样的汤。':f.d3Job==='feeder'?'喂猫器响了。小橘抬了抬耳朵，还是往我脚边挪了挪。':'试着闭上眼睛走了几步，连楼门前有几级台阶都记得。'
    ]
    return [id<4?'本周翻车现场':'旅人手记',entries[id]]
  }

  function weekReport(id) {
    const {scene,text,lead}=endingStory(id)
    const heroId=playerFace(id<4?'cold':'happy')
    W.scene(scene,W.titles[id],text)
    endingHeading(two(id),'第一季　/　结局 '+two(id),editionSections[id],heroId)
    const note=dispatch(id)
    printEdition({id,lead,heroId,note,journal:fieldNote(id)})
    if(id>=5){
      btn('换一条餐桌留言 · '+note[0],()=>{
        popup('挑一条印进周报','选好后，预览与下载的周报会一起更新。')
        for(const [who,portrait,msg] of notes()){
          btn(face(portrait)+who,()=>{
            const top=panel.scrollTop
            W.go('7.report',{flags:{note7:who}})
            panel.scrollTop=top
          },msg,who===note[0],pop)
        }
      },note[2])
      if(W.endings().length>1)btn('换一个结局上头版',()=>W.go('7.choose'))
      btn('翻看本周的照片',()=>weekBag('photos'))
    }
    btn('浏览第一季结局',()=>W.gallery())
    if(id>=5)btn('全季俄语回顾 · 120 句',()=>reviewSeason())
    btn('重新启程',()=>W.restart())
  }
  window.weekReport=weekReport
})()
