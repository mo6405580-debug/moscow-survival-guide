// Sunday. Save each completed order, translation and encounter at a scene boundary.
;(() => {
  const rows = [
    ['饮料', '咖啡', '茶'],
    ['温度', '热', '冰'],
    ['要求', '无糖', '加奶', '加柠檬'],
    ['取餐', '堂食', '带走']
  ]
  // Every order names all four options explicitly. The short lines in the book
  // are followed by a customer's clarification, as in real conversation.
  const orders = [
    ['d3_hot_coffee', 'Я буду здесь.', [1,1,1,1], '客人把报纸摊开，眼睛还盯着头版。', '他挪开报纸，给杯子让了一小块地方。', '“给我来杯不加糖的热咖啡，在这儿喝。”'],
    ['d3_cold_tea', 'С собой, пожалуйста.', [2,2,3,2], '跑步的人停在柜台前，睫毛上还挂着冰。', '“对，就是冰的！我跑过来的，正热呢。”', '“冰柠檬茶，带走。对，外头还下着雪。”'],
    ['d3_milk_coffee', 'Горячий, пожалуйста.', [1,1,2,2], '门口那位举着手机，出租车只等他一分钟。', '“赶上了！它比车里还暖和。”', '“热咖啡，加奶，带走。车要开啦！”'],
    ['d3_tea_here', '', [2,1,1,1], '女士指了指靠窗的空位，摘下手套。', '她从包里摸出一块糖。“这是给我孙子的。”', '“热茶，不加糖。窗边那张桌子给我留着呀。”'],
    ['d3_iced_milk', '', [1,2,2,2], '最后一位熟客正在门边收伞，抖落一地雪。', '他摇了摇杯子，听见冰块响，满意地点点头。', '“冰咖啡加奶，带走。嗯，冰的，没说错。”']
  ]
  // Extra orders reuse the same language as the first three, with new combinations.
  enterPhrase('d3_tea_here','Мне горячий чай без сахара. Я буду здесь.','我要一杯热茶，不加糖，在这儿喝。',
    ['Мне','горячий','чай','без сахара.','Я буду здесь.'],['我要','热的','茶','不要糖','我在这里喝。'])
  enterPhrase('d3_iced_milk','Холодный кофе с молоком, пожалуйста. С собой.','我要一杯加奶冰咖啡，带走。',
    ['Холодный','кофе','с молоком,','пожалуйста.','С собой.'],['冰的','咖啡','加奶','请','带走。'])
  enterPhrase('d3_ord_0','Мне горячий кофе, без сахара. Я буду здесь.','我要一杯热咖啡，不要糖，在这儿喝。',
    ['Мне','горячий','кофе,','без сахара.','Я буду здесь.'],['我要','热的','咖啡','不要糖','在这儿喝'])
  enterPhrase('d3_ord_1','Холодный чай с лимоном. С собой, пожалуйста.','一杯冰柠檬茶，请打包带走。',
    ['Холодный','чай','с лимоном.','С собой,','пожалуйста.'],['冰的','茶','加柠檬','带走','请'])
  enterPhrase('d3_ord_2','Кофе с молоком, с собой. Горячий, пожалуйста.','一杯热加奶咖啡，带走。',
    ['Кофе','с молоком,','с собой.','Горячий,','пожалуйста.'],['咖啡','加奶','带走','热的','请'])
  const orderPhraseId = i => i < 3 ? 'd3_ord_' + i : orders[i][0]
  const phrase = order => [W.text(order[0]), order[1]].filter(Boolean).join(' ')
  const drink = picks => picks.map((i,j) => rows[j][i]).join(' · ')
  const correct = (picks, i) => orders[i][2].every((x,j) => picks[j] === x)
  const results = () => W.f().cafeOrders || []
  const score = () => results().filter(correct).length
  const income = () => W.f().d3Job === 'cafe' && score() >= 4 ? 1800 : 1000
  const note = html => elem(panel, 'div', 'd3-note', html)
  // Drafts last only until the current interaction is complete. They are part of
  // the save slot, not globals, so loading an older save restores its own choices.
  function remember(patch){
    Object.assign(W.f(),patch)
    save()
  }
  const dense = () => panel.classList.add('d3-dense')
  const knowsOleg = () => W.bond('oleg') > 0 || !!s.d2?.olegVisited
  const evening = () => MoscowArt.scenes.windowseat ? 'windowseat' : 'kitchen'
  function orderPanel(){
    const n = results().length, order = orders[n], pid = orderPhraseId(n)
    W.scene('cafe', '听单  '+(n+1)+' / 5', order[3], '')
    dense()
    panel.classList.add('d3-order')
    elem($('speaker'),'small','d3-total','已做对 '+score()+' 单')
    const f = W.f()
    const audio = elem(panel,'div','d3-audio','')
    const transcript = elem(panel,'button','d3-caption sentence',phrase(order),()=>translate(pid))
    transcript.lang = 'ru'
    transcript.dataset.ru = pid
    if(known(pid)) transcript.classList.add('read')
    const canListen = !muted
    transcript.hidden = !!f.d3HideCaptions
    const listen = rate => {
      if(!canListen) return
      speakRu(phrase(order), rate)
    }
    W.onLeave(()=>{voicePlayer?.pause();window.speechSynthesis?.cancel()})
    elem(audio, 'button', '', '▶ 听点单', () => listen(.92))
    elem(audio, 'button', '', '🐢 慢速', () => listen(.68))
    elem(audio, 'button', '', '📱 查词', () => translate(pid))
    const toggle = elem(audio, 'button', '', '', () => {
      transcript.hidden = !transcript.hidden
      updateToggle()
      remember({d3HideCaptions:transcript.hidden})
    })
    function updateToggle(){
      toggle.textContent = transcript.hidden ? '看字幕' : '藏字幕'
      toggle.setAttribute('aria-expanded', String(!transcript.hidden))
    }
    updateToggle()
    if(!canListen) audio.innerHTML='<small>已静音，点左上角菜单可开启声音。</small>'
    const draft = f.cafeDraft
    const picks = rows.map((row,j) => draft?.order===n && row[draft.picks?.[j]] ? draft.picks[j] : 0)
    const ticket = elem(panel, 'div', 'd3-ticket', '')
    rows.forEach(([label,...options],j) => {
      const group = elem(ticket,'div','d3-row','<span>'+label+'</span>')
      group.setAttribute('role','group')
      group.dataset.field=['drink','temperature','extras','pickup'][j]
      group.setAttribute('aria-label',label)
      options.forEach((text,i) => {
        const option = elem(group,'button','',text,() => {
          picks[j] = i+1
          for(const b of group.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b===option))
          updateSubmit()
          remember({cafeDraft:{order:n,picks:[...picks]}})
        })
        option.setAttribute('aria-pressed',String(picks[j]===i+1))
      })
    })
    const submit = btn('每项选好，再出杯', () => {
      const pass = correct(picks,n)
      if(!pass)rememberMistake(phrases[pid])
      W.go('3.receipt',{
        label:'第 '+(n+1)+' 单 · '+(pass?'做对了':'重新调制'), mins:40, food:-3,
        flags:{ cafeOrders:[...results(), picks], cafeDraft:null },
        learned: pass ? [order[0]] : [],
        ...(pass ? {} : {mishap:'客人点了'+drink(order[2])+'，我做成了'+drink(picks)+'。'})
      })
    },'',true)
    function updateSubmit(){
      const remaining = picks.filter(x=>!x).length
      submit.disabled = !!remaining
      submit.querySelector('span').textContent = !remaining ? '递给客人 · '+drink(picks) :
        remaining===4 ? '每项选好，再出杯' : '还差 '+remaining+' 项'
    }
    updateSubmit()
  }

  const feeder = [
    ['定时','早上六点半开饭。小橘把脑袋伸到钟面前，像是嫌晚了。','Таймер','设定了吃饭时间。'],
    ['出粮','奥列格把空碗放好，示意你先试一小份。','Порция','碗里响起一阵清脆的咔哒声。'],
    ['录音','最后一项。按下它，奥列格就能录一段开饭口令。','Запись','录音灯亮了。']
  ]
  function feederLights(step){
    const device=elem(panel,'div','d3-device',item('feeder'))
    const lights=elem(device,'div','d3-lights','')
    feeder.forEach(([name],i)=>{
      const status=i<step?'完成':i===step?'待设置':'未设置'
      const light=elem(lights,'div',i<step?'lit':i===step?'next':'','<i></i>'+name)
      light.setAttribute('aria-label',name+' · '+status)
    })
    elem(device,'span','',['06:30','× 1','REC','▶ 03'][step])
  }
  function programFeeder(){
    const i = W.f().feederStep
    const [label,story] = feeder[i]
    W.scene('room41','翻译说明书  '+(i+1)+' / 3',story,'oleg-confused')
    dense()
    feederLights(i)
    const misses = [...(W.f().feederMisses || [])]
    const instruction = () => misses.length ?
      '这张是「<b>'+feeder[misses.at(-1)][0]+'</b>」。再找找「'+label+'」。' :
      '哪张俄语标签该贴在「'+label+'」上？'
    const status = note(instruction())
    status.setAttribute('aria-live','polite')
    for(const k of [2,0,1]){
      const fid='d3_feeder_'+k
      if(!phrases[fid])enterPhrase(fid,feeder[k][2],feeder[k][0])
      const r=elem(panel,'div','ruline','')
      const choice=btn(feeder[k][2],()=>{
        speakRu(feeder[k][2],.82)
        if(k!==i){
          rememberMistake(phrases['d3_feeder_'+i])
          misses.push(k)
          status.innerHTML=instruction()
          markMiss()
          remember({feederMisses:misses})
          return
        }
        W.go(i===2?'3.voice':'3.feeder',{label:'喂猫器 · '+label,mins:25,flags:{feederStep:i+1,feederMisses:[]}})
      },'',false,r)
      elem(r,'button','speak-btn',icon('play'),()=>speakRu(feeder[k][2],.82)).setAttribute('aria-label','朗读 '+feeder[k][2])
      elem(r,'button','translate','译',()=>translate(fid)).setAttribute('aria-label','翻译 '+feeder[k][2])
      function markMiss(){
        choice.querySelector('span').textContent=feeder[k][2]+'　·　'+feeder[k][0]
        choice.classList.add('d3-used')
        choice.onclick=()=>speakRu(feeder[k][2],.82)
      }
      if(misses.includes(k)) markMiss()
    }
    if(i>0)elem(panel,'div','d3-done','✓ '+feeder[i-1][2]+' · '+feeder[i-1][0]+'　'+feeder[i-1][3])
  }

  // Digits are read one at a time. The movable light has a static, accessible fallback.
  const readings = [['Два, ноль, четыре, семь.','2047'],['Два, ноль, семь, четыре.','2074'],['Два, один, четыре, семь.','2147']]
  function meter(){
    W.scene('blackout','水表上的数字','拖滑杆或点表盘。逐个念白字，红色是小数。','me')
    dense()
    W.ru('d3_flash')
    const box=elem(panel,'div','d3-meter','<span>2</span><span>0</span><span>4</span><span>7</span><span>3</span><span>1</span>')
    box.setAttribute('role','img')
    box.setAttribute('aria-label','水表白字 2 0 4 7，红字 3 1')
    const focus=elem(panel,'input','d3-focus','')
    focus.type='range'
    focus.value=W.f().beam3??20
    focus.setAttribute('aria-label','移动手电光束')
    focus.oninput=()=>box.style.setProperty('--beam',focus.value+'%')
    focus.onchange=()=>remember({beam3:Number(focus.value)})
    focus.oninput()
    box.onclick=ev=>{
      const rect=box.getBoundingClientRect()
      focus.value=Math.round(100*(ev.clientX-rect.left)/rect.width)
      focus.oninput()
      focus.onchange()
    }
    const prompt=panel.querySelector('p')
    const mistake=n=>{prompt.innerHTML='他写下 <b>'+readings[n][1]+'</b>，又擦掉了。'+(n===1?'четыре 是四，семь 是七。':'ноль 是零，один 是一。')}
    prompt.setAttribute('aria-live','polite')
    if(readings[W.f().reading3])mistake(W.f().reading3)
    for(const i of [1,0,2]){
      const mid='d3_meter_'+i
      if(!phrases[mid])enterPhrase(mid,readings[i][0],'读作 '+readings[i][1])
      const r=elem(panel,'div','ruline','')
      btn(readings[i][0],()=>{
        speakRu(readings[i][0], .8)
        if(i!==0){
          mistake(i)
          remember({reading3:i})
          return
        }
        W.go('3.visit',{label:'替伊万抄好水表',mins:10,learned:['d3_flash','d3_landlord'],bonds:{ivan:1},flags:{meterRead:true,visitBeat:'read'}})
      },'',false,r)
      elem(r,'button','speak-btn',icon('play'),()=>speakRu(readings[i][0], .8)).setAttribute('aria-label','朗读 '+readings[i][0])
      elem(r,'button','translate','译',()=>translate(mid)).setAttribute('aria-label','翻译 '+readings[i][0])
    }
    btn('把手电递给他，换个话题',()=>W.go('3.visit',{mins:5,label:'请伊万自己抄表',flags:{meterPassed:true,visitBeat:'passed'},learned:['d3_flash']}))
  }

  // Black Kh8, white Kf6 Qg5. Only Qg7# works. Qg6 stalemates, Qh5+ allows Kg8.
  function chess(){
    W.scene('blackout','伊万的残局','“你执白。点亮着的格子，挪一次皇后就能将死我。”',W.f().catVisit?'ivan-smile':'ivan-stern')
    dense()
    const board=elem(panel,'div','d3-board','')
    board.setAttribute('role','group')
    board.setAttribute('aria-label','棋盘右上角。黑王 h8，白王 f6，白后 g5。选一步将死黑王。')
    const pieces={h8:'♚',f6:'♔',g5:'♕'}
    const moves={g6:'黑王无路可走，可你没将军。逼和了！',h5:'将军！可黑王能溜到 g8。',g7:'将死'}
    const explanation = sq => sq==='g6'||sq==='h5' ? sq+'　'+moves[sq]+' 再试一次。' : '♕ 白后能直走或斜走。让 ♔ 白王护着她，堵住 ♚ 黑王。'
    for(const row of '8765'){
      for(const col of 'efgh'){
        const sq=col+row
        const cell=elem(board,moves[sq]?'button':'div','',pieces[sq]||moves[sq]&&sq||'')
        if(moves[sq]){
          cell.setAttribute('aria-label','皇后走到 '+sq)
          if(sq===W.f().chessTry) cell.classList.add('d3-tried')
          cell.onclick=()=>{
            window.Sound?.chess()
            if(sq==='g7'){
              W.go('3.visit',{label:'烛光下，一步将死',mins:35,bonds:{ivan:2},flags:{chessWin:true,visitBeat:'chess'},learned:['d3_chess']})
            }else{
              board.querySelector('.d3-tried')?.classList.remove('d3-tried')
              cell.classList.add('d3-tried')
              hint.textContent=explanation(sq)
              remember({chessTry:sq})
            }
          }
        }
      }
    }
    const hint=note(explanation(W.f().chessTry))
    hint.setAttribute('aria-live','polite')
    btn('请大爷演示这一招',()=>W.go('3.visit',{label:'跟伊万学了一招',mins:25,bonds:{ivan:1},flags:{chessLesson:true,visitBeat:'chess'},learned:['d3_chess']}),'看解法，继续剧情')
  }

  Object.assign(weekScenes,{
    '3.start'(){
      const trust = W.bond('cat')>=1
      const morning=s.d2?.sugar?'正想起昨晚那锅焦糖罗宋汤，就听见有人挠门。谁还想再来一碗？':
        s.d2?.bread?'早饭毫无悬念。橱柜里五条面包，任我挑选。可刚切下一片，门外就有了动静。':
        bothSeasonings()?'昨晚多买的糖派上了用场。往茶里舀了一小勺，门外就传来一阵轻轻的刮擦声。':
        s.d2?.jam?'拧开佐娅奶奶的果酱罐，门外就响起一阵轻轻的刮擦声。':'星期天一早，门外传来一阵轻轻的刮擦声。'
      W.scene('hall','门垫上的快递员',morning+'\n\n'+(trust?'小橘嘴里叼着什么。我伸出手，它先把一只爪子郑重地按在我鞋上。':'一开门，门垫长出两只耳朵。我蹲下来，小橘睁了一只眼，又闭上了。'),trust?'cat-coin':'cat-stare')
      btn('蹲下，挠挠它的下巴',()=>W.go('3.coin',{label:'小橘的早安仪式',mins:5,bonds:{cat:1}}),'5 分钟 · 陪它待一会儿',true)
      if(trust)btn('拿手心接住它的礼物',()=>W.go('3.coin'))
      else btn('让它再睡会儿，先找份活',()=>W.go('3.jobs',{label:'轻手轻脚绕过小橘',mins:5}))
    },
    '3.coin'(){
      W.scene('hall','小橘的第一件礼物','叮！一枚 1980 年莫斯科奥运纪念币掉进我手心。'+(knowsOleg()?'奥列格从隔壁探出头来':'安娜端着茶路过，凑近看了一眼')+'。“明天带去跳蚤市场吧。有人出 600 ₽ 收呢！”','cat-coin')
      W.ru('d3_coin')
      btn(item('coin')+'收进口袋，去厨房',()=>W.go('3.jobs',{label:'小橘送来纪念币',add:['coin'],learned:['d3_coin'],mins:5}),'小橘的神秘快递 · 1 / 3',true)
    },
    '3.jobs'(){
      const neighbor=s.d2?.sharedTrip?'奥列格举着一张中文说明书来了。“昨天我帮你找盐，今天换你帮我？”':
        knowsOleg()?'隔壁奥列格也来了，举着一张中文说明书，身后跟着小橘。':'门口有人举着中文说明书。“你好，我是 41 室的奥列格。小橘的室友。”'
      W.scene('kitchen','两份差事，一个上午','安娜问我能不能去朋友的咖啡馆顶班。话音刚落，'+neighbor,'anna-smile')
      dense()
      W.ru('d3_work')
      btn(item('tea')+'去咖啡馆顶班',()=>W.go('3.cafe',{at:'10:00',label:'系好咖啡馆围裙',cold:5,flags:{d3Job:'cafe',cafeOrders:[]},learned:['d3_work']}),'听 5 单 · 工资 1000–1800 ₽',true)
      W.ru('d3_box_cn')
      btn(item('feeder')+'给奥列格翻译喂猫器',()=>W.go('3.feeder',{at:'10:00',label:'帮奥列格拆包裹',flags:{d3Job:'feeder',feederStep:0},learned:['d3_box_cn']}),'帮忙看中文说明书 · 约 2 小时')
    },
    '3.cafe'(){
      W.scene('cafe','五位熟客','店长递来一支铅笔。“做对四杯就有 1500 ₽，还有 300 ₽ 小费。要是听岔了，咱俩分着喝，保底 1000 ₽。”','clerk')
      note('每单都能重听、慢放或看俄文字幕。选好四项，别漏听客人最后补的那句。')
      btn('接第一单',()=>W.go('3.order'),'开始后可以随时存档',true)
    },
    '3.order':orderPanel,
    '3.receipt'(){
      const n=results().length, i=n-1, order=orders[i], pass=correct(results()[i],i)
      W.scene('cafe',pass?'这一杯对了':'等等，这杯不对',order[pass?4:5],pass?traveler()+'-happy':'clerk')
      dense()
      W.ru(order[0])
      if(order[1])W.line(order[1],['我在这里喝。','请帮我打包。','请做热的。'][i])
      const wrong=results()[i].map((x,j)=>x!==order[2][j]?rows[j][x]+' → <b>'+rows[j][order[2][j]]+'</b>':'').filter(Boolean)
      note((pass?'✓ '+drink(order[2]):'店长帮忙重做了这杯。<br>'+wrong.join('　'))+'<br>目前做对　<b>'+score()+' / '+n+'</b>')
      btn(n===5?'拿工资，收围裙':'接下一单',()=>W.go(n===5?'3.pay':'3.order',n===5?{
        at:'14:00',label:'领取咖啡馆工钱',money:income(),bonds:score()>=4?{anna:1}:{},learned:['d3_ready',...(score()>=4?['d3_tip']:[])]
      }:{}),n===5?'入账 '+income()+' ₽':'',true)
    },
    '3.pay'(){
      const good=score()>=4
      W.scene('cafe','围裙口袋里的工资',good?'店长递给我 1500 ₽，又从小费罐里数出 300 ₽。“转告安娜，下回来喝咖啡我请！”':'换回外套，我摸到 1000 ₽。店长指着吧台上做错的饮料笑了。“我今天大概不用睡觉了。”','clerk')
      W.ru(good?'d3_tip':'d3_ready')
      note('做对 '+score()+' / 5 单　·　已到账 <b>'+income()+' ₽</b>'+(good?'　·　安娜好感 +1':''))
      btn('蹭一块蜂蜜蛋糕，赶在雪前回家',()=>W.go('3.snow',{label:'趁天还亮往家赶',at:'17:00',cold:8,food:18}),'饱腹 +18 · 风雪 −8',true)
    },
    '3.feeder':programFeeder,
    '3.voice'(){
      W.scene('room41','开饭口令','第三盏灯亮了。奥列格郑重地清了清嗓子，弯下腰，对准麦克风。小橘看看碗，又看看他。','oleg-smile')
      storyPhoto('feeder-test',{stage:true})
      feederLights(3)
      W.ru('d3_cat_eat')
      btn(item('feeder')+'播放奥列格的录音',()=>{
        W.go('3.box',{at:'13:00',label:'给喂猫器录好口令',learned:['d3_cat_eat'],food:-5})
        speakRu(W.text('d3_cat_eat'),.92)
      },'试试自动喂食',true)
    },
    '3.box'(){
      W.scene('room41','这里有两个奥列格','“小橘，来吃饭！”机器一开口，小橘一头扎进纸箱。纸箱在地板上滑了半米。\n\n奥列格笑得站不起来。“早知道单买个箱子了！”他把翻译费压在一盘热饺子底下。','cat-box')
      storyPhoto('feeder-box',{stage:true,collect:true,friend:'cat'})
      btn(item('box')+'把猫碗推到箱口，一起吃饭',()=>W.go('3.snow',{at:'17:00',label:'收到奥列格的谢礼',money:1000,food:40,bonds:{oleg:2,cat:1}}),'翻译费 +1000 ₽ · 饱腹 +40',true)
    },
    '3.snow'(){
      fx('flicker',800)
      const back=W.f().d3Job==='cafe'?'回到家，刚掸掉大衣上的雪，厨房的灯闪了两下。':'吃完饺子，帮奥列格把喂猫器的定时调好，天不知不觉黑了。回到隔壁一按开关，灯没亮。'
      W.scene('blackout','整条街都黑了',back+'窗外横着刮雪，冰箱也没了动静。\n\n摸黑翻出半截蜡烛，门就响了。砰，砰，砰。','me')
      dense()
      W.ru('d3_no_light')
      W.ru('d3_cold_rad')
      btn('拿起蜡烛，去开门',()=>W.go('3.visit',{mins:5,label:'迎来冒雪查表的房东',learned:['d3_no_light']}),'门外的靴子上沾满了雪',true)
    },
    '3.visit'(){
      const f=W.f(), doneMeter=f.meterRead||f.meterPassed, played=f.chessWin||f.chessLesson
      // Earlier slots didn't store the order of interactions. New visits always
      // respond to the most recent choice, even if the cat came before the meter.
      const beat=f.visitBeat||(played?'chess':f.catVisit?'cat':f.meterRead?'read':f.meterPassed?'passed':'hello')
      const line={
        hello:'“我是房东伊万。”他跺掉靴子上的雪。“停电归停电，水表还得查。”',
        read:'伊万在本子上认真抄下 2047。“报得比我的老花镜还清楚。”',
        passed:'伊万接过手机，借着光记下读数。“还好，没比上个月多用多少。”',
        cat:'小橘绕着大爷的裤腿蹭了一圈。他板着脸蹲下去。“这位租户，房租可不能再用呼噜声付了。”',
        chess:f.chessWin?'“皇后到 g7。好棋！”伊万把那颗黑王放倒了。“这招谁教你的？”':'伊万把皇后从 g5 推到 g7。“白王护着她。黑王既吃不掉，也没地方跑。”'
      }[beat]
      W.scene('blackout','房东来查表',line,played||f.catVisit||f.meterRead?'ivan-smile':'ivan-stern')
      dense()
      if(beat==='hello')W.ru('d3_landlord')
      if(!doneMeter&&s.bat>=3)btn('打开手电，帮他报数',()=>W.go('3.meter',{label:'打开手机手电',bat:-3}),'电量 −3% · 数字听说',true)
      if(!doneMeter&&s.bat<3)note('手机电量太低。借着烛光，伊万也能自己抄表。')
      if(!f.catVisit&&W.bond('cat')>=1)btn('让小橘来接待房东',()=>W.go('3.visit',{label:'小橘替你交涉',mins:10,flags:{catVisit:true,visitBeat:'cat'},bonds:{ivan:1,cat:1}}),'10 分钟 · 看看房东的反应')
      if(!played){
        W.ru('d3_chess')
        btn('摆开棋盘，陪他下一局',()=>W.go('3.chess'),'点着蜡烛下一盘快棋',!!doneMeter)
      }
      btn('送大爷到门口',()=>W.go('3.candle',{at:'18:30',label:doneMeter?'送别伊万':'借烛光等伊万抄完水表',learned:['d3_landlord']}),doneMeter?'玄关里的告别':'让他借烛光抄表',!!played)
    },
    '3.meter':meter,
    '3.chess':chess,
    '3.candle'(){
      const meterDone=W.f().meterRead||W.f().meterPassed
      W.scene('blackout','嘴硬心软的房东',(meterDone?'走到门口，':'借着烛光抄完水表，')+'伊万从大衣里掏出一盒粗蜡烛，塞进我手里。“可别冻着。还有一件事……”','ivan-smile')
      W.ru('d3_candle')
      W.ru('d3_rent')
      btn(item('candle')+'收下蜡烛，保证准时交租',()=>W.go('3.tea',{at:'20:30',label:'收下伊万的蜡烛',add:['candle'],food:-8,learned:['d3_candle','d3_rent']}),'安娜下班回来了',true)
    },
    '3.tea'(){
      const tea=W.f().d3Job==='feeder'?'奥列格拎着保温壶来了。“这回说话的是我。”小橘盯了他半天，才跳上椅子。':'奥列格拎来一壶热茶。“店员同志，今晚轮到我给你倒了。”'
      W.scene('blackout','三人，一猫','我点上伊万送的蜡烛，安娜抱来厚毯子。'+tea,'oleg-smile')
      storyPhoto('tea-candles',{stage:true})
      dense()
      W.ru('d3_warm_tea')
      btn(item('tea')+'把最热的那杯留给安娜',()=>shareTea({anna:1},'anna'),'递给下班回来的室友',true)
      btn('和奥列格聊聊隔壁的猫',()=>shareTea({oleg:1},'oleg'),'和 41 室邻居多聊几句')
      btn('替小橘铺好毯子',()=>shareTea({cat:1},'cat'),'让小橘也暖和暖和')
    },
    '3.light'(){
      const guest=W.f().teaGuest
      const [picture,face,line]={
        anna:['tea-anna','anna-laugh','安娜捂着茶杯，悄悄把毯子分给我一半。“你再靠过来一点，肩膀都露在外面了。”'],
        cat:['tea-cat','cat-purr','小橘把下巴搁在我的膝盖上，呼噜声越来越响。“等等，”奥列格竖起耳朵，“是它，还是冰箱？”'],
        oleg:['kitten-cup','oleg-smile','奥列格从钱包里抽出一张照片。“那时候，一个茶杯就装得下它。”我低头看了看小橘。现在，怕是只能装下一只爪子了。']
      }[guest]
      W.scene('blackout','烛光里的悄悄话',line+'\n\n啪。厨房顶灯亮了。三个人同时眯起眼睛，又同时笑了。',face)
      storyPhoto(picture,{stage:true,collect:true,friend:guest})
      W.ru('d3_light_on')
      btn('吹灭蜡烛，把手机插上电',()=>W.go('3.close',{at:'22:00',label:'等到了来电',bat:15,learned:['d3_light_on']}),'充电 +15%',true)
    },
    '3.close'(){
      W.scene(evening(),'在莫斯科的第三夜','窗玻璃上映着三个人、一只猫。安娜拿起铅笔，在购物单背面照着画了下来，撕下那一角递给我。\n\n“收好。这是咱们第一张合照。”','anna-smile')
      // The drawing keeps the traveler's appearance even if they change it later.
      const hero=W.f().teaTraveler||traveler()
      storyPhoto('glass-'+hero,{stage:true})
      storyPhoto('sketch-'+hero,{caption:'购物单背面的速写<br>已夹进手记',collect:true,friend:'anna'}).classList.add('d3-sketch')
      dense()
      const earned=W.f().d3Job==='feeder'?1000:income()
      note('今天挣了 <b>'+earned+' ₽</b>　·　余款 <b>'+s.money+' ₽</b><br>俄语手记 <b>'+W.words()+' 词</b>　·　小橘的礼物 '+s.w.gifts.length+' / 3')
      btn('睡到周一，去赶早高峰',()=>weekNext(4),'第 04 天 · 莫斯科地铁',true)
    }
  })
  function shareTea(bonds,who){
    W.go('3.light',{at:'21:30',label:'在烛光下喝热茶',food:18,bonds,flags:{teaGuest:who,teaTraveler:traveler()},learned:['d3_warm_tea']})
  }
})()
