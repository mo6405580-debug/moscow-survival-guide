// Days 4–5. A screen may be redrawn after any menu, load, or translation.
;(() => {
  const flag = () => W.f()
  const route = (title, node, change, note = '', hot = false, parent = panel) => {
    const origin = s.w.node
    return btn(title, () => {
      if (s.w.node !== origin) return
      // A translation can consume the cash shown when the choice was first drawn.
      if (change?.money < 0 && s.money < -change.money) {
        W.go(s.w.node === '4.deal' ? '4.camera' : s.w.node)
        return
      }
      W.go(node, change || {})
    }, note, hot, parent)
  }
  const metZoya = () => s.gift || s.remind || s.d2?.jam || W.bond('zoya') > 0
  const coldCost = n => W.has('scarf') ? Math.ceil(n/2) : n
  const coldNote = n => (W.has('scarf') ? '围巾挡风 · ' : '') + '饱腹 −' + coldCost(n)
  const response = (id, message) => elem(panel, 'div', 'wd45-response',
    item(id) + '<span>' + message + '</span>')
  const closeup = (id, friend = '') => storyPhoto(id,{stage:true,collect:!!friend,friend})
  const medicinePrice = 240
  const helperName = id => id==='anna'?'安娜':'奥列格'
  function receipt(paid = false) {
    const payer = paid && flag().paidBy5
    const id = paid ? 'pharmacy-'+(payer||'paid') : 'pharmacy-slip'
    if (paid) rememberPhoto(id,flag().helper5)
    const label = payer ? '✓ '+helperName(payer)+'垫付' : paid ? '✓ 我已付款' : '核对小票'
    elem(panel,'button','wd45-receipt',assetTag('moments',id,'','')+'<span>'+label+
      '　<b>'+medicinePrice+' ₽</b><small>'+(payer?'记下名字，下回请喝茶。':'от простуды')+'</small></span><i>放大</i>',()=>openPhoto(id))
  }
  const plans = () => flag().plans4 || []
  const finishPlan = (id, change = {}) => ({
    ...change, flags: {...change.flags, plans4: [...plans(), id]}
  })
  const slides = [
    ['flea', '旧货摊', '镜头看着我，我也用镜头看着它们。'],
    ['market', '雪后早市', '蓝白篷下的茶炊冒着热气。连这张相纸都好像是暖的。'],
    ['courtyard', '公寓的窗', '八号楼，右边那扇绿门。现在我不用翻入住卡了。']
  ]
  const albumButton = () => {
    if (flag().photos?.length) btn(item('camera') + '翻开隐藏相册', window.weekAlbum, '泽尼特 · ' + flag().photos.length + ' 张底片')
  }
  window.weekAlbum = function () {
    const photos = flag().photos || []
    if (!photos.length) return
    let i = 0
    function view() {
      const [id, name, caption] = slides.find(([id]) => id === photos[i]) || slides[0]
      popup('泽尼特 · ' + (i+1) + ' / ' + photos.length, '')
      const frame=elem(pop,'figure','wd45-print','')
      storyPhoto('film-'+id,{parent:frame,title:name})
      elem(frame,'figcaption','','<b>' + name + '</b>　' + caption)
      if (photos.length > 1) btn('下一张底片', () => { i = (i+1) % photos.length; view() }, '', false, pop)
      btn('收好相册', hidePop, '', true, pop)
    }
    view()
  }

  function transferMap(step) {
    const turn = step > 0
    const map = elem(panel,'div','wd45-map','')
    // Fictionalized interchange, drawn as two parallel wayfinding strips for small screens.
    const line = (tone, n, name, direction) =>
      '<div class="wd45-line ' + tone + '"><i>' + n + '</i><span>' + name + '</span><b>' + direction + '</b></div>'
    map.innerHTML = turn
      ? line('wd45-red','1','Охотный Ряд','Пересадка') + line('wd45-out','↗','Выход в город','→')
      : line('wd45-blue','3','Площадь Революции','Синяя') + line('wd45-red','1','Охотный Ряд','Красная')
  }
  const wrongWay = (line, exit) => W.go('4.detour', {
    label: line ? '绕到蓝线去了' : exit ? '顺着人群出了站' : '绕回了原来的站台', mins:20, food:-10,
    mishap: line ? '想坐红线看广场，先坐蓝线看了一站隧道。' : exit ?
      '跟着人群换乘，直接换到了地面。' : '在地铁里走了二十分钟，又遇上了同一个拉琴的姑娘。',
    flags:{wrong4:line?'blue':exit?'exit':'loop'}
  })
  function turnButtons(step) {
    transferMap(step)
    const row = elem(panel,'div','wd45-turns','')
    for (const [arrow,word,ok] of [['←','左转',step===2],['↑','直走',step===1],['→','右转',false]]) {
      elem(row,'button','', '<b>' + arrow + '</b>' + word, () => {
        if (!ok) return wrongWay(false, word==='右转')
        if (step===1) W.go('4.corner', {mins:2})
        else W.go('4.arrive', {mins:3, label:'在猎人商行站换上红线', learned:['d4_transfer','d4_straight','d4_right']})
      })
    }
  }

  function coinOffer() {
    if (!W.has('coin')) return
    btn(item('coin')+'卖掉小橘送的纪念币', () => {
      popup('1980 年的莫斯科','奥列格没记错。'+(s.w.node==='4.hub'?'隔壁桌的旧货商接过硬币，掏出放大镜。':'旧货商拿放大镜照了照那枚硬币。')+'\n“六百卢布。咦，边上这两个小牙印是怎么回事？”')
      btn('成交，收下 600 ₽', () => {
        if (!W.has('coin')) return hidePop()
        W.go(s.w.node, {label:'卖出小橘送的纪念币',money:600,remove:['coin']})
      },'保留小橘的快递记录',true,pop)
      btn('还是留着做纪念',hidePop,'',false,pop)
    },'+600 ₽ · 不占用下午时段')
  }

  function darkroom() {
    const taken = flag().photos || []
    const last = slides.find(([id])=>id===taken.at(-1))
    W.scene(last?.[0] || 'flea','取景器里的莫斯科',
      last ? '咔嚓。' + last[2] + (taken.length===3 ? '\n卷片杆转不动了，三格正好拍完。' : '\n胶卷还剩 '+(3-taken.length)+' 格。') :
        '谢过收藏家，我又回到旧货摊。摊主送了我一截试机胶卷。\n“还剩三格，想拍什么？”', 'me')
    if (last) {
      // Preserve every exposed frame on reload, even if the roll was only partly used.
      for (const id of taken) rememberPhoto('film-'+id)
      closeup('film-'+last[0])
    }
    const row = elem(panel,'div','wd45-film','')
    for (const [id, name] of slides) {
      const hasPhoto = taken.includes(id)
      const shot = elem(row,'button',hasPhoto?'wd45-taken':'',
        (hasPhoto?assetTag('moments','film-'+id,'',''):assetTag('scenes',id,'',''))+'<span>'+(hasPhoto?'✓ ':'')+name+'</span>',
        () => { window.Sound?.shutter(); W.go('4.photos',{label:'按下快门 · '+name,mins:10,flags:{photos:[...taken,id]},learned:['d4_beautiful']}) })
      shot.disabled = hasPhoto
    }
    if (taken.length) {
      albumButton()
      route('背好相机，继续行程','4.hub',null,'留下 '+taken.length+' 张照片 · 背包里能翻相册',true)
    }
  }

  // Keep the lettering when the dialogue closes or the fifth day is replayed.
  // The buttons below the scene are also the hit areas on the shopfronts.
  const shops = [['ПОЧТА','邮局'],['АПТЕКА',''],['ПЕКАРНЯ','面包房']]
  const fronts = elem($('world'),'div','wd45-fronts','')
  fronts.lang='ru'
  fronts.setAttribute('aria-hidden','true')
  for (const [name] of shops) elem(fronts,'span','',name)

  function fare() {
    const card = W.has('troika')
    const balance = flag().balance ?? (card ? 200 : 0)
    const fee = card ? Math.max(0,57-balance) : 150
    W.scene('metro',card?'人潮里的小蓝卡':'挤到售票窗前',
      '铜灯一盏接一盏。人群把我推到了闸机口，我只来得及掏出钱包。' +
      (card ? '\n交通卡里还剩 <b>' + balance + ' ₽</b>。' : '\n身后的人已经把纸票捏出了折痕。'),'me')
    W.ru('d4_metro_busy')
    if (s.money >= fee) {
      route(card ? item('troika')+'刷三套车卡' : item('bus-ticket')+'买一张单程票','4.transfer',{
        label:card?'刷卡进站 · 57 ₽':'购买单程票', money:-fee, mins:3,
        flags:card?{balance:Math.max(0,balance-57)}:{}, learned:['d4_metro_busy']
      },card ? (fee?'补足 '+fee+' ₽，刷卡进站':'卡内扣 57 ₽，剩 '+(balance-57)+' ₽') : '150 ₽',true)
    } else {
      para('零钱不够。两名中国游客正在售票窗前比画，想找人问路。')
      W.ru('d4_tourist')
      route('帮游客问路，搭伴进站','4.transfer',{
        label:'帮游客翻译，换来一张车票', mins:12, learned:['d4_tourist','d4_thanks']
      },'他们请你坐一趟地铁',true)
    }
  }

  Object.assign(weekScenes,{
    '4.start'() {
      W.scene('hall','门缝里的一根红线',
        '拉开门，一根红线从 41 室的门垫一直绕到我的鞋带上。小橘用爪子按住线头，不肯松。','cat-stare')
      const trust = W.bond('cat')
      route('坐下来，陪小橘绕毛线','4.delivery',{
        label:'收下小橘的毛线球', mins:trust?5:15, bonds:{cat:trust?1:2}, add:['yarn']
      },trust?'5 分钟 · 摸摸它的下巴':'15 分钟 · 让它认认你的味道',true)
      if (trust >= 2) route('把它送来的线球装进包','4.delivery',{label:'收下小橘的毛线球',add:['yarn']})
      else route('解开鞋带，赶早高峰','4.gate',{label:'把毛线留给小橘',mins:12,cold:5},'线球留在门外')
    },
    '4.delivery'() {
      const clue = s.d2?.jam ? '我认得那行字，草莓酱的瓶盖上也有。是佐娅奶奶！' :
        metZoya() ? '原来是 17 路车上那位系花头巾的奶奶。' :
          '奥列格探出头。“佐娅奶奶的。她在早市的茶炊旁卖围巾，戴红花头巾。”'
      W.scene('hall','包裹没有寄件人',
        '线球里卷着一张公交票，背面写着 <b>Зоя</b>。'+clue+'\n小橘松开爪子。我的鞋带又多了个结。','cat-purr')
      closeup('yarn-ticket','cat')
      itemTray(['yarn'])
      route('收好毛线，出门坐地铁','4.gate',{label:'走到地铁站',mins:12,cold:5},'',true)
    },
    '4.gate':fare,
    '4.transfer'() {
      W.scene('interchange','换乘 · 剧院站',
        '我要去猎人商行站。车门打开，广播声被一长串脚步淹掉了。\n听广播，选一条换乘线。')
      W.line('Станция «Театральная». Пересадка на станцию «Охотный Ряд».','剧院站到了。可换乘至猎人商行站。')
      W.ru('d4_transfer')
      transferMap(0)
      const row = elem(panel,'div','wd45-turns','')
      elem(row,'button','wd45-blue','③　蓝线',()=>wrongWay(true))
      elem(row,'button','wd45-red','①　红线',()=>W.go('4.crossing',{label:'找到红线换乘通道',mins:2,learned:['d4_transfer']}))
    },
    '4.crossing'() {
      W.scene('interchange','通道 · 第一个路口','一个背着琴盒的姑娘停下来，替我指路。她说了两个方向，先往哪儿走？')
      closeup('metro-violin')
      W.ru('d4_straight')
      turnButtons(1)
    },
    '4.corner'() {
      W.scene('interchange','通道 · 第二个路口','背琴盒的姑娘拐进了人群。我走到第二个岔口，右边灌进一股冷风。')
      W.ru('d4_straight')
      W.ru('d4_right')
      turnButtons(2)
    },
    '4.detour'() {
      const way = flag().wrong4
      W.scene('interchange',way==='blue'?'蓝线的下一站':way==='loop'?'这地方怎么眼熟':'台阶上有雪',
        (way==='blue'?'列车开出去一站，我还在琢磨红线的标牌为什么是蓝的。我坐了趟反向车。':
          way==='loop'?'又是那个红琴盒！姑娘回头笑了。“还没找到？来，我给你画。”':'琴盒上的雪花让我回过神来。她要出站，我得换乘！我折回去问了站务员。')+
        '\n绕了 20 分钟，饱腹 −10。'+(way==='loop'?'她':'站务员')+'在纸上画了两道箭头。','me')
      closeup('metro-'+way)
      elem(panel,'div','wd45-route-note','<b>①　Охотный Ряд</b><i>↑　←</i>')
      W.ru('d4_transfer')
      W.ru('d4_straight')
      route('按图走 · 红线，直走再左转','4.arrive',{label:'跟着指引找到红线',learned:['d4_transfer','d4_straight','d4_right']},'这次不跟人群了',true)
    },
    '4.arrive'() {
      W.scene('interchange','第一趟早高峰',
        '红线的列车刚进站，就有人拍了拍我的肩膀。“请问，去剧院站怎么走？”\n'+
        (flag().wrong4?'我把纸条翻了个方向，照着来路比画。那两道箭头又派上用场了。':'我学着背琴盒的姑娘，指了指来路。这回，轮到我带路了。'),traveler()+'-happy')
      closeup('metro-arrive')
      W.ru('d4_thanks')
      route('办完上午的事，去喝杯热茶','4.hub',{label:'热茶和自带的午餐',at:'12:00',food:25,learned:['d4_metro_busy','d4_thanks']},'中午 12:00 · 饱腹 +25',true)
    },
    '4.hub'() {
      const done = plans()
      W.scene('cafe','午后的两段空闲',done.length===2 ?
        '玻璃窗上结了层薄霜。用手指擦开一小块，街灯已经亮了。' :
        '下午能跑两处，至少去一处。'+(done.length?'还来得及再去一个地方。':'茶凉之前，挑好第一站。'),'me')
      const row = elem(panel,'div','wd45-plans','')
      for (let i=0;i<2;i++) {
        const label = {stall:'插画摊',camera:'旧相机',yarn:'红毛线'}[done[i]]
        elem(row,'span', label?'wd45-done':'', (i?'16:00':'13:00') + '　' + (label?'✓ '+label:'待安排'))
      }
      if (done.length < 2) {
        if (!done.includes('stall')) route(item('postcard')+'去印刷店找安娜','4.postcard',null,'筹备插画咖啡摊')
        if (!done.includes('camera')) route(item('camera')+'逛伊兹迈洛沃跳蚤市场','4.camera',null,'一台蒙尘的泽尼特')
        if (W.has('yarn') && !done.includes('yarn')) route(item('yarn')+'找佐娅奶奶归还毛线','4.zoya',null,metZoya()?'去早市找熟人':'茶炊旁，红花头巾')
        if (!W.has('yarn') && !done.includes('yarn')) para('红毛线还留在 41 室门口。')
      }
      if (done.length) route('坐车回 42 室','4.evening',{label:'回到 42 室',at:'20:00',cold:10},'结束今天的行程 · '+coldNote(10),done.length===2)
      albumButton()
    },
    '4.postcard'() {
      W.scene('press','安娜的样张',
        '安娜把样张夹在灯串下面。两排莫斯科的风景正中间，夹着一张熟睡的小橘。\n“菜单排好就能开印，帮我校对一下？”','anna-smile')
      closeup('postcard-cat')
      W.ru('d4_postcard')
      route('一起排双语菜单','4.menu',{at:plans().length?'16:00':'13:00',label:'陪安娜打样',learned:['d4_postcard']},'占用一个下午时段',true)
      route('先看看别的安排','4.hub')
    },
    '4.menu'() {
      const swapped = flag().swapped4 !== false
      W.scene('press','印前校对',
        '安娜正在画杯子。我负责把俄语标签贴回去。样张上，桂花拿铁排在第一行。','anna-smile')
      const paper = elem(panel,'div','wd45-paper','<b>42　 /　 КОФЕ</b>')
      const latte = 'Латте с османтусом', wine = 'Глинтвейн'
      const swap=()=>W.go('4.menu',{flags:{swapped4:!swapped}})
      let first
      const entry = (zh,ru) => {
        const row=elem(paper,'div','','<span>'+zh+'</span>')
        const tag=elem(row,'button','wd45-sticker',ru,()=>{
          if(first&&first!==tag)return swap()
          first=first?null:tag
          tag.setAttribute('aria-pressed',String(!!first))
          hint.textContent=first?'再点另一张完成对调':'点两张俄文纸签可以交换位置'
        })
        tag.lang='ru'
        tag.setAttribute('aria-pressed','false')
      }
      entry('桂花拿铁',swapped?wine:latte)
      entry('俄式热红酒',swapped?latte:wine)
      const hint=elem(paper,'small','wd45-tip','点两张俄文纸签可以交换位置')
      hint.setAttribute('aria-live','polite')
      W.line('Латте с османтусом, пожалуйста.','请给我一杯桂花拿铁。')
      W.line('Глинтвейн','俄式热红酒。')
      const actions=elem(panel,'div','wd45-proof-actions','')
      btn('上下对调',swap,'',false,actions)
      if (swapped) route('确认印刷','4.typo',flag().proofed4 ? {} : {
        label:'把拿铁印成了热红酒',mishap:'拿铁里没有奶，原来我把它印成了热红酒。',mins:5,flags:{proofed4:true}
      },'检查下第一行',true,actions)
      else route('确认印刷','4.printed',finishPlan('stall',{
        label:'印好双语菜单与明信片',mins:90,food:-8,bonds:{anna:2},
        add:['postcard'],flags:{stall:true},learned:['d4_postcard','d4_beautiful']
      }),'印好菜单与明信片',true,actions)
    },
    '4.typo'() {
      W.scene('press','幸好只是校样','“Глинтвейн 是热红酒。要真这么卖，早班车上的人可就热闹了。”','anna-laugh')
      route('把拿铁换回第一行','4.menu',{flags:{swapped4:false}},'',true)
    },
    '4.printed'() {
      const back=!!flag().back4
      W.scene('press','第一张归你',
        (back?'两个签名旁边多了一枚爪印。“小橘也算合伙人？”':'安娜签了名，把笔递给我。我也签上名字，等墨水干透，才敢把明信片翻过来。')+
        '\n“周三试营业。你收钱，我负责把小橘从桌子上抱下去。”','anna-smile')
      rememberPhoto('postcard-cat','anna')
      rememberPhoto('postcard-signed','anna')
      closeup(back?'postcard-signed':'postcard-cat')
      W.ru('d4_beautiful')
      route(back?'翻回正面 · 看小橘':'翻到背面 · 看签名','4.printed',{flags:{back4:!back}})
      route(item('postcard')+'把明信片夹进手记','4.hub',null,'周三去博物馆街出摊',true)
    },
    '4.camera'() {
      W.scene('flea','角落里的泽尼特',
        '一只旧皮套压着摊布。拉开扣子，里面是台胶片相机。摊主抬起一根手指，又补了两百。\n<b>开价 1,200 ₽</b>，可以还价。','me')
      closeup('camera-case')
      W.ru('d4_camera')
      coinOffer()
      if (s.money < 500 && !flag().translated4) {
        W.ru('d4_tourist')
        route('替旁边的中国游客翻译','4.camera',{label:'帮游客问路兼砍价',mins:15,money:500,
          flags:{translated4:true},learned:['d4_tourist','d4_thanks']},'15 分钟 · 谢礼 +500 ₽')
      }
      if (s.money >= 500) {
        route(W.text('d4_too_much'),'4.deal',{flags:{price4:500},learned:['d4_too_much']},'跟摊主还价')
        if (s.money>=1200) route('照价买下','4.deal',{flags:{price4:1200}},'1,200 ₽')
      } else if (flag().translated4) para('他最低肯收 500 ₽，兜里还差 '+(500-s.money)+' ₽。')
      route('把皮套扣好，先看看别处','4.hub')
    },
    '4.deal'() {
      const price = flag().price4
      W.scene('flea','摊主的最后报价',
        price===500?'“五百？你把我下一句也给说了。”摊主把皮带在掌心里绕好。':'摊主点头的速度，让我怀疑自己应该还个价。','me')
      W.ru('d4_deal')
      route(item('camera')+'付 '+price+' ₽，接过相机','4.owner',finishPlan('camera',{
        label:'买下泽尼特',money:-price,at:plans().length?'16:00':'13:00',mins:60,cold:12,
        add:['camera'],learned:['d4_camera','d4_deal']
      }),'占用一个下午时段 · '+coldNote(12),true)
      route('先不买，再逛逛','4.camera')
    },
    '4.owner'() {
      W.scene('cafe','桌边的收藏家',
        '我刚把相机往桌上一放，隔壁桌的摄影师放下了咖啡。\n“三千卢布，连皮套。怎么样？”','me')
      closeup('camera-offer')
      route('留下，试一卷胶片','4.photos',{label:'留下泽尼特'},'解锁隐藏相册',true)
      route('转卖给收藏家','4.sold',{label:'出售泽尼特',money:3000,remove:['camera'],flags:{sold4:true}},'收 3,000 ₽ · 净赚 '+(3000-flag().price4)+' ₽')
    },
    '4.sold'() {
      W.scene('cafe','对着镜子笑一个',
        '摄影师装好胶卷，招呼我坐到他身边。我们俩挤进咖啡馆的穿衣镜里。咔嚓。\n“这张合影归你。等我洗出来，寄给你。”',traveler()+'-happy')
      closeup('camera-collector')
      route('写下地址，互道再见','4.hub',null,'净赚 '+(3000-flag().price4)+' ₽',true)
    },
    '4.photos':darkroom,
    '4.zoya'() {
      const greeting = s.d2?.jam ? '远远瞧见我，她先问：“草莓酱甜不甜？”' :
        s.gift ? '“那个多买了一张票的孩子！”她一眼认出了我。' :
        metZoya() ? '我朝她挥挥手。“17 路，博物馆站，还记得吗？”' :
          '茶炊旁，一位系红花头巾的奶奶正低头找东西。我把写着 Зоя 的纸片给她看。'
      W.scene('market','毛线的另一头',
        greeting+'\n我露出包里那截红线头。她从篮子里摸出两根织针，针上恰好留着一截同色的线。','zoya-smile')
      W.ru('d4_yarn')
      route(item('yarn')+'把线球交还给她','4.voice',{
        at:plans().length?'16:00':'13:00',label:'把毛线球还给佐娅',cold:8,remove:['yarn'],learned:['d4_yarn']
      },'占一时段 · 收藏保留 · '+coldNote(8),true)
      route('跟奶奶约好晚点再来','4.hub')
    },
    '4.voice'() {
      W.scene('market','一条发往中国的语音',
        '她接上线头，织完最后一针，才腾出手拿手机。孙女在中国留学，刚发来一条语音。\n“帮我回她，围巾织好了。告诉她……我不催她回来。”','zoya-smile')
      closeup('scarf-message')
      storyPhoto('scarf-stitch',{collect:true,friend:'zoya'})
      W.ru('d4_grandd')
      const msg = (text,first) => route(text,'4.scarf',finishPlan('yarn',{
        label:'帮佐娅给孙女回语音',mins:60,bonds:{zoya:2},add:['scarf'],
        flags:{voice4:first},learned:['d4_grandd','d4_scarf','d4_try_cn']
      }),first?'说完，把手机递给奶奶':'带奶奶一起说中文')
      msg('“你安心念书，围巾已经织好啦。”',true)
      msg('“我们想你了。你听，奶奶学会了……”',false)
    },
    '4.scarf'() {
      W.scene('market','多织的那一条',
        (flag().voice4?'奶奶赶在我松手前补了一声中文的“你好”。':'奶奶对着手机，郑重地说了句“你好”。隔了几秒，那边回了一声俄语的“Привет!”')+
        '\n孙女那条包在牛皮纸里，旁边还有条厚围巾。奶奶把它绕上我的脖子。“这条归你。”','zoya-smile')
      closeup('scarf-finish','zoya')
      W.ru('d4_try_cn')
      W.ru('d4_scarf')
      route(item('scarf')+'把围巾往上拉了拉','4.hub',null,'已戴好 · 此后户外寒冷消耗减半',true)
    },
    '4.evening'() {
      const home = W.has('scarf')?'大衣领子里连片雪都没进。安娜伸手捏捏围巾。“佐娅的手艺！”':
        '进屋才发现，领子上结了一小圈冰。安娜指了指暖气，让我把外套搭过去。'
      W.scene('dinner','筷子课',
        home+'她摆好两根筷子和一粒豌豆。\n“你今天都能坐地铁了，我总能把它夹起来吧？”','anna-smile')
      W.ru('d4_chopstick')
      albumButton()
      route('教她把下面那根筷子固定住','4.night',{label:'在厨房教安娜用筷子',at:'21:00',bonds:{anna:1},food:35,learned:['d4_chopstick']},'一起吃晚饭',true)
      route('把豌豆换成一块面包','4.night',{label:'给安娜换了个大目标',at:'21:00',food:40,flags:{bread4:true},learned:['d4_chopstick']},'从简单的开始')
    },
    '4.night'() {
      W.scene('dinner','周一 · 收工',
        (flag().bread4?'安娜夹起一整块面包，郑重宣布结束训练。':'豌豆从筷子尖蹦出去。小橘从桌底探出一只爪子，稳稳按住了它。')+
        (W.has('scarf')?'\n睡前我把围巾挂在门边，明早出门一伸手就能拿到。':'\n暖气片下那摊水，是刚才藏在领子里的雪。'),'anna-laugh')
      closeup(flag().bread4?'chopstick-bread':'chopstick-pea','anna')
      const loot = ['postcard','scarf','camera','yarn'].filter(id=>W.has(id))
      if (loot.length) itemTray(loot)
      albumButton()
      btn('熄灯，进入第 05 天',()=>weekNext(5),'周二 · 又降温了',true)
    },

    '5.start'() {
      fx('fever',0)
      const scarf = W.has('scarf')
      W.scene('bedroom-dawn','水壶响了三遍',
        '第三遍我才听出，响的是闹钟。嗓子发干，额头滚烫，脑袋一跳一跳地疼。'+
        (scarf?'\n门边那条围巾还带着昨天的茶香。我把它一直裹到鼻尖。':'\n昨晚化在领子里的雪，好像全钻进了脑袋。'),traveler()+'-cold')
      if (scarf) response('scarf','佐娅的围巾 · 少走 15 分钟，少消耗 20 点饱腹')
      W.ru('d5_fever')
      W.ru('d5_headache')
      route('穿上外套，去找药店','5.street',{
        label:scarf?'裹紧佐娅的围巾出门':'头疼发热，慢慢走出门',mins:scarf?15:30,cold:40,
        learned:['d5_fever','d5_headache']
      },(scarf?'15 分钟 · ':'30 分钟 · ')+coldNote(40),true)
    },
    '5.street'() {
      W.scene('street','三块招牌',
        '走到早市的街角，我跺了跺冻僵的脚。哪一家才是药店？点招牌或下面的店名进门。','me')
      const signs=elem(panel,'div','wd45-signs','')
      signs.lang='ru'
      for (const [name,wrong] of shops) {
        elem(signs,'button','', name,()=>wrong?
          W.go('5.redirect',{mins:5,cold:4,label:'误进'+wrong,mishap:'发烧去买药，先进了'+wrong+'。',flags:{door5:wrong}}):
          W.go('5.symptoms',{mins:5,label:'找到药店',learned:['d5_pharmacy']}))
      }
      const hint=elem(panel,'details','wd45-clue','<summary>需要提示？听店名或查译</summary>')
      hint.append(W.ru('d5_pharmacy'))
    },
    '5.redirect'() {
      const post = flag().door5==='邮局'
      W.scene('street','好像走错了',
        (post?'推开门，一个人递给我一张寄件单。ПОЧТА，邮局。':'刚推开门，热面包的香气就飘出来了。ПЕКАРНЯ，面包房。')+
        '\n我又退回街上。这回能看清隔壁的绿色十字了。','me')
      panel.classList.add('wd45-redirect')
      storyPhoto(post?'street-post':'street-bakery')
      response(post?'list':'bread','多绕了 5 分钟 · '+coldNote(4))
      route('走进隔壁的 АПТЕКА','5.symptoms',{label:'由店员指路来到药店',learned:['d5_pharmacy']},'',true)
    },
    '5.symptoms'() {
      W.scene('pharmacy','隔着一层玻璃',
        '药剂师把柜台上的小喇叭往我这边转了转。\n“哪里不舒服？”\n我得先说清楚自己在<b>发烧</b>。')
      closeup('pharmacy-counter')
      W.line('Что вас беспокоит?','您哪里不舒服？')
      line('d5_stomach',()=>W.go('5.wrong',{label:'症状说岔了',flags:{miss5:'stomach'},mins:3,mishap:'本想说发烧，开口先说了胃。'}))
      line('d5_fever',()=>W.go('5.counter',{label:'向药剂师说明发烧',learned:['d5_fever']}))
      line('d5_headache',()=>W.go('5.more',{label:'先说明头疼',learned:['d5_headache']}))
      helpButton()
    },
    '5.more'() {
      W.scene('pharmacy','还有呢？','“头疼，我记下了。还发烧吗？”药剂师指指自己的额头。')
      closeup('pharmacy-counter')
      W.line('Есть температура?','有发烧吗？')
      route(W.text('d5_fever'),'5.counter',{label:'补充说明发烧',learned:['d5_fever']},'告诉她另一处不舒服的地方',true)
      helpButton()
    },
    '5.counter'() {
      W.scene('pharmacy','对上取货单',
        flag().miss5 ? '她的手指在 <b>от простуды</b> 下划了一道。“就找这两个词。”' :
          '药剂师指着取货单的第二行。“对一下标签。哪一盒写的是这两个词？”')
      closeup('pharmacy-slip')
      W.ru('d5_cold_med')
      const shelf = elem(panel,'div','wd45-shelf','')
      for(const [name,id] of [['Витамины','vitamin'],['От желудка','stomach'],['От простуды','cold']]) {
        const excluded = (flag().ruledOut5||[]).includes(id)
        const box = elem(shelf,'button','wd45-'+id,assetTag('moments','pack-'+id,'','')+'<span lang="ru">'+name+'</span>',()=>id==='cold'?
          W.go('5.pay',{label:'核对药店取货单',learned:['d5_cold_med']}) :
          W.go('5.wrong',{label:'看错了取货标签',mins:3,flags:{miss5:id,ruledOut5:[...(flag().ruledOut5||[]),id]},
            mishap:id==='vitamin'?'药店听力考试，差点把维生素当成了取货单上的药盒。':'额头在发烫，我却盯着胃药的标签。'}))
        box.disabled = excluded
        if (excluded) box.setAttribute('aria-label', name+'，已排除')
      }
      helpButton()
    },
    '5.wrong'() {
      const vitamin=flag().miss5==='vitamin', atShelf=flag().ruledOut5?.length
      W.scene('pharmacy','先等等',
        (vitamin?'“Витамины 是维生素。”':'“Желудок 是胃。”')+
        (atShelf?'她把那盒推到一边，指了指额头，确认自己没听错。':'她指着胃，又指指我的额头。“你刚才是想说发烧吗？”'),'me')
      closeup(atShelf?'pack-'+flag().miss5:'pharmacy-counter')
      W.ru(vitamin?'d5_vitamin':'d5_stomach')
      W.ru('d5_fever')
      route('告诉她发烧了，再核对一遍','5.counter',{learned:[vitamin?'d5_vitamin':'d5_stomach','d5_fever']},'注意取货单里的 простуды',true)
      helpButton()
    },
    '5.help'() {
      const needCash = flag().cashHelp5
      W.scene('pharmacy',needCash?'差一张小票的钱':'借我一句俄语',
        (needCash?'取货单已经对上，可我还差 '+(medicinePrice-s.money)+' ₽。':'药剂师停下来，等我找个能帮忙翻译的人。')+
        (s.bat>1?'\n隔着手套按不准号码。我把手套咬了下来。':
          '\n'+(s.bat?'手机只剩最后一格电。':'手机黑屏了。')+'药剂师把柜台上的座机推了过来。'),'me')
      closeup(s.bat>1?'pharmacy-mobile':'pharmacy-landline')
      for(const id of ['anna','oleg']) {
        const name=helperName(id)
        route(face(id+'-smile')+'打给'+name,'5.call',{label:'请'+name+(needCash?'帮忙垫付':'帮忙翻译'),flags:{helper5:id,landline5:s.bat<=1},mins:5,bat:s.bat>1?-1:0,bonds:{[id]:1}},
          (W.bond(id)>=2?'熟悉的声音':'开免提')+(s.bat>1?' · 电量 −1%':' · 用店里的座机'))
          .classList.add('wd45-call')
      }
    },
    '5.call'() {
      const anna=flag().helper5==='anna', cash=flag().cashHelp5
      W.scene('pharmacy',helperName(flag().helper5)+(flag().landline5?' · 药房座机':' · 电话'),
        (anna?'“你发烧了？我去跟店里换个班。”':'“等一下，我得把小橘从电话上拿下去。”')+
        (cash?'\n“先别掏零钱了。请她确认一遍，是两百四十对吗？”':
          '\n“跟我说，температура 是发烧。”药剂师点点头，摊开取货单。“再找找 от простуды。”'),anna?'anna-worry':'oleg-worry')
      closeup('pharmacy-slip')
      if (cash) W.line('Двести сорок рублей, верно?','两百四十卢布，对吗？')
      else {
        W.ru('d5_fever')
        W.ru('d5_cold_med')
      }
      route('照着复述，请药剂师核对','5.pay',{
        label:cash?'和朋友核对小票金额':'在朋友帮助下核对取货单',
        learned:cash?[]:['d5_fever','d5_cold_med']
      },cash?'请药剂师确认 240 ₽':'药剂师把取货单和纸袋一起递过来',true)
    },
    '5.pay'() {
      const cost=medicinePrice, helper=helperName(flag().helper5)
      W.scene('pharmacy','窗口的纸袋',
        '药剂师把盒子装好，小票就夹在纸袋里。'+
        (s.money>=cost?'':flag().helper5?'\n'+helper+'还在线上。“我给店里转账。你的零钱留着。”':'\n我把口袋翻了个底朝天，还差 '+(cost-s.money)+' ₽。'),'me')
      closeup('pharmacy-bag')
      receipt()
      if (s.money>=cost) route(item('medicine')+'付钱，收好纸袋','5.home',{
        money:-cost,at:'14:00',add:['medicine'],label:'付款后回到公寓',cold:6
      },'−240 ₽ · 走回家，睡到下午 · '+coldNote(6),true)
      else if (!flag().helper5) helpButton('钱不够，打电话请朋友帮忙')
      else route('请'+helper+'帮忙结账','5.home',{
        flags:{paidBy5:flag().helper5},at:'14:00',cold:6,add:['medicine'],label:helper+'替我付了 240 ₽'
      },'走回家，睡到下午 · '+coldNote(6),true)
    },
    '5.home'() {
      fx('warm',2200)
      const {helper5} = flag(), close = W.bond('anna') >= 2
      const news = helper5==='anna' ? '“换到班了。”安娜把蜂蜜和柠檬搁在床头。' :
        helper5==='oleg' ? '“奥列格说你在药店打了电话。”安娜请了半天假，连外套都没顾上脱。' :
          '“怎么只在冰箱上贴了张条子？”她把门带上。“我跟店里请了半天假。”'
      W.scene('bedroom','门锁响了两下',
        '一觉睡到下午。钥匙在锁眼里转了两圈，安娜带着一身雪进来了。\n'+news+
        (close?'\n她用手背碰了碰我的额头。我们都没说话。':'\n她从厨房找了把小茶壶，切了两片姜。'),'anna-worry')
      closeup('bedside-lemon','anna')
      receipt(true)
      W.ru('d5_rest')
      if (!helper5) {
        if (traveler()==='male') W.ru('d5_worry')
        else W.line('Почему ты сразу не сказала?','你怎么不早点告诉我？')
      }
      route('腾出床边的椅子，请她坐下','5.tea',{label:'一起喝蜂蜜柠檬水',at:'15:00',food:18,bonds:{anna:1},learned:['d5_rest']},close?'她把我的手连同杯子一起捂住':'一起喝杯蜂蜜柠檬水',true)
      route('我来洗杯子，让她去换衣服','5.tea',{label:'替安娜洗好杯子',at:'15:00',food:15,bonds:{anna:1},flags:{cup5:true},learned:['d5_rest']},'“好。洗完就回被窝去。”')
    },
    '5.tea'() {
      const soup = flag().helper5==='oleg'?'“早上隔着电话都听出来了，嗓子哑成那样。这碗我放门边？”':
        flag().d3Job==='feeder'?'“给你的，热鸡汤。小橘那份，让前天那台喂猫器送去了。”':
        W.bond('oleg')>=2?'“隔着墙听见水壶响了。汤归你，碗记得还我。”':'“听安娜说你不舒服。我多盛了一碗。”'
      W.scene('bedroom','一碗热鸡汤',
        (flag().cup5?'杯子洗好，我刚钻回被窝，':'安娜坐在床边，给我续了半杯蜂蜜水。')+
        '奥列格在门外敲了两下。\n'+soup,'oleg-smile')
      closeup('bedside-soup','oleg')
      W.ru('d5_soup')
      route('请他留下来一起喝','5.heat',{label:'和奥列格分鸡汤',at:'17:00',food:24,bonds:{oleg:1},flags:{sharedSoup5:true},learned:['d5_soup']},'给他也找只碗',true)
      route('隔着门说了声谢谢','5.heat',{label:'喝完奥列格的热汤',at:'17:00',food:32,learned:['d5_soup']},'让邻居早点回家休息')
    },
    '5.heat'() {
      const ivan = flag().chessWin?'“今天先不下棋。上回那一步，我还没想好怎么防。”':
        flag().meterRead?'“别找手电了。2047，我记着呢。”':
        flag().catVisit?'“那位用呼噜声交房租的租户呢？”':'“谁说我是来查水表的？”'
      W.scene('bedroom','暖气片又响了',
        (flag().sharedSoup5?'奥列格把两只空碗摞在一起，出门时替伊万大爷扶了下门。':'刚把空碗搁在床头，门外就响起了伊万大爷的嗓门。')+
        '\n他把暖气阀拧到头，拢着耳朵听了一会儿。'+ivan,'ivan-smile')
      closeup(flag().sharedSoup5?'heat-shared':'heat-solo','ivan')
      W.ru('d5_heater')
      route('给伊万也倒杯热茶','5.cat',{label:'和伊万一起等暖气热起来',at:'19:00',bonds:{ivan:1},flags:{ivanTea5:true},learned:['d5_heater']},'留他坐一会儿',true)
      route('请他替我捎声谢谢给邻居','5.cat',{label:'托伊万向邻居道谢',at:'19:00',bonds:{oleg:1},learned:['d5_heater']})
    },
    '5.cat'() {
      W.scene('bedroom','最后一位访客',
        (flag().ivanTea5?'伊万把空茶杯搁回桌上，刚拉开门，小橘就溜进来了。':'隔壁传来伊万的大嗓门。“42 室托我来道谢！”接着，一团橘色从门缝里挤进来。')+
        (W.has('scarf')?'它在佐娅的围巾上踩了两脚，':'它绕过床边的拖鞋，')+
        '团在我脚背上。'+(W.bond('cat')>=3?'尾巴尖绕住了我的脚踝。':'过了很久，它才慢慢闭上眼睛。'),'cat-purr')
      closeup(W.has('scarf')?'kitten-scarf':'kitten-quilt','cat')
      W.ru('d5_cat_warm')
      route('把被角轻轻盖到小橘身上','5.night',{label:'和小橘窝在一起取暖',at:'22:00',bonds:{cat:2},food:15,flags:{tucked5:true},learned:['d5_cat_warm','d5_better']},'有人替我守着脚边了',true)
      route('不动，等它先睡着','5.night',{label:'听着小橘的呼噜声睡着',at:'22:00',bonds:{cat:1},food:20,learned:['d5_cat_warm','d5_better']})
    },
    '5.night'() {
      W.scene('bedroom','42 室的温度',
        (flag().tucked5?'小橘从被窝里探出脑袋，胡子尖蹭得我发痒。':'等我翻个身，小橘已经把鼻尖埋进尾巴，睡熟了。')+
        (W.has('scarf')?'我把佐娅的围巾收回床边。':'暖气片咔哒一响，脚边跟着呼噜了一声。')+
        '\n我翻开手记，在 дом 旁边写上“房子”。想了想，划掉，改成了“家”。',traveler()+'-happy')
      closeup(flag().tucked5?'kitten-tucked':'kitten-sleeping')
      W.ru('d5_better')
      W.ru('d5_thank_all')
      if (traveler()==='male') W.ru('d5_not_alone')
      else W.line('Ты здесь не одна.','你在这里不是一个人。')
      albumButton()
      btn('跟大家道谢，进入第 06 天',()=>weekNext(6),'周三 · 等雪停',true)
    }
  })

  function helpButton(title) {
    const cash = s.w.node==='5.pay'
    route(title || (s.bat>1?'打电话请朋友翻译':'借柜台的座机求助'),'5.help',{flags:{cashHelp5:cash}},
      cash?'朋友可以帮忙垫付':'安娜或奥列格都能帮忙')
  }
})()
