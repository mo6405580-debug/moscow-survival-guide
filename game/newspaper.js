// One raster for the in-game proof, expanded reader and downloaded edition.
const printEdition=(()=>{
  let pack
  function ready(){
    if(typeof reportArt!=='undefined'||location.protocol!=='file:')return Promise.resolve()
    if(!pack)pack=new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='report-art.js'
      script.onload=()=>typeof reportArt==='undefined'?reject(Error('Empty print bundle')):resolve()
      script.onerror=()=>reject(Error('Missing print bundle'))
      document.head.append(script)
    }).catch(error=>{pack=null;throw error})
    return pack
  }
  async function read(type,key){
    const image=new Image()
    const src=W.exportArt(type,key)||asset(type,key)
    if(!src||location.protocol==='file:'&&!src.startsWith('data:'))throw Error('Missing art '+key)
    image.src=src
    await image.decode()
    return image
  }

  function typeset(sheet,{id,lead,note,journal},cover,hero,guest){
    const c=sheet.getContext('2d'), ink='#1e2c39',paper='#fbefd6',accent=editionColors[id]
    const sans='"PingFang SC","Microsoft Yahei",sans-serif'
    const serif='"Songti SC","STSong","SimSun",serif'
    const face='Georgia,"Times New Roman",'+serif
    const day=s.day||1, score=W.f().examScore
    function box(x,y,w,h,color=ink){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function set(size,weight,family){c.font=weight+' '+size+'px '+family}
    function label(value,x,y,size,color=ink,width=976,align='center',family=sans,weight=700){
      set(size,weight,family)
      while(size>12&&c.measureText(value).width>width)set(--size,weight,family)
      c.fillStyle=color;c.textAlign=align
      c.fillText(value,x,y)
    }
    // Try a single line, then choose a balanced two-line break at a sentence
    // or clause boundary. Never drop a character to make a paragraph fit.
    function paragraph(text,x,centerY,width,size,centered=false){
      const parts=text.match(/[a-zA-Zа-яА-ЯёЁ\d]+(?:,\d{3})*|./gu)
      const measure=str=>c.measureText(str).width
      let lines
      for(;size>0;size--){
        set(size,500,sans)
        if(measure(text)<=width){lines=[text];break}
        let best=Infinity
        for(let i=1;i<parts.length;i++){
          const a=parts.slice(0,i).join('').trim(), b=parts.slice(i).join('').trim()
          if(!a||!b||/^[，。、？！…）”]/.test(b)||/[“（]$/.test(a))continue
          const wa=measure(a),wb=measure(b)
          if(wa>width||wb>width)continue
          const penalty=/[。？！]$/.test(a)?0:/[，、]$/.test(a)?2:9
          const score=Math.abs(wa-wb)/size+penalty
          if(score<best){best=score;lines=[a,b]}
        }
        if(lines)break
      }
      if(!lines)throw Error('Cannot fit newspaper text')
      c.fillStyle=ink;c.textAlign=centered?'center':'left'
      lines.forEach((l,i)=>c.fillText(l,x,Math.round(centerY+size*(.35+(i-(lines.length-1)/2)*1.38))))
    }
    box(0,0,1080,1620,paper)
    let seed=42
    const next=()=> (seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<33000;i++)box(next()*1080,next()*1620,1+next()*2,1+next()*2,'#86562a0b')

    box(52,36,976,6)
    label('МОСКВА   /   ЗИМА',52,81,29,ink,340,'left',face)
    label('第一季   ✦   冬日特刊',540,81,28,accent,320)
    label('第 '+editionKey(day)+' 天   ·   '+chapters[day][0],1028,81,28,ink,320,'right')
    box(52,96,976,2)
    label('莫斯科生存周报',52,197,102,ink,751,'left',serif,900)
    box(818,110,210,97,accent)
    label('№ '+editionKey(id),923,176,58,paper,184,'center',face,900)
    box(52,218,976,5)
    // All twelve illustrations were drawn at 2:1. No crop or overprint.
    c.imageSmoothingQuality='high'
    c.drawImage(cover,52,232,976,488)
    box(52,729,976,2)
    const section=editionSections[id]
    box(52,774,338,2,accent);box(690,774,338,2,accent)
    label('◆   '+section+'   ◆',540,784,30,accent,275)
    label(W.titles[id],540,876,86,ink,966,'center',serif,900)
    paragraph(lead,540,948,966,35,true)
    box(52,1013,976,6);box(52,1025,976,2)
    const stats=[['存活天数',day+' 天'],['剩余卢布',s.money.toLocaleString('zh-CN')+' ₽'],['解锁俄语',W.words()+' 词'],['成就徽章',achUnlocked.length+' 枚']]
    stats.forEach(([name,value],i)=>{
      const x=174+i*244
      if(i)box(x-122,1046,2,98)
      label(name,x,1079,30,ink,216)
      label(value,x,1138,48,accent,218,'center',face)
    })
    box(52,1164,976,3)
    function letter(pic,y,heading,message,caption=''){
      box(52,y,132,132,ink)
      c.drawImage(pic,56,y+4,124,124)
      label(heading,209,y+33,34,accent,330,'left')
      if(caption)label(caption,1028,y+32,28,ink,472,'right',sans,500)
      paragraph(message,209,y+92,819,33)
    }
    const result=id<5?'旅途速写   /   '+chapters[day][1]:score==null?'晚餐   /   和安娜一起掌勺':'俄语实战   /   独立答对 '+score+' 题，共 3 题'
    letter(hero,1186,...journal,result)
    box(52,1338,976,2,'#746955')
    letter(guest,1360,note[0]+'留言',note[2])
    box(52,1515,976,2);box(52,1523,976,6)
    label('莫斯科   ·   冬日篇',52,1577,30,accent,344,'left',serif)
    label('第二季《莫斯科之春》敬请期待',1028,1577,28,ink,580,'right')
  }

  function saveLink(parent,img,id){
    const link=elem(parent,'a','d7-save','保存周报 PNG ↓')
    link.download='莫斯科生存周报-'+editionKey(id)+'-'+W.titles[id]+'.png'
    link.href=img.src
  }
  function reader(img,id){
    const dialog=elem(document.body,'dialog','d7-enlarged','')
    dialog.setAttribute('aria-label',img.alt)
    const frame=elem(dialog,'div','d7-print','')
    const view=elem(frame,'div','d7-view','')
    view.tabIndex=0
    view.append(img.cloneNode())
    const controls=elem(frame,'div','d7-row','')
    const back=elem(controls,'button','','返回',()=>dialog.close())
    const zoom=elem(controls,'button','','看原图',()=>{
      const large=frame.classList.toggle('zoom')
      zoom.textContent=large?'看整页':'看原图'
      zoom.setAttribute('aria-pressed',String(large))
      view.scrollTo(0,0)
    })
    zoom.setAttribute('aria-pressed','false')
    saveLink(controls,img,id)
    elem(frame,'small','','手机上也可以长按图片保存到相册')
    back.autofocus=true
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
    dialog.onkeydown=e=>e.stopPropagation()
    dialog.onclose=()=>dialog.remove()
    dialog.showModal()
    return dialog
  }

  return function printEdition(content){
    const {id,note,heroId}=content
    const block=elem(panel,'div','d7-paper','')
    block.setAttribute('aria-live','polite')
    let closed=false,dialog
    W.onLeave(()=>{closed=true;dialog?.remove()})
    async function render(){
      block.textContent='正在排印第 '+editionKey(id)+' 期周报…'
      try{
        await ready()
        if(closed)return
        const [cover,hero,guest]=await Promise.all([read('endings',editionKey(id)),read('portraits',heroId),read('portraits',note[1])])
        if(closed)return
        if(cover.naturalWidth!==1200||cover.naturalHeight!==600)throw Error('Unexpected front page size')
        const sheet=document.createElement('canvas')
        sheet.width=1080;sheet.height=1620
        typeset(sheet,content,cover,hero,guest)
        const img=new Image()
        img.alt='莫斯科生存周报 · '+W.titles[id]+' · '+note[0]+'留言'
        img.src=sheet.toDataURL('image/png')
        await img.decode()
        if(closed||!block.isConnected)return
        block.replaceChildren()
        const open=()=>{dialog=reader(img,id)}
        const thumb=elem(block,'button','d7-thumb','',open)
        thumb.setAttribute('aria-label','放大周报')
        thumb.append(img)
        const info=elem(block,'div','d7-info','<b>莫斯科生存周报</b>')
        elem(info,'small','',W.words()+' 词　·　'+s.money.toLocaleString('zh-CN')+' ₽　·　'+achUnlocked.length+' 枚徽章')
        saveLink(info,img,id)
        elem(info,'button','d7-read','放大阅读',open)
      }catch(error){
        if(closed)return
        console.error('Report rendering failed',error)
        block.textContent='这期周报没印好。'
        elem(block,'button','d7-read','重新排印',render)
      }
    }
    render()
  }
})()
