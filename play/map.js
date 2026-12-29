const $=id=>document.getElementById(id),ctx=$('field').getContext('2d')
const maps=[
{start:[178,503],name:'机场广场',points:{
hall:['候机厅',89,117,128,192,64,58],stop:['17 路末班车',275,119,258,191,80,75],store:['便利店',54,290,147,383,57,100],cab:['出租车',284,284,232,390,75,95],cat:['黄手套',66,407,112,450,55,36]},
walk:(x,y)=>y>151&&y<=556&&x>72&&x<287&&!(y<187&&(x<118||x>198))&&!(x<97&&y<242)&&!(y<179&&x>167&&x<190)&&!(x>190&&y>195&&y<271)&&!(x>264&&y>211)&&!(x<111&&y>=260&&y<419)&&!(x<139&&y>=320&&y<413)&&!(x>=240&&y>=290&&y<384)&&!(x>214&&x<246&&y>344&&y<372)&&!(x>244&&y>455)&&!(x<90&&y>460)&&!(x>243&&y>384&&y<408)},
{start:[175,469],name:'机场便利店',points:{anna:['安娜',115,120,175,270,65,92],fridge:['冷柜',300,93,231,227,46,132],plug:['充电',311,245,237,330,49,80],bread:['热面包',63,303,155,388,66,115],exit:['回广场',180,525,179,480,100,68]},walk:(x,y)=>x>135&&x<250&&y>=190&&y<=480&&(x>203||y>260)&&(x<224||y<368)},
{start:[172,495],name:'17 路夜班车',points:{map:['线路图',44,138,143,296,41,75],lady:['佐娅',280,196,197,353,54,137],bell:['下车铃',308,275,213,417,35,50]},walk:(x,y)=>y>270&&y<548&&Math.abs(x-176)<46+(y-270)*.21},
{start:[169,511],name:'博物馆街',points:{door:['17 号门铃',188,181,182,303,62,108],box:['蓝箱子',289,318,246,403,65,76],snow:['雪人',73,263,116,358,53,60]},walk:(x,y)=>y>301&&y<546&&x>60&&x<291&&!(y<345&&(x<120||x>245))&&!(y<404&&(x<108||x>256))}]
let x,y,dir='up',route=[],goal='',keys={},dist=0,marks=[],last=0
const near=(a,b)=>Math.hypot(a-x,b-y)
function enter(i,pos){
 s.scene=i;[x,y]=pos||maps[i].start;route=[];goal='';marks=[];dir='up';$('bg').src=arts[i];$('sky').style.backgroundImage='url('+arts[i]+')';refresh();save()
}
function refresh(){
 $('pins').replaceChildren()
 for(let [k,[title,px,py]] of Object.entries(maps[s.scene].points)){
 let b=document.createElement('button');b.id='go-'+k;b.textContent=({cat:s.mitten?'糖饼':null,stop:s.miss?'已错过':null,bread:s.bun?'面包架':null,plug:s.power?'已充电':null})[k]||title
 b.className='pin'+(k===target()?' main':'');b.style.left=px/3.6+'%';b.style.top=py/6.4+'%';b.onclick=e=>{e.stopPropagation();go(k)};$('pins').appendChild(b)
 }
 hud()
}
function go(k,tx,ty){
 if(!$('cover').hidden||s.end)return
 let m=maps[s.scene];if(k){tx=m.points[k][3];ty=m.points[k][4]}
 // Search reachable cells, choosing the closest legal destination.
 let encode=(a,b)=>Math.round(b/4)*1000+Math.round(a/4),decode=n=>[n%1000*4,Math.floor(n/1000)*4]
 let q=[encode(x,y)],prev=new Map([[q[0],null]]),best=q[0],delta=Infinity
 for(let i=0;i<q.length;i++){
 let n=q[i],[a,b]=decode(n),d=Math.hypot(tx-a,ty-b)
 if(d<delta){best=n;delta=d}if(d<2)break
 for(let j of [-1000,1,-1,1000,-1001,-999,1001,999]){
 let t=n+j;if(!prev.has(t)&&m.walk(...decode(t))){q.push(t);prev.set(t,n)}
 }}
 route=[];for(let t=best;t!=null;t=prev.get(t))route.push(decode(t))
 goal=k;hint(k?'走向'+m.points[k][0]+'…':'')
}
$('world').onclick=e=>{
 let r=$('world').getBoundingClientRect(),a=(e.clientX-r.left)*360/r.width,b=(e.clientY-r.top)*640/r.height
 let obj=Object.entries(maps[s.scene].points).filter(([k,[t,u,v,i,j,w,h]])=>Math.abs(a-u)<w&&b>=v&&b<v+h).sort((p,q)=>q[1][2]-p[1][2])
 go(obj[0]?.[0]||'',a,b)
}
let arrows={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]}
window.onkeydown=e=>{
 if(e.key==='Escape')return closePanel()
 if(!$('cover').hidden&&$('board')&&(/^[0-9]$/.test(e.key)||['Enter','Backspace'].includes(e.key))){
 e.preventDefault();let k=e.key==='Enter'?'呼叫':e.key==='Backspace'?'清除':e.key;[...$('board').querySelectorAll('button')].find(b=>b.textContent===k).click();return}
 if(!$('cover').hidden||s.end)return
 let lk=e.key.toLowerCase()
 if(arrows[lk]){e.preventDefault();keys[lk]=1;goal='';route=[]}
 if(e.code==='Space'||lk==='e'){e.preventDefault();if(e.repeat)return
 let [k,p]=Object.entries(maps[s.scene].points).sort((a,b)=>near(a[1][3],a[1][4])-near(b[1][3],b[1][4]))[0]
 if(near(p[3],p[4])<55)go(k);else hint('再靠近一点，或直接点击标记')}
}
window.onkeyup=e=>delete keys[e.key.toLowerCase()];window.onblur=()=>keys={}
function move(dt){
 let left=dt*146,ox=x,oy=y
 if(route.length){
 while(route.length&&left>0){let [a,b]=route.at(-1),d=near(a,b)
 if(d<=left){x=a;y=b;left-=d;route.pop()}else{x+=(a-x)*left/d;y+=(b-y)*left/d;left=0}}
 }else{
 let a=0,b=0;for(let k in keys){a+=arrows[k][0];b+=arrows[k][1]}
 let f=left/Math.max(1,Math.hypot(a,b)),ok=maps[s.scene].walk
 if(ok(x+a*f,y))x+=a*f;if(ok(x,y+b*f))y+=b*f
 }
 let dx=x-ox,dy=y-oy,d=Math.hypot(dx,dy)
 if(d>.01){
 dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'
 if(Math.floor((dist+d)/15)>Math.floor(dist/15)){marks.push([x+(marks.length%2?4:-4),y,performance.now()]);step()}
 dist+=d
 }
 if(!route.length&&goal){let k=goal;goal='';dir=['cab','plug','fridge','box','lady','bell','stop'].includes(k)?'right':['store','cat','snow','bread','map'].includes(k)?'left':k==='exit'?'down':'up';interact(k)}
 return d>.01
}
function hero(t,moving){
 let c=ctx,side=dir==='left'||dir==='right',back=dir==='up',phase=moving?Math.sin(dist/5):0,bob=moving?Math.round(Math.abs(phase)*2):Math.round(Math.sin(t/480)*.6)
 c.save();c.translate(Math.round(x),Math.round(y));let scale=(s.scene===0?.72+y/1300:1.04);c.scale((dir==='left'?-1:1)*scale,scale)
 function r(a,b,w,h,color){c.fillStyle=color;c.fillRect(a,b,w,h)}
 const ink='#20162d',wine='#7b1831',red='#cf2839',hot='#ff6553',cream='#ffe9c1',shade='#bb8c85',tan='#c87637',hair='#482332'
 function box(a,b,w,h,base,light,edge=ink){r(a+1,b,w-2,h,edge);r(a,b+1,w,h-2,edge);r(a+1,b+1,w-2,h-2,base);r(a+2,b+1,w-4,2,light);r(a+1,b+3,2,h-5,light)}
 c.fillStyle='#2e164661';c.beginPath();c.ellipse(4,0,23,4,0,0,7);c.fill()
 c.save();c.translate(side?-27:13,-1);r(2,-27,2,12,ink);r(9,-27,2,12,ink);r(2,-28,9,2,ink)
 r(1,-3,3,4,ink);r(10,-3,3,4,ink);box(0,-19,14,18,'#276384','#85e4e0');for(let j=4;j<13;j+=3)r(j,-16,1,12,'#50aabb');r(10,-18,3,3,cream);c.restore()
 for(let i of [-1,1]){let u=-4+i*(side?Math.round(phase*5):4),v=Math.round(Math.max(0,i*phase)*4);box(u,-22-v,8,19,'#352a50','#514369');box(u,-9-v,side?10:8,9,'#633138','#af6642');r(u+1,-9-v,6,2,shade)}
 c.translate(0,-bob)
 box(-11,-39,22,21,shade,cream);for(let j=-37;j<-19;j+=5)r(-9,j,17,4,cream)
 for(let i of [-1,1]){let u=i*10-3+Math.round(phase*i*2);box(u,-37,7,14,shade,cream);box(u,-26,7,6,wine,red)}
 let wave=Math.round(Math.sin(t/180)*1.4)
 for(let i=0;i<22;i++){let v=-44+Math.round(i*.43+Math.sin(i/5)*wave);r(-7-i,v,2,6,wine);r(-7-i,v,2,3,i%8===0?hot:red)}
 box(-11,-57,22,18,hair,'#733638');r(-12,-49,3,10,ink);r(-10,-44,19,6,hair);if(back){for(let i of [-9,-6,4,7])r(i,-50,1,6,'#6c3842')}
 if(!back){let u=side?-2:-8;box(u,-53,side?14:17,13,'#f5aa78','#ffdaa0',hair);for(let i of side?[8]:[-4,4]){r(i,-48,2,3,ink);r(i-1,-45,3,1,'#ee7864')}r(u,-52,4,4,hair)}
 box(-12,-44,24,7,wine,red);r(-9,-39,15,2,wine);r(-7,-43,10,2,hot)
 if(back||side){let u=side?-14:-8;box(u,-36,16,15,'#94422a',tan);box(u,-36,16,8,tan,'#f7a454');for(let j of [3,11]){r(u+j,-31,2,7,hair);r(u+j,-30,2,2,cream)}}
 box(-10,-65,20,12,wine,red);r(-8,-66,16,4,wine);r(-7,-65,13,5,red);r(-6,-64,6,2,hot)
 box(-12,-58,24,7,wine,red);for(let i=-9;i<10;i+=4)r(i,-57,2,4,'#ec4950')
 box(-4,-71,8,8,red,hot);r(-2,-70,3,2,cream);c.restore()
}
let snow=Array.from({length:100},()=>[Math.random()*360,Math.random()*640,Math.random()+.3])
function frame(t){
 let dt=Math.min(.04,(t-last)/1000);last=t
 let moving=$('cover').hidden&&!s.end&&move(dt)
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,360,640)
 marks=marks.filter(m=>t-m[2]<3000)
 if(s.scene===0||s.scene===3)for(let [u,v,f] of marks){ctx.fillStyle='rgba(47,31,85,'+(.4*(1-(t-f)/3000))+')';ctx.fillRect(u,v,3,5)}
 if(route.length){ctx.lineWidth=1.8;ctx.strokeStyle='#fff5bc';ctx.beginPath();ctx.ellipse(...route[0],10,5,0,0,Math.PI*2);ctx.stroke()}
 hero(t,moving)
 if(s.scene===0||s.scene===3){for(let [a,b,f] of snow){ctx.fillStyle='rgba(255,255,255,'+f*.62+')';ctx.fillRect((a+t*f*.009)%360,(b+t*f*.036)%640,f*1.7,f*1.7)}}
 requestAnimationFrame(frame)
}
