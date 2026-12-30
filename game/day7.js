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
        f.sharedSoup5?'下次煮鸡汤多盛一碗。两个人分一碗，有点少。':'下次我来敲两下门，记得带着汤碗出来。'],
      ['伊万','ivan-smile',f.chessWin?'我把棋盘摆回去了。上回那步棋，明晚让我再试试。':
        f.chessLesson?'皇后那步还记得吗？下次停电考你。':
        f.catVisit?'下次查表，让那只橘色的来接待我。':f.meterRead?'2047，这回我写在本子上了。':
        f.ivanTea5?'你们家的茶够浓。下回去查表，我带方糖。':'暖气片还响就来敲门。我听得见。'],
      ['小橘','cat-purr',f.jazz?'（票根上多了一枚小小的梅花爪印。）':
        f.d3Job==='feeder'?'（小橘把喂猫器的说明书叼进了纸箱。）':
        s.sentBox?'（一截尾巴从熟悉的纸箱里伸了出来。）':'（暖了两只脚的小毛团，今天压住了半张报纸。）']
    ]
    if(W.has('scarf')||d.jam||f.visited||s.gift)list.splice(2,0,['佐娅','zoya-smile',
      W.has('scarf')?'围巾绕两圈。我孙女说，那条语音她听了好几遍。':
      d.jam?'空罐子下次带来，换一瓶满的。':f.visited?'地址簿别丢。走错路了就打电话来。':'上回那张车票，我一直夹在书里呢。'])
    return list
  }
  const pickedNote=()=>notes().find(([name])=>name===W.f().note7)||notes()[0]

  function supper(){
    const f=W.f()
    let greeting=f.examScore==null?'我们一起在厨房磨蹭了一下午。':
      f.examPerfect?'安娜摊开收据，抬头看了眼一动没动的手机。“三件事，全办好了？”':
      '我把路上说岔的话演给安娜看。她看懂了，还要我把手势再演一遍。'
    greeting+=f.bread4?'她用筷子夹起面包，宣布今天要挑战豌豆。':'安娜终于用筷子夹起了那粒豌豆。小橘等在椅子底下，白忙一场。'
    W.scene('dinner','再添一副碗筷',greeting,'anna-smile')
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
    function firstNight(){
      if(s.quickJump||(s.mode==='bus'&&!s.tickets))return ['airport','d1_hello','出发前','那时，我只记得这一句。']
      if(s.response==='not')return ['entry','not','我','“没看见猫。”纸箱当场往前挪了一截。']
      if(s.mode==='taxi')return ['airport','fare','维克托','他在窗上的雾气里写下车费。我一算，够买十二张公交票。']
      if(s.mode==='hall')return ['airport','hall','候车厅的牌子','在机场醒来时，手机里多了一张橘猫的照片。']
      if(s.mode==='ice')return ['airport','center','长椅上的旧车票','一张冻住的车票，和一个差点冻住的我。']
      if(s.mode==='broke')return ['store','coffee','便利店的柜台','那晚我擦了一夜桌子，换来两个热面包。']
      if(s.mode==='loop')return ['bus','post','17 路的最后一站','我舍不得暖气，跟着司机回了总站。']
      if(s.alerted)return ['bus','now','佐娅','博物馆站到了。有人轻轻拉了一下我的袖子。']
      if(s.gift)return ['bus','ticket','佐娅','我递过去一张票，她指了指我的入住卡。']
      if(s.sentBox)return ['entry','return','奥列格','他把猫带回了隔壁，连箱子一起。']
      if(s.mode==='bus')return ['airport','howmany','17 路司机','那时买张车票，都得先在心里演练一遍。']
      return ['airport','d1_hello','出发前','那时，我只记得这一句。']
    }
    function saturday(){
      if(d.sugar)return ['dinner','d2_sweet','安娜','我记住了糖和盐的区别。代价是一锅汤。']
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
      if(W.has('scarf'))return ['market','d4_scarf','佐娅','我替她给孙女回了语音，换来一条暖和的围巾。']
      if(f.sold4||W.has('camera'))return ['flea','d4_deal','旧货摊主',
        f.sold4?'相机转了手。收藏家说，第一张照片归我。':'背起泽尼特，取景器里的雪也跟着动了。']
      if(f.stall)return ['press','d4_postcard','安娜','把两张标签对调，终于能放心送印了。']
      if(f.wrong4)return ['metro','d4_transfer','地铁换乘指示',f.wrong4==='blue'?'要去红线，先坐上了蓝线。':f.wrong4==='loop'?'绕了个圈，又见到了那个提琴的姑娘。':'换乘通道里，我不知怎么就走回了街面。']
      return ['dinner','d4_chopstick','安娜',f.bread4?'她夹起的第一块面包，比那粒豌豆大多了。':'小橘一伸爪，按住了从筷子尖蹦出去的豌豆。']
    }
    function tuesday(){
      if(f.cashHelp5)return ['pharmacy',null,'我，隔着药店的玻璃','那天，电话那头的朋友替我付了钱。','Двести сорок рублей, верно?','两百四十卢布，对吗？']
      if(f.helper5)return ['pharmacy','d5_cold_med','我，跟着'+(f.helper5==='anna'?'安娜':'奥列格')+'复述','电话那边念一句，我就跟着念一句。']
      if(f.door5)return ['market','d5_pharmacy','街角的招牌','发着烧，先闯进了'+(typeof f.door5==='string'?f.door5:'隔壁的店')+'。药店在旁边。']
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
      f.d3Job==='feeder'?['entry','d3_cat_eat','奥列格的录音','喂猫器一开口，小橘连猫带箱滑出半米。']:
      f.d3Job==='cafe'?['cafe','d3_hot_coffee','第一位客人','他点单的时候，眼睛都没离开过报纸。']:
      ['blackout','d3_candle','伊万','临走前，房东把一盒蜡烛放到了我手心里。'],
      monday(),tuesday(),
      wednesday?['sparrow',wednesday[0],'我',wednesday[1]]:['sparrow','d6_night_view','观景台','那晚，安娜带我去看雪后的莫斯科。'],
      ['windowseat','d7_thanks_moscow','我写下的最后一句','窗上最后一小块雾气，刚好够写下它。']
    ]
  }

  function replay(){
    const moments=memories()
    W.scene('windowseat','窗玻璃上的七句话','','')
    panel.classList.add('d7-reel')
    const film=elem(panel,'div','d7-film','')
    film.setAttribute('aria-live','polite')
    const shots=elem(panel,'div','d7-shots','')
    const at=W.f().reelAt||0
    let index=0, timer, paused=at>0||matchMedia('(prefers-reduced-motion: reduce)').matches
    const buttons=moments.map(([place],i)=>{
      const thumb=elem(shots,'button','',assetTag('scenes',place,'')+'<span>'+two(i+1)+'</span>',()=>render(i))
      thumb.setAttribute('aria-label','第 '+(i+1)+' 天 · '+MoscowArt.scenes[place])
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
      buttons.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)))
      film.replaceChildren()
      const frame=elem(film,'div','','')
      elem(frame,'small','','第 '+two(i+1)+' 天　/　'+speaker)
      elem(frame,'b','',ru).lang='ru'
      elem(frame,'span','',zh)
      elem(frame,'p','',detail)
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
    const story=(scene,icon,text,lead,photo=scene)=>({scene,icon,text,lead,photo})
    switch(id){
      case 1:return story('airport','tea','保安用大衣把我裹成一只粽子，往我手里塞了一杯姜茶。我问他长椅上能不能睡。他指指我睫毛上的冰，问我觉得呢。','机场长椅迎来首位冰雕模特。展览只持续了二十分钟。')
      case 2:return story('bus','bus-ticket','司机在总站沏了两杯茶。他指着空荡荡的车厢说，今晚这班车，连乘客都要跟他一起交班。',s.gift?'多买的那张票送给了佐娅。自己这张，却一直坐到了总站。':'一张车票坐到收车，附赠司机的热茶和一堂俚语课。')
      case 3:return story('store','bread','我擦完最后一张桌子，店员递来两只面包。她教我说“带走”。我摇摇头，在暖气边的椅子上坐下了。',s.gingerHouse?'一整盒姜饼，外加一夜的活。下次，先把车票钱留好。':'零钱不够买车票，我在机场的便利店换来一个落脚点。')
      case 4:return story('airport','card',s.day>2?'安娜发来一张照片，纸箱里露着两只猫耳朵。她说，客房先租给这位了。':'我把钥匙放在冰箱上的纸条旁边。安娜发来一句“到家说一声”。',s.day>2?'归程比计划早了一些，手机里多了一张来自 42 室的猫照。':'合租的第一周提前结束。去机场的路上，安娜发来一条消息。')
      case 5:return story('windowseat','borscht',(d.sugar?'安娜翻到明年的日历，写下“买盐”。想了想，又添了一句“别买糖”。':'安娜在日历上往后翻了一年，写下两个小字，买盐。')+'我在旁边画了两只碗。她接过笔，又补了一只小的。','麻雀山上许的约，写进了厨房的日历。明年冬天，两人一猫。','sparrow')
      case 6:return story('stall','postcard','安娜把那张纸杯塔的照片贴上了墙。'+(farewell?'“你回国以后，这个位置给你留着。”她指了指菜单上还没写的下一杯。':romance?'相框旁边压着一张便条。'+(nextWinter()?'下个冬天，打烊后一起煮汤。':'明天打烊后，记得一起吃饭。'):'旁边多了两个碰杯的小人，底下签着我们俩的名字。'),'从一张双语校样到最后一杯桂花拿铁，博物馆街的客人已经开始打听下次开摊的日子。')
      case 7:return story('hall','box',(s.response==='not'?'我再也不敢当着纸箱的面说没有猫了。':f.d3Job==='feeder'?'喂猫器归奥列格管。小橘自己选了我，专管纸箱。':'奥列格拿着卷尺敲门，量了量我的纸箱。')+'第二天，41 室门口也多了一只一模一样的箱子。','纪念币、毛线球、旧门票，三件礼物换来一份差事。小橘亲自任命了第二位铲屎官。')
      case 8:return story('metro','list','有人把问路的纸条递给我。我说，直走，再左转。'+(f.wrong4?'我没告诉他，周一我在这儿也走错过。':'等他道完谢，我才发现，刚才那句是用俄语说的。'),'充卡、点单、采购，独自办完三件事。我回到厨房，翻译器还在睡觉。')
      case 9:return story(f.sold4?'flea':'windowseat','coin',(f.sold4?'卖掉相机的那笔钱下面，我画了个小相框，等收藏家把照片寄过来。':'我把这周的收据铺开，一张一张数到最后。')+'明天的账本上已经有了第一笔开支，请大家吃饭。','这周剩下 '+s.money.toLocaleString('zh-CN')+' 卢布。明天的第一笔开支，留给 42 室的朋友们。')
      case 10:return story('dinner','tea',(f.chessWin?'伊万带来一副棋盘，说吃完要扳回一局。':'伊万多带了一把折叠椅。')+(d.jam?'佐娅把空果酱罐换成满的。':'佐娅来摆碗。')+'奥列格去拿杯子。安娜说，人齐了。桌子底下传来一声抗议。','四位朋友挤进了 42 室。最后到场的那一位，长着四只爪子。')
      case 11:return story('jazz','ticket',(firstBus&&!s.quickJump?'第一晚的车票上有个 17。':'我把酒吧的旧票根翻过来。')+'昨晚，铁门后也亮着这个数字。吧台上那只橘猫朝我抬起爪子，像个等我很久的老朋友。','小橘藏了一个星期的秘密，在昨夜的地下酒吧揭晓。')
      default:return story('courtyard','key',(farewell?'安娜昨晚发来的配方，我抄在了入住卡背面。':romance?'“明天早点回来吃饭。”安娜把入住卡塞回我口袋里。':'安娜举起画着两个小人的纸杯。“搭档，今天你带路。”')+(walkedHome?'到了第二个门洞，我已经不用再看入住卡了。':'楼下第三盏灯一亮，我就认出了家的方向。'),farewell?'准备回国的行李里，多了一张写着罗宋汤配方的入住卡。':'旅人收起纸质入住卡。那条陌生的回家路，已经记在心里。')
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
      W.scene('dinner','今晚的头版','安娜裁开一张大纸，写下《莫斯科生存周报》。\n“主编，'+(ids.length>1?'这么多故事，哪一篇上头版？':'这周的故事，要不要印出来？')+'”','anna-smile')
      for(const id of ids){
        const {icon,lead}=endingStory(id)
        btn(item(icon)+W.titles[id],()=>W.go('7.report',{flags:{ending:id}}),'结局 '+two(id)+'　·　'+lead,ids.length===1)
      }
      btn('重温七句话',()=>W.go('7.replay',{flags:{reelAt:0}}))
    },
    '7.report'(){weekReport(W.f().ending)}
  })

  function readImage(type,id) {
    const src = W.exportArt?.(type,id) || asset(type,id)
    if (!src || (location.protocol==='file:' && !src.startsWith('data:'))) return Promise.resolve(null)
    return new Promise(resolve=>{
      const img=new Image()
      img.onload=()=>resolve(img)
      img.onerror=()=>resolve(null)
      img.src=src
    })
  }

  function newspaper(id,photo,portrait,guest,company) {
    const sheet=document.createElement('canvas')
    sheet.width=1080
    sheet.height=1620
    const c=sheet.getContext('2d'), ink='#202830', paper='#f8eacb', red='#a43127'
    const sans='"PingFang SC","Microsoft Yahei",sans-serif'
    const serif='"Songti SC","STSong","SimSun",serif'
    const day=s.day || 1
    function box(x,y,w,h,color=ink){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function label(str,x,y,size,color=ink,weight=700,align='left',width=940,font=sans) {
      c.font=weight+' '+size+'px '+font
      c.textAlign=align
      c.fillStyle=color
      c.fillText(str,x,y,width)
    }
    function paragraph(str,x,y,size,width,max) {
      c.font='600 '+size+'px '+sans
      const lines=['']
      for(const char of Array.from(str.replace(/\s+/g,' '))){
        let i=lines.length-1
        if(c.measureText(lines[i]+char).width>width&&!/[，。！？、”]/.test(char)){
          if(lines.length===max){lines[i]=lines[i].slice(0,-1)+'…';break}
          lines.push(char)
        }else lines[i]+=char
      }
      lines.forEach((line,i)=>label(line,x,y+i*(size+12),size,ink,600,'left',width))
    }
    const story=endingStory(id)
    const f=W.f()
    const early=['','试图拿体温给室外的长椅化冰。','把终点站误当成了有暖气的卧铺。','把公交车费也算进了购物预算。']
    const mistake=s.w?.mishaps?.at(-1) || early[id]
    const detail=mistake || (id===4 ? '旅行箱重新扣上了。下次来莫斯科，会从哪一站开始？' :
      f.jazz?'跟着小橘的旧票根找到地下室，还对上了暗号。':
      f.stallSuccess?'博物馆街试营业，最后一张明信片也卖掉了。':
      f.chessWin?'停电的那个晚上，我借着烛光，一步棋将死了伊万。':
      f.d3Job==='feeder'?'奥列格的声音从喂猫器里传出来，小橘一头扎进了纸箱。':
      s.d2?.jam?'在早市遇见佐娅，收下了一罐草莓酱。':'发烧的那晚，小橘在我脚边团成了一只暖手宝。')
    box(0,0,1080,1620,paper)
    // Sparse paper flecks stay deterministic when the player reopens the same issue.
    let seed=42
    const next=()=> (seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<42000;i++)box(next()*1080,next()*1620,1+next()*2,1+next()*2,'#86562a0b')
    box(55,49,970,7)
    label('МОСКВА    ★    ЗИМА',58,100,28,ink,800)
    label('旅人特刊   /   第 '+two(day)+' 天',1022,100,28,ink,700,'right')
    box(55,121,970,130,red)
    label('莫斯科生存周报',90,219,99,paper,900,'left',690,serif)
    box(816,139,3,93,paper)
    label('结 局',920,168,26,paper,700,'center')
    label('№ '+two(id),920,220,48,paper,900,'center',170,serif)
    box(55,266,970,3)
    label(W.titles[id],540,371,85,ink,900,'center',952,serif)
    box(55,403,970,459)
    if(photo) {
      const h=photo.width*453/964
      const y={airport:.06,store:.13,bus:.12,dinner:.2,sparrow:.305,jazz:.49,stall:.3,hall:.27,flea:.14}[story.photo]??.25
      c.drawImage(photo,0,(photo.height-h)*y,photo.width,h,58,406,964,453)
    } else {
      label('МОСКВА',540,660,120,paper,900,'center',850,serif)
    }
    function snapshot(pic,x,y,size,angle) {
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      c.imageSmoothingEnabled=false
      const edge=Math.round(size/20)
      box(-size/2-edge,-size/2-edge,size+edge*2,size+edge*2,paper)
      c.drawImage(pic,-size/2,-size/2,size,size)
      c.restore()
    }
    if(guest)snapshot(guest,177,739,176,-.073)
    company.forEach((pic,i)=>{
      if(pic)snapshot(pic,540+(i-(company.length-1)/2)*132,754+i%2*8,124,i%2?.048:-.04)
    })
    if(portrait)snapshot(portrait,guest?898:866,guest?739:717,guest?176:202,.064)
    paragraph(story.lead,60,921,36,951,2)
    box(55,1004,970,6);box(55,1017,970,2)
    const cells=[['存活天数',day+' 天'],['剩余卢布',s.money+' ₽'],['解锁俄语',W.words()+' 词'],['成就徽章',achUnlocked.length+' 枚']]
    cells.forEach(([name,value],i)=>{
      const x=176+i*242
      if(i)box(x-121,1045,2,102)
      label(name,x,1077,30,ink,600,'center')
      label(value,x,1144,48,red,900,'center',209)
    })
    box(55,1178,970,3)
    box(55,1214,292,57,red)
    label(mistake?'本周翻车现场':'旅人手记',201,1255,32,paper,800,'center')
    if(id>=5)label(f.examScore==null?'今晚和安娜一起掌勺':'俄语实战　独立完成 '+f.examScore+' / 3',1022,1255,31,red,700,'right',635)
    paragraph(String(detail),59,1326,34,952,2)
    box(55,1410,970,2)
    if(id>=5){
      const [name,,msg]=pickedNote()
      label(name+'留言',56,1472,29,red,800,'left',165)
      box(243,1427,3,66,red)
      paragraph(msg,269,1450,28,750,2)
    }else{
      const names=Object.keys(friends).filter(key=>W.bond(key)>=2).map(key=>friends[key][0])
      const line=names.length ? '在莫斯科认识的朋友　'+names.join('、') : '旅人手记　从一句 Привет 开始的冬天'
      label(line,540,1473,31,ink,700,'center',942)
    }
    box(55,1511,970,7)
    label('第一季完   ·   第二季《莫斯科之春》敬请期待',540,1576,32,red,800,'center',946)
    return sheet.toDataURL('image/png')
  }

  function downloadLink(container,src,id) {
    const a=elem(container,'a','d7-save','保存周报 PNG ↓')
    a.href=src
    a.download='莫斯科生存周报-'+two(id)+'-'+W.titles[id]+'.png'
  }

  function ensureReportArt() {
    if(typeof reportArt!=='undefined' || location.protocol!=='file:')return Promise.resolve()
    return new Promise(resolve=>{
      const sc=document.createElement('script')
      sc.src='report-art.js'
      sc.onload=()=>resolve()
      sc.onerror=()=>resolve()
      document.head.append(sc)
    })
  }

  function weekReport(id) {
    const {scene,text,photo}=endingStory(id)
    const face=traveler()+(id<4?'-cold':'-happy')
    W.scene(scene,W.titles[id],text,face)
    const block=elem(panel,'div','d7-paper','正在排印第 '+two(id)+' 期周报…')
    let closed=false, dialog
    W.onLeave(()=>{closed=true;dialog?.remove()})
    const [name,pic]=id>=5?pickedNote():[]
    const company=id===10 ? notes().filter(([who])=>who!==name).map(([,pic])=>pic) :
      id===7&&name!=='小橘'?['cat-box']:[]
    ensureReportArt().then(()=>Promise.all([readImage('scenes',photo),readImage('portraits',face),
      pic?readImage('portraits',pic):null,...company.map(p=>readImage('portraits',p))])).then(([picture,portrait,guest,...others])=>{
      if(closed || !block.isConnected)return
      const src=newspaper(id,picture,portrait,guest,others)
      block.replaceChildren()
      const enlarge=elem(block,'button','d7-thumb','',()=>{
        dialog=elem(document.body,'dialog','d7-enlarged','')
        dialog.setAttribute('aria-label','莫斯科生存周报')
        const frame=elem(dialog,'div','d7-print','')
        const bigImg=image.cloneNode()
        bigImg.style.cssText='user-select:auto;-webkit-user-select:auto;-webkit-touch-callout:default'
        frame.append(bigImg)
        const controls=elem(frame,'div','d7-row','')
        downloadLink(controls,src,id)
        const back=elem(controls,'button','','返回',()=>dialog.close())
        elem(frame,'small','','手机端可长按上方周报图片直接保存到相册')
        back.autofocus=true
        dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
        dialog.onkeydown=e=>{if(e.key==='Escape')e.stopPropagation()}
        dialog.onclose=()=>dialog.remove()
        dialog.showModal()
      })
      enlarge.setAttribute('aria-label','放大周报')
      const image=new Image()
      image.src=src
      image.alt='莫斯科生存周报 · '+W.titles[id]
      image.style.cssText='user-select:auto;-webkit-user-select:auto;-webkit-touch-callout:default'
      enlarge.append(image)
      const info=elem(block,'div','d7-info','<b>莫斯科生存周报</b><small>第 '+two(s.day||1)+' 天　·　'+W.words()+' 词<br>'+s.money+' ₽　·　'+achUnlocked.length+' 枚徽章</small>')
      downloadLink(info,src,id)
      elem(info,'small','','点左图放大，长按图片也可保存')
    }).catch(error=>{
      console.error('Report rendering failed',error)
      block.textContent='周报生成失败。请重新打开本页再试。'
    })
    if(id>=5 && W.endings().length>1)btn('换一个结局上头版',()=>W.go('7.choose'))
    btn('浏览第一季结局',()=>W.gallery())
    if(id>=5)btn('全季俄语回顾 · 120 句',()=>reviewSeason())
    btn('重新启程',()=>W.restart())
  }
  window.weekReport=weekReport
})()
