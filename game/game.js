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

const $=id=>document.getElementById(id),ctx=$('field').getContext('2d')
const maps=[
{start:[178,503],points:{hall:['Зал',90,113,128,192,66,62],stop:['17 · 23:10',273,110,222,196,80,83],store:['Кофе',54,283,147,383,60,130],cab:['Такси',286,286,224,390,73,100],bench:['长椅',296,463,224,484,51,68]},
walk:(x,y)=>y>151&&y<=550&&x>72&&x<287&&!(y<187&&(x<118||x>198))&&!(x<97&&y<242)&&!(y<179&&x>167&&x<190)&&!(x>190&&y>195&&y<271)&&!(x>264&&y>211)&&!(x<111&&y>=260&&y<419)&&!(x<139&&y>=320&&y<413)&&!(x>=240&&y>=290&&y<384)&&!(x>214&&x<246&&y>344&&y<372)&&!(x>244&&y>455)&&!(x<90&&y>460)&&!(x>243&&y>384&&y<408)},
{start:[175,469],points:{anna:['Касса',115,120,175,270,65,92],fridge:['Вода',300,106,231,227,46,132],plug:['ϟ',311,245,237,330,49,80],bread:['180 ₽',63,303,169,388,66,115],exit:['Выход',180,515,179,480,100,68]},walk:(x,y)=>x>135&&x<250&&y>=190&&y<=480&&(x>203||y>260)&&(x<224||y<368)},
{start:[176,469],points:{map:['Маршрут',48,139,164,330,41,84],lady:['佐娅',268,191,175,367,35,128],bell:['STOP',313,248,177,417,24,43]},walk:(x,y)=>y>288&&y<535&&Math.abs(x-178)<21+(y-288)*.114},
{start:[169,511],points:{one:['1 · 1–36',119,168,127,333,72,126],two:['2 · 37–72',236,168,224,333,72,126]},walk:(x,y)=>y>296&&y<535&&x>80&&x<282&&!(y<345&&(x<102||x>251))},
{start:[184,510],points:{neighbor:['41',115,133,113,349,77,125],room:['42',244,133,217,347,71,124],cat:['…',253,316,206,399,54,65]},walk:(x,y)=>x>49&&x<309&&y>=342&&y<540&&!(x>236&&y>334&&y<395)},
{start:[158,490],points:{knock:['…',101,141,133,322,70,132],carton:['?',246,289,175,391,55,99]},walk:(x,y)=>x>87&&x<267&&y>309&&y<540&&!(x>209&&y<411)&&!(x>150&&y<327)}]
const day2Maps={
 5:{start:[178,470],points:{fridge_note:['📋 清单',42,210,110,338,58,90],stove:['🍲 灶台',123,158,134,319,55,68],table:['☕ 餐桌',286,270,220,360,70,90],go_out:['🚪 出门采购',180,528,180,505,115,62]},walk:(x,y)=>x>80&&x<288&&y>268&&y<556&&!(x>226&&y<405)},
 1:{start:[178,495],points:{fridge:['Холодильник',56,155,118,260,68,115],jars:['Бакалея',54,335,118,370,64,115],bread:['Хлеб',299,173,211,284,64,74],seasoning:['Соль / Сахар',294,299,208,366,68,95],apples:['Фрукты',298,431,208,460,64,85],exit:['Выход',180,536,180,510,104,58]},walk:(x,y)=>x>104&&x<252&&y>236&&y<554},
 3:{start:[178,505],points:{fruit_stall:['Фрукты',65,252,146,321,78,96],spice_stall:['Специи',156,216,166,268,68,68],dairy_stall:['Молочное',292,248,230,310,70,76],samovar:['Самовар',298,350,232,375,68,88],exit:['Выход',180,536,180,510,104,58]},walk:(x,y)=>x>82&&x<280&&y>248&&y<558&&!(x<128&&y<355)&&!(x>242&&y<385)},
 0:{start:[180,505],points:{kassa:['КАССА',96,178,148,332,84,122],gates:['← М →',208,215,208,302,82,78],exit:['Выход',180,536,180,510,104,58]},walk:(x,y)=>x>76&&x<284&&y>292&&y<558&&!(x<146&&y<342)}
}
const curMap=()=>s.w?exploreMap():onFootAtStop()?stillMap:s.day===2?(day2Maps[s.scene]||maps[s.scene]):maps[s.scene]

let x,y,dir='up',route=[],goal='',keys={},dist=0,marks=[],last=0
const near=(a,b)=>Math.hypot(a-x,b-y)
function enter(i,pos){
 s.scene=i
 const m=curMap()
 // Old saves can place a traveler inside a seat after an aisle adjustment.
 ;[x,y]=pos&&m.walk(...pos)?pos:m.start
 route=[];goal='';marks=[];dir='up';setBackdrop(i);refresh();save()
}
function refresh(){
 $('pins').replaceChildren()
 for(let [k,[title,px,py]] of Object.entries(curMap().points)){
 let b=document.createElement('button');b.id='go-'+k;b.textContent=title; b.className='pin'+(false?' main':'');b.style.left=px/3.6+'%';b.style.top=py/6.4+'%';b.onclick=e=>{e.stopPropagation();go(k)};$('pins').appendChild(b)
 }
 hud()
}
function go(k,tx,ty){
 if(blocked()||isCloseShot())return
 let m=curMap();if(k){tx=m.points[k][3];ty=m.points[k][4]}
 // Search reachable cells, choosing the closest legal destination.
 let encode=(a,b)=>Math.round(b/4)*100+Math.round(a/4),decode=n=>[n%100*4,Math.floor(n/100)*4]
 let q=[encode(x,y)],prev=new Map([[q[0],null]]),best=q[0],delta=Infinity
 for(let i=0;i<q.length;i++){
 let n=q[i],[a,b]=decode(n),d=Math.hypot(tx-a,ty-b)
 if(d<delta){best=n;delta=d}if(d<2)break
 for(let j of [-100,1,-1,100,-101,-99,101,99]){
 let t=n+j;if(!prev.has(t)&&m.walk(...decode(t))){q.push(t);prev.set(t,n)}
 }}
 route=[];for(let t=best;t!=null;t=prev.get(t))route.push(decode(t))
 goal=k;if(s.read||s.scene>0||s.day===2)hint('')
}
$('world').onclick=e=>{
 let r=$('world').getBoundingClientRect(),a=(e.clientX-r.left)*360/r.width,b=(e.clientY-r.top)*640/r.height
 let obj=Object.entries(curMap().points).filter(([k,[t,u,v,i,j,w,h]])=>Math.abs(a-u)<w&&b>=v&&b<v+h).sort((p,q)=>q[1][2]-p[1][2])
 go(obj[0]?.[0]||'',a,b)
}
let arrows={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]}
window.onkeydown=e=>{
 if(e.key==='Escape'&&!$('overlay').hidden)return hidePop()
 if(e.key==='Escape'&&!$('restore').hidden)return seeScene(false)
 if(e.key==='Escape')return dismiss()
  if(blocked()||isCloseShot()||e.target.closest?.('input,textarea,select')||e.code==='Space'&&e.target.closest?.('button'))return
 let lk=e.key.toLowerCase()
 if(arrows[lk]){e.preventDefault();keys[lk]=1;goal='';route=[]}
 if(e.code==='Space'||lk==='e'){e.preventDefault();if(e.repeat)return
 if(!Object.keys(curMap().points).length)return
 let [k,p]=Object.entries(curMap().points).sort((a,b)=>near(a[1][3],a[1][4])-near(b[1][3],b[1][4]))[0]
 if(near(p[3],p[4])<55)go(k);else hint('再靠近一点，或直接点击标记')}
}
window.onkeyup=e=>delete keys[e.key.toLowerCase()];window.onblur=()=>keys={}
function move(dt){
 let left=dt*(s.food<=25?116:168),ox=x,oy=y
 if(route.length){
 while(route.length&&left>0){let [a,b]=route.at(-1),d=near(a,b)
 if(d<=left){x=a;y=b;left-=d;route.pop()}else{x+=(a-x)*left/d;y+=(b-y)*left/d;left=0}}
 }else{
 let a=0,b=0;for(let k in keys){a+=arrows[k][0];b+=arrows[k][1]}
 let f=left/Math.max(1,Math.hypot(a,b)),ok=curMap().walk
 if(ok(x+a*f,y))x+=a*f;if(ok(x,y+b*f))y+=b*f
 }
 let dx=x-ox,dy=y-oy,d=Math.hypot(dx,dy)
 if(d>.01){
 dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'
 if(Math.floor((dist+d)/15)>Math.floor(dist/15)){marks.push([x+(marks.length%2?4:-4),y,performance.now()]);step()}
 dist+=d
 }
 if(d>.01&&!route.length&&!Object.keys(keys).length)save()
 if(!route.length&&goal){
  const k=goal
  goal=''
  dir=facingTarget(k)
  interact(k)
 }
 return d>.01
}
let snow=Array.from({length:100},()=>[Math.random()*360,Math.random()*640,Math.random()+.3])
let animating=false
function startWalking(){if(!animating){animating=true;requestAnimationFrame(frame)}}
function frame(t){
 let dt=Math.min(.04,(t-last)/1000);last=t
 const weekScenic=!!(s.w&&$('stage').classList.contains('scenic'))
 if((s.w&&(!weekScenic||isCloseShot()))||(!s.w&&s.day===2&&(!s.d2?.budget||s.day2End))){animating=false;return}
 let moving=!blocked()&&move(dt)
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,360,640)
 // Moving can itself open an indoor close-up, so check the shot after move().
 if(!s.day&&!s.w&&isCloseShot()){animating=false;return}
 marks=marks.filter(m=>t-m[2]<3000)
 const curId=$('bg').dataset.scene
 const snowy=weekScenic?['market','flea','cellar','sparrow','courtyard','airport','stall','stall-last','stall-sold','street'].includes(curId):((!s.day&&(s.scene===0||s.scene===3||onFootAtStop()))||(s.day===2&&s.scene===3))
 if(snowy)for(let [u,v,f] of marks){ctx.fillStyle='rgba(47,31,85,'+(.4*(1-(t-f)/3000))+')';ctx.fillRect(u,v,3,5)}
 if(route.length){ctx.lineWidth=1.8;ctx.strokeStyle='#fff5bc';ctx.beginPath();ctx.ellipse(...route[0],10,5,0,0,Math.PI*2);ctx.stroke()}
 if(!s.day&&!s.w)scenery(t);hero(t,moving);if(!s.day&&!s.w)foreground(t)
 if(snowy&&!weekScenic){for(let [a,b,f] of snow){ctx.fillStyle='rgba(255,255,255,'+f*.62+')';ctx.fillRect((a+t*f*.009)%360,(b+t*f*.036)%640,f*1.7,f*1.7)}}
 requestAnimationFrame(frame)
}

let shake=-1e6,catRun=-1e6,carry=-1e6,jump=-1e6
function scenery(t){
 if(s.scene===2&&!s.off)drawPassenger()
 if(s.scene===4&&s.cat!=='hall'&&t-catRun<1150){
 let f=Math.min(1,(t-catRun)/1150);paintCat(ctx,255-140*f,379-38*f-8*Math.abs(Math.sin(f*10)),1.46-.2*f,t,true)}

 if(s.scene===4&&s.cat==='hall')paintCat(ctx,255,379,1.46,t)
 if(s.scene===5&&(!s.sentBox||t-carry<1200)){
 let away=s.sentBox?Math.max(0,(t-carry)/1200):0
 ctx.save();ctx.translate(244-131*away+(s.response==='not'&&t-shake<1400?Math.round(10*Math.sin((t-shake)/85)):0),380-110*away);ctx.scale(1-.24*away,1-.24*away)
 if(boxArt.naturalWidth)ctx.drawImage(boxArt,-40,-36,80,44)
 if(s.cat==='box'||s.sentBox){
  const f=1-Math.max(0,Math.min(1,(t-jump)/840))
  paintCat(ctx,-125*f,-9-45*Math.sin(f*Math.PI)-50*f,1.4,t)
  if(boxArt.naturalWidth)ctx.drawImage(boxArt,0,35,192,65,-40,-20.6,80,28.6)
 }
 ctx.restore()
 }
}
function foreground(t){
 if(s.scene===2)s.off?drawStopName():drawBusFront()
}

// 每个带 | 的片段可单独查义。最后一列是本句在场景中的译文。
const phrases={}
for(let row of `
shift/Я|на ночной смене.|Ключи|у тебя?/我|在上夜班|钥匙|在你那儿吗/我上夜班。钥匙在你那儿吗？
warn/Если|придёт|Рыжий,|не пускай|его|в квартиру./如果|来了|小红毛（昵称，可指人或动物）|别让进|他或它|进公寓/如果“小红毛”来了，别让他进屋。
got/Да,|у меня./是的|在我这里/嗯，钥匙在我这儿。
who/А|кто|это?/那|谁|这/那是谁？
why/Почему?/为什么/为什么？
ok/Хорошо./好的/好的。
answer/Кот|из соседней квартиры./公猫|从隔壁那户来的/隔壁家的猫。
reason/Потом|его|не вытащишь|из коробки./到时候|他或它|弄不出来|从纸箱里/到时候就没法把他从纸箱里弄出来了。
photo/Да,|это|он!|Не пускай!/是的|这|他或它|别让进/对，就是它！别让它进来！
home/Уже|дома?/已经|在家/到家了吗？
arrived/Да,|уже|дома./是的|已经|在家/嗯，已经到家了。
road/Ещё|в пути./还|在路上/还在路上。
care/Осторожно,|на улице|холодно!/小心点|外面|很冷/小心点，外面很冷！
great/Отлично!|Напиши, когда доберёшься./太好了|到了告诉我一声/太好了，到了告诉我一声！
noted/Хорошо,|пиши|если что./好的|发消息|有事的话/好的，有事给我发消息。
am2/Он|опять|на коврике!|Скорее|на первый автобус./它|又|在门垫上|快点|赶首班车/它一大早又蹲在门垫上了！快赶首班车吧。
atdoor/Я|уже|у двери./我|已经|在门口了/我已经到家门口了。
sleepwell/Спокойной ночи!|Увидимся|утром./晚安|我们再见|在早上/晚安！明早见。
catinbox/Рыжий|в коробке!/小橘|在纸箱里/小橘钻进纸箱里了！
toldyou/Ха-ха,|я же|говорила!/哈哈|我不是|说过嘛/哈哈，我早就说过吧！
d2_no_bread/Хлеб|не покупай!/面包|别买/别买面包！
d2_milk/Молоко,|один|литр/牛奶|一|升/牛奶，一升
d2_salt/Соль/盐/盐
d2_sugar/Сахар/糖/糖
d2_apples/Яблоки,|без пакета/苹果|不要塑料袋/苹果，不要塑料袋
d2_bag_q/Пакет|нужен?/塑料袋|需要吗/需要塑料袋吗？
d2_no_bag/Нет,|без пакета./不用|不要塑料袋/不用，不要塑料袋。
d2_yes_bag/Да,|один пакет./要|一个塑料袋/要，给我一个塑料袋。
d2_price/Сколько|стоит?/多少|价格/多少钱？
d2_cheap/Дорого!|Скидка|есть?/太贵了|折扣|有吗/太贵了！能便宜点吗？
d2_troika/Карту|«Тройка»,|пожалуйста./卡片|三套车|请/请给我办一张三套车交通卡。
d2_bakery/Мы|открываем|пекарню?/我们|要开|面包店吗/我们要开面包店吗？
d2_sweet/Это|сахар,|а не соль!/这是|糖|而不是盐/这是糖，不是盐啊！
d2_jam/Возьми|варенье,|к чаю./拿着|果酱|配茶/拿着这罐果酱，配茶吃。
d2_kefir/Кефир/开菲尔（俄式酸乳酒）/开菲尔（俄式酸乳酒，不是鲜牛奶）
d2_smetana/Сметана/酸奶油/俄式酸奶油
d2_tvorog/Творог/农家奶渣/俄式农家奶渣（白干酪）
d2_grechka/Гречка/荞麦/荞麦米
d2_med/Мёд/蜂蜜/椴树蜂蜜
d2_pepper/Перец/胡椒/黑胡椒粉
d2_orange/Апельсины/橘子/橘子
d2_hot_tea/Горячий|чай/热的|茶/热红茶
d2_luster/Люстра/吊灯/复古大厅吊灯
d2_jam_word/Варенье/果酱/果酱
d2_bread_word/Хлеб/面包/黑麦面包
am/Вот|он,|Рыжий./看这就是|他或它|小红毛（昵称，可指人或动物）/瞧，这就是小橘。
addr/ул. Музейная,|д. 8/博物馆街|8 号楼/博物馆街 8 号楼
unit/Подъезд 2,|кв. 42/第二单元|42 室/二单元 42 室
station/Остановка|«Музей»/车站|博物馆/博物馆站
center/В центр/去市中心/开往市中心
airport/В аэропорт/去机场/开往机场
ask/Где|остановка?/哪里|车站/车站在哪儿？
direct/В центр?|Вам|туда./去市中心|您要|往那边/去市中心？您往那边走。
hall/Зал ожидания/候车厅/候车厅
coffee/Булочка/小面包/小面包
water/Вода/水/水
charge/Зарядка|бесплатно/充电|免费/免费充电
serve/Вам|здесь|или|с собой?/您要|在这里|或者|带走/您在这里吃还是带走？
here/Здесь./在这里/在这儿吃。
away/С собой./带走/打包带走。
taxi/Куда|едем?/去哪里|乘车去/咱们去哪儿？
tell/На Музейную,|восемь./去博物馆街|八/去博物馆街 8 号。
fare/До дома|1800 рублей./到家|1800 卢布/到您家楼下，1800 卢布。
howmany/Сколько|билетов?/多少|票/要几张票？
one/Один,|пожалуйста./一张|请/请给我一张。
two/Два,|пожалуйста./两张|请/请给我两张。
sure/Вам|точно|два?/您要|确定|两张/确定要两张吗？
ticket/Спасибо!|Вам|где|выходить?/谢谢|您要|哪里|下车/谢谢！您在哪儿下车？
museum/Мне|до музея./我要|到博物馆/我要去博物馆。
after/Через одну|остановку./过一站|车站/过一站再下。
next/Следующая|остановка|«Музей»./下一座|车站|博物馆/下一站是博物馆站。
remind/Подскажите,|пожалуйста,|когда|выходить./请告诉我|请|什么时候|下车/请到站时提醒我。
now/Вам|здесь|выходить./您要|在这里|下车/您该在这儿下车。
past/Мы|уже|проехали|музей./我们|已经|经过了|博物馆/我们已经坐过博物馆站了。
park/Парк/公园/公园
mus/Музей/博物馆/博物馆
post/Почта/邮局/邮局
tag/Рыжий/小红毛（昵称，可指人或动物）/小红毛（昵称，可指人或动物）
call/Рыжий!|Иди|домой!/小红毛（昵称，可指人或动物）|走吧|回家/小橘，回家啦！
invite/Спасибо!|Завтра|вместе|на рынок?/谢谢|明天|一起|去市场/谢谢！明天一起去市场吗？
yes/Давайте!/好啊/好啊！
no/Не могу,|извините./我不行|不好意思/不好意思，我去不了。
ps/Кис-кис!/唤猫的声音/咪咪，来！
lost/Извините,|у вас|нет|рыжего кота?/打扰了|在您那里|没有|橘猫/打扰一下，您这儿有没有一只橘猫？
he/Он|здесь./他或它|在这里/它在这儿。
your/Это|ваш|кот?/这|您的|公猫/这是您的猫吗？
not/Нет./没有/没有。
my/Да,|это|мой|кот.|Рыжий!/是的|这|我的|公猫|小红毛（昵称，可指人或动物）/对，这是我的猫。小橘！
return/Спасибо.|Коробку|завтра|верну./谢谢|纸箱|明天|我会归还/谢谢，明天把箱子还给你。
`.trim().split('\n')){
 let [id,ru,zh,all]=row.split('/'),mean=zh.split('|')
 let parts=ru.split('|').map((r,i)=>({r,z:mean[i],k:r.toLowerCase().replace(/[.,!?«»]/g,'')+'_'+mean[i]}))
 if(mean.length!==parts.length)throw Error(id)
 phrases[id]={parts,ru:parts.map(w=>w.r).join(' '),zh:all}
}

const panel=document.querySelector('#cover article'),pop=$('pop'),nav=document.querySelector('nav')
const blank=()=>({scene:0,memories:[],memoryInfo:{},min:0,bat:12,money:5000,food:45,credit:60,spend:0,words:{},full:{},entries:[],chat:['shift','warn'],log:[['22:47','抵达莫斯科']],cat:'hall',station:0})
let s=blank(),historyEnds=[],before=null,available=true,view=null,viewFn=null,activePopup=null
const slot='m17.stay.v03.1'

const ACH_LIST=[
 ['ice','🥶 冰雕体验卡','在 −20℃ 室外长椅上硬睡，成功进急救站'],
 ['lie','🤐 嘴硬的代价','对奥列格撒谎“没有猫”，结果纸箱自己动了'],
 ['pure','🧠 纯血俄语人','没查路标译文也没问路人，独立下对博物馆站'],
 ['bat12','🔋 电量精算师','不进便利店充电，靠初始 12% 电量撑完首夜'],
 ['rich','💰 莫斯科铁公鸡','首夜进屋时剩余卢布 ≥ 4800 ₽'],
 ['kind','🎫 好心有好报','多买一张公交票送给佐娅奶奶'],
 ['catfan','🐱 猫猫磁铁','楼道摸过橘猫，还分给它吃热面包'],
 ['baker','🍞 面包店股东','买过面包，或在第二天无视警告又买了面包'],
 ['walker','❄️ 暴雪行者','饱腹 ≤ 25 冻得走不动，依然走回公寓'],
 ['scholar','📖 查词狂魔','累计查译 10 个俄语词组或句子'],
 ['loop','🚌 终点站常客','坐 17 路到终点邮局站（甚至跟车回总站）'],
 ['master','🏅 首夜全通大师','集齐全部 8 个首夜结局']
]
const END_CLUES=[
 '留在暖和的机场里，等天亮再进城。',
 '假如门开得太大，门垫上的小家伙可不会客气。',
 '也许先礼貌地敲一敲隔壁的门？',
 '动作快一点，别让门缝开得太大。',
 '在零下二十度的露天广场，有个不太理智的念头…',
 '如果到了终点站，依然舍不得车厢里的暖气…',
 '口袋比脸还干净的时候，便利店的灯还亮着。',
 '对那只胖橘猫格外温柔，哪怕撒个小谎也替它兜底。'
]
const END_HINTS=[
 '在机场候车厅长椅过夜',
 '让橘猫钻进 42 室纸箱，奥列格连箱抱走',
 '先敲 41 室门，让奥列格接走橘猫',
 '用行李箱或面包拦住橘猫独自进屋',
 '在广场室外结霜长椅上坚持过夜',
 '17 路坐到终点邮局站仍赖在车上不下车',
 '花光钱买不起车票，回便利店擦桌打工换宿',
 '摸过猫 + 主动唤猫进屋 + 撒谎被纸箱拆穿'
]
const metaKey='m17.stay.v031.meta',slotsKey='m17.stay.v031.slots'
let seasonEnds=[],achUnlocked=[],saveSlots=[null,null,null]
try{let m=JSON.parse(localStorage.getItem(metaKey));if(m){seasonEnds=m.season||[];achUnlocked=m.ach||[];historyEnds=m.ends||historyEnds}}catch{}
try{let sl=JSON.parse(localStorage.getItem(slotsKey));if(Array.isArray(sl)&&sl.length===3)saveSlots=sl}catch{}
function saveMeta(){try{localStorage.setItem(metaKey,JSON.stringify({ach:achUnlocked,ends:historyEnds,season:seasonEnds}))}catch{}}
function saveSlotsStore(){try{localStorage.setItem(slotsKey,JSON.stringify(saveSlots))}catch{}}
function sfxAch(){beep(660,.08,.035);setTimeout(()=>beep(880,.08,.035),85);setTimeout(()=>beep(1175,.16,.04),175)}
let achQueue=[],achShowing=false
function unlockAch(id){
 if(achUnlocked.includes(id))return
 let item=ACH_LIST.find(a=>a[0]===id);if(!item)return
 achUnlocked.push(id);saveMeta()
 achQueue.push(item);if(!achShowing)nextAch()
}
function nextAch(){
 if(!achQueue.length){achShowing=false;return}
 achShowing=true;let [id]=achQueue.shift(),name=MoscowArt.badges[id],el=$('achToast')
 sfxAch();el.innerHTML=badge(id)+'<b>成就解锁</b>　'+name;el.classList.add('show')
 setTimeout(()=>{el.classList.remove('show');setTimeout(nextAch,320)},2600)
}
function openSlots(){
 show('手动存档 / 读档',!s.w&&s.day===2?'读取后回到当前采购地点。已买的东西都在袋子里。':'保存当前进度，试试其他路线。')
 const slotLocation=sl=>sl.preview||(sl.day===2?(sl.day2End?dinnerArt(sl.d2):dayScenes[sl.scene]||'kitchen'):sl.scene===2&&sl.off?'bus-stop':nightScenes[sl.scene])
 saveSlots.forEach((sl,idx)=>{
  let d=elem(panel,'div','slotCard','')
  if(sl){
   const locationId=sl.w&&!sl.preview?null:slotLocation(sl)
   const plate=locationId&&MoscowArt.scenes[locationId]?assetTag('scenes',locationId,'slot-preview'):''
   elem(d,'div','',plate+'<b>存档 '+(idx+1)+'</b>　'+('第 0'+(sl.day||1)+(sl.day?' 天':' 夜'))+' · '+(sl.w?sl.w.title:sl.day===2?MoscowArt.scenes[sl.day2End?dinnerArt(sl.d2):dayScenes[sl.scene]||'kitchen']:MoscowArt.scenes[locationId]||'莫斯科')+'<br><small>'+sl.stamp+'　·　'+sl.money+' ₽　·　饱腹 '+sl.food+'　·　电量 '+sl.bat+'%</small>')
  }else{
   elem(d,'div','','<b>存档 '+(idx+1)+'</b>　<small>空槽位</small>')
  }
  let row=elem(d,'div','slotBtns','')
  function replaceSlot(clear){
   const apply=()=>{
    if(clear)saveSlots[idx]=null
    else {save();const snap=copy(s);snap.stamp=time();snap.preview=$('bg').dataset.scene;saveSlots[idx]=snap}
    saveSlotsStore();beep(540,.08,.03);openSlots()
   }
   if(!sl)return apply()
   const action=clear?'清空':'覆盖'
   popup(action+'存档 '+(idx+1)+'？','第 '+(sl.day||1)+' 天 · '+sl.stamp+' · '+sl.money+' ₽。原进度将无法恢复。')
   btn('取消',hidePop,'',true,pop)
   btn('确认'+action,apply,'',false,pop)
  }
  elem(row,'button','hot','存入当前',()=>replaceSlot(false))
  if(sl){
   elem(row,'button','','读取此档',()=>{
    s=copy(sl);before=null;beep(720,.1,.03);hidePop();resume();hint('已读取存档 '+(idx+1))
   })
   elem(row,'button','','清空',()=>replaceSlot(true))
  }
 })
 btn('返回菜单',menu)
}
function openGallery(tab='ends',reveal=false){
 if(typeof tab!=='string')tab='ends'
 show('成就与结局图鉴')
 elem(panel,'div','album-cover',assetTag('scenes',tab==='ends'?'terminal-night':'courtyard','')+'<div><small>莫斯科　/　冬日篇</small><b>'+(tab==='ends'?'第一夜':'成长徽章')+'</b></div>')
 let tabs=elem(panel,'div','ui-tabs','')
 elem(tabs,'button',tab==='ends'?'on':'','首夜结局 ('+historyEnds.length+'/'+titles.length+')',()=>openGallery('ends',reveal))
 elem(tabs,'button',tab==='ach'?'on':'','成就徽章 ('+achUnlocked.length+'/'+ACH_LIST.length+')',()=>openGallery('ach',reveal))
 if(tab==='ends'){
  endingLibrary(true,reveal)
 }else{
  const grid=elem(panel,'div','badge-grid','')
  const clues=['那晚冷得睫毛都结了霜。','说话之前，先听听纸箱里的声音。','从车窗认出该下车的地方。','手机的电量能够撑多久？','把钱留在自己的口袋里。','留意同一班车上的陌生人。','留一点好吃的给新朋友。','面包的香味总能把人引进店里。','饿着肚子，也得想办法回家。','不会的俄语，可以问问手机。','别急着下车，路线还很长。','每一次抵达，都有不同的第一夜。']
  ACH_LIST.forEach(([id,,desc],i)=>{
   const got=achUnlocked.includes(id)
   const title=got?MoscowArt.badges[id]:'未解锁 · '+String(i+1).padStart(2,'0')
   const b=elem(grid,'button',got?'earned':'locked',(got?badge(id):'<i>'+String(i+1).padStart(2,'0')+'</i>')+'<small>'+(got?title:'未解锁')+'</small>',()=>{
    popup(title,'')
    elem(pop,'div','badge-info',(got?badge(id):'')+'<p>'+(got||reveal?desc:clues[i])+'</p>')
    btn('收起',hidePop,'',true,pop)
   })
   b.setAttribute('aria-label',title)
  })
 }
 btn('第一季结局　·　'+seasonEnds.length+' / 12',()=>weekGallery(false,()=>openGallery(tab,reveal)))
 btn(reveal?'🙈 隐藏攻略提示':'👀 查看攻略提示（含剧透）',()=>openGallery(tab,!reveal))
 btn('返回',s.end&&!s.w?ending:menu,'',true)
}
const copy=a=>JSON.parse(JSON.stringify(a))
try{let data=JSON.parse(localStorage.getItem(slot));if(data)({s,historyEnds,before}=data)}catch{available=false}
const blocked=()=>s.w?(!$('stage').classList.contains('scenic')||!$('overlay').hidden):(!$('cover').hidden||!$('overlay').hidden||!!s.end)
function save(){
 if(Number.isFinite(x))s.pos=[x,y]
 try{localStorage.setItem(slot,JSON.stringify({s,historyEnds,before}))}catch{available=false}
 saveMeta();$('save').textContent=(available?'本机自动存档':'存档不可用')+' · 全季 '+seasonEnds.length+'/12 · 成就 '+achUnlocked.length+'/12'
}
function check(){save();before=copy(s);save()}
function resume(){
 restoreEarlierPhotos()
 weekCleanup();seeScene(false)
 if(s.w)return renderWeek()
 if(s.day===2)return restoreDay2(true)
 startWalking();enter(s.scene,s.pos)
 if(s.end||s.sleeping||s.mode==='ice'||s.mode==='loop')return closePanel()
 if(s.scene===2&&!s.off&&s.station)return station()
 if(s.scene===5&&s.sentBox)return handover()
 if(s.scene===5&&s.cat==='box'&&s.response)return expose(s.response)
 closePanel()
}
function undo(){if(!before)return;s=before;before=null;hidePop();resume()}
function reset(){s={...blank(),traveler:traveler()};before=null;hidePop();resume();intro()}
let ac,muted=false
document.addEventListener('pointerdown',()=>{if(!ac&&window.AudioContext)ac=new AudioContext();if(ac?.state==='suspended')ac.resume()})
function beep(h,d=.07,v=.022,type='triangle'){
 if(!ac||muted)return
 try{let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=h;o.type=type;o.connect(g);g.connect(ac.destination);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}catch{}
}
function step(){if(window.Sound)Sound.step();else beep(105+Math.random()*45,.06,.028)}
function sfxKnock(){beep(120,.08,.06,'sine');setTimeout(()=>beep(115,.08,.055,'sine'),160)}
function sfxCard(ok){if(ok){beep(880,.08,.03);setTimeout(()=>beep(1180,.1,.03),90)}else{beep(220,.12,.04,'sawtooth');setTimeout(()=>beep(180,.14,.04,'sawtooth'),130)}}
let ruVoiceWarned=false, voicePlayer=null, voiceBlobCache={}, voicePackPromise=null
function ensureVoicePack(){
 if(typeof inlineVoice!=='undefined')return Promise.resolve(inlineVoice)
 if(!voicePackPromise&&location.protocol!=='file:'){
  voicePackPromise=fetch('../assets/voice/pack.json').then(r=>r.ok?r.json():{}).then(d=>{window.inlineVoice=d;return d}).catch(()=>({}))
 }
 return voicePackPromise||Promise.resolve({})
}
if(typeof inlineVoice==='undefined'&&location.protocol!=='file:')ensureVoicePack()
function findVoiceFile(txt){
 if(typeof voiceMap==='undefined'||!txt)return ''
 const clean=String(txt).trim()
 if(voiceMap[clean])return voiceMap[clean]
 const stripped=clean.replace(/\u0301/g,'')
 if(voiceMap[stripped])return voiceMap[stripped]
 return ''
}
function voiceBlobUrl(file){
 if(voiceBlobCache[file])return voiceBlobCache[file]
 const dataUri=typeof inlineVoice!=='undefined'&&inlineVoice[file]
 if(!dataUri)return ''
 try{
  const b64=dataUri.split(',')[1], bin=atob(b64), arr=new Uint8Array(bin.length)
  for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i)
  const url=URL.createObjectURL(new Blob([arr],{type:'audio/mp4'}))
  voiceBlobCache[file]=url
  return url
 }catch{return dataUri}
}
const VOICE_CAST={
 anna:{rate:1.03,keepPitch:true},
 zoya:{rate:0.86,keepPitch:false},
 oleg:{rate:0.84,keepPitch:false},
 ivan:{rate:0.76,keepPitch:false},
 viktor:{rate:0.80,keepPitch:false},
 driver:{rate:0.81,keepPitch:false},
 clerk:{rate:1.00,keepPitch:true},
 female:{rate:1.04,keepPitch:true},
 male:{rate:0.85,keepPitch:false}
}
const TEXT_SPEAKER={}
const NIGHT_SPEAKER={
 shift:'anna',warn:'anna',answer:'anna',reason:'anna',photo:'anna',home:'anna',am:'anna',am2:'anna',care:'anna',great:'anna',noted:'anna',sleepwell:'anna',toldyou:'anna',
 serve:'clerk',taxi:'viktor',fare:'viktor',howmany:'driver',sure:'driver',
 ticket:'zoya',after:'zoya',next:'zoya',now:'zoya',past:'zoya',ok:'zoya',
 call:'oleg',invite:'oleg',lost:'oleg',my:'oleg',return:'oleg',
 got:'me',who:'me',why:'me',arrived:'me',road:'me',atdoor:'me',catinbox:'me',ask:'me',here:'me',away:'me',tell:'me',one:'me',two:'me',museum:'me',remind:'me',yes:'me',no:'me',ps:'me',he:'me',your:'me',not:'me'
}
function registerSpeakers(){
 for(const [id,who] of Object.entries(NIGHT_SPEAKER)){
  if(phrases[id])TEXT_SPEAKER[phrases[id].ru.trim()]=who
 }
 if(typeof seasonPhrases!=='undefined'){
  for(const p of seasonPhrases){
   const id=p.id||''
   let who=id.startsWith('d1_')||id.startsWith('d2_')||id.startsWith('d3_')||id.startsWith('d4_')||id.startsWith('d5_')||id.startsWith('d6_')||id.startsWith('d7_')?'':''
   if(/d2_morning|d2_no_bread|d2_bakery|d2_sweet|d2_dream|d2_goodnight|d3_work|d3_cold_rad|d3_light_on|d4_postcard|d4_chopstick|d4_try_cn|d5_rest|d5_worry|d5_not_alone|d6_popup_open|d6_sold_out|d6_night_view|d6_next_winter|d7_one_week|d7_photo_all|d7_spring/.test(id))who='anna'
   else if(/d2_jam|d4_yarn|d4_grandd|d4_scarf/.test(id))who='zoya'
   else if(/d3_box_cn|d3_cat_eat|d3_warm_tea|d5_soup|d6_cheers|d7_gift_cat/.test(id))who='oleg'
   else if(/d3_landlord|d3_chess|d3_candle|d3_rent|d5_heater/.test(id))who='ivan'
   else if(/d6_viktor_hi|d4_camera|d4_deal|d6_jazz_pass/.test(id))who='viktor'
   else if(/d2_bag_q|d5_dose|d5_water_warm|d7_no_problem/.test(id))who='clerk'
   else if(/d1_hello|d2_no_bag|d2_yes_bag|d2_price|d2_cheap|d2_troika|d2_topup|d2_tasty|d3_ready|d3_no_light|d3_flash|d4_metro_busy|d4_too_much|d4_beautiful|d4_tourist|d5_fever|d5_headache|d5_cold_med|d5_cat_warm|d5_better|d5_thank_all|d6_try_latte|d6_stay|d6_partner|d6_leave_soon|d7_exam_start|d7_two_coffee|d7_see_you|d7_home_now|d7_thanks_moscow/.test(id))who='me'
   if(who)TEXT_SPEAKER[p.ru_full.trim()]=who
  }
 }
}
function voiceProfileFor(txt,whoHint){
 if(!Object.keys(TEXT_SPEAKER).length)registerSpeakers()
 let who=whoHint||TEXT_SPEAKER[String(txt||'').trim()]||''
 if(who==='me')who=typeof traveler==='function'?traveler():'female'
 return VOICE_CAST[who]||{rate:0.96,keepPitch:true}
}
function playVoiceData(dataUri,finalRate,prof,txt){
 try{
  if('speechSynthesis' in window&&(window.speechSynthesis.speaking||window.speechSynthesis.pending))window.speechSynthesis.cancel()
  if(voicePlayer){try{voicePlayer.pause()}catch{}}
  const a=new Audio(dataUri)
  a.setAttribute('playsinline','')
  a.preservesPitch=prof.keepPitch
  a.webkitPreservesPitch=prof.keepPitch
  a.mozPreservesPitch=prof.keepPitch
  a.playbackRate=finalRate
  voicePlayer=a
  const p=a.play()
  if(p&&p.catch)p.catch(()=>speakFallback(txt,finalRate,prof))
  return true
 }catch{return false}
}
function speakRu(txt,rate=null,whoHint=''){
 if(muted||!txt)return
 window.Sound?.duck(2200)
 const prof=voiceProfileFor(txt,whoHint)
 const isSlow=typeof rate==='number'&&rate<0.8
 const finalRate=isSlow?Math.max(0.62,prof.rate*0.74):prof.rate
 const file=findVoiceFile(txt)
 const dataUri=file&&typeof inlineVoice!=='undefined'&&inlineVoice[file]
 if(dataUri){
  if(playVoiceData(dataUri,finalRate,prof,txt))return
 }
 if(file&&typeof inlineVoice==='undefined'&&location.protocol!=='file:'){
  ensureVoicePack().then(pack=>{
   if(pack&&pack[file])playVoiceData(pack[file],finalRate,prof,txt)
   else speakFallback(txt,finalRate,prof)
  })
  return
 }
 speakFallback(txt,finalRate,prof)
}
function speakFallback(txt,rate=.95,prof=null){
 if(!('speechSynthesis' in window)){
  if(!ruVoiceWarned){ruVoiceWarned=true;hint('当前浏览器不支持俄语朗读，可对照文字或开启字幕')}
  return
 }
 try{
  const synth=window.speechSynthesis
  const wasBusy=synth.speaking||synth.pending
  if(wasBusy)synth.cancel()
  const run=()=>{
   const u=new SpeechSynthesisUtterance(txt)
   u.lang='ru-RU';u.rate=rate
   if(prof&&!prof.keepPitch)u.pitch=Math.max(0.65,prof.rate)
   const voices=synth.getVoices?.()||[]
   const ruVoice=voices.find(v=>/^ru\b/i.test(v.lang))
   if(ruVoice)u.voice=ruVoice
   u.onerror=()=>{if(!ruVoiceWarned){ruVoiceWarned=true;hint('当前设备缺少俄语语音包，可对照文字或开启字幕')}}
   synth.speak(u)
  }
  if(wasBusy)setTimeout(run,35)
  else run()
 }catch{}
}
const time=(dt=0)=>{let n=(s.w?s.w.minutes:1367+s.min)+dt;return (!s.w&&n>=1440&&s.day!==2?'次日 ':'')+String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function log(label,dt=0,fee=0,foodDelta=null){
 s.min+=dt;s.money=Math.max(0,s.money-fee)
 if(foodDelta!==null)s.food=Math.max(0,Math.min(100,s.food+foodDelta))
 else if(dt>0)s.food=Math.max(0,s.food-Math.round(dt*.3))
 if(!s.day&&s.min>=35&&s.scene>=3&&!s.chat.includes('home'))homeMessage()
 s.log.push([time(),label+(fee?'　−'+fee+' ₽':'')]);sync()
}
function sync(){
 hud();save()
 const label=panel.querySelector('.liveBat')
 if(label)label.innerHTML=icon('bat')+' '+s.bat+'%'
 // A paid translation can use up the last few roubles while the shelf is open.
 if(s.day===2&&!$('overlay').hidden)refreshPrices()
}
function moveTo(i,pos){s.platform=false;enter(i,pos);closePanel()}
const count=()=>Object.keys(s.words).length+Object.keys(s.full).length
function target(){return ''}
function hud(){
 $('bar').innerHTML=[['clock',time()],['cash',s.money+' ₽'],['food',s.food],['bat',s.w?.flags.examActive?'留在家':s.bat+'%']].map(([k,v])=>'<span class="'+((k==='bat'&&s.bat<=12)||(k==='food'&&s.food<=25)?'low':'')+'">'+icon(k)+v+'</span>').join('')
 const nightTask=s.end?'第一夜结束':s.sleeping?'17 路 · 今早首班车 06:20':s.mode==='ice'?(s.firstAid?'在急救站暖和一下':'长椅上的风雪'):s.mode==='loop'?'17 路 · 调度室过夜':onFootAtStop()?'步行前往合租公寓':s.platform?(s.min>21?'17 路 · 明早首班车 06:20':'17 路 · 末班车 23:10 发车'):['今晚睡在哪儿？','补给后回广场','找到下车站','找到合租公寓','找到自己的房间',s.cat==='box'?'门外有人敲门':'安顿下来'][s.scene]
 $('task').textContent='✦　'+(s.day===2?(s.day2End?'第 02 天结束':shoppingStatus()):nightTask)+'　›'
 $('log').innerHTML=s.log.slice(-4).map(([a,b])=>'<div><time>'+a+'</time>'+b+'</div>').join('')
 $('tape').innerHTML=icon('book')+' 俄语手记　'+(s.w?.flags.examActive?'已收起':s.w?W.words()+' 词':count())+'　›'
 $('ticks').textContent='翻译已花 '+s.spend+' ₽　·　余券 '+s.credit+' ₽'
 nav.firstChild.dataset.dot=!s.read||s.chat.length>s.read?'●':''
 if($('go-stop'))$('go-stop').innerHTML='<b>17 路</b>　'+(s.min>16?'明早首班 06:20':'末班 23:10')
 if($('go-cat'))$('go-cat').hidden=s.cat!=='hall'
 if($('go-carton'))$('go-carton').hidden=s.sentBox
 if($('go-knock'))$('go-knock').textContent=s.cat==='box'?'…':'☾'
}
function hint(t){$('hint').textContent=t}
let fxTimer=null, toastTimer=null
function fx(name,ms=0){
 const st=$('stage')
 clearTimeout(fxTimer)
 st.classList.remove('fx-frost','fx-warm','fx-sleep','fx-flicker','fx-fever')
 if(name)st.classList.add('fx-'+name)
 if(name&&ms>0)fxTimer=setTimeout(()=>st.classList.remove('fx-'+name),ms)
}
function zoomScene(on){$('stage').classList.toggle('fx-zoom',!!on)}
function itemToast(iconId,msg){
 let el=$('itemToast')
 if(!el){el=document.createElement('div');el.id='itemToast';$('stage').append(el)}
 const image=MoscowArt.moments[iconId]?assetTag('moments',iconId,'itemIcon'):iconId?item(iconId):''
 el.innerHTML=image+'<span>'+msg+'</span>'
 el.classList.add('show')
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>el.classList.remove('show'),2300)
}
function propCard(group,id,title,desc){
 const cls=group==='portraits'?'portrait':''
 return elem(panel,'div','prop-card',assetTag(group,id,cls,title)+'<div><b>'+title+'</b><small>'+desc+'</small></div>')
}
function learnSign(id){
 if(!phrases[id]||s.full[id])return
 s.full[id]=true
 if(!s.entries.some(([r])=>r===phrases[id].ru))recordNote(phrases[id].ru,phrases[id].zh)
 sync()
 itemToast('list','已免费收录进手记：'+phrases[id].ru)
}
function sleepToEnd(endCode){
 $('cover').hidden=true
 fx('sleep',900)
 setTimeout(()=>{fx('');finish(endCode)},780)
}
function closePanel(){
 hidePop()
 zoomScene(false)
 if($('stage').classList.contains('fx-frost')&&!s.end)fx('')
 if(s.scene===2&&s.off&&!s.day&&!s.end&&!s.w)return walkFromStop(s.off)
 if(s.w)return renderWeek()
 if(s.day===2){
  if(!s.d2?.budget)return day2Morning()
  if(s.day2End)return day2Ending()
  $('cover').hidden=true;keys={};viewFn=null
  hint({5:'点冰箱看清单 · 点门口出门采购 · 买齐点灶台开饭',1:'点击地面走动 · 点击俄文货架挑商品',3:'点击地面逛早市 · 点击各色俄文小摊互动',0:'走到 КАССА 售票窗办三套车卡'}[s.scene]||'点击地面行走 · 点击标牌互动')
  refresh();save();return
 }
 if(s.end)return ending()
 if(s.platform)return platform()
 if(s.sleeping)return morning()
 if(s.mode==='ice')return rescue()
 if(s.mode==='loop')return busDepot()
 if($('bg').dataset.scene==='terminal-night'){setBackdrop(0);startWalking()}
 $('cover').hidden=true;keys={};viewFn=null
 hint(s.platform?'你在站台 · 点站牌继续':[
 !s.read?'室友发来消息 · 点手机查看':'点地面行走 · 点站牌或人物靠近',
 '点商品查看，点击下方出口离开','车门边的红色按钮可以按','钥匙和入住卡在背包里','两扇门。哪扇才是我家？',
 s.cat==='box'?'咚、咚。有人敲门。':'点纸箱或门口查看'][s.scene])
 refresh();save()
}
function dismiss(){if(!$('overlay').hidden)hidePop();else if(!$('cover').hidden)closePanel()}
function hidePop(){$('overlay').hidden=true;activePopup=null}
function elem(parent,tag,cls,html,click){let e=document.createElement(tag);e.className=cls;e.innerHTML=html;if(click)e.onclick=click;parent.append(e);return e}
function para(t,a=panel){return elem(a,'p','',t)}
function btn(t,fn,note='',hot=false,a=panel){
 let e=elem(a,'button','option'+(hot?' hot':''),'<span>'+t+(note?'<small>'+note+'</small>':'')+'</span>'+icon('next'),()=>{
 if(!e.disabled){e.disabled=true;fn();e.disabled=!fn}
 });e.disabled=!fn;return e
}

function head(a,title,back,portraitId){
 a.replaceChildren();a.scrollTop=0
 let avatar=(a===panel&&!panel.classList.contains('messenger'))?(portraitId===undefined?npcFace(title):portraitId?face(portraitId):''):''
 let inner=avatar?'<div class="dlgHead"><div class="dlgFace">'+avatar+'</div><div><span>'+title+'</span></div></div>':'<span>'+title+'</span>'
 let h=elem(a,'div','',inner);h.id=a===panel?'speaker':'popTitle'
 h.style.cssText='display:flex;justify-content:space-between;align-items:center;color:#ffda91;font-weight:bold;font-size:1.1em;gap:2cqw'
 if(back)elem(h,'button','',icon('close'),back).setAttribute('aria-label','关闭')
}
function show(t,msg='',fn=null,locked=false,portraitId){
 if(!$('restore').hidden)seeScene(false)
 weekCleanup()
 hidePop();viewFn=fn;keys={};route=[];goal='';$('cover').hidden=false;panel.className='';head(panel,t,locked?null:closePanel,portraitId)
 if(msg)para(msg)
}
function popup(t,body,done=hidePop){keys={};route=[];goal='';$('overlay').hidden=false;head(pop,t,done);if(body)para(body,pop)}
function intro(){
 show('莫斯科　·　第一夜','我租了间房，今天搬进去。朋友问我，就认识几个字母，能自己找到家吗？\n\n刚刚我回了个“能”。')
 elem(panel,'div','badge','22:47　·　АНЯ　/　2 条新消息')
 travelerSwitch(intro)
 btn('看室友的短信',phone,'俄语可以点开查词，首夜送 60 ₽ 翻译券',true)
 btn('收起手机，先看看周围',closePanel)
}
function mission(){
 if(onFootAtStop())return walkFromStop(s.off)
 if(s.day===2&&!s.w)return day2List()
 if(!s.w&&(s.end||s.sleeping||s.mode==='ice'||s.mode==='loop'))return closePanel()
 if(s.scene>0){
  const tips=['','补给和充电会走钟。回到广场还要步行 5 分钟到 ② 号站台，买票要 2 分钟。','点车门边的 STOP 查看沿途站牌。纸卡上的站名和车里写的一样。','公寓楼号对了。看看纸卡上的单元号，再找能刷门禁的入口。','钥匙和入住卡都在包里。猫的项圈和两扇门上有数字。',s.cat==='box'?'门外有人在找猫。看看纸箱，再去应门。':'总算进屋了。看看纸箱，或者点门口的月亮关灯休息。']
  show(MoscowArt.scenes[nightScenes[s.scene]],tips[s.scene])
  btn('查看入住卡',inspect)
  btn('继续探索',closePanel,'',true)
  return
 }
 show('今晚睡在哪儿？','来莫斯科合租的第一晚。房租已付，背包里有钥匙、门禁扣和纸质入住卡。\n\n点地面移动，点标记靠近。点俄文气泡查词，回复前可以先看意思。听不懂也能比手势、出示卡片。只有标了时间的动作会走钟。去站台、买票一共要留 7 分钟。')
 btn('看入住卡',bag);btn('读室友消息',phone);btn('回到街上',closePanel)
}
function attachment(id,parent,caption=''){
 const photo=storyPhoto(id,{parent,caption})
 photo.classList.add('chat-shot')
 return photo
}
function known(id){let p=phrases[id];return s.full[id]||p.parts.every(w=>s.words[w.k])}
function nested(id,parent){
 if(parent!==pop)return translate(id)
 let old=[...pop.childNodes],scroll=pop.scrollTop
 translate(id,-1,()=>{pop.replaceChildren(...old);pop.scrollTop=scroll})
}
function say(id,mine=false,a=panel){
 const speaker={serve:'店员',tell:'我',taxi:'维克托 · 司机',fare:'维克托 · 司机',howmany:'公交司机',sure:'公交司机',ticket:'佐娅',direct:'乘客',after:'佐娅',next:'佐娅',now:'佐娅',past:'佐娅',ok:'佐娅',call:'奥列格',invite:'奥列格',lost:'奥列格',my:'奥列格',return:'奥列格',am:'安娜 · 短信'}
 let spoken=a===panel&&!mine&&speaker[id]
 if(spoken)elem(panel,'div','talkName',spoken+' 说')
 let p=phrases[id], host=a.classList?.contains('week-ru')?a:elem(a,'div','say-row'+(mine?' mine':''),'')
 let b=elem(host,'button','sentence'+(mine?' mine':'')+(known(id)?' read':''),p.ru,()=>nested(id,a))
 if(spoken)b.classList.add('speech');b.dataset.ru=id
 if(host!==a){
  let sp=elem(host,'button','speak-btn',icon('play'),ev=>{ev.stopPropagation();speakRu(p.ru)})
  sp.setAttribute('aria-label','朗读 '+p.ru)
  if(mine)host.prepend(sp)
 }
 return b
}
function line(id,fn,cost='',send=false){
 let way=['airport','center'].includes(id)
 if(!panel.querySelector('.ruline'))elem(panel,'div','talkChoices',way?'选择方向 <small>点译查看路牌</small>':'你想怎么说？ <small>先听或预览，再开口</small>')
 if(id==='ask')elem(panel,'div','talkChoices','或向路人问一句')
 let r=elem(panel,'div','ruline','')
 let b=btn(phrases[id].ru,()=>{
 popup(way?'沿这个方向走？':send?'发送前确认':'说出这句？','')
 say(id,true,pop)
 btn(way?'走这边':send?'发送':'说这句',()=>{hidePop();fn()},cost,true,pop)
 btn(way?'重新选':'换一句',hidePop,'',false,pop)
 },cost,false,r)
 b.dataset.choice=id
 elem(r,'button','speak-btn',icon('play'),()=>speakRu(phrases[id].ru)).setAttribute('aria-label','朗读 '+phrases[id].ru)
 elem(r,'button','translate','译',()=>translate(id)).setAttribute('aria-label','翻译 '+phrases[id].ru)
}
function translate(id,index=-1,back=hidePop){
 if(s.w?.flags.examActive)return examLock()
 let p=phrases[id], multi=p.parts.length>1
 if(!multi)index=0
 let w=multi?p.parts[index]:p.parts[0]
 let isWord=multi?!!w:true
 let done=known(id), seen=p.parts.filter(q=>s.words[q.k]).length
 let already=done||(isWord&&w&&s.words[w.k])
 let cost=already?0:isWord?20:Math.max(0,60-20*seen)
 let coupon=Math.min(cost,s.credit), fee=cost-coupon
 popup('手机翻译器　·　🔋 '+s.bat+'%','',back)
 let targetRu=isWord&&w?w.r:p.ru
 let srcBox=elem(pop,'div','trans-src','')
 elem(srcBox,'div','trans-tag',!multi?'单词翻译':(w?'已选单词（更省钱）':'整句翻译'))
 elem(srcBox,'div','ru-main',targetRu).lang='ru'
 if(isWord&&multi)elem(srcBox,'div','trans-context',p.ru).lang='ru'
 let sp=elem(pop,'div','tts-bar','');elem(sp,'button','',icon('play')+' 朗读',()=>speakRu(targetRu,.95));elem(sp,'button','','慢速 0.7×',()=>speakRu(targetRu,.68))
 if(multi){
  elem(pop,'div','trans-sub','点词单查 · 每词 20 ₽，再点一次切回整句')
  let box=elem(pop,'div','chips','')
  p.parts.forEach((q,i)=>elem(box,'button',(i===index?'sel':'')+(done||s.words[q.k]?' learned':''),q.r,()=>translate(id,i===index?-1:i,back)))
 }
 if(cost===0){
  elem(pop,'div','meaning',isWord&&w?w.z:p.zh)
  elem(pop,'div','trans-cost','<span>✓ 已收录进手记</span><small>本次查看免费</small>')
 }else{
  const reserve=!s.day&&!s.w&&s.scene<2?150:0
  let low=!s.bat||(fee>0&&s.money-fee<reserve)
  let summary=fee===0?'<span>用翻译券免费</span><small>抵扣 '+coupon+' ₽（余券 '+(s.credit-coupon)+' ₽）· 电量 −1%</small>':'<b>需付 '+fee+' ₽</b><small>'+(coupon?'已抵券 '+coupon+' ₽ · ':'')+'电量 −1% · 余 '+s.money+' ₽</small>'
  elem(pop,'div','trans-cost',summary)
  let btnLabel=!s.bat?'手机没电了，无法翻译':low?(reserve?'先留够 150 ₽ 车费再查':'卢布不够，无法翻译'):fee===0?'免费翻译'+(isWord?'这个词':'整句'):'花 '+fee+' ₽ 翻译'+(isWord?'这个词':'整句')
  btn(btnLabel,low?null:()=>{
   s.credit-=coupon;s.spend+=fee;s.money-=fee;s.bat--
   if(isWord&&w){
    s.words[w.k]=[w.r,w.z];recordNote(w.r,w.z)
    if((!multi||seen+1>=3)&&!known(id)){s.full[id]=true;if(multi)recordNote(p.ru,p.zh)}
   }else{s.full[id]=true;recordNote(p.ru,p.zh)}
   if(known(id)&&!s.full[id])s.full[id]=true
   if(id==='warn')s.looked=true
   if(id==='d2_no_bread'&&s.d2&&known(id))s.d2.noBreadRead=true
   if(['center','airport','station','mus','park','post','next','after','now'].includes(id))s.routeHelp=true
   if(fee)s.log.push([time(),'查译　−'+fee+' ₽'])
   s.queries=(s.queries||0)+1
   if(s.queries>=10)unlockAch('scholar')
   sync();document.querySelectorAll('[data-ru="'+id+'"]').forEach(q=>q.classList.toggle('read',!!known(id)))
   translate(id,index,back)
  },low?'':(fee===0?'消耗翻译券 · 电量 −1%':'消耗游戏内卢布 · 电量 −1%'),true,pop)
 }
 btn('返回',back,'',false,pop)
}
const RU_ALPHA=[
 ['Аа','a'],['Бб','b'],['Вв','v'],['Гг','g'],['Дд','d'],['Ее','ye'],
 ['Ёё','yo'],['Жж','zh'],['Зз','z'],['Ии','i'],['Йй','y'],['Кк','k'],
 ['Лл','l'],['Мм','m'],['Нн','n'],['Оо','o'],['Пп','p'],['Рр','r'],
 ['Сс','s'],['Тт','t'],['Уу','u'],['Фф','f'],['Хх','kh'],['Цц','ts'],
 ['Чч','ch'],['Шш','sh'],['Щщ','shch'],['Ъъ','硬'],['Ыы','y'],['Ьь','软'],
 ['Ээ','e'],['Юю','yu'],['Яя','ya']
]
function book(tab='notes'){
 if(typeof tab!=='string')tab='notes'
 if(s.w?.flags.examActive)return examLock()
 show('纸质手记','俄语笔记 <b>'+s.entries.length+'</b> 条　·　纪念照片 <b>'+collectedPictures().length+'</b> 张')
 let tabs=elem(panel,'div','ui-tabs','')
 elem(tabs,'button',tab==='notes'?'on':'','俄语笔记',()=>book('notes'))
 elem(tabs,'button',tab==='alpha'?'on':'','字母表',()=>book('alpha'))
 elem(tabs,'button',tab==='photos'?'on':'','纪念照片',()=>book('photos'))
 if(tab==='photos')photoAlbum(panel)
 else if(tab==='notes'){
  if(s.day===7&&s.w.flags.ending)btn('全季俄语回顾 · 120 句',()=>reviewSeason(),'',true)
  if(s.w&&s.day<7&&!s.w.flags.ending)btn('练习俄语 · '+W.words()+' 词',weekPractice,'听一句，选出中文意思',true)
  noteIndex()
 }else{
  let grid=elem(panel,'div','alpha-grid','')
  for(let [pair,hintSound] of RU_ALPHA){
   let cell=elem(grid,'button','alpha-cell','<b>'+pair+'</b><small>'+hintSound+'</small>',()=>speakRu(pair[0],.85))
   cell.setAttribute('aria-label','俄文字母 '+pair)
  }
  elem(panel,'div','alpha-tip','💡 认路速记：<b>Р р</b> 长得像 P，读音像 <b>r</b>；<b>С с</b> 长得像 C，读音像 <b>s</b>；<b>Н н</b> 长得像 H，读音像 <b>n</b>；<b>В в</b> 长得像 B，读音像 <b>v</b>。点任意字母可试听发音。')
 }
 btn('合上',closePanel)
}
function card(a){elem(a,'div','badge','КВАРТИРА　/　МОСКВА');for(let k of ['station','addr','unit'])say(k,false,a)}
function inspect(){popup('入住卡',item('card'));card(pop);btn('收起',hidePop,'',false,pop)}
function bag(){
 show('随身背包',s.food<=25?'<strong style="color:#ff9b8d">又冷又饿（饱腹 '+s.food+'），走路变慢了。</strong>':'点击任意物品查看详情；入住卡可核对地址和门禁信息。')
 const list=['key','card',s.bread==='away'&&'bread',s.tickets&&'bus-ticket',s.d2?.troika&&'troika',s.water&&'water']
 if(s.day===2&&s.d2){
  for(const k of groceriesInBag())if(!list.includes(k))list.push(k)
 }
 itemTray(list)
 if(s.day===2&&!s.day2End&&bothSeasonings())swapSeasoning(bag)
 if(s.day===2)extraGroceries(panel)
 if(s.bread==='away')btn(item('bread')+'吃掉纸袋里的面包',()=>{s.bread='eaten';fx('warm',1400);log('吃掉打包的面包',2,0,25);closePanel();itemToast('bread','面包微凉但很顶饱 · 饱腹 +25')},'饱腹 +25 · 2 分钟',true)
 let box=elem(panel,'div','bag-card','')
 card(box)
 btn('查看收支与足迹',ledger);btn('收好',closePanel)
}
function ledger(){show('本周收支与足迹','出发 5000 ₽　·　剩余 '+s.money+' ₽\n翻译共花 '+s.spend+' ₽，券余额 '+s.credit+' ₽。\n\n'+s.log.map(a=>a.join('　')).join('\n'));btn(s.end&&!s.w?'返回首夜结局':'收好',closePanel,'',!!s.end)}
function menu(){if(s.w)return weekMenu();show((s.day===2?'第二天':'第一夜')+'　·　冬日篇',$('save').textContent+'\n'+historyEnds.join('　'))
 travelerSwitch(menu)
 btn('继续',s.day===2&&s.d2?.budget&&!s.day2End?closePanel:s.day===2?()=>restoreDay2(true):closePanel,'',true);btn('手动存档 / 读档（3 槽位）',openSlots,'保存在本机浏览器',true);btn('🏆 成就与结局图鉴（'+historyEnds.length+'/8 · '+achUnlocked.length+'/12）',openGallery);btn(muted?'总声音：已关闭':'总声音：已开启',()=>{muted=!muted;chooseAmbience(ambienceId);window.Sound?.syncMute();if(muted){voicePlayer?.pause();if('speechSynthesis' in window)window.speechSynthesis.cancel()}menu()});if(window.Sound)btn(Sound.isBgmMuted()?'氛围 BGM：已关闭':'氛围 BGM：已开启',()=>{Sound.toggleBgm();menu()});if(s.day===2)btn('俄语手记',book);else btn('玩法和目标',mission);btn('本局收支',ledger)
 btn('第一季结局 · '+seasonEnds.length+' / 12',W.gallery)
 if(s.day===2)btn('去机场提前回国',earlyFlight)
 if(s.day!==2)btn('直接试玩第 02 天（星期六）',()=>startDay2(true),'预设送票、摸猫和市场邀约 · 余额 4,700 ₽')
 if(before&&s.day!==2)btn('退回上个关键选择',undo,'回到 '+(before.log.at(-1)[0])+' 的存档，撤回此后的操作')
 btn('重新开始',()=>{popup('重新开始？','当前进度会清空，保留达成过的结局。');btn('确认重开',reset,'',true,pop)})}
nav.innerHTML=['手机','背包','手记','菜单'].map((t,i)=>'<button>'+icon(['phone','bag','book','menu'][i])+t+'</button>').join('')
;[phone,bag,book,menu].forEach((f,i)=>nav.children[i].onclick=()=>f())
function interact(k){if(s.day===2&&!s.w)return day2Interact(k);actions[k]()}
window.addEventListener('pagehide',save)

// 文本消息、相片与未发送的回复分开显示。旧版本消息 ID 仍可读。
const outgoing=['who','why','got','ok','pic','arrived','road','atdoor','catinbox','keys']
// Attach the picture taken at send time, regardless of where the cat moves next.
const chatAttachments={keys:'key-photo',pic:'mat-cat',answer:'mat-cat',am:'mat-cat',am2:'mat-cat',catinbox:'box-cat'}
function send(a,b){
 if(!s.bat||s.chat.includes(a))return phone()
 s.stamps??={};s.stamps[s.chat.length]=time()
 beep(620,.06,.025);s.bat=Math.max(0,s.bat-1);s.chat.push(a);if(b){s.stamps[s.chat.length]=time();s.chat.push(b)}
 if(a==='who'||a==='pic')s.identified=true
 for(const k of [a,b])if(chatAttachments[k])rememberPhoto(chatAttachments[k],k==='catinbox'?'oleg':'anna')
 sync()
 if(s.bat)phone(true)
 else{show('最后一格电','消息发出去了。手机随即黑屏。');btn('收好手机',closePanel)}
}
function phone(scroll=false){
 if(!s.bat){show('手机已关机','按键没有反应。纸质入住卡和已经记下的词都能看。'+(s.scene<2?'便利店的座椅边有插座。':''));btn('看纸卡',inspect);btn('翻手记',book);return}
 s.read=s.chat.length;sync()
 show('安娜');panel.className='messenger'
 let header=$('speaker')
 header.innerHTML=''
 elem(header,'button','leave','<span>‹</span> 返回',closePanel)
 elem(header,'div','peer',portrait()+'<div>安娜 <span>Аня</span><small>合租室友</small></div>')
 elem(header,'span','liveBat',icon('bat')+' '+s.bat+'%')
 let thread=elem(panel,'div','thread','');thread.style.backgroundImage='linear-gradient(#10243aed,#132740dc),url('+asset('scenes','airport')+')'
 thread.setAttribute('role','log')
 elem(thread,'div','today',(s.min>=73?'昨天':'今天')+'　22:47')
 let owner=''
 for(let [idx,k] of s.chat.entries()){
 let mine=outgoing.includes(k),name=mine?'我':'安娜',same=owner===name
 let row=elem(thread,'div','msg'+(mine?' self':'')+(same?' continued':''),'')
 if(!same)elem(row,'div','avatar',portrait(mine))
 let body=elem(row,'div','body','')
 if(!same)elem(body,'div','who',name+' <small>'+(s.stamps?.[idx]||(k==='home'?s.arrival||'':''))+'</small>')
 if(k!=='keys'&&k!=='pic'){
 let bubble=say(k,mine,body)
 bubble.setAttribute('aria-label',name+'：'+phrases[k].ru+'，点按翻译')
 }
 if(chatAttachments[k])attachment(chatAttachments[k],body)
 owner=name
 }
 let composer=elem(panel,'div','compose','')
 function bottom(){thread.scrollTop=thread.scrollHeight}
 function choose(id,response){
 let prev=thread.scrollTop
 composer.replaceChildren()
 elem(composer,'div','chooseTitle','<b>我的回复 · 待发送</b><span>发送消耗 1% 电量</span>')
 if(id!=='keys'&&id!=='pic')say(id,true,composer)
 if(chatAttachments[id])attachment(chatAttachments[id],elem(composer,'div','draftPic',photoName(chatAttachments[id])))
 let row=elem(composer,'div','sendrow','')
 elem(row,'button','back','重新选',()=>{options();thread.scrollTop=prev})
 elem(row,'button','send','发送　➤',()=>send(id,response))
 }
 function options(){
 composer.replaceChildren()
 if(s.day===2){
  if(s.invite)elem(composer,'button','doneChat','查看奥列格的消息',()=>marketChat(()=>phone()))
  elem(composer,'button','doneChat','收起手机，继续探索',closePanel)
  return
 }
 let groups=[]
 // Context-aware replies based on current scene & events
 if(s.scene===4&&s.cat==='hall'&&!s.chat.includes('pic')&&!s.identified)groups.push([['pic','photo']])
 if(s.scene===5&&(s.cat==='box'||s.sentBox)&&!s.chat.includes('catinbox'))groups.push([['catinbox','toldyou']])
 if(s.chat.includes('home')){
  if(s.scene===5&&!s.chat.includes('arrived'))groups.push([['arrived','sleepwell']])
  else if(s.scene>=3&&s.scene<5&&!s.chat.includes('atdoor')&&!s.chat.includes('arrived')){
   let row=[['atdoor','care']]
   if(!s.chat.includes('road'))row.push(['road','care'])
   groups.push(row)
  }
 }
 // Only show early airport replies before entering the apartment building
 if(s.scene<4&&!s.chat.includes('got')&&!s.chat.includes('keys'))groups.push([['got','great'],['keys','great']])
 let more=[s.scene<4&&!s.identified&&['who','answer'],!s.chat.includes('reason')&&['why','reason'],s.scene<4&&['ok','noted']].filter(x=>x&&!s.chat.includes(x[0]))
 if(more.length)groups.push(more)
 if(!groups.length){elem(composer,'button','doneChat','收起手机，继续探索',closePanel);return}
 elem(composer,'div','chooseTitle','<b>你想怎么回？</b><span>点选预览，确认后发送</span>')
 for(let group of groups){
 let row=elem(composer,'div','quick','')
 for(let [id,b] of group){
 let label=id==='keys'?'▧　钥匙照片':id==='pic'?'▧　橘猫照片':phrases[id].ru
 let button=elem(row,'button','replyChip',label,()=>choose(id,b));button.dataset.choice=id
 }}
 elem(composer,'button','smallprint','收起手机',closePanel);elem(composer,'span','micro','点气泡查词 · 发送耗电 1%')
 }
 options();bottom()
}


function schedule(a){
 const next=s.min<=16?'末班 <b>23:10</b>':'末班已过'
 elem(a,'div','terminal-times','<b>17 路</b><span>'+next+'</span><span>首班 <b>06:20</b></span>')
}

function cost(m,n=0){return (n?n+' ₽ · ':'')+m+' 分钟 · '+time(m)}
function confirmAct(title,body,action,text,desc){
 popup(title,body);btn(text,()=>{hidePop();action()},desc,true,pop);btn('取消',hidePop,'',false,pop)
}
function giveDirections(){
 s.routeHelp=true;sync()
 show('站台的乘客','她看了一眼纸卡，指向右边的 ②。')
 say('direct');btn('回到路口',actions.stop)
}
function meal(mode){
 if(s.money<180){popup('卢布不够','买面包需要 180 ₽，你现在只剩 '+s.money+' ₽。');btn('知道了',hidePop,'',true,pop);return}
 let m=mode==='here'?8:3
 confirmAct('柜台 · 180 ₽',mode==='here'?'店员把盘子搁在桌上，拉开椅子。':'店员抖开一个纸袋，把面包装了起来。',()=>{
 check();s.bread=mode;unlockAch('baker');if(mode==='here')fx('warm',1600);log(mode==='here'?'在店里吃完热面包':'带走一只面包',m,180,mode==='here'?35:0);closePanel();itemToast('bread',mode==='here'?'热面包下肚 · 饱腹 +35':'已装进纸袋 · 放入背包')},'付现金',cost(m,180)+(mode==='here'?' · 饱腹+35':''))
}
function taxi(){
 show('Виктор　·　Такси','他在车窗的雾气上写下 1800。')
 say('fare')
 btn('付款上车',s.money>=1800?()=>confirmAct('确认上车','出租车直达入住卡上的地址。剩余 '+(s.money-1800)+' ₽。',()=>{
 check();s.mode='taxi';log('乘车到楼下',35,1800);arrive()},'确认付款',cost(35,1800)):null,cost(35,1800),true)
 btn('收好纸卡，暂时不坐',closePanel)
}
function quote(){
 if(!s.quote){s.quote=true;log('询问出租车报价',2)}
 taxi()
}
function travelRoom(id){
 $('pins').replaceChildren()
 placeScene(id)
 hud()
}
function morning(){
 travelRoom('terminal-dawn')
 let msgId=s.identified?'am2':'am'
 show('06:00　·　Аня','',null,true)
 const row=elem(panel,'div','market-attachment','')
 storyPhoto('mat-cat',{parent:row,collect:true,friend:'anna'}).classList.add('chat-shot')
 elem(row,'div','market-note','车灯扫过长椅。拔下充电线，屏幕上'+(s.identified?'又是那块红门垫。':'跳出室友发来的照片。'))
 say(msgId);btn('收起手机，去赶早班车',()=>{s.sleeping=false;finish(0)})
}
function rescue(){
 if(!s.firstAid){
  zoomScene(true);fx('frost')
  show('零下二十度的长椅','你把羽绒服的拉链拉到顶。睫毛上的白霜越来越厚。风雪声远了，有道手电光在眼前晃。',null,true,traveler()+'-cold')
  btn('迷迷糊糊睁开眼',()=>{s.firstAid=true;save();fx('warm',1800);rescue()},'',true)
  return
 }
 zoomScene(false)
 travelRoom('airport-aid')
 show('机场急救站 · 一杯姜茶','膝上多了条厚毛毯。带你进来的巡逻保安把茶托端到床边。\n“朋友，莫斯科的冬天可不是海南岛啊！”',null,true,'guard')
 say('care')
 btn('查看首夜结局',()=>finish(4),'',true)
}
function busDepot(){
 travelRoom('bus-depot')
 show('公交总站 · 调度室','司机巡车才在后排发现了你。他领你进了调度室，推来一杯红茶，把明早的发车时间圈了两遍。\n“这回看好站名。到哪儿下车来着？”',null,true,'driver')
 say('station')
 btn('查看首夜结局',()=>finish(5),'06:20 · 搭第一班车进城',true)
}
const actions={
 hall(){
 travelRoom('terminal-night')
 show('Аэропорт　·　机场','长椅旁的充电座还空着。')
 say('hall');schedule(panel)
 const rest=elem(panel,'div','terminal-choice','')
 if(!s.warmed)btn('在暖气边歇 5 分钟',()=>{
  s.warmed=true;fx('warm',2000);log('在候车厅烤暖气歇脚',5,0,5)
  show('暖气片旁的五分钟','你把冻僵的手贴在老式铸铁暖气片上，寒意慢慢退去。\n\n旁边一位提着菜篮的大婶冲你笑了笑，朝门外指了指：“去市中心的 17 路在右边 ② 号站台，别跟着刚下车的人走。”',null,false,traveler()+'-happy')
  propCard('items','tea','手脚暖和了一些','饱腹 +5 · 候车厅的暖气救了急')
  btn('收好提醒，回到广场',closePanel,'',true)
 },'免费 · 饱腹 +5',false,rest)
 btn('留在这里睡一晚',()=>confirmAct('今晚不进城？','明早还要从机场出发。饿着肚子睡一晚会扣 25 点饱腹。',()=>{
 check();s.mode='hall';s.sleeping=true;s.bat=Math.min(100,s.bat+30)
 s.stamps??={};s.stamps[s.chat.length]='06:00';s.chat.push(s.identified?'am2':'am')
 log('在机场边充电边睡，醒来',Math.max(30,433-s.min),0,-25)
 morning()
 },'睡到早上 06:00','结束首夜 · 充电+30% · 饱腹−25'),'可在长椅旁充电',false,rest)
 btn('返回广场',closePanel)
 },
 store(){
 if(s.shop)return moveTo(1)
 show('КОФЕ','玻璃上起了一层白雾。柜台还有人排队，里头有个亮着闪电标志的座位。')
 btn('进店排队',()=>{s.shop=true;log('走进便利店',2);moveTo(1)},cost(2),true)
 },
 exit(){moveTo(0,[148,385])},
 anna(){actions.bread()},
 bread(){
 if(s.money<150&&!s.tickets&&s.scene<2){show('Касса · 口袋见底了','你翻遍口袋只剩 '+s.money+' ₽，连 150 ₽ 的公交票都买不起了。店员看着你冻红的鼻尖笑了笑：“要不帮我擦一晚桌子，我给你热面包和暖气？”');btn('答应打工擦桌子换宿',()=>{
  s.mode='broke';fx('warm',2000);log('在便利店擦桌换宿')
  show('凌晨的便利店','你把六张咖啡桌擦得锃亮，窗外的暴雪一阵紧过一阵。\n\n凌晨三点，店员把两个刚出炉的热面包塞进你手里，指了指暖气旁的折叠椅：“睡吧，天亮了再想办法。”',null,true,'clerk')
  propCard('items','bread','凌晨的热面包','暖气很足，总算撑过了第一夜')
  btn('查看首夜结局',()=>finish(6),'',true)
 },'留在店里过夜',true);btn('我再想想办法',closePanel);return}
 if(s.bread)return show('Касса',s.bread==='away'?'手里的纸袋还是热的。':'刚才那只面包已经吃完了。')
 show('Касса　·　180 ₽','柜台上还剩一只面包。');say('coffee')
 btn(item('bread')+'指一下这只面包',()=>{
 show('Касса','店员拿起夹子，等着你。');say('serve')
 line('here',()=>meal('here'));line('away',()=>meal('away'));btn('指一下纸袋',()=>meal('away'));btn('先不买',closePanel)})
 if(!s.bread&&!s.tickets&&s.money>=4900)btn(item('gingerbread')+'买下整盒限量姜饼',()=>{
  popup('花掉 4,900 ₽？','橱窗里的莫斯科大学是用姜饼搭的。这笔钱花出去，就连 150 ₽ 的车票也买不起了。')
  btn('要这一整盒',()=>{check();s.gingerHouse=true;log('买了姜饼屋',2,4900);actions.bread()},'车费告急',true,pop)
  btn('还是坐车要紧',hidePop,'',false,pop)
 },'4,900 ₽ · 买完不够车费')
 },
 fridge(){
 show('冷柜','隔着结霜的玻璃，最上层摆着矿泉水，玻璃角上还贴着一张手写便签：<b>17 · В центр → ②</b>。')
 say('water')
 if(!s.full.center)btn(item('list')+'把便签上的 В центр 记进手记',()=>{learnSign('center');actions.fridge()},'免费收录路标词')
 if(!s.water)btn(item('water')+'买一瓶温热矿泉水',()=>{if(s.money<80){popup('卢布不够','买水需要 80 ₽，当前余额 '+s.money+' ₽。');btn('知道了',hidePop,'',true,pop);return}check();s.water=true;fx('warm',1300);log('在冷柜买了矿泉水',1,80,10);closePanel();itemToast('water','喝了口温水润润喉 · 饱腹 +10')},'80 ₽ · 1 分钟 · 饱腹 +10',true)
 else para('你已经买过水了。')
 btn('转身看柜台',actions.bread)
 },
 plug(){
 show('ϟ　'+s.bat+'%','插座旁贴着一张便签。');say('charge')
 if(!s.power)btn('接上充电线',()=>{
  check();s.power=true;s.bat=Math.min(100,s.bat+30);beep(520,.1,.03);fx('warm',1800);log('充电 +30%',10)
  show('窗边充电 · 10 分钟后','咖啡机发出轻柔的蒸汽声。趁着手机充电，你望着窗外越下越大的雪。\n\n屏幕重新亮起，电量回到了 <b>'+s.bat+'%</b>。'+(s.min>16?'\n<strong style="color:#ff9b8d">抬头看了一眼挂钟——好像已经来不及赶 23:10 的末班车了。</strong>':''),null,false,traveler()+'-happy')
  btn('拔下充电线，收好手机',closePanel,'',true)
 },cost(10)+' · +30%',true)
 else para('已经充过一次了，座位让给了其他旅客。')
 },
 cab(){
 if(s.quote)return taxi()
 show('Виктор　·　Такси','司机掀开后备厢，等你给地址。');say('taxi')
 line('tell',quote,cost(2));btn('出示纸质入住卡',quote,cost(2));btn('翻看纸卡',inspect)
 },
 stop(){
 if(s.platform)return platform()
 if(s.min>16)return fallback()
 show('17 路　·　末班车 23:10 发车','路口有两块蓝色指示牌。一个人推着行李往左走，右边站着位老太太。')
 if(!s.detour)line('airport',()=>{s.detour=true;log('走到下客区又折返',3);show('①　В аэропорт','所有人都在下车。司机把手一挥，车门在你面前关上了。');btn('折回岔路口',actions.stop)},'①　·　3 分钟')
 line('center',()=>{check();s.platform=true;log('走到 ② 号站台',5);platform()},'②　·　'+cost(5))
 line('ask',giveDirections);btn('给路人看入住卡',giveDirections);btn('自己看纸卡',inspect)
 },
 map(){
 show('Маршрут　·　17','车窗上方贴着一张路线图。');for(let [i,id] of stops.entries()){elem(panel,'small','',i+1===s.station?'●　Сейчас':'0'+(i+1));say(id)}
 btn('对照纸卡',inspect);btn('回到车门',station)
 },
 lady(){
 show('Зоя','围着花围巾的老太太朝你挪了挪，腾出一个座位。')
 if(s.tickets===2&&!s.gift)btn(item('bus-ticket')+'把多买的票递给她',gift)
 line('museum',talk);btn('给她看入住卡',talk)
 if(s.remind)para('她指指自己，又指指车门，点了点头。')
 },
 bell:station,
 bench(){
  show('❄️ 室外结霜长椅','长椅上积了厚厚一层雪，寒风像刀子一样刮过。扶手缝里夹着一张冻住的旧 17 路车票，上面隐约写着 <b>В центр</b>。')
  if(!s.benchSat)btn('坐下来看五分钟雪景',()=>{
   s.benchSat=true;zoomScene(true);fx('frost',0);log('在室外长椅吹冷风',5,0,-8)
   show('雪地里的旧车票','雪花大片大片落在大衣肩头，才坐了五分钟，指尖就冻得发麻。\n\n你把扶手缝里那张冻硬的旧车票抠了出来，上面的俄文清晰可见：',null,false,traveler()+'-cold')
   propCard('items','bus-ticket','冻住的 17 路旧车票','方向印着 В центр（去市中心）· 去站台认路能派上用场')
   say('center')
   if(!s.full.center)btn(item('list')+'把 В центр 记进手记，站起来活动手脚',()=>{learnSign('center');closePanel()},'免费收录 · 不再看错站台',true)
   else btn('收好线索，站起来活动手脚',closePanel,'',true)
  },'5 分钟 · 饱腹 −8')
  btn('省钱！直接躺室外长椅睡一晚',()=>confirmAct('⚠️ 室外 −20℃！','你真的要在露天雪地长椅上睡一晚吗？建议先去菜单存个档！',()=>{
   check();s.mode='ice';s.food=0;log('在 −20℃ 室外长椅硬睡',25,0,-45);unlockAch('ice')
   rescue()
  },'头铁，就躺这儿睡！','室外 −20℃ · 免费'),'',false)
  btn('太冷了，赶紧站起来',closePanel,'',true)
 },
 one(){entrance(1)},two(){entrance(2)},neighbor,room,cat:meetCat,carton,knock
}
function fallback(){
 show('17 路　·　明早首班车',''+(s.min<23?(s.platform?'末班车还没发车，但已经没有 2 分钟买票了。':'现在走到站台再买票要 7 分钟，赶不上末班车了。'):'末班车已经开走。')+'明早首班车 06:20 发车。未收票款。')
 if(s.platform)btn('沿连廊回广场',()=>{s.platform=false;log('返回广场',5);closePanel()},cost(5),true)
 else{btn('走向黄车',()=>{closePanel();go('cab')});btn('走向玻璃门',()=>{closePanel();go('hall')})}
}
function platform(){
 if(s.min+2>23)return fallback()
 show('17 路　·　末班车 23:10 发车','车门打开了。票机显示 150 ₽ × ?',null,true);say('howmany')
 line('one',()=>fare(1));line('two',()=>fare(2));btn('伸出一根手指',()=>fare(1));btn('返回广场',()=>{s.platform=false;log('返回广场',5);closePanel()},cost(5))
}
function fare(n){
 show('17　·　'+time(),'150 ₽ × '+n+' = '+n*150+' ₽')
 if(n===2){para('司机看了看你的身后，又看了看你。');say('sure')}
 btn(item('bus-ticket')+'确认付款上车',s.money>=150*n?()=>{
 check();s.tickets=n;s.mode='bus';s.platform=false;log('公交票 × '+n,2,150*n);log('末班车出发',23-s.min);moveTo(2)
 show('23:10　·　17','车门在身后合上。'+(n===2?'你手里捏着两张票，旁边的老太太正在包里翻零钱。':'窗外的路灯一盏盏向后滑去。'))
 if(n===2)btn(item('bus-ticket')+'把多买的票递给她',gift)
 btn('在车里看看',closePanel)
 }:null,cost(2,n*150)+' · 等到 23:10 发车',true)
 btn('重选数量',platform)
}
const stops=['park','mus','post']
function gift(){
 if(s.gift)return
 s.gift=true;s.remind=true;s.routeHelp=true;unlockAch('kind');log('送出第二张车票')
 show('Зоя','她接过票，看了看你的入住卡，指了指自己。');say('ticket');btn('向她点头',talk);line('museum',talk)
}
function talk(){
 s.routeHelp=true;sync()
 show('Зоя',s.station===0?'她竖起一根手指，又点点下一格站名。':'她指着车窗上的路线图。')
 say(['after','next','now','past'][s.station])
 if(!s.remind&&s.station<2)line('remind',()=>{s.remind=true;log('佐娅答应提醒我');show('Зоя');say('ok');btn('回到车门',station)})
 btn('看看车门',station)
}
function station(){
 let i=s.station
 // Keep the traveler in the aisle while the exit choices are open.
 x=177;y=417;dir='right'
 const alert=i===2&&s.remind
 show('17 路　·　'+time(),alert?'佐娅抬手指了指窗外的站牌。':i?'车门打开了，站牌就在窗外。':'车还在行驶，站名牌开始滚动。',null,false,'')
 panel.classList.add('bus-panel')
 if(i)say(stops[i-1])
 if(alert){s.alerted=true;save();say('now')}
 const tools=elem(panel,'div','bus-tools','')
 btn('看线路图',actions.map,'',false,tools)
 btn('问问乘客',actions.lady,'',false,tools)
 btn('对照入住卡',inspect,'',false,tools)
 const choices=elem(panel,'div','bus-actions','')
 if(i)btn('在这里下车',()=>{check();s.off=i;walkFromStop(i)},'',true,choices)
 if(i<3){let d=[30,15,10][i];btn(i?'继续坐一站':'坐到下一站',()=>{check();s.station++;if(s.station===3)unlockAch('loop');log('抵达 '+phrases[stops[s.station-1]].ru,d);station()},cost(d),!i,choices)}
 if(i===3)btn('太冷了，赖在暖气车厢里不下车',()=>{
  check();s.mode='loop';unlockAch('loop');log('跟着 17 路开回公交总站',30)
  busDepot()
 },'继续留在车上 · 30 分钟',false,choices)
}
function walkFromStop(i){
 // The stored stop number also restores old saves that still have scene 2.
 x=182;y=418;dir='right';marks=[]
 if($('bg').dataset.scene!=='bus-stop')setBackdrop(2)
 refresh();save()
 const baseWalk=[0,35,10,20][i],coldExtra=s.food<=25?10:0,walk=baseWalk+coldExtra,walkFood=-Math.round(walk*.45)
 show('站台　·　'+time(),'你把入住卡和站牌并在一起。'+['','下早了一站。沿着公园外墙走，路还很长。','两个名字一样！过了路口就是博物馆街。','坐过了一站。得从邮局往回走。'][i]+''+(coldExtra?'\n<strong style="color:#ff9b8d">你又冷又饿，在 −20℃ 的雪地里步子变慢了（额外 +10 分钟）。</strong>':''),null,true)
 panel.classList.add('bus-panel','stop-panel')
 say(stops[i-1]);say('station')
 btn('沿路标走到住处',()=>{if(coldExtra)unlockAch('walker');log('从 '+phrases[stops[i-1]].ru+' 步行回家',walk,0,walkFood);arrive()},cost(walk)+' · 饱腹 '+walkFood,true)
}
function homeMessage(){
 s.stamps??={};s.stamps[s.chat.length]=time();s.chat.push('home')
}
function arrive(){if(s.min>=35&&!s.chat.includes('home'))homeMessage();s.arrival=time();moveTo(3);hint('两处入口 · 背包里有入住卡')}
function entrance(n){
 show('Подъезд '+n,'门禁灯在闪。旁边的对讲机贴着住户范围 '+(n===1?'1–36':'37–72')+'。')
 btn(item('key')+'刷门禁扣',()=>{
 if(n===1){sfxCard(false);show('●　红灯','短促的两声响。门没动。');btn('看纸卡',inspect);btn('退回院子',closePanel);return}
 sfxCard(true);check();log('刷门禁进入 2 单元');moveTo(4);hint('楼道里传来一声很轻的喵。')},'',true)
 btn('呼叫 42',()=>{show('对讲机',n===1?'面板闪了闪，屏幕显示 1–36。':'响了三次，无人应答。读卡区的符号和钥匙扣上的一样。');btn('返回',()=>entrance(n))})
 btn('看入住卡',inspect)
}
function meetCat(){
 if(s.cat!=='hall')return show('地垫','猫已经跟邻居回了 41 室。')
 show('门垫上的橘猫','它没看你，眼睛一直盯着你手里的钥匙。'+(s.bread==='away'?'纸袋一响，它的耳朵就转了过来。':''))
 btn('蹲下看项圈',()=>{
 s.tag=true;sync();show('项圈背面','黄铜牌上刻着一个词和数字 41。');say('tag')
 if(s.read&&s.bat){para('室友的短信里也有这个词。');say('warn')}
 if(s.bat&&!s.identified)btn('拍照发给室友',()=>send('pic','photo'),'电量 −1%')
 btn('走向 41',()=>{closePanel();go('neighbor')});btn('走向 42',()=>{closePanel();go('room')})})
 btn('摸摸它',()=>{
  s.pet=true;window.Sound?.purr();sync()
  show('小橘的呼噜声','你蹲下来轻轻挠了挠它的下巴。橘猫舒服地眯起眼睛，发出像小马达一样的呼噜声，顺势翻了个身，毛茸茸的爪子搭在了你的鞋面上。',null,false,'cat-purr')
  propCard('portraits','cat-purr','小橘记住了你的气味','它现在对你放下了戒心，也许明天还会来找你')
  btn('站起身，继续看门牌',closePanel,'',true)
 })
 if(s.bat&&!s.identified)btn('拍照发给室友',()=>send('pic','photo'),'电量 −1%')
 btn('打开短信',phone)
}
function neighbor(){
 if(s.cat==='returned'){if(s.invite===undefined)return market();return show('41','隔壁已经安静下来了。')}
 show('41','地上有一只吃空了的猫碗。')
 btn('敲门',()=>{
 check();s.cat='returned';catRun=performance.now();log('隔壁接回橘猫');refresh()
 show('Олег','一个睡眼惺忪的男人拉开门。他冲橘猫招了招手。');say('call')
 panel.style.maxHeight='';para('猫从你身边小跑过去，消失在他的拖鞋后面。')
 btn('和他打个招呼',market,'',true)
 })
 btn('查看纸卡',inspect)
}
function market(){
 show('Олег','他指了指窗外的市场，拿出手机打开日历。');say('invite')
 for(let a of ['yes','no'])line(a,()=>{s.invite=a==='yes';log(s.invite?'答应明早相约':'婉拒了邀请');show('Олег',s.invite?'他在手机上设好明早九点的日程，给你看了看。':'他点点头，笑着道了晚安。');btn('回到 42 室',()=>{closePanel();go('room')})})
}
function room(){
 if(s.cat==='returned'){
 if(s.invite===undefined)return market()
 show('42','现在门口只剩一块红色地垫。');btn(item('key')+'用钥匙开门',()=>inside('neighbor'),'',true);return}
 show('42　·　钥匙转了半圈','锁舌弹开。'+(s.pet?'橘猫认出了你的手温，亲昵地蹭着你的脚踝，前爪抵在门下。':'猫突然站起来，前爪抵在门下。'))
 btn('把门推到底',()=>{show('门开了一条缝','它压低了身子。');btn('继续推开',()=>inside('wide'));btn('用行李箱挡住缝隙',()=>inside('narrow'))})
 btn('侧身进屋，用箱子挡门',()=>inside('narrow'))
 if(s.bread==='away')btn('掰一小块面包引开它再进屋',()=>{s.bread='fed';if(s.pet)unlockAch('catfan');inside('bread')},'消耗纸袋里的面包')
 line('ps',()=>inside('invite'))
 btn('先检查项圈',meetCat)
}
function inside(style){
 if(style!=='neighbor')check();s.style=style;s.cat=['invite','wide'].includes(style)?'box':'returned';log('打开 42 室');moveTo(5)
 if(s.cat==='box'){jump=performance.now();setTimeout(sfxKnock,450);hint('纸箱抖了一下。门外有人敲门。');return}
 show('42 室 · 玄关',style==='neighbor'?'隔壁响起一声猫叫，行李终于可以放下了。你可以先看看屋里，再点门口的 ☾ 关灯休息。':style==='bread'?'你丢出一块面包，橘猫追着香味跑向楼梯口。你闪身进屋，透过猫眼看见隔壁男人探出头叫回了它。':'你侧身挤进门缝关上门。透过猫眼看见隔壁的男人探出头，拍了拍膝盖。')
 if(style!=='neighbor'){say('call');para('橘猫听见自己的名字，跑回了 41 室。')}
 btn('先在玄关看看',closePanel,'可点纸箱或点 ☾ 睡觉',true)
 btn('直接关灯睡觉',()=>sleepPrompt(style==='neighbor'?2:3),'结束首夜')
}
function sleepPrompt(endIdx){
 show('42 室 · 准备休息','暖气片发出轻微的嘶嘶声，莫斯科的第一夜终于要结束了。'+(s.food<=25?'\n<strong style="color:#ff9b8d">肚子咕咕叫，饱腹只剩 '+s.food+'。</strong>':''))
 if(s.bread==='away')btn('睡前把纸袋里的面包吃掉',()=>{s.bread='eaten';log('睡前吃掉面包',2,0,25);sleepPrompt(endIdx)},'饱腹 +25',true)
 if(s.bat&&!s.chat.includes('arrived'))btn('给安娜发条“已到家”再睡',()=>{s.chat.push('arrived');s.bat=Math.max(0,s.bat-1);beep(620,.06,.025);sleepToEnd(endIdx)},'电量 −1%',true)
 btn('关灯睡觉',()=>sleepToEnd(endIdx),'结束首夜',!(s.bat&&!s.chat.includes('arrived')))
}
function carton(){
 if(s.cat!=='box'){
  show('一只空纸箱','玄关角落摆着一只敞口的大纸箱。'+(s.chat.includes('reason')?'这就是安娜短信里提到的那个。':'四个角上全是浅浅的小牙印。'))
  btn('去门口关灯休息',()=>sleepPrompt(s.style==='neighbor'?2:3),'',true)
  btn('再看看',closePanel)
  return
 }
 show('一只旧纸箱','两只耳朵从箱沿冒了出来。有人在门外轻轻敲了两下。')
 btn('去开门',knock)
}
function knock(){
 if(s.cat==='box'&&s.response)return expose(s.response)
 if(s.cat!=='box'){
 if(s.sentBox)return handover()
 return sleepPrompt(s.style==='neighbor'?2:3)}
 show('Олег　·　41','一个男人举着手机。屏幕上的猫怎么看都很眼熟。')
 storyPhoto('mat-cat').classList.add('arrival-shot');say('lost')
 for(let id of ['he','your','not'])line(id,()=>expose(id))
 btn('指向纸箱',()=>expose('point'))
}
function expose(id){
 s.response=id;if(id==='not'){unlockAch('lie');window.Sound?.boxShake()}shake=performance.now();sync()
 show('Олег',id==='not'?'话音刚落，纸箱自己挪了十厘米。他看看箱子，又看看你。':'他顺着你的目光看过去，松了口气。')
 say('my');btn('试着把猫抱出来',()=>{show('四只爪子，四个箱角','猫把箱子抱得比你还紧。奥列格默默挽起袖子。');btn('一人抬一边',handover)})
 btn('连箱递给他',handover);btn('把箱子推到门口',handover)
}
function handover(){
 if(!s.sentBox)carry=performance.now();s.sentBox=true;s.cat='returned';sync()
 show('Олег','奥列格抱着纸箱走进 41 室。橘猫探出头，冲你慢慢眨了一下眼。',null,true);say('return')
 storyPhoto('box-cat',{collect:true,friend:'oleg'}).classList.add('arrival-shot')
 let endCode=(s.pet&&s.style==='invite'&&s.response==='not')?7:1
 if(s.bat&&!s.chat.includes('arrived'))btn('先给安娜发条“已到家”再睡',()=>{s.chat.push('arrived');s.bat=Math.max(0,s.bat-1);beep(620,.06,.025);sleepToEnd(endCode)},'电量 −1% · 收拾玄关 10 分钟',true)
 btn('关上门，直接睡觉',()=>sleepToEnd(endCode),'收拾玄关 · 10 分钟',!(s.bat&&!s.chat.includes('arrived')))
}
const titles=['第一晚，住在机场','连猫带箱，打包回家','比室友先认识了邻居','门只开了十厘米','零下二十度的冰雕','莫斯科环城夜游','便利店夜班洗碗工','二号铲屎官']
function finish(n){
 if(!s.end){
  s.end=titles[n];s.outcome=n
  if(n>=4&&n<=6)recordSeason([n-3])
  if(!historyEnds.includes(s.end))historyEnds.push(s.end)
  if(s.off===2&&!s.routeHelp)unlockAch('pure')
  if(!s.power&&n>0&&n!==4&&n!==5&&n!==6)unlockAch('bat12')
  if(s.money>=4800&&n>0&&n!==4&&n!==5&&n!==6)unlockAch('rich')
  if(historyEnds.length>=titles.length)unlockAch('master')
  saveMeta();log('第一夜结束',[0,10,5,0,0,0,0,10][n]||0)
 }
 ending()
}
function ending(){
 const room={0:'terminal-dawn',4:'airport-aid',5:'bus-depot'}[s.outcome]
 if(room)travelRoom(room)
 let n=s.outcome,arrival=n===0?'你留在机场候车厅睡了一晚，还没进城。':n===4?'你在 −20℃ 的室外长椅躺下，巡逻保安发现你时，睫毛上结了一层霜。':n===5?'你在终点邮局站没下车，跟着 17 路开回了公交总站。':n===6?'你花光了买车票的钱，只好留在机场便利店帮店员擦了一宿咖啡桌。':(s.mode==='taxi'?'你打车进城':('你乘 17 路在 '+phrases[stops[s.off-1]].ru+' 下车'+(['','，提前一站，多走了 25 分钟','', '，坐过一站，折返多走了 10 分钟'][s.off])))+'，'+s.arrival+' 抵达住处。'
 let cause=['', (s.style==='invite'?'你招手把猫请进了屋。':'你把门推到底，橘猫抢先钻进了屋。')+(s.response==='not'?'你刚否认见过它，纸箱就动了。':'')+'隔壁的奥列格把猫连箱带了回去。','你敲了 41 的门，奥列格当面接回了猫。', (s.style==='bread'?'你分出一块面包引开了它。':'你用行李箱挡住了门缝。')+'橘猫跟着隔壁的主人回去了。','急救站里，保安又给你添了床毛毯。姜茶熏得鼻子发酸。','调度室里，司机陪你喝了两杯热茶。临走前，他把博物馆站的俄文名抄在了时刻表背面。','店员看你可怜，给了你两个刚出炉的热面包和一张暖气旁的折叠椅。','你摸过它、唤它进屋，还替它打了掩护。奥列格抱着纸箱宣布，从今天起你是小橘的二号铲屎官。'][n]+(s.pet?'\n楼道里的橘猫记住了你的手温，明天大概还会来打招呼。':'')+([1,2,3,7].includes(n)&&s.food===0?'\n又冷又饿的你靠在暖气片边，连闹钟都没设就睡着了。':'')+([1,2,3,7].includes(n)&&s.bread==='away'?'\n纸袋里还有一只面包，明天可以分着吃。':'')
 let tomorrow=['06:20 的班车还有二十分钟。','明天，奥列格还欠你一个纸箱。',s.invite?'明早九点，你跟邻居约好去市场。':'你谢绝了邀约，明早可以睡个懒觉。','明天早上，你终于能见到室友了。','下次千万别在零下二十度的室外挑战人类极限了。','明早搭第一班 17 路进城吧，司机已经记住你了。','天亮后安娜给你转了车费，总算能进城了。','明天开始，41 室和 42 室彻底成了一家人。'][n]
 show(s.end,arrival+'\n'+cause+(s.identified||[1,2,3,7].includes(n)?(s.chat.includes('reason')||s.sentBox?'\n安娜说的 Рыжий 就是 41 室的橘猫。她怕猫赖在纸箱里不走。':'\n原来 Рыжий 是 41 室的那只橘猫。'):''),null,true,'')
 endingHeading(nightPrints[n],'第一夜　/　结局 '+editionKey(n+1),'已达成 '+historyEnds.length+' / 8')
 elem(panel,'div','night-next',tomorrow)
 elem(panel,'div','receipt',time()+'　·　剩余 <b>'+s.money+' ₽</b>　·　饱腹 <b>'+s.food+'</b><br>交通 '+(['bus','loop'].includes(s.mode)?s.tickets*150:s.mode==='taxi'?1800:0)+'　餐食 '+((s.bread?180:0)+(s.water?80:0)+(s.gingerHouse?4900:0))+'　翻译 '+s.spend+' ₽'+(s.gift?(s.alerted?'<br>你送出的车票换来了到站提醒。':s.off===1?'<br>你在佐娅提醒前就下车了。':'<br>你把多买的车票送给了佐娅。'):'')+(s.off===2&&!s.routeHelp?'<br>这一次，你没借助译文或乘客提醒就下对了站。':''))
 if(n>=4&&n<=6)btn('以此结局印一份周报',()=>earlyReport(n-3),'结束本周 · 或继续进入第二天',true)
 btn('进入第 02 天（星期六）',startDay2,'首次见室友 · 采买与合租晚餐',true);btn('🏆 成就与结局图鉴（'+historyEnds.length+'/8 · '+achUnlocked.length+'/12）',openGallery);btn('读懂那条短信',review);btn('翻看本局足迹',ledger)
 if(before)btn('从上个关键选择再试',undo);btn('换条路线重玩',W.restart)
}
function review(){
 show('首夜俄语回顾','点击任意一句可重听俄语发音。记住今晚听过的词，天亮后它们还会再出现。')
 let ids=['warn',s.bread?'serve':null,s.tickets?'howmany':null,s.tickets===2?'sure':null,s.mode==='taxi'?'fare':null,s.outcome===1?'lost':null,s.outcome===2?'invite':null].filter(Boolean)
 for(let k of ids)elem(panel,'button','receipt week-entry','<b lang="ru">'+phrases[k].ru+'</b><br>'+phrases[k].zh,()=>speakRu(phrases[k].ru))
 para('小提示：не пускай 里的 не 表示否定（“别让进”），Рыжий 在这里是橘猫的昵称。明天出门逛超市和市场时，留意招牌和纸条上的每一个 не！')
 btn('回到结局',ending,'',true)
}

// ==================== DAY 02 (星期六 · 自由探索采购、逛早市与合租晚餐) ====================
function restoreDay2(resumePlace=false){
 if(s.day2End){s.min=Math.max(s.min,1213);enter(5);return day2Ending()}
 if(!s.d2?.budget){
  enter(5)
  return day2Morning()
 }
 const scMap={kitchen:5,hub:5,list:5,super:1,market:3,metro:0}
 const sc=scMap[s.d2.place]??5
 startWalking()
 enter(sc,resumePlace&&s.pos?s.pos:null)
 closePanel()
}
function startDay2(quickJump=false){
 if(s.day===2 && s.day2Start){
  const start=s.day2Start
  s={...copy(start),traveler:traveler()}
  quickJump=false
 }
 if(quickJump){
  s={...blank(),traveler:traveler(),quickJump:true,mode:'bus',outcome:2,invite:true,gift:true,pet:true,off:2,tickets:2,cat:'returned',money:4700}
  s.log.push(['23:10','试玩 · 买两张车票，送一张给佐娅　−300 ₽'],['00:15','和奥列格约好去市场'])
 }
 if(s.day!==2)s.day2Start=copy(s)
 before=null;s.day=2;s.end='';s.day2End=false;s.sleeping=false;s.platform=false
 s.min=583 // 次日 08:30
 if([0,4,5,6].includes(s.outcome)){
  const stranded=s.money<150||s.outcome===6
  if(!stranded)s.money-=150
  s.morningRide=stranded?'安娜替你买了车票':'你买了一张 150 ₽ 的车票'
  s.log.push(['06:20',stranded?'安娜送来电子车票':'搭早班车进城　−150 ₽'])
 }
 s.bat=100;s.food=Math.max(40,s.food)
 s.d2={place:'kitchen',budget:false,milk:false,salt:false,sugar:false,apples:false,bread:false,bagPaid:false,jam:false,troika:false,marketVisited:false,superVisited:false,olegVisited:false,extras:[]}
 s.log.push([time(),'第 02 天 · 星期六清晨'])
 s.food=Math.min(100,s.food+10+([1,7].includes(s.outcome)?15:0))
 if(s.bread==='away'){
  s.bread='shared';s.food=Math.min(100,s.food+20)
 }
 enter(5);day2Morning()
}
function day2Morning(){
 let introMsg='清晨的雪光照进厨房。安娜刚下夜班，把对面那杯热茶推给你。'
 if([0,4,5,6].includes(s.outcome)){
  const wake={0:'候车厅里的广播把你叫醒了。',4:'天亮时，保安把你送到站台，叮嘱你下回睡在屋里。',5:'司机在调度室泡了最后一杯茶，亲自带你上了回程车。',6:'最后一张桌子擦好了。安娜把早班车票发到手机上，店员又塞给你两个面包。'}
  const ride=s.outcome===6?'':(s.morningRide||'你坐上了早班车')+'。'
  introMsg=wake[s.outcome]+ride+'\n07:30，安娜刚下夜班，在 2 单元门口接到拖着箱子的你。现在，你们终于坐在了同一张餐桌旁。'
 }else if(s.outcome===1||s.outcome===7){
  introMsg+='\n奥列格来还纸箱，还捎了蜂蜜姜饼。“'+(s.outcome===7?'二号铲屎官，看看门垫！':'这回真是空箱子。')+'”'
  if(s.outcome===7)introMsg+='小橘把一只毛绒老鼠推到你脚边。'
 }else if(s.outcome===2)introMsg+=s.invite?'\n奥列格发来消息，约你 09:00 在楼下碰头，一起去市场。':'\n隔壁传来一声猫叫。昨晚没约早市，今天可以慢慢逛了。'
 if(s.bread==='shared')introMsg+='\n昨晚留的面包切成两半，正好一人一份。'
 if(s.chat.includes('arrived'))introMsg+='\n“看到你那句‘到家了’，我才放心。”'
 show('第 02 天 · 08:30 · 初见安娜',introMsg+'\n\n“清单贴在冰箱上。这 <b>800 ₽</b> 是咱俩的伙食费。晚上一起煮罗宋汤，好吗？”',null,true)
 if([1,7].includes(s.outcome))itemTray(['gingerbread'])
 btn(item('list')+'收下 800 ₽，在厨房看看清单再出门',()=>{
  s.money+=800;s.d2.budget=true;s.d2.place='kitchen';log('收下安娜的 800 ₽ 伙食费')
  startWalking();enter(5);closePanel()
  hint('点冰箱贴看俄文清单 · 点门口出门去超市/菜市场')
 },'卢布 +800 ₽ · 自由走动探索',true)
}

function day2List(){
 show('冰箱贴 · 安娜的购物单','点任意一行俄文可查词和听发音。超市和早市货架都是纯俄文，对照这张单子别买错！')
 for(let id of ['d2_no_bread','d2_milk','d2_salt','d2_apples'])say(id)
 const d=s.d2
 const chosen=d.salt?'Соль':d.sugar?'Сахар':''
 const receipt=elem(panel,'div','receipt d2-checklist','')
 for(const [id,name] of [['milk','牛奶'],['apples','苹果'],['bread','面包'],['troika','交通卡']]){
  elem(receipt,'span','',name+'　'+(d[id]?(id==='troika'?'✓ 已办':'✓ 已买'):(id==='troika'?'未办':'未买')))
 }
 elem(receipt,'div','','调味　'+(chosen?(bothSeasonings()?'已买两包，今晚用 ':'今晚用 ')+chosen:'未买'))
 if(bothSeasonings())swapSeasoning(day2List)
 itemTray(groceriesInBag())
 extraGroceries(panel)
 btn('切换出门地点',day2Hub,'去超市 / 露天市场 / 地铁站 / 回厨房',true)
 btn('收起清单，继续走动',closePanel)
}

function shoppingStatus(){
 const d=s.d2
 return ['milk','salt','apples'].map((id,i)=>(d[id]?'✓ ':id==='salt'&&d.sugar?'? ':'○ ')+['牛奶','调味','苹果'][i]).join('　')
}
function day2Hub(){
 if(s.day2End)return day2Ending()
 const d=s.d2
 const cue=s.invite&&!d.marketVisited?(s.min<=623?'奥列格约你 09:00 在楼下见，等到 09:10。':'奥列格留了言，他先去买菜了。'):d.milk&&d.salt&&d.apples?'清单上的三样都齐了！回 42 室厨房点灶台就能开饭。':d.sugar?'调味袋上写着 Сахар。再跟冰箱清单核对一下？':'选一个地点，走进去自己逛货架和小摊吧。'
 show('莫斯科街口 · 去哪儿？',cue)
 elem(panel,'div','shop-progress',shoppingStatus())
 btn(item('milk')+'楼下俄式超市（Продукты）',day2Super,'暖气足不掉饱腹 · 纯俄文货架，自己挑货',s.scene!==1&&!d.superVisited)
 btn(item('apples')+'露天早市（Рынок）',day2Market,(d.sharedTrip||s.invite&&!d.marketVisited&&s.min<=623?'奥列格带路 · ':'')+'小摊可砍价 · 室外 −15℃ 掉饱腹',s.scene!==3&&!d.marketVisited)
 btn(item('troika')+'莫斯科地铁站（Метро）',day2Metro,d.troika?'已办三套车卡（以后每程仅 57 ₽）':'去 КАССА 办三套车卡 · 350 ₽')
 if(s.scene!==5)btn(item('borscht')+'回 42 室厨房',()=>{d.place='kitchen';startWalking();enter(5);closePanel()},d.milk&&d.apples?'回去点灶台就能做晚饭':'看冰箱清单或休息',d.milk&&d.apples)
 else btn('留在厨房继续逛',closePanel)
}

// Saves from the original release store localized product names in d2.extras.
const productKey=id=>'product-'+id.slice(3)
function extraGroceries(parent=panel){
 const bought=s.d2?.extras
 if(!bought?.length)return
 elem(parent,'div','extra-title',s.day===2&&!s.day2End?'顺手买的 · 购物袋':'周六采购 · 额外食材')
 const tray=elem(parent,'div','itemTray extra-groceries','')
 for(const name of bought){
  const key=Object.keys(MoscowArt.moments).find(k=>k.startsWith('product-')&&MoscowArt.moments[k]===name)
  if(!key)continue
  const id='d2_'+key.slice(8)
  const slot=elem(tray,'button','itemSlot',assetTag('moments',key,'itemIcon')+'<small>'+name+'</small>',()=>{
   const previous=[...pop.childNodes],scroll=pop.scrollTop
   const back=parent===pop?()=>{pop.replaceChildren(...previous);pop.scrollTop=scroll}:hidePop
   popup(name,'',back)
   elem(pop,'div','extra-preview',assetTag('moments',key,'',name))
   say(id,false,pop)
   para(phrases[id].zh,pop)
   btn('收起',back,'',false,pop)
  })
  slot.setAttribute('aria-label','查看 '+name)
 }
}
function shopTools(id,r){
 elem(r,'button','speak-btn',icon('play'),()=>speakRu(phrases[id].ru)).setAttribute('aria-label','朗读 '+phrases[id].ru)
 elem(r,'button','translate','译',()=>translate(id)).setAttribute('aria-label','翻译 '+phrases[id].ru)
}
function refreshPrices(){
 for(const r of panel.querySelectorAll('[data-min-price]')){
  if(s.money>=Number(r.dataset.minPrice)||r.dataset.state!=='available')continue
  r.dataset.state='short'
  const buy=r.querySelector(':scope > button')
  buy.disabled=true
  if(buy.dataset.pack){
   buy.lastElementChild.textContent='余额不足 · '+r.dataset.minPrice+' ₽'
  }else{
   const note=buy.querySelector('small')
   note.textContent=(r.dataset.priceTag||'')+'余额不足'
   if(buy.ariaLabel)buy.ariaLabel=buy.ariaLabel.replace(/[^·]+$/,' 余额不足')
  }
 }
}
function shopItem(id,price,onBuy,bought=false,extraNote='',shelf=null){
 const key=productKey(id),name=phrases[id].ru
 const pic=MoscowArt.moments[key]?assetTag('moments',key,'itemIcon'):item({d2_apples:'apples',d2_bread_word:'bread',d2_hot_tea:'tea'}[id])
 const minimum=id==='d2_apples'?110:price
 const low=s.money<minimum
 const state=bought?'owned':low?'short':'available'
 const note=bought?'✓ 已在袋中':low?'余额不足':id==='d2_hot_tea'?'趁热喝':id==='d2_apples'?'去问价':'＋ 加入购物袋'
 const r=elem(shelf||panel,'div',shelf?'cold-pack':'ruline food-row','')
 r.dataset.state=state
 r.dataset.minPrice=minimum
 if(shelf){
  const buy=elem(r,'button','cold-buy',pic+'<b lang="ru">'+(id==='d2_milk'?'Молоко':name)+'</b><span>'+price+' ₽</span><small>'+note+'</small>',onBuy)
  buy.disabled=bought||low
  buy.setAttribute('aria-label',name+' · '+price+' ₽ · '+note)
  shopTools(id,elem(r,'div','d2-pack-tools',''))
 }else{
  r.dataset.priceTag=price+' ₽'+(extraNote?' · '+extraNote:'')+' · '
  btn(pic+'<b lang="ru">'+name+'</b>',bought||low?null:onBuy,r.dataset.priceTag+note,false,r)
  shopTools(id,r)
 }
}
function shopExtra(id,price,back,shelf=null){
 const name=MoscowArt.moments[productKey(id)]
 const bought=s.d2.extras
 shopItem(id,price,()=>{
  if(bought.includes(name)||s.money<price)return
  bought.push(name)
  log('顺手买了 '+phrases[id].ru,3,price)
  itemToast(productKey(id),'放进购物袋：'+phrases[id].ru+'（−'+price+' ₽）')
  back()
 },bought.includes(name),'',shelf)
}

// Salt and sugar can share a shopping bag. Only the one picked for dinner affects the story.
function bothSeasonings(){
 const d=s.d2
 return d.bothSeasonings||d.extraSugar
}
function groceriesInBag(){
 return ['milk','apples','salt','sugar','bread','jam','troika'].filter(id=>
  s.d2[id]||bothSeasonings()&&(id==='salt'||id==='sugar'))
}
function chooseSeasoning(id,price,back){
 const d=s.d2,other=id==='salt'?'sugar':'salt'
 if(d[id])return
 const fee=bothSeasonings()?0:price
 if(s.money<fee)return popup('卢布不够','需要 '+fee+' ₽')
 if(d[other])d.bothSeasonings=true
 d[id]=true;d[other]=false
 log((fee?'买了 ':'晚餐改用 ')+(id==='salt'?'Соль':'Сахар'),fee?4:0,fee)
 itemToast(id+'-pack',(fee?'已放进购物袋：':'晚餐已改用：')+phrases['d2_'+id].ru)
 back()
}
function swapSeasoning(back,parent=panel){
 const id=s.d2.salt?'sugar':'salt'
 btn(item(id+'-pack')+'晚餐改用 '+phrases['d2_'+id].ru,()=>chooseSeasoning(id,0,back),
  '已选 '+(s.d2.salt?'Соль':'Сахар')+' · 两包都已买，免费换用',false,parent)
}
function seasoningShelf(saltPrice,sugarPrice,back){
 const shelf=elem(panel,'div','d2-packets','')
 const both=bothSeasonings()
 for(const [id,price] of [['salt',saltPrice],['sugar',sugarPrice]]){
  const phrase='d2_'+id, name=phrases[phrase].ru
  const selected=s.d2[id]
  const low=!selected&&!both&&s.money<price
  const state=selected?'✓ 今晚使用':both?'晚餐改用 '+name:low?'− 余额不足 · '+price+' ₽':'买 '+name+' · '+price+' ₽'
  const pack=elem(shelf,'div','d2-package','')
  pack.dataset.state=selected?'owned':low?'short':'available'
  pack.dataset.minPrice=both?0:price
  const buy=elem(pack,'button','d2-purchase',
   '<span class="d2-wrapper">'+assetTag('items',id+'-pack','')+
   '<b lang="ru">'+name+'</b></span><span>'+state+'</span>',()=>chooseSeasoning(id,price,back))
  buy.dataset.pack=id
  buy.disabled=!!selected||low
  const tools=elem(pack,'div','d2-pack-tools','')
  shopTools(phrase,tools)
 }
}

function day2Super(){
 s.d2.place='super'
 if(!s.d2.superVisited){s.d2.superVisited=true;log('下楼走进俄式超市',5)}
 startWalking();enter(1);closePanel()
 hint('点击地面在超市走动 · 点击俄文货架挑商品')
}
// A single Saturday thread for the invitation. Reopening it never repeats the visit.
function marketLetter(){
 const d=s.d2
 if(!s.invite)return
 if(d.marketVisited)return d.sharedTrip?
  {id:'meet-oleg',note:'你拍的这张真好，连胡萝卜都上镜了！',reply:'下次换我带路！',answer:'那就说好了。小橘也想当向导。'}:
  {id:'market-photo',note:'我先走了。认准铜茶炊，旁边的苹果可以讲价。',reply:'抱歉来晚了，谢谢你的照片。',answer:'找得到就好。记得问问折扣！'}
 if(s.day2End)return {id:'empty-bench',note:'早市给你留的座。你没来，雪先坐下了。',reply:'抱歉，让你白等了。下次请你喝茶。',answer:'那我就把这张茶票收好啦。'}
}
function marketChat(back){
 const d=s.d2,letter=marketLetter()
 show('Олег · 41')
 panel.className='messenger'
 const header=$('speaker')
 header.replaceChildren()
 elem(header,'button','leave','<span>‹</span> 返回',back)
 elem(header,'div','peer',face('oleg-smile')+'<div>奥列格 <span>Олег</span><small>41 室邻居</small></div>')
 elem(header,'span','liveBat',icon('bat')+' '+s.bat+'%')
 const thread=elem(panel,'div','thread market-thread','')
 thread.setAttribute('role','log')
 elem(thread,'div','today','星期六 · 早市之约')
 function message(mine,label,body){
  const row=elem(thread,'div','msg'+(mine?' self':''),'')
  elem(row,'div','avatar',mine?portrait(true):face('oleg-smile'))
  const content=elem(row,'div','body','')
  elem(content,'div','who',(mine?'我':'奥列格')+' <small>'+label+'</small>')
  elem(content,'div','market-text',body)
  return content
 }
 message(false,'08:30','九点楼下见？我等到九点十分。')
 if(!d.sharedTrip&&s.min>623)message(false,'09:10','我先去买菜了，晚点见。')
 const composer=elem(panel,'div','compose','')
 if(letter){
  const {id,note,reply,answer}=letter
  const post=message(false,d.photoAt||'',note)
  attachment(id,post)
  if(d.marketReply){
   message(true,d.marketReply,reply)
   message(false,d.marketReply,answer)
  }else if(s.bat){
   elem(composer,'div','chooseTitle','<b>我的回复</b><span>发送消耗 1% 电量</span>')
   const send=elem(composer,'button','doneChat',reply+'　➤',()=>{
    if(!d.marketReply&&s.bat){d.marketReply=time();s.bat--;beep(620,.06,.025);sync()}
    marketChat(back)
   })
   send.setAttribute('aria-label','发送给奥列格 · '+reply)
  }
 }
 elem(composer,'button','doneChat','收起对话',back)
 thread.scrollTop=thread.scrollHeight
}
function marketAttachment(back){
 const letter=marketLetter()
 if(!letter)return
 const row=elem(panel,'div','market-attachment','')
 attachment(letter.id,row)
 const action=s.d2.marketReply?'回看':'回复'
 elem(row,'button','market-contact','<b>奥列格　'+(s.d2.photoAt||'')+'　'+action+' ›</b><span>'+letter.note+'</span>',()=>marketChat(back))
}
function saveMarketLetter(){
 const letter=marketLetter()
 if(!letter)return
 s.d2.photoAt=time()
 rememberPhoto(letter.id,'oleg')
}
function day2Market(){
 const d=s.d2
 d.place='market'
 const firstVisit=!d.marketVisited
 if(firstVisit){
  d.sharedTrip=!!s.invite&&s.min<=623
  if(d.sharedTrip&&s.min<613)log('在门厅等奥列格到九点',613-s.min,0,0)
 }
 d.marketVisited=true
 if(!d.marketColdPaid){d.marketColdPaid=true;log('步行去露天市场',15,0,-12)}
 // Meet under the arch so the welcome panel leaves the whole traveler visible.
 startWalking();enter(3,firstVisit?[193,292]:null)
 if(firstVisit){
  if(s.invite)log(d.sharedTrip?'和奥列格一起到早市':'收到奥列格从市场发来的照片')
  saveMarketLetter()
  marketWelcome()
 }else{
  closePanel()
  hint('点地面在雪地早市走动 · 点小摊互动')
 }
}
function marketWelcome(){
 const d=s.d2
 const msg=d.sharedTrip?'奥列格在拱门前回头，正好被你拍了下来。“水果能还价。调味摊在中间，别把糖当成盐！”':
  s.invite?'你来晚了。奥列格已经回家，手机上多了一张摊位照。':
  '雪花落在露天市场的红蓝摊棚上。左边是水果筐，拱门后是香料干货，右边茶炊正冒着白气。'
 show('Рынок · 莫斯科露天早市',msg,null,false,d.sharedTrip?'oleg-smile':'')
 marketAttachment(marketWelcome)
 btn('走进市场逛逛',closePanel,'点地面走动 · 点摊位标牌互动',true)
}
function day2Metro(){
 s.d2.place='metro'
 if(!s.d2.metroVisited){s.d2.metroVisited=true;log('从公寓走到地铁站',10)}
 startWalking();enter(0);closePanel()
 hint('走到 КАССА 售票窗办三套车卡')
}

function day2Interact(k){
 const d=s.d2
 d.extras=d.extras||[]
 // --- Kitchen (scene 5) ---
 if(k==='fridge_note')return day2List()
 if(k==='go_out')return day2Hub()
 if(k==='table'){
  if(!d.morningTea){
   d.morningTea=true;fx('warm',1600);log('在厨房餐桌喝了杯热茶',5,0,12)
   show('厨房餐桌 · 热茶','窗外雪光落在格子地砖上。你捧起安娜留好的红茶抿了一口，手脚顿时暖和起来。',null,false,traveler()+'-happy')
   itemToast('tea','暖身红茶 · 饱腹 +12')
  }else{
   show('厨房餐桌','茶杯还留着余温。窗外雪越下越大，街角那排红白棚子隐约可见。')
  }
  btn('起身继续',closePanel,'',true)
  return
 }
 if(k==='stove'){
  const ready=d.milk&&d.apples&&(d.salt||d.sugar)
  show('42 室灶台',ready?'食材差不多齐了！安娜约好傍晚七点一起下厨煮罗宋汤、煎薄饼。':'冰箱上的清单还没买齐（'+shoppingStatus()+'）。要现在直接用家里存货凑合做晚饭，还是再出门买齐？')
  if(bothSeasonings())swapSeasoning(()=>day2Interact(k))
  btn(item('borscht')+(ready?'开始做合租晚餐！':'不等了，直接凑合做晚饭'),day2Dinner,'19:00 · 结束第 02 天采购',ready)
  btn('再去买点东西',closePanel,'',!ready)
  return
 }

 // --- Grocery (scene 1) ---
 if(k==='fridge'){
  const open=()=>{
   show('Холодильник · 超市冷柜','点包装购买，也可以先听读音、查词。',null,false,'')
   const shelf=elem(panel,'div','cold-shelf',assetTag('moments','frost-fridge','frost-glass'))
   shopItem('d2_milk',120,()=>{d.milk=true;log('超市买了 Молоко',4,120);itemToast('milk','已放入购物袋：Молоко');open()},d.milk,'',shelf)
   shopExtra('d2_kefir',110,open,shelf)
   shopExtra('d2_smetana',130,open,shelf)
   btn('关上冷柜，继续逛',closePanel,'',true)
  }
  return open()
 }
 if(k==='jars'){
  const open=()=>{
   show('Бакалея · 干货与罐头架','货架上码满了一排排玻璃罐和牛皮纸袋，全是俄文标签。')
   shopExtra('d2_grechka',95,open)
   shopExtra('d2_med',220,open)
   shopExtra('d2_jam_word',190,open)
   btn('离开货架',closePanel,'',true)
  }
  return open()
 }
 if(k==='bread'){
  const open=()=>{
   show('Хлеб · 面包架','刚出炉的黑麦面包香气扑鼻……等等，冰箱贴上是不是提过这个词？')
   shopItem('d2_bread_word',90,()=>{if(s.money<90)return popup('卢布不够','需要 90 ₽');d.bread=true;unlockAch('baker');log('超市买了一条 Хлеб',3,90);itemToast('bread','手里多了一条热腾腾的大列巴');open()},d.bread)
   btn('忍住，离开面包架',closePanel,'',true)
  }
  return open()
 }
 if(k==='seasoning'){
  const open=()=>{
   show('调味品货架',bothSeasonings()?'两包都在购物袋里，点另一包可以免费换用。':'两排白色纸袋紧挨着。看清袋上的俄文再买。')
   seasoningShelf(60,80,open)
   btn('离开货架',closePanel,'',true)
  }
  return open()
 }
 if(k==='apples'){
  if(d.apples){show('Фрукты · 水果筐','购物袋里已经装满红苹果了。');btn('继续逛超市',closePanel,'',true);return}
  show('Фрукты · 收银台称重','一袋红苹果称好 <b>160 ₽</b>。收银员抬头问了一句：',null,false,'clerk')
  say('d2_bag_q')
  line('d2_no_bag',()=>{if(s.money<160)return popup('卢布不够','需要 160 ₽');d.apples=true;d.noBag=true;log('超市买苹果（自备袋）',5,160);itemToast('apples','苹果已装进自备袋');closePanel()},'160 ₽ · 5 分钟')
  line('d2_yes_bag',()=>{if(s.money<175)return popup('卢布不够','需要 175 ₽');d.apples=true;d.bagPaid=true;log('超市买苹果 + 塑料袋',5,175);itemToast('apples','苹果已装进塑料袋');closePanel()},'175 ₽ · 5 分钟')
  btn('先不买',closePanel)
  return
 }

 // --- Market (scene 3) ---
 if(k==='fruit_stall'){
  const open=()=>{
   show('Фрукты · 红白篷水果摊','摊主大妈搓着戴手套的双手，木箱里红苹果和橘子码得像小山。点右侧「译」可先查词。')
   if(!d.apples){
    shopItem('d2_apples',140,()=>{
     show('水果摊 · 140 ₽','大妈报了 <b>140 ₽</b>。你可以直接买，或者试着用俄语和她聊聊价钱。');say('d2_price')
     line('d2_cheap',()=>{if(s.money<110)return popup('卢布不够','需要 110 ₽');d.apples=true;d.discount=true;log('市场砍价买苹果',6,110);show('大妈笑了','“会说俄语打折！110 卢布拿走吧！”',null,false,traveler()+'-happy');btn('继续逛早市',closePanel,'',true)},'试着开口谈价 · 6 分钟')
     btn('直接按 140 ₽ 买',()=>{if(s.money<140)return popup('卢布不够','需要 140 ₽');d.apples=true;log('市场买苹果',4,140);itemToast('apples','买到新鲜红苹果');closePanel()},'140 ₽ · 4 分钟')
     btn('再看看',open)
    },false,'可谈价')
   }else{
    shopItem('d2_apples',140,null,true)
   }
   shopExtra('d2_orange',160,open)
   btn('离开水果摊',closePanel,'',true)
  }
  return open()
 }
 if(k==='spice_stall'){
  const open=()=>{
   const clue=d.sharedTrip?'奥列格比画着撒盐的动作。“别拿错袋子。”':'花布上摆着两包白色调料，纸签上只印着俄文。'
   show('Специи · 拱门调味摊',bothSeasonings()?'两包都在购物袋里，点另一包可以免费换用。':clue,null,false,d.sharedTrip?'oleg-smile':'')
   seasoningShelf(45,65,open)
   shopExtra('d2_pepper',70,open)
   btn('离开调味摊',closePanel,'',true)
  }
  return open()
 }
 if(k==='dairy_stall'){
  const open=()=>{
   show('Молочное · 蓝白篷奶制品摊','摊主从冷柜里拿出奶制品。和楼下超市比比价签？')
   shopItem('d2_milk',90,()=>{if(s.money<90)return popup('卢布不够','需要 90 ₽');d.milk=true;log('早市买了 Молоко',4,90);itemToast('milk','早市鲜奶已入袋（90 ₽）');open()},d.milk)
   shopExtra('d2_smetana',110,open)
   shopExtra('d2_tvorog',120,open)
   btn('离开奶制品摊',closePanel,'',true)
  }
  return open()
 }
 if(k==='samovar'){
  if(s.gift&&!d.jam){
   show('Самовар · 偶遇佐娅奶奶！','铜茶炊正咕嘟嘟冒着白气。戴红花头巾的老太太一眼认出了你：“昨晚多亏了你的车票，好孩子！”\n她从篮子里抱出一罐自家熬的草莓果酱塞到你怀里。',null,false,'zoya-smile')
   say('d2_jam')
   btn(item('jam')+'道谢并收下草莓酱',()=>{d.jam=true;log('在茶炊摊收到佐娅的草莓酱');itemToast('jam','获得佐娅的自制草莓酱');closePanel()},'放进购物袋',true)
   return
  }
  const open=()=>{
   show('Самовар · 铜茶炊热饮摊','黄铜茶炊滚着白气，阵阵红茶和椴树蜜的香气驱散了不少寒意。')
   shopItem('d2_hot_tea',60,()=>{if(s.money<60)return popup('卢布不够','需要 60 ₽');fx('warm',1600);log('在茶炊摊喝了杯热红茶',5,60,22);itemToast('tea','热茶下肚，浑身暖和 · 饱腹 +22');closePanel()},false,'暖身 饱腹+22')
   shopExtra('d2_med',200,open)
   btn('离开茶炊摊',closePanel,'',true)
  }
  return open()
 }

 // --- Metro (scene 0) ---
 if(k==='kassa'){
  if(d.troika){show('Метро · КАССА','你已经办好三套车交通卡（Тройка）了，以后坐地铁公交每程只要 57 ₽。');btn('收起',closePanel,'',true);return}
  show('Метро · Касса（地铁售票窗）','排在你前面的俄罗斯人刷卡进站只要 57 ₽。办张卡以后能省一大笔交通费！')
  line('d2_troika',()=>{
   if(s.money<350)return popup('卢布不够','办卡押金 150 ₽ + 首次充值 200 ₽，共需 350 ₽。')
   d.troika=true;log('办理三套车交通卡（含 200 ₽ 余额）',15,350)
   show('拿到蓝色的 Тройка！','窗口递出一张印着三匹骏马的蓝色卡片。你终于像个真正的莫斯科居民了！',null,false,traveler()+'-happy')
   propCard('items','troika','莫斯科三套车卡 · Тройка','卡内余额 200 ₽ · 以后坐地铁公交只需 57 ₽')
   btn(item('troika')+'收好卡片，继续探索',closePanel,'',true)
  },'350 ₽（含 200 车费）· 15 分钟')
  btn('先不办了',closePanel)
  return
 }
 if(k==='gates'){
  show('Метро · 地下宫殿闸机','抬头望去，金碧辉煌的拱顶垂下一整排复古大吊灯，人群匆匆刷卡穿过闸机。'+(d.troika?'\n口袋里的蓝色 Тройка 随时准备就绪，周一早高峰就能派上用场！':'\n没有交通卡的话单程要 150 ₽，左边 КАССА 窗口可以办卡。'))
  say('d2_luster')
  if(!s.full.d2_luster)btn('记住这个词（免费收录手记）',()=>{learnSign('d2_luster');closePanel()},'Люстра · 吊灯',true)
  else btn('继续走动',closePanel,'',true)
  return
 }
 if(k==='exit')return day2Hub()
}

function setDinnerTable(){
 const jam=$('d2Jam')
 if(!s.d2.jam||dinnerArt(s.d2)!=='dinner-perfect'){
  jam?.remove()
 }else if(!jam){
  const jar=document.createElement('img')
  jar.id='d2Jam'
  jar.alt='佐娅送的草莓酱'
  jar.src=asset('items','jam-open')
  $('world').append(jar)
 }
}
function day2Dinner(){
 s.d2.place='dinner'
 s.min=Math.max(s.min,24*60+19*60-1367-15)
 enter(5);log('回到 42 室准备合租晚餐',15)
 let title='',story=''
 if(s.d2.sugar){
  title='《焦糖风味罗宋汤》'
  story='安娜舀了一勺刚出锅的罗宋汤，表情瞬间凝固，然后爆笑出声。她举起那包白色纸袋晃了晃：\n你把 <b>Сахар（糖）</b> 当成了 <b>Соль（盐）</b>！两人只好一边笑一边把甜罗宋汤当甜品喝了。'
  s.food=Math.min(100,s.food+25)
 }else if(s.d2.bread){
  title='《我们要开面包店吗？》'
  story='你把那条热腾腾的面包摆上桌。安娜默默拉开橱柜——里面整整齐齐躺着四条还没拆封的大列巴。\n她回头憋着笑问你：“Мы открываем пекарню?”（我们要开面包店吗？）'
  s.food=Math.min(100,s.food+40)
 }else if(s.d2.milk&&s.d2.salt&&s.d2.apples){
  title='《完美的莫斯科合租晚餐》'
  story='所有食材分毫不差！热气腾腾的罗宋汤配上刚煎好的俄式薄饼（Блины）'+(s.d2.jam?'，抹上<b>佐娅奶奶送的自制草莓酱</b>，香得连隔壁的小橘都在门外挠门！':'。')+'\n安娜靠在椅子上，第一次聊起她的梦想：攒够钱，在博物馆街拐角开一家自己的插画咖啡馆。'
  s.food=100
 }else{
  title='《冰箱里的凑合晚餐》'
  story='采购单没买齐，但安娜一点也没介意，翻出家里存的荞麦粥（Гречка）热了一锅，两人伴着窗外飘落的雪花吃了个暖和。'
  s.food=Math.min(100,s.food+30)
 }
 if(s.d2.extras?.length){
  const extras=s.d2.extras
  const detail=extras.includes('酸奶油')&&dinnerArt(s.d2)==='dinner-perfect'?'安娜给每碗汤添了一勺酸奶油，白色的旋涡慢慢染成粉红。':
   extras.includes('橘子')?'安娜掰开一只橘子，大的那半递给了你。':
   extras.includes('椴树蜂蜜')?'安娜把蜂蜜搅进热茶。“明早再来一杯？”':
   extras.includes('商店果酱')&&s.d2.jam?'安娜把两罐果酱并排放好，给佐娅送的那罐系了条红绳。':
   '安娜拉开橱柜。“明天的早饭也有着落了！”'
  story+='\n购物袋里还有 <b>'+extras.join('、')+'</b>。'+detail
 }
 if(s.invite&&!s.d2.marketVisited)story+='\n手机亮了。奥列格发来一张早市空凳子的照片。'
 if(bothSeasonings()&&s.d2.salt)story+='\n幸好换了那包调料。多出来的糖收进铁罐，明早配茶。'
 if(bothSeasonings()&&s.d2.sugar)story+='\n洗碗的时候，你摸到购物袋里那包没拆封的盐。安娜笑得差点拿不住盘子。'
 if(s.d2.jam&&(s.d2.sugar||s.d2.bread||dinnerArt(s.d2)==='porridge'))story+='\n佐娅那罐草莓酱留到明早，正好抹面包。'
 s.d2Title=title;s.d2Story=story;s.day2End=true;setBackdrop(5);hud();save()
 if(s.invite&&!s.d2.marketVisited)saveMarketLetter()
 showDinner()
}
// Replay only the illustration and story, never the meal rewards or clock change.
function showDinner(){
 const meal=dinnerArt(s.d2)
 setDinnerTable()
 show('第 02 天夜晚 · 合租晚餐',s.d2Story,null,true,s.d2.sugar?'':undefined)
 panel.classList.add('d2-meal')
 if(s.invite&&!s.d2.marketVisited)marketAttachment(showDinner)
 if(s.d2.sugar)say('d2_sweet')
 else if(s.d2.bread)say('d2_bakery')
 if(meal==='dinner-perfect')itemTray(['borscht','pancakes',s.d2.jam&&'jam'])
 const iconId=meal==='bakery'?'bread':meal==='porridge'?'tea':'borscht'
 btn(item(iconId)+'查看第 02 天生存报告',day2Ending,'',true)
}

function day2Ending(){
 const d=s.d2
 const full=dinnerArt(d)==='dinner-perfect'
 setDinnerTable()
 const memory=d.sugar?'安娜在糖罐上画了一只大大的笑脸。“明天去帮忙可别再拿错了。”':d.bread?'安娜把新面包塞进橱柜。“第五条。明早你挑一条，我来切。”':full?'安娜翻开速写本。博物馆街拐角，一家还没开张的小店已经画好了灯箱。':'安娜把最后一口热茶分给你。“明天要是不用做饭，咱们可以试着挣顿饭钱。”'
 const oleg=d.sharedTrip?'早上一起买菜的奥列格问你，能不能帮他看看一本全是中文的说明书。':d.marketReply?'奥列格又发来消息。“'+(!d.marketVisited?'茶先不急，':'')+'能不能帮我看看中文说明书？”':s.outcome===1||s.outcome===7?'隔壁又来敲门了。这次要翻译的是一本中文说明书。':'隔壁的邻居在住户群里问，有没有人能看懂中文说明书。'
 show('洗完碗以后',memory+'\n\n安娜的朋友明早缺人看咖啡馆。'+oleg,null,true,full?'anna-smile':'anna-laugh')
 if(s.d2Story)elem($('speaker'),'button','d2-replay','回看晚餐',showDinner)
 elem(panel,'div','receipt','<b>'+s.d2Title+'</b><br>今日余款 '+s.money+' ₽　·　'+(d.troika?'卡内余额 200 ₽':'没办交通卡')+(d.jam?'<br>佐娅的草莓酱'+(full?'配了薄饼':'已收好'):''))
 btn('进入第 03 天（星期日）',()=>weekNext(3),'第一份工作 · 暴雪停电',true)
 if(s.invite)btn('查看奥列格的消息',()=>marketChat(day2Ending),photoName(marketLetter().id))
 btn('重新体验第 02 天',()=>startDay2(true))
 btn('从第 01 夜完整重玩',W.restart)
 btn('翻看俄语手记',book)
}
