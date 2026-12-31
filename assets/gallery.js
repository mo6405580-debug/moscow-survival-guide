'use strict'
const $ = selector => document.querySelector(selector)
const pad = i => String(i).padStart(2, '0')
const viewer = $('#viewer')
const player = $('#player')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const chapters = {
  scenes: ['城市风景','camera'],
  moments: ['支线片刻','postcard'],
  endings: ['结局画册','list'],
  portraits: ['人物表情','postcard'],
  sprites: ['角色动作','scarf'],
  items: ['物品徽章','key'],
  audio: ['城市之声','ticket']
}
const albums = {items: '随身物品', badges: '成就徽章'}
const trackArt = {snow:'courtyard', metro:'metro', home:'kitchen'}
const levels = $('.levels').outerHTML
let activePage, entries, selected, playing, gesture

$('#winter').src = artFile('scenes','courtyard')
$('#girl').src = artFile('sprites','female-idle')
$('#boy').src = artFile('sprites','male-idle')
$('.kitten').style.backgroundImage = 'url(' + artFile('sprites','cat') + ')'
if (!reduce.matches) {
  for (let i = 0; i < 56; i++) {
    const flake = document.createElement('i')
    const size = 1 + i%3
    flake.style.cssText = 'width:'+size+'px;height:'+size+'px;left:'+Math.random()*104+'%;animation-duration:'+(8+i%8)+'s;animation-delay:'+(-Math.random()*14)+'s'
    $('.snow').append(flake)
  }
}

const groups = type => type === 'items' ? Object.keys(albums) : [type]
for (const [type,[title,icon]] of Object.entries(chapters)) {
  const count = groups(type).reduce((sum,key) => sum+Object.keys(MoscowArt[key]).length,0)
  const tab = document.createElement('a')
  tab.href = '#'+type
  tab.innerHTML = '<img src="'+artFile('items',icon)+'" alt="">'+title+'<span>'+pad(count)+'</span>'
  tab.onclick = event => {
    event.preventDefault()
    history.replaceState(null,'','#'+type)
    showPage(type)
    window.scrollTo(0, $('header').offsetHeight)
  }
  $('#chapters').append(tab)
}

function art({type,id}) {
  if (type === 'sprites' && ['female','male','cat'].includes(id)) {
    const sprite = document.createElement('span')
    sprite.className = 'sprite '+id
    sprite.style.backgroundImage = 'url('+artFile(type,id)+')'
    sprite.dataset.direction = 0
    sprite.dataset.paused = String(reduce.matches)
    return sprite
  }
  const image = new Image()
  image.alt = ''
  image.src = type === 'audio' ? artFile('scenes',trackArt[id]) : artFile(type,id)
  return image
}

function showPage(page) {
  activePage = page
  for (const tab of $('#chapters').children) {
    if (tab.hash === '#'+page) tab.setAttribute('aria-current','page')
    else tab.removeAttribute('aria-current')
  }
  const gallery = $('#gallery')
  gallery.replaceChildren()
  entries = []
  for (const type of groups(page)) {
    const section = document.createElement('section')
    section.setAttribute('aria-label',albums[type] || chapters[type][0])
    if (albums[type]) section.innerHTML = '<h2>'+albums[type]+'</h2>'
    const grid = document.createElement('div')
    grid.className = 'grid '+type
    const prints = Object.entries(MoscowArt[type])
    if (type === 'endings') prints.sort(([a],[b]) => a.localeCompare(b))
    for (const [id,name] of prints) {
      const entry = {type,id,name}
      const index = entries.push(entry)-1
      const tile = document.createElement('button')
      tile.className = 'tile'
      tile.innerHTML = '<span class="print"></span><span class="caption"></span>'
      const print = tile.firstChild
      print.append(art(entry))
      if (type === 'scenes' || type === 'audio' || type === 'endings' && index<12)
        tile.lastChild.innerHTML = '<small class="index">'+pad(index+1)+'</small>'
      tile.lastChild.append(name)
      if (type === 'audio') {
        tile.classList.add('track')
        tile.dataset.track = id
        print.insertAdjacentHTML('beforeend','<span class="play"><span class="triangle"></span>'+levels+'</span>')
        tile.onclick = () => toggleSound(id)
      } else {
        tile.setAttribute('aria-haspopup','dialog')
        tile.onclick = () => { display(index); viewer.showModal() }
      }
      grid.append(tile)
    }
    section.append(grid)
    gallery.append(section)
  }
  updateAudio()
  drawFrames()
}

function updateAudio() {
  $('#sound').setAttribute('aria-pressed',Boolean(playing))
  $('#sound-label').textContent = playing ? '暂停环境音' : '听听雪夜'
  document.querySelectorAll('.track').forEach(tile => {
    const id = tile.dataset.track
    tile.setAttribute('aria-pressed',playing === id)
    tile.setAttribute('aria-label',(playing === id ? '暂停' : '播放')+MoscowArt.audio[id])
  })
}

async function toggleSound(id) {
  player.pause()
  $('#message').textContent = ''
  if (id && playing !== id) {
    playing = id
    player.src = artFile('audio',id)
    try { await player.play() }
    catch (error) {
      if (error.name === 'AbortError') return
      playing = null
      $('#message').textContent = '未能播放声音，请检查本地音频文件。'
    }
  } else playing = null
  updateAudio()
}
$('#sound').onclick = () => toggleSound(playing ? null : 'snow')

// One 3-column sheet per traveller. Left mirrors the right-facing row.
function drawFrames() {
  const tick = Math.floor(performance.now()/140)
  for (const sprite of document.querySelectorAll('.sprite')) {
    if (sprite.dataset.paused === 'true') continue
    const cat = sprite.classList.contains('cat')
    const dir = Number(sprite.dataset.direction)
    const row = dir === 3 ? 1 : dir
    const frame = cat && !dir ? (tick%24===0 ? 1 : tick%24===12 ? 2 : 0) : [0,1,0,2][tick%4]
    sprite.style.transform = dir===3 ? 'scaleX(-1)' : ''
    sprite.style.backgroundPosition = (frame*50)+'% '+(row*(cat?100:50))+'%'
  }
}
setInterval(() => { if (!document.hidden && activePage==='sprites') drawFrames() },140)

function display(index) {
  selected = (index+entries.length)%entries.length
  const entry = entries[selected]
  const object = art(entry)
  $('#artwork').className = entry.type
  $('#artwork').replaceChildren(object)
  $('#caption').textContent = entry.name
  $('#number').textContent = pad(selected+1)+' / '+pad(entries.length)
  $('#source').href = artFile(entry.type,entry.id)
  const motion = $('#motion')
  motion.replaceChildren()
  if (!object.classList.contains('sprite')) return
  const controls = entry.id==='cat' ? ['眨眼','奔跑'] : ['正面','向右','背面','向左']
  for (const [dir,label] of controls.entries()) {
    const option = document.createElement('button')
    option.textContent = label
    option.setAttribute('aria-pressed',dir===0)
    option.onclick = () => {
      motion.querySelector('[aria-pressed=true]').setAttribute('aria-pressed',false)
      option.setAttribute('aria-pressed',true)
      object.dataset.direction = dir
      const paused = object.dataset.paused
      object.dataset.paused = 'false'
      drawFrames()
      object.dataset.paused = paused
    }
    motion.append(option)
  }
  const pause = document.createElement('button')
  pause.textContent = reduce.matches ? '播放' : '暂停'
  pause.onclick = () => {
    const paused = object.dataset.paused === 'true'
    object.dataset.paused = String(!paused)
    pause.textContent = paused ? '暂停' : '播放'
  }
  motion.append(pause)
  drawFrames()
}
$('.next').onclick = () => display(selected+1)
$('.previous').onclick = () => display(selected-1)
$('.close').onclick = () => viewer.close()
viewer.onclick = event => { if (event.target.classList.contains('viewer-inner')) viewer.close() }
viewer.onkeydown = event => {
  if (event.key==='ArrowLeft') display(selected-1)
  if (event.key==='ArrowRight') display(selected+1)
}
viewer.ontouchstart = event => { gesture = event.touches.length===1 ? event.touches[0] : null }
viewer.ontouchend = event => {
  if (!gesture) return
  const touch = event.changedTouches[0]
  const dx = touch.clientX - gesture.clientX
  if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(touch.clientY-gesture.clientY)) display(selected+(dx>0 ? -1 : 1))
  gesture = null
}
const initial = location.hash.slice(1)
showPage(Object.hasOwn(chapters,initial) ? initial : 'scenes')
if (initial === activePage) window.scrollTo(0,$('header').offsetHeight)
