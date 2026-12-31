// Photos belong to a particular run. Only IDs and acquisition metadata enter a save.
function photoGroup(id){
  return ['endings','moments','scenes','items','portraits','sprites'].find(k=>Object.hasOwn(MoscowArt[k],id))
}
function photoName(id){return MoscowArt[photoGroup(id)]?.[id]||id}
function addPhoto(id,friend='',day=s.day||1){
  if(!photoGroup(id))return
  s.memories??=[]
  s.memoryInfo??={}
  if(s.memories.includes(id))return
  s.memories.push(id)
  s.memoryInfo[id]={day,friend}
  return true
}
function rememberPhoto(id,friend=''){
  if(addPhoto(id,friend))save()
}

// Pre-album saves already record completed actions. Read only this run, never
// the permanent ending collection, and never invoke an action or pay a reward.
function restoreEarlierPhotos(){
  if(Array.isArray(s.memories))return
  s.memories=[]
  s.memoryInfo={}
  for(const k of s.chat||[])if(chatAttachments[k])addPhoto(chatAttachments[k],k==='catinbox'?'oleg':'anna',1)
  if(s.sentBox)addPhoto('box-cat','oleg',1)
  const d=s.d2
  if(d&&s.invite){
    if(d.marketVisited&&typeof d.sharedTrip==='boolean')addPhoto(d.sharedTrip?'meet-oleg':'market-photo','oleg',2)
    else if(!d.marketVisited&&s.day2End)addPhoto('empty-bench','oleg',2)
  }
  if(!s.w)return
  const f=s.w.flags,day=s.day||1,node=s.w.node
  if(f.teaGuest){
    f.teaTraveler??=traveler()
    if(f.d3Job==='feeder')addPhoto('feeder-box','cat',3)
    if(f.d3Job==='cafe')addPhoto('cafe-cake','',3)
    const scene={anna:'tea-anna',oleg:'kitten-cup',cat:'tea-cat'}[f.teaGuest]
    if(scene)addPhoto(scene,f.teaGuest,3)
    if(day>3||node==='3.close')addPhoto('sketch-'+(f.teaTraveler||traveler()),'anna',3)
  }
  if(f.stall){
    addPhoto('postcard-cat','anna',4)
    addPhoto('postcard-signed','anna',4)
  }
  if(W.has('camera')&&!f.sold4)for(const id of f.photos||[])addPhoto('film-'+id,'',4)
  if(W.has('scarf'))addPhoto('scarf-finish','zoya',4)
  if(day>4||node==='4.night')addPhoto(f.bread4?'chopstick-bread':'chopstick-pea','anna',4)
  if(W.has('medicine')){
    addPhoto('bedside-lemon','anna',5)
    addPhoto('pharmacy-'+(f.paidBy5||'paid'),f.helper5,5)
    if(day>5||['5.heat','5.cat','5.night'].includes(node)){
      addPhoto('bedside-soup','oleg',5)
      addPhoto(f.sharedSoup5?'heat-shared':'heat-solo','ivan',5)
    }
    if(day>5||['5.cat','5.night'].includes(node))addPhoto(W.has('scarf')?'kitten-scarf':'kitten-quilt','cat',5)
  }
  if(W.has('ticket'))addPhoto('ticket-back','cat',6)
  if(f.stallSuccess)addPhoto('stall-sold','anna',6)
  if(f.interpreted)addPhoto('expo-photo','',6)
  if(f.visited)addPhoto('book41','zoya',6)
  if(f.choice)addPhoto('hill-'+(f.choice==='love'&&W.bond('anna')<5?'shy':f.choice),'anna',6)
  if(day===7&&['7.supper','7.replay','7.choose','7.report'].includes(node))addPhoto(f.bread4?'chop-bread':'chop-pea','anna',7)
}
function collectedPictures(){
  return (s.memories||[]).filter(id=>photoGroup(id))
}

// Native modal keeps an underlying conversation, shop, or friend note intact.
const photoReader=document.createElement('dialog')
photoReader.className='photo-reader'
photoReader.setAttribute('aria-label','查看照片')
document.body.append(photoReader)
photoReader.addEventListener('keydown',e=>e.stopPropagation())
photoReader.addEventListener('click',e=>{if(e.target===photoReader)photoReader.close()})
function openPhoto(id,sequence=[id],night=false){
  if(s.w?.flags.examActive)return examLock()
  const kind=photoGroup(id)
  if(!kind)return
  if(!Array.isArray(sequence)||!sequence.includes(id))sequence=[id]
  const n=sequence.indexOf(id)
  photoReader.replaceChildren()
  const frame=elem(photoReader,'div','photo-frame','')
  const head=elem(frame,'div','photo-heading','')
  const meta=s.memoryInfo?.[id]
  elem(head,'span','',kind==='endings'?(night?'第一夜　/　结局 '+editionKey(nightPrints.indexOf(id)+1):id==='editor'?'莫斯科　/　冬日篇':'冬日篇　/　结局 '+id):meta?'第 '+String(meta.day).padStart(2,'0')+' 天　·　'+(meta.friend&&friends[meta.friend]?friends[meta.friend][0]:'我的手记'):'莫斯科　/　冬日篇')
  const close=elem(head,'button','',icon('close'),()=>photoReader.close())
  close.setAttribute('aria-label','关闭照片')
  const img=elem(frame,'img','photo-full','')
  img.src=asset(kind,id);img.alt=photoName(id)
  const footer=elem(frame,'div','photo-description','')
  const nav=step=>openPhoto(sequence[(n+step+sequence.length)%sequence.length],sequence,night)
  if(sequence.length>1)elem(footer,'button','','‹',()=>nav(-1)).setAttribute('aria-label','上一张')
  elem(footer,'div','',(night?titles[nightPrints.indexOf(id)]:photoName(id))+(sequence.length>1?'<small>'+String(n+1).padStart(2,'0')+' / '+sequence.length+'</small>':''))
  if(sequence.length>1)elem(footer,'button','','›',()=>nav(1)).setAttribute('aria-label','下一张')
  photoReader.onkeydown=e=>{
    if(sequence.length>1&&['ArrowLeft','ArrowRight'].includes(e.key))nav(e.key==='ArrowLeft'?-1:1)
  }
  if(!photoReader.open)photoReader.showModal()
  close.focus({preventScroll:true})
}
function storyPhoto(id,{parent=panel,title=photoName(id),caption='',collect=false,friend='',stage=false}={}){
  if(collect)rememberPhoto(id,friend)
  const host=stage?$('cover'):parent
  if(stage)host.querySelector('.moment-stage')?.remove()
  const b=elem(host,'button','story-photo'+(stage?' moment-stage':''),assetTag(photoGroup(id),id,'',title),()=>openPhoto(id))
  b.dataset.photo=id
  b.setAttribute('aria-label','放大查看 · '+title)
  if(caption)elem(b,'span','moment-caption',caption)
  if(stage){
    // Dialog text and actions are appended after this shot. Two equally tall
    // panels can replace each other without notifying ResizeObserver.
    requestAnimationFrame(measureStoryPhoto)
    if(!weekLeaving.includes(clearStagePhoto))W.onLeave(clearStagePhoto)
  }
  return b
}
function clearStagePhoto(){$('cover').querySelector('.moment-stage')?.remove()}
function measureStoryPhoto(){
  const b=$('cover').querySelector('.moment-stage')
  if(!b||$('cover').hidden)return
  const top=Math.max($('dayTools').getBoundingClientRect().bottom,$('stage').querySelector('header').getBoundingClientRect().bottom)
  const room=panel.getBoundingClientRect().top-top-($('moreActions').hidden?20:43)
  b.style.top=Math.round(top+8-$('cover').getBoundingClientRect().top)+'px'
  b.style.height=Math.max(40,Math.floor(room))+'px'
}
const storyLayout=new ResizeObserver(measureStoryPhoto)
for(const el of [panel,$('stage'),$('dayTools'),$('moreActions')])storyLayout.observe(el)

function photoAlbum(parent,ids=collectedPictures(),friend=''){
  const entries=ids.filter(k=>!friend||s.memoryInfo?.[k]?.friend===friend).reverse()
  if(!entries.length){
    if(!friend)elem(parent,'p','photo-empty','还没有照片。故事里的照片、速写和纪念物会留在这里。')
    return
  }
  const list=elem(parent,'div','photo-album','')
  for(const id of entries){
    const b=elem(list,'button','',assetTag(photoGroup(id),id,'')+'<span>'+photoName(id)+'</span>',()=>openPhoto(id,entries))
    b.dataset.photo=id
  }
}

// Keep legacy [Russian, Chinese] entries readable. New ones retain the scene
// where the player first wrote them down. A correction does not award a word.
function recordNote(ru,zh){
  if(!s.entries.some(([r,z])=>r===ru&&z===zh))s.entries.push([ru,zh,$('bg').dataset.scene])
}
function rememberMistake({ru,zh}){
  s.corrections??=[]
  if(!s.corrections.some(([r])=>r===ru))s.corrections.push([ru,zh,$('bg').dataset.scene])
  save()
}
function noteIndex(){
  const filters=elem(panel,'div','note-filters','')
  const select=elem(filters,'select','','')
  select.setAttribute('aria-label','按地点筛选笔记')
  const wrong=s.corrections||[]
  const reset=elem(filters,'button','','错题 · '+wrong.length,()=>{select.value='miss';render()})
  const options=[['all','全部地点'],['miss','错题回顾'],...[...new Set(s.entries.map(row=>row[2]).filter(Boolean))].map(k=>[k,MoscowArt.scenes[k]])]
  for(const [id,label] of options)select.add(new Option(label,id))
  const list=elem(panel,'div','note-list','')
  function render(){
    list.replaceChildren()
    const id=select.value
    reset.setAttribute('aria-pressed',String(id==='miss'))
    const notes=id==='miss'?wrong:s.entries.filter(row=>id==='all'||row[2]===id)
    if(!notes.length)elem(list,'div','alpha-tip',id==='miss'?'暂时没有错题。听单、练习和实战中出过错的句子会收在这里。':'手记还是空白的。点俄语招牌、短信或对话查词就能记下来。')
    for(const [r,z,place] of [...notes].reverse()){
      const row=elem(list,'div','note-card','')
      const context=id==='miss'&&place?'<small>'+MoscowArt.scenes[place]+' · 订正</small>':''
      elem(row,'div','note-card-text',context+'<b lang="ru">'+r+'</b><small>'+z+'</small>')
      const acts=elem(row,'div','note-card-acts','')
      elem(acts,'button','',icon('play'),()=>speakRu(r,.95)).setAttribute('aria-label','原速朗读 '+r)
      elem(acts,'button','','0.7×',()=>speakRu(r,.68)).setAttribute('aria-label','慢速朗读 '+r)
    }
  }
  select.onchange=render
  render()
}
