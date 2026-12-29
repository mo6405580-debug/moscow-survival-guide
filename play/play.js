const icons={
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
cash:'M2 5h20v14H2zM4 9h2V7m12 10v-2h2M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
bat:'M2 6h18v12H2zM22 10v4M5 9v6m3-6v6',
food:'M4 20v-9C-3 2 27 2 20 11v9zM8 8h.1M12 10h.1M16 8h.1',
phone:'M6 2h12v20H6zM10 18h4M10 5h4',
bag:'M4 20V9Q4 5 9 5h6q5 0 5 4v11zM9 5V2h6v3M7 20v-7h10v7M8 9h8',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
menu:'M3 5h18M3 12h18M3 19h18',play:'M8 4l12 8-12 8z',close:'M6 6l12 12M6 18L18 6',next:'M9 5l7 7-7 7'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
let audio=new Audio(),ac
document.addEventListener('pointerdown',()=>{if(!ac&&window.AudioContext)ac=new AudioContext();if(ac?.state==='suspended')ac.resume()})
function beep(h,d=.07,v=.025){
 if(!ac||meta.mute)return
 let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=h;o.type='triangle';o.connect(g);g.connect(ac.destination);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)
}
function step(){beep(105+Math.random()*50,.07,.038)}
function speak(n,rate=1){
 audio.pause();if(!meta.mute){audio.src=lines[n].src;audio.playbackRate=rate;audio.play().catch(()=>hint('请点语句重听'))}
}
const fresh=()=>({scene:0,min:0,cash:5000,bat:12,food:65,log:[['22:47','落地莫斯科，莉达失联']],heard:[],trans:{}})
let s=fresh(),meta={ends:[],mute:false},storage=true
const key='moscow.17.v02'
try{let z=JSON.parse(localStorage.getItem(key));if(z&&z.s){s=Object.assign(fresh(),z.s);s.trans=s.trans||{};meta=z.meta||meta}}catch{storage=false}
function save(){try{localStorage.setItem(key,JSON.stringify({s,meta}))}catch{storage=false}
 $('save').textContent=storage?'本机自动存档　·　结局 '+meta.ends.length+' / 3':'浏览器禁用了存档，离开会丢失进度'}
function now(n=0){return Night.stamp(s.min+n)}
function clampStats(){
 s.bat=Math.max(0,Math.min(100,s.bat))
 s.food=Math.max(0,Math.min(100,s.food))
 s.cash=Math.max(0,s.cash)
}
function canPay(cost){
 if(s.cash<cost){hint('卢布不够了（需要 '+cost+' ₽）');beep(160,.14,.04);return false}
 return true
}
function spendBat(cost){
 if(s.bat<cost){
  show('电量不足','手机只剩 '+s.bat+'%，撑不住这次操作（需要 '+cost+'%）。'+(s.scene<2?'可以先去便利店窗边借插座充电，或靠自己听懂俄语。':''),[['知道了',closePanel]])
  return false
 }
 s.bat=Math.max(0,s.bat-cost);save();hud();return true
}
function add(label,m=0,c=0){s.min+=m;s.cash-=c;clampStats();s.log.push([now(),label]);save();refresh()}
function act(id){
 if(s[id])return true
 let [,l,m,c]=Night.optional.find(a=>a[0]===id)
 if(c&&!canPay(c))return false
 if(id==='trace'&&!spendBat(8))return false
 if(id==='send'&&!spendBat(4))return false
 s[id]=true
 if(id==='power')s.bat+=30
 if(id==='bun')s.food+=20
 add(l,m,c)
 return true
}
function late(){return s.scene<2&&(s.miss||s.min>16)}
function target(){return s.end?'':s.scene===1?s.power?'exit':'plug':s.scene===2?s.station?'bell':'map':s.scene===3?s.box?'door':'box':late()?'cab':!s.mitten?'cat':'stop'}
function task(){return s.end?'第 01 夜已结束':s.scene===3?'找到米沙，进 17 号楼':s.scene===2?'在博物馆站下车':late()?'已来不及赶末班车 · 打车或回候机厅':s.scene===1?'补给后回广场 · 末班车 23:10':'找到住处　·　末班车 23:10'}
const nav=document.querySelector('nav'),panel=document.querySelector('article')
nav.innerHTML=['手机','背包','俄语','菜单'].map((t,i)=>'<button>'+icon(['phone','bag','book','menu'][i])+t+'</button>').join('')
;[phone,bag,book,menu].forEach((f,i)=>nav.children[i].onclick=()=>f())
function hud(){
 clampStats()
 $('bar').innerHTML=[['clock',now()],['cash',s.cash+' ₽'],['food',s.food],['bat',s.bat+'%']].map(([k,t])=>'<span class="'+((k==='bat'&&s.bat<15)||(k==='food'&&s.food<=45)?'low':'')+'">'+icon(k)+t+'</span>').join('')
 $('task').innerHTML='✦　'+task()+'　›'
 $('log').innerHTML=s.log.slice(-4).map(([a,b])=>'<div><time>'+a+'</time>'+b+'</div>').join('')
 $('tape').innerHTML=icon('book')+' 俄语收集　'+s.heard.length+' / 20　›'
 $('ticks').innerHTML=Array.from({length:20},(_,i)=>'<i class="'+(i<s.heard.length?'on':'')+'"></i>').join('')
 nav.firstChild.dataset.dot=s.read?'':'●'
}
function hint(t){$('hint').textContent=t}
function guidance(){return s.end?'查看首夜结局':s.scene===0?(late()?'已经来不及赶 23:10 末班车，试试黄车或候机厅':!s.mitten?'莉达失联了。她说过，要找黄手套':s.desk?'拿好回执，想办法进城':'可以把手套交到候机厅，也可以直接赶车'):['','点柜台和货架互动，出口在下方'+(s.min>16?'（已错过末班车时间）':''),'入住卡写着 Музе́й，看看线路图','门边好像有个和你一样的箱子…'][s.scene]}
function closePanel(){if(s.end)return result();$('cover').hidden=true;keys={};hint(guidance());refresh();save()}
function show(title,body,choices=[],lock=false){
 keys={};route=[];goal='';$('cover').hidden=false
 panel.innerHTML='<div id="speaker">'+title+(lock?'':'<button aria-label="关闭">'+icon('close')+'</button>')+'</div><p>'+body+'</p>'
 if(!lock)panel.querySelector('button').onclick=closePanel
 for(let o of choices.filter(Boolean)){
 let [t,fn,note,hot]=o,b=document.createElement('button')
 if(typeof t==='number'){
 let line=lines[t];b.className='option'+(hot?' hot':'');b.innerHTML='<span>'+line.ru+'<small>'+line.zh+(note?'　'+note:'')+'</small></span>'+icon('next')
 b.onclick=()=>{if(!s.heard.includes(t))s.heard.push(t);save();hud();speak(t);fn()}
 }else{b.className='option'+(hot?' hot':'');b.innerHTML='<span>'+t+(note?'<small>'+note+'</small>':'')+'</span>'+icon('next');b.onclick=()=>{beep(490);fn()}}
 panel.append(b)}
 panel.scrollTop=0
}
function sample(n,where=panel){
 let b=document.createElement('button');b.className='sample';b.innerHTML=icon('play')+'<span>'+lines[n].ru+'<small>'+lines[n].zh+'</small></span>';b.onclick=()=>speak(n);where.append(b)
}
function reply(n,name,msg,options=[]){
 show(name,msg,options.length?options:[['继续探索',closePanel]])
 let div=document.createElement('div');div.className='duo'
 for(let speed of [1,.75]){let b=document.createElement('button');b.className='sample';b.innerHTML=icon('play')+(speed===1?'重听':'慢速')+' '+speed+'×';b.onclick=()=>speak(n,speed);div.append(b)}
 let line=document.createElement('div');line.style.cssText='color:#ffda96;font-size:.96em;margin:2cqw 0';line.textContent='我  /  '+lines[n].ru+'　'+lines[n].zh;panel.querySelector('p').after(line,div)
}
// 俄语听译辅助：默认展示俄文原文，可花 2% 电量用手机翻译
function ruBlock(id,ru,zh){
 return s.trans[id]?ru+'\n<strong style="color:#85e4e0">📱 翻译：'+zh+'</strong>':ru+'\n<small style="color:#9eb0cc">（未翻译 · 可靠猜词回应，或花 2% 电量翻译）</small>'
}
function transChoice(id,reopen){
 if(s.trans[id])return null
 return ['📱 用手机翻译这句话',()=>{if(spendBat(2)){s.trans[id]=true;save();reopen()}},'电量 −2%（当前 '+s.bat+'%）']
}
function mission(){
 show('第 01 夜 · '+maps[s.scene].name,'你从中国来给即将改线的 17 路做一本有声相册。负责接机的莉达不见了。\n\n<strong>'+task()+'</strong>\n'+guidance()+'。\n\n'+(s.scene<2&&!late()?'步行到站和买票共需 7 分钟。现在出发，还会剩下 '+(16-s.min)+' 分钟。':s.scene<2?'现在已经赶不上 23:10 的末班车了，只能打车进城或在候机厅过夜。':'今晚的选择都记在背包里。')+(s.food<=45?'\n\n<strong style="color:#ffda96">提示：你又冷又饿，有空吃点热东西会好受很多。</strong>':''),[['打开背包',bag],['继续探索',closePanel]])
}
function phone(){
 s.read=true;save();hud()
 if(!s.bat)return show('电量耗尽','手机冷得自动关机了。还好背包里有纸质入住卡。'+(s.scene<2?'便利店窗边能免费充电。':''),[['翻出入住卡',bag],['收起手机',closePanel]])
 show('手机　'+s.bat+'%','<strong>莉达　22:41</strong>\n“找那双黄手套。我在……”\n通话中断。\n\n<strong>米沙　房东的邻居</strong>\n'+(s.send?'“刚才我已经接到一个拖蓝箱子的人了。你到底在哪？”':'“到了告诉我。你住 17 号楼，按 42，我下来开门。”')+(s.trace?'\n\n最后定位在博物馆站旁。':''),
 [!s.send&&s.scene<2&&[1,()=>{if(act('send'))reply(1,'米沙 · 新消息','“你刚到？那刚刚跟我走的那个蓝箱子是谁的？”',[['查看消息',phone],['收起手机',closePanel]])},'发给米沙 · 电量 −4%'],
 !s.trace&&['保存莉达的定位',()=>{if(act('trace'))show('地图截图','最后一次共享位置在博物馆站，时间是 22:39。她压根没在机场？\n截图已放进背包。',[['收起地图',closePanel]])},'电量 −8%'],
 ['查看入住卡',bag]])
}
function bag(){show('背包 · '+s.cash+' ₽','<strong>入住卡　Музе́й · 博物馆站</strong>\n博物馆街 17 号楼　门铃 42\n联系人　米沙\n\n'+['蓝绿色行李箱 · 挂着红绳',s.desk?'失物回执 №17 · 一只左手套':s.mitten?'手套内衬 · 17 和一盘磁带':null,s.trace?'定位截图 · 博物馆站':null,s.check?'安娜的收据 · 2 号站位':null,s.milk?'安娜的拍立得 · 糖饼与戴黄手套的姑娘':null,s.scene>=2&&s.mode==='bus'?'17 路车票 · 150 ₽':null,s.box?'第二只箱子 · 行李牌写着莉达':null].filter(Boolean).join('\n')+'\n\n<strong>今晚的足迹</strong>\n'+s.log.map(a=>a.join('　')).join('\n'),[[s.end?'返回首夜结局':'收好背包',closePanel,'',!!s.end]])}
function book(){
 show('俄语手记　'+s.heard.length+' / 20',s.heard.length?'点一句重听。下方是还没说过的句子。':'在故事里选择俄语台词，就能收进手记。点一句试听。',[['语速切换为 '+(meta.slow?'正常':'慢速'),()=>{meta.slow=!meta.slow;save();book()}],s.end&&['返回首夜结局',result,'',true]])
 for(let n of [...s.heard,...lines.map((_,i)=>i).filter(n=>n&&!s.heard.includes(n))]){
 sample(n);let b=panel.lastChild;b.onclick=()=>speak(n,meta.slow?.75:1);if(!s.heard.includes(n))b.style.opacity='.68'}
}
function menu(){show('莫斯科生存指南','<strong>首夜试玩　·　结局 '+meta.ends.length+' / 3</strong>\n'+(meta.ends.join('　')||'点地面走路，点标记互动。')+'\n阅读和听俄语不耗游戏时间。只有标出分钟的行动会推进时钟。\n'+$('save').textContent,
 [['回到游戏',closePanel,'',true],[meta.mute?'打开声音':'关闭声音',()=>{meta.mute=!meta.mute;audio.pause();save();menu()}],['今晚的目标',mission],['重新开始',()=>show('重来这一夜？','当前进度会重置，已解锁的结局会保留。',[['确认重来',reset],['取消',menu]])]])}
function reset(){audio.pause();s=fresh();enter(0);closePanel();hint('点地面走路，点标记互动 · 先找黄手套')}
function interact(k){beep(390);actions[k]()}
function travel(i,pos){enter(i,pos);closePanel();beep(650,.18)}
const actions={
cat(){
 if(s.mitten)return show('糖饼','它踩着你的鞋，抬头喵了一声。'+(s.fedCat?'嘴边还沾着一点热面包屑，尾巴竖得笔直。':s.desk?'这回它只好把爪子揣回自己肚皮下。':'另一只手套在哪儿？也许候机厅有人知道。'),
  [s.bun&&!s.fedCat&&['分它一小块热面包屑',()=>{s.fedCat=true;s.pet=true;add('喂了橘猫糖饼');show('糖饼很开心','它低头吧唧吧唧吃掉，用毛茸茸的脑袋蹭了蹭你的裤脚。\n你感觉在这座零下二十度的城市里，不再是孤身一人了。',[['继续探索',closePanel]])},'提升信任度',true],
  ['给它挠下巴',()=>{s.pet=true;save();closePanel();hint('糖饼呼噜呼噜。你获得了一位本地朋友。')}]])
 show('雪地里的一只爪子','橘猫把一只黄手套当成了坐垫。你拉了一下，它把你的手也按住了。',[['蹲下，等它松爪',()=>{act('mitten');show('手套里藏着什么？','内衬绣着 <strong>17</strong> 和一盘小磁带。跟莉达发来的录音计划徽章一模一样。\n\n可是她说的是“一双”。',[['带去候机厅登记',()=>{closePanel();go('hall')}],['先赶车',closePanel]])},'2 分钟 · '+now(2),true],['先不打扰它',closePanel]])
},
hall(){show('到达厅 · 服务台','暖气迎面扑来。值班员从一摞失物登记表后探出头。\n“找人？还是找张躺得下的长椅？”'+(s.trace?'\n你把手机里的博物馆站定位给她看，她皱起眉：“那姑娘压根没进到达厅。”':''),
 [s.mitten&&!s.desk&&[3,()=>{act('desk');reply(3,'失物招领员','“这只左手套？有人先打电话来问了。留好 17 号回执，看到它的主人记得叫她来取。”',[[4,()=>reply(4,'失物招领员','“对，就是这个号。还有，她说千万别让拿蓝箱子的人走错门。”')],['收好回执',closePanel]])},'登记手套 · 2 分钟'],
 [2,()=>reply(2,'值班员','“这里是到达口。接机的人也许去了另一个入口。”')],
 ['在长椅上过夜',()=>show('真的不进城了？','今晚省下路费，明早六点醒来。电量 +40%，饱腹 −25。',[['把背包当枕头，睡了',()=>{s.mode='hall';s.bat=Math.min(100,s.bat+40);s.food=Math.max(0,s.food-25);add('在候机厅醒来',Math.max(60,433-s.min));finish()}],['再想想',closePanel]])]])},
store(){if(s.shop)return travel(1)
 show('暖黄的咖啡窗口','“进来暖暖吧！有刚出炉的面包，还有一个空插座。”',[['推门进店',()=>{act('shop');travel(1)},'2 分钟 · '+now(2),true],['赶车要紧',closePanel]])},
exit(){travel(0,[148,384])},
anna(){show('安娜 · 店员','“你也来找充电器？刚才那个拖蓝箱子的姑娘，连围巾都跟你一个色。”'+(s.mitten?'\n她瞥见你手里的黄手套，眼睛一亮：“这不是莉达织的那双吗？她前几天还在店里织收尾呢！”':''),
 [!s.bat&&[6,()=>reply(6,'安娜','“别急，墙边的座位空着呢。”')],
 [7,()=>reply(7,'安娜','“有。窗边小桌上那根白线，直接拿去用。”')],
 [8,()=>reply(8,'安娜',ruBlock('plug','“Розе́тка спра́ва, у окна́.”','插座在右边，窗户旁边。'),[transChoice('plug',()=>reply(8,'安娜',ruBlock('plug','“Розе́тка спра́ва, у окна́.”','插座在右边，窗户旁边。'),[['走去插座',()=>{closePanel();go('plug')}]] )),['走去插座',()=>{closePanel();go('plug')} ]])],
 !s.check&&[12,()=>{act('check');reply(12,'安娜','“对，去市中心。千万别跟着人群走，去 <strong>2 号站位</strong>。”\n她把数字写在了收据上。')},'核对车次 · 2 分钟']])},
plug(){if(s.power)return show('充电线已收好','手机暖和过来了。插座让给下一位旅客吧。')
 show('窗边的插座','充电十分钟，手机电量从 '+s.bat+'% 回到 '+Math.min(100,s.bat+30)+'%。'+(s.min+10>16?'\n<strong style="color:#ff9f7f">警告：充完就来不及赶 23:10 末班车了。</strong>':''),[[9,()=>{act('power');reply(9,'十分钟后 · '+now(),'屏幕重新亮起。锁屏上的照片里，莉达戴着一双黄手套，手边是和你同款的蓝箱子。')},'插上充电线 · 10 分钟',true],['拔腿就走',closePanel]])},
bread(){if(s.bun)return show('空纸袋','最后一只热面包已经进了你的肚子。')
 show('热面包　180 ₽','安娜夹起最后一只面包。\n“要袋子吗？”',[[10,()=>reply(10,'安娜','“那你趁热吃。怎么付？”',[[11,()=>{if(act('bun'))reply(11,'安娜','“小心烫！”\n饱腹 +20，身子暖和多了。她往纸袋里塞了一张餐巾纸，上面画了只圆滚滚的猫。')},'确认购买 · 180 ₽ · 3 分钟',true],['先不买了',closePanel]])]])},
fridge(){show('冷柜 · 安娜的考验','“帮我找找牛奶？我给你看样东西。”',[['Вода́',()=>show('一瓶水','“水可打不出奶泡。”',[['换一瓶',actions.fridge]])],['Молоко́',()=>{s.milk=true;save();show('安娜的拍立得','“对，牛奶！来，看看我们店的常客。”\n照片里，糖饼趴在一个姑娘肩头。那人戴着黄手套，手里举着一支录音笔。')} ]])},

cab(){
 show('维克托 · 出租车司机',(s.quote?'“还是刚才的价，1800 卢布，行李也算在里面。”':ruBlock('cab','“В центр? Ты́сяча восемьсо́т рубле́й, бага́ж включён.”','去市中心？一口价 1800 卢布，行李算在里面。'))+(s.trace?'\n他听你提起博物馆街，挑了挑眉：“巧了，两小时前我刚从那儿送了个姑娘来机场。”':''),
 [transChoice('cab',actions.cab),
 !s.quote&&[5,()=>{act('quote');reply(5,'维克托','“对，黄的这辆。到博物馆街一口价 1800 卢布。”',[['接着问',actions.cab],['记下报价，先不坐',closePanel]])},'核对车辆和报价 · 2 分钟'],
 [18,()=>reply(18,'维克托','后备厢咔哒一声开了。\n“一只蓝箱子，对吧？今晚怎么人人都带这款？”',[['继续',actions.cab]])],
 [20,()=>reply(20,'维克托','“不堵车，35 分钟。”',[['继续',actions.cab]])],
 [19,()=>reply(19,'维克托','“17 号楼。含行李一共 1800 卢布。”\n到达时间 '+now(35)+'，下车后还剩 '+(s.cash-1800)+' ₽。',[['付钱出发',()=>{if(!canPay(1800))return;s.mode='taxi';s.food-=5;add('打车到博物馆街',35,1800);travel(3)},'1800 ₽ · 35 分钟',true],['不坐了',closePanel]]),'出示入住卡，确认总价']])
},
stop(){
 if(s.miss)return missed()
 show('17 路 · 站台岔口','一群人正朝 1 号站位走。旁边的老太太却拖着小车往反方向去。'+(s.check?'\n安娜的收据写着 2。':'')+'\n<strong>23:10 发车，走到站位加买票要 7 分钟。</strong>',
 [[12,()=>reply(12,'佐娅',ruBlock('stop','“В центр? Вам на втору́ю площа́дку.”','去市中心？您得去 2 号站位。'),[transChoice('stop',()=>reply(12,'佐娅',ruBlock('stop','“В центр? Вам на втору́ю площа́дку.”','去市中心？您得去 2 号站位。'),[['看站牌',actions.stop]])),['看站牌',actions.stop]])],
 [13,()=>reply(13,'佐娅','“150 卢布。你别跟着那群人，他们是刚下车的。”',[['看站牌',actions.stop]])],
 !s.detour&&['1　Вы́садка',()=>{act('detour');show('全是刚下车的人','“这是下客区呀！”老太太把围巾往另一边一甩。你折返时花掉了 3 分钟。',[['重新看站牌',actions.stop]])},'跟着人群 · 3 分钟'],
 ['2　В центр',()=>{if(s.min>16)return show('来不及了','现在走过去，最快 '+now(7)+' 才能买完票。',[['还是跑过去看看',()=>{s.miss=true;add('错过末班车，折返广场',10);missed()},'往返 10 分钟，不收车费'],['留在广场',closePanel]])
 show('2 号站位 · 去市中心','买票完成时间 '+now(7)+'，'+(16-s.min?'还剩 '+(16-s.min)+' 分钟。':'刚好赶上！')+'\n票价 150 ₽，23:10 发车。',[[15,()=>{if(!canPay(150))return;s.mode='bus';add('买票登上 17 路',7,150);add('末班车出发',Math.max(0,23-s.min));travel(2);reply(15,'司机','“票收好！要下车记得提前按铃。”\n窗外的机场灯光一盏盏向后滑去。',[['在车里看看',closePanel]])},'确认步行和购票 · 150 ₽',true],['先不走',closePanel]])},'查看购票时间']])
},
map(){show('线路图 · 下一站','Аэропо́рт　→　Парк　→　Музе́й\n入住卡写的是博物馆站，点一下想下车的地方。',[['Парк',()=>show('公园站','这里还有两座街区才到家。旁边的老太太拍拍你的胳膊，指向下一站。',[['再看一眼',actions.map]])],['Музе́й',()=>{s.station=true;addOnce('mapread','标记博物馆站');closePanel();hint('博物馆站已标记，点右侧下车铃。')}],['翻出入住卡',bag]])},
lady(){show('佐娅 · 靠窗的乘客','“你看了三遍地图了。第一次来莫斯科？”',[[14,()=>{s.station=true;addOnce('asked','佐娅帮忙认站');reply(14,'佐娅','“跟我同一站。看见公园就按铃。”'+(s.mitten?'\n她认出了你描述的手套。“那是莉达织的。她以前常坐在你这儿录报站声。”':''))}],[16,()=>{s.station=true;s.remind=true;save();reply(16,'佐娅','“好，到站我叫你。放心看雪吧。”')}]])},
bell(){if(!s.station)return show('红色下车铃','还不确定在哪下车。左侧有线路图，也可以问问乘客。',[['问佐娅',()=>{closePanel();go('lady')}],['看线路图',()=>{closePanel();go('map')}]])
 show('叮！　Музе́й',s.remind?'佐娅轻轻推醒了你。“孩子，该下车了。”':'博物馆站到了。两位乘客挡在车门前。',[[17,()=>{s.food-=10;add('博物馆站下车，走到住处',55);travel(3);reply(17,'博物馆街 · '+now(),'乘客让开了路。你循着纸条走到楼前，长椅旁的东西让你停下脚步。')},'乘车及步行共 55 分钟',true]])},
snow(){show('一个没戴手套的雪人','它脖子上挂着一张纸牌。\n“如果你在找 42 室，门铃要按两下才响。”',[['替它拍掉头顶的雪',()=>{s.snow=true;save();closePanel();hint('围巾底下露出一枚 17 路的小徽章。')} ]])},
box(){s.box=true;addOnce('tag','发现莉达的蓝箱子')
 show('第二只蓝箱子','你低头看看手里的拉杆。自己的箱子还在，红绳也在。\n\n这只却挂着一只<strong>黄色右手套</strong>。行李牌上写着 Лида。'+(s.desk?'你掏出 17 号回执，手套内衬的图案也对上了。':''),[['去按门铃',()=>{closePanel();go('door')}],['再看看',closePanel]])},
door(){
 if(s.ring)return greet()
 dial()
}}
function dial(){
 show('17 号楼 · 对讲机','楼道里传来一阵脚步声。输入房间号，再按呼叫。')
 let board=document.createElement('div');board.id='board';board.innerHTML='<output>_ _</output>';panel.append(board)
 let display=board.firstChild,num='',locked=false
 function keypress(k){
 if(locked)return
 beep(340+('123456789清除0呼叫'.indexOf(k)+1)*44,.12,.05)
 if(k==='清除')num=''
 else if(k==='呼叫'){
 if(num==='42'){locked=true;s.ring=true;save();show('42 室 · 没声音','按键凹了进去，没有弹回来。',[['再按一次',greet]])}
 else{display.textContent=num==='17'?'17 是楼号，再试试':'未接通 · 核对入住卡';num=''}
 return
 }else num=(num.length===2?'':num)+k
 display.textContent=num.padEnd(2,'_').split('').join(' ')
 }
 for(let k of [...'123456789','清除','0','呼叫']){let b=document.createElement('button');b.textContent=k;b.onclick=()=>keypress(k);board.append(b)}
 let card=document.createElement('button');card.className='sample';card.textContent='翻看入住卡';card.onclick=()=>card.textContent='博物馆街 17 号楼　·　米沙　42 室';panel.append(card)
}
function greet(){show('米沙 · 对讲机',s.send?'“收到你的消息了。等一下，楼下怎么又来了个蓝箱子？”':'“Кто там? 谁呀？我接的人已经到了。”',[[1,()=>reply(1,'米沙','“等等，你才是来录 17 路的那个人？那我接回来的又是谁？”',[['推开楼门',climax,'进入 42 室',true],!s.box&&['先去看看箱子',()=>{closePanel();go('box')} ]])]])}
function climax(){
 show('42 室 · 推开门的瞬间','楼道里老式暖气片发出轻微的嘶嘶声。米沙站在门后，手里还端着半杯没喝完的红茶，脸色发白。\n\n屋里空无一人，只有桌上那支银色录音笔的红灯还在闪。',
 [['走近听录音笔',()=>{
  show('录音笔里的杂音','沙沙的雪声里，传出 17 路熟悉的报站声，紧接着是莉达压低的声音：\n\n“如果有人拖着蓝箱子来找我……别让他删掉最后一轨。”\n\n米沙猛地拉你走向窗边。楼下路灯的雪雾里，一个和你背影几乎一模一样的人，正拖着一只蓝箱子拐进地铁口。',
  [['查看首夜结局',finish,'',true]],true)
 },'',true]],true)
}
function addOnce(k,label){if(!s[k]){s[k]=true;add(label)}}
function missed(){show('末班车开走了','你只看见两个红色尾灯。退回的零钱还攥在手里，广场上只剩两处亮光。',[['找出租车司机',()=>{closePanel();go('cab')}],['回候机厅',()=>{closePanel();go('hall')} ]])}
function finish(){
 s.end=({bus:'末班车上的陌生人',taxi:'一千八百卢布的捷径',hall:'候机厅的早晨'})[s.mode]
 if(!meta.ends.includes(s.end))meta.ends.push(s.end)
 save();refresh();result()
}
function result(){
 let desc=s.mode==='hall'?'六点，保洁员递给你一封印着磁带的信。照片里，同样的蓝箱子分别停在两个出口。背面写着：“别跟错人。——莉达”':s.mode==='bus'?'米沙把门关紧，反锁了两道。桌上的录音笔还在转，明天一早，你们得沿着 17 路把真相找回来。':'楼下维克托还没走。他摇下车窗朝你喊：“我想起来了！两小时前我从这儿送了个戴黄手套的姑娘去机场！”'
 if(s.desk&&s.box)desc+='\n<strong>隐藏线索 · 一双手套</strong>\n米沙把回执翻过来，背面有行铅笔字：“17 路最后一次报站，别删。”'
 else if(s.mitten)desc+='\n那只黄手套上的 17，究竟是楼号还是车次？'
 if(s.fedCat)desc+='\n楼下传来一声熟悉的喵叫——糖饼居然一路跟着你找来了。'
 show('首夜结局 · '+meta.ends.length+' / 3','<strong>《'+s.end+'》</strong>\n'+desc+'\n\n'+now()+'　剩余 '+s.cash+' ₽　电量 '+s.bat+'%　说过 '+s.heard.length+' 句俄语'+(s.pet&&!s.fedCat?'\n糖饼记住了你的气味。':'')+'\n\n本次试玩到这里。',[['再过一夜，换条路线',reset,'',true],['复听俄语',book],['查看本局足迹',bag]],true)
}
enter(s.scene);if(s.end)result();else hint(s.log.length===1?'点地面走路，点标记互动 · 先找黄手套':guidance())
requestAnimationFrame(frame)
