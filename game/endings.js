// First-night endings 5–7 are also the first three possible season finales.
const nightPrints=['night-01','night-02','night-03','night-04','01','02','03','night-08']
const editionKey=n=>String(n).padStart(2,'0')
const editionColors=['','#a13827','#236061','#8e4222','#344e83','#a42e31','#136358','#9e4220','#195a75','#306047','#983637','#5d3a75','#304b79']
const editionSections=['','机场纪事','夜班车','夜班日记','归途','冬日之约','街角小店','邻里来信','语言课堂','本周账本','合租生活','深夜现场','旅人手记']

function endingHeading(key,kicker,mark,hero=''){
 const speaker=$('speaker')
 panel.classList.add('epilogue')
 const art=elem(panel,'button','ending-image',assetTag('endings',key,'',photoName(key)),()=>openPhoto(key,[key],!s.w))
 art.dataset.print=key
 art.setAttribute('aria-label','放大插画 · '+photoName(key))
 const strap=elem(panel,'div','ending-strap','<span>'+kicker+'</span><i></i><b>'+mark+'</b>')
 speaker.before(art,strap)
 if(hero)speaker.prepend(Object.assign(new Image(),{src:asset('portraits',hero),alt:'',className:'ending-avatar'}))
 if(s.w){
  $('peek').textContent='放大插画'
  $('peek').classList.remove('has-unfound')
  W.onLeave(updatePeekBadge)
 }
}

function endingLibrary(night,reveal){
 const grid=elem(panel,'div','ending-library','')
 const available=[]
 const count=night?titles.length:seasonTitles.length-1
 for(let n=0;n<count;n++){
  const id=n+1,key=night?nightPrints[n]:editionKey(id)
  const got=night?historyEnds.includes(titles[n]):seasonEnds.includes(id)
  const title=night?titles[n]:seasonTitles[id]
  const details=night?END_HINTS[n]:seasonHints[id]
  const clue=night?END_CLUES[n]:seasonClues[id]
  const card=elem(grid,'button',got?'unlocked':'sealed','',()=>{
   popup((night?'首夜 ':'结局 ')+editionKey(id)+'　'+(got?title:'未解锁'),'')
   if(got){
    const shot=storyPhoto(key,{parent:pop,title})
    shot.classList.add('ending-unlocked')
    shot.onclick=()=>openPhoto(key,available,night)
   }
   para(got?'已达成　·　'+details:reveal?'达成条件　·　'+details:clue,pop)
   btn('收起',hidePop,'',true,pop)
  })
  if(got){
   available.push(key)
   card.dataset.print=key
   card.innerHTML=assetTag('endings',key,'')+'<span><em>'+editionKey(id)+'</em>'+title+'</span>'
  }else{
   card.innerHTML='<b>№ '+editionKey(id)+'</b><small>'+(reveal?details:'未解锁 · 查看线索')+'</small>'
  }
 }
}
