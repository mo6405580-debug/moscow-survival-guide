// Season 1 Soundscape Engine: 7-surface footsteps, suitcase roll, dynamic ambience details, 5 mood BGMs, and voice ducking.
;(() => {
  let ctx = null, noiseBuf = null, bgmGain = null, ambGain = null, sfxGain = null
  let currentScene = 'airport', currentMood = '', bgmTimer = null, detailTimer = null
  let chordStep = 0, stepCounter = 0, duckTimer = null
  let bgmMuted = false, sfxMuted = false

  try {
    const pref = JSON.parse(localStorage.getItem('m17.sound.pref') || '{}')
    if (pref.bgmMuted) bgmMuted = true
    if (pref.sfxMuted) sfxMuted = true
  } catch {}

  function savePref() {
    try { localStorage.setItem('m17.sound.pref', JSON.stringify({ bgmMuted, sfxMuted })) } catch {}
  }

  function ensure() {
    if (typeof muted !== 'undefined' && muted) return null
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext
      ctx = new AC()
      bgmGain = ctx.createGain(); bgmGain.gain.value = bgmMuted ? 0 : 0.16; bgmGain.connect(ctx.destination)
      ambGain = ctx.createGain(); ambGain.gain.value = sfxMuted ? 0 : 0.22; ambGain.connect(ctx.destination)
      sfxGain = ctx.createGain(); sfxGain.gain.value = sfxMuted ? 0 : 0.45; sfxGain.connect(ctx.destination)
      // Pre-build 2s pink-ish noise buffer for snow, slush, steam, wind
      const len = ctx.sampleRate * 2
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      let b0 = 0, b1 = 0, b2 = 0
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.997 * b0 + white * 0.029
        b1 = 0.985 * b1 + white * 0.032
        b2 = 0.950 * b2 + white * 0.048
        data[i] = (b0 + b1 + b2 + white * 0.18) * 0.65
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  }

  function surfaceOf(sceneId) {
    if (['airport', 'courtyard', 'sparrow', 'cellar'].includes(sceneId)) return 'snow_deep'
    if (['market', 'flea', 'stall'].includes(sceneId)) return 'snow_slush'
    if (['store', 'grocery', 'pharmacy', 'cafe', 'press'].includes(sceneId)) return 'tile_shop'
    if (sceneId === 'metro') return 'marble_echo'
    if (sceneId === 'hall') return 'concrete_hall'
    if (sceneId === 'bus') return 'bus_rubber'
    return 'wood_creak'
  }

  function moodOf(sceneId) {
    if (sceneId === 'jazz') return 'jazz'
    if (sceneId === 'sparrow' || sceneId === 'windowseat') return 'starry'
    if (['market', 'flea', 'stall', 'metro', 'cafe', 'press', 'grocery'].includes(sceneId)) return 'lively'
    if (['entry', 'kitchen', 'dinner', 'porridge', 'bakery', 'bedroom'].includes(sceneId)) return 'warm'
    return 'cold'
  }

  function playNoise(freq, q, dur, vol, dest, delay = 0, filterType = 'bandpass') {
    const c = ensure()
    if (!c || !noiseBuf) return
    const t = c.currentTime + delay
    const src = c.createBufferSource()
    src.buffer = noiseBuf
    const flt = c.createBiquadFilter()
    flt.type = filterType
    flt.frequency.setValueAtTime(freq, t)
    flt.Q.setValueAtTime(q, t)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.018, dur * 0.25))
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(flt); flt.connect(g); g.connect(dest || sfxGain)
    src.start(t, Math.random() * 1.2, dur + 0.02)
  }

  function playTone(freq, dur, vol, type = 'sine', dest = null, delay = 0, endFreq = null) {
    const c = ensure()
    if (!c) return
    const t = c.currentTime + delay
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.02, dur * 0.2))
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g); g.connect(dest || sfxGain)
    o.start(t); o.stop(t + dur + 0.02)
  }

  // 1. 7-surface footsteps + suitcase wheel + cold hunger weight
  function footstep() {
    if ((typeof muted !== 'undefined' && muted) || sfxMuted) return
    const c = ensure()
    if (!c) return
    stepCounter++
    const sceneId = document.getElementById('bg')?.dataset.scene || currentScene || 'airport'
    const surf = surfaceOf(sceneId)
    const coldSlow = typeof s !== 'undefined' && s.food <= 25
    const pitch = (0.92 + Math.random() * 0.16) * (coldSlow ? 0.88 : 1)
    const vol = coldSlow ? 0.22 : 0.18

    if (surf === 'snow_deep') {
      // Crisp double-crunch of winter boot in -20°C dry snow
      playNoise(1850 * pitch, 2.2, 0.075, vol * 1.15, sfxGain, 0)
      playNoise(2900 * pitch, 3.0, 0.065, vol * 0.85, sfxGain, 0.028)
      playTone(95 * pitch, 0.055, vol * 0.55, 'sine', sfxGain, 0, 52)
    } else if (surf === 'snow_slush') {
      playNoise(1200 * pitch, 1.4, 0.09, vol * 0.95, sfxGain, 0)
      playNoise(2200 * pitch, 2.0, 0.07, vol * 0.5, sfxGain, 0.02)
    } else if (surf === 'tile_shop') {
      playTone(320 * pitch, 0.032, vol * 0.55, 'triangle', sfxGain, 0, 140)
      playNoise(2600 * pitch, 4.0, 0.025, vol * 0.45, sfxGain, 0)
    } else if (surf === 'marble_echo') {
      playTone(380 * pitch, 0.035, vol * 0.55, 'triangle', sfxGain, 0, 170)
      playNoise(3100 * pitch, 4.5, 0.028, vol * 0.45, sfxGain, 0)
      // Hall echo
      playTone(350 * pitch, 0.04, vol * 0.2, 'triangle', sfxGain, 0.08, 160)
      playNoise(2400 * pitch, 3.0, 0.035, vol * 0.16, sfxGain, 0.085)
    } else if (surf === 'concrete_hall') {
      playTone(230 * pitch, 0.042, vol * 0.6, 'triangle', sfxGain, 0, 110)
      playNoise(1500 * pitch, 2.5, 0.03, vol * 0.35, sfxGain, 0)
      playTone(210 * pitch, 0.038, vol * 0.22, 'triangle', sfxGain, 0.06, 100)
    } else if (surf === 'bus_rubber') {
      playTone(115 * pitch, 0.06, vol * 0.65, 'sine', sfxGain, 0, 62)
      playNoise(580 * pitch, 1.5, 0.045, vol * 0.3, sfxGain, 0)
    } else {
      // wood_creak: warm wooden floorboard + occasional subtle creak
      playTone(145 * pitch, 0.055, vol * 0.65, 'sine', sfxGain, 0, 72)
      playNoise(900 * pitch, 2.0, 0.03, vol * 0.25, sfxGain, 0)
      if (stepCounter % 5 === 0) {
        playTone(420 * pitch, 0.09, vol * 0.16, 'sawtooth', sfxGain, 0.02, 310)
      }
    }

    // Suitcase rolling wheel subtle overlay during Night 1 before entering Room 42
    if (typeof s !== 'undefined' && !s.w && s.day !== 2 && s.scene < 5 && stepCounter % 2 === 0) {
      playNoise(680 * pitch, 2.8, 0.08, 0.065, sfxGain, 0.04)
    }
  }

  // 2. Dynamic scene detail sounds (airport chime, bus air brake, blackout wind gust, vinyl crackle)
  function scheduleDetail() {
    clearTimeout(detailTimer)
    detailTimer = setTimeout(() => {
      if (!document.hidden && !(typeof muted !== 'undefined' && muted) && !sfxMuted && ctx && ctx.state === 'running') {
        if (currentScene === 'airport') {
          // Distant Sheremetyevo PA 3-note chime + soft crowd murmur
          playTone(587.3, 0.45, 0.045, 'sine', ambGain, 0)
          playTone(739.9, 0.45, 0.045, 'sine', ambGain, 0.24)
          playTone(880.0, 0.75, 0.05, 'sine', ambGain, 0.48)
          playNoise(420, 1.2, 1.6, 0.055, ambGain, 0.1, 'bandpass')
        } else if (currentScene === 'bus') {
          // Bus pneumatic air brake hiss
          playNoise(1600, 1.8, 0.45, 0.07, ambGain, 0, 'highpass')
        } else if (currentScene === 'blackout') {
          // Fierce blizzard gust rattling the window
          playNoise(520, 2.4, 1.5, 0.14, ambGain, 0, 'bandpass')
        } else if (['store', 'grocery', 'pharmacy'].includes(currentScene)) {
          // Faint distant cashier beep
          playTone(1760, 0.07, 0.025, 'sine', ambGain, 0)
        } else if (currentScene === 'jazz') {
          // Subtle glass clink
          playTone(2350, 0.12, 0.025, 'sine', ambGain, 0)
          playTone(2820, 0.09, 0.018, 'sine', ambGain, 0.05)
        } else if (['market', 'flea', 'stall'].includes(currentScene)) {
          // Bustling outdoor crowd murmur puff
          playNoise(650, 1.4, 1.2, 0.06, ambGain, 0, 'bandpass')
        }
      }
      scheduleDetail()
    }, 15000 + Math.random() * 14000)
  }

  // 3. 5 Procedural Moscow Mood BGMs (ultra-gentle Rhodes / music box / jazz chords)
  const PROGRESSIONS = {
    cold:   [[220, 261.6, 329.6, 493.9], [174.6, 220, 261.6, 329.6], [146.8, 220, 261.6, 329.6], [164.8, 246.9, 293.7, 329.6]],
    warm:   [[261.6, 329.6, 392.0, 493.9], [220, 261.6, 329.6, 392.0], [174.6, 220, 261.6, 329.6], [196.0, 246.9, 329.6, 392.0]],
    lively: [[261.6, 329.6, 392.0], [293.7, 349.2, 440.0], [196.0, 293.7, 392.0], [261.6, 329.6, 440.0]],
    starry: [[220, 329.6, 440, 493.9], [174.6, 261.6, 329.6, 440], [261.6, 392.0, 493.9, 587.3], [196.0, 293.7, 392.0, 493.9]],
    jazz:   [[146.8, 261.6, 329.6, 349.2], [196.0, 246.9, 329.6, 440.0], [130.8, 246.9, 293.7, 329.6], [220.0, 277.2, 349.2, 392.0]]
  }

  function tickBgm() {
    clearTimeout(bgmTimer)
    const interval = currentMood === 'lively' ? 2400 : currentMood === 'starry' ? 4200 : 3400
    bgmTimer = setTimeout(() => {
      if (!document.hidden && !(typeof muted !== 'undefined' && muted) && !bgmMuted && ctx && ctx.state === 'running' && currentMood) {
        const prog = PROGRESSIONS[currentMood] || PROGRESSIONS.cold
        const chord = prog[chordStep % prog.length]
        chordStep++
        const wave = currentMood === 'jazz' ? 'triangle' : 'sine'
        chord.forEach((freq, idx) => {
          playTone(freq, interval / 1000 * 1.15, 0.032 / Math.sqrt(idx + 1), wave, bgmGain, idx * 0.08)
        })
      }
      tickBgm()
    }, interval)
  }

  // 4. Ducking when Russian voice plays
  function duck(ms = 2400) {
    if (!ctx || !bgmGain || !ambGain) return
    const t = ctx.currentTime
    if (!bgmMuted) bgmGain.gain.setTargetAtTime(0.04, t, 0.08)
    if (!sfxMuted) ambGain.gain.setTargetAtTime(0.06, t, 0.08)
    if (typeof ambience !== 'undefined' && ambience) ambience.volume = 0.05
    clearTimeout(duckTimer)
    duckTimer = setTimeout(() => {
      if (!ctx) return
      const now = ctx.currentTime
      if (!bgmMuted) bgmGain.gain.setTargetAtTime(0.16, now, 0.25)
      if (!sfxMuted) ambGain.gain.setTargetAtTime(0.22, now, 0.25)
      if (typeof ambience !== 'undefined' && ambience) ambience.volume = 0.17
    }, ms)
  }

  // 5. Scene switch + Event SFX
  function setScene(sceneId) {
    if (!sceneId) return
    const prev = currentScene
    currentScene = sceneId
    const nextMood = moodOf(sceneId)
    if (nextMood !== currentMood) {
      currentMood = nextMood
      chordStep = 0
    }
    if (prev !== sceneId && ['store', 'grocery', 'cafe', 'pharmacy'].includes(sceneId)) {
      sfxBell()
    }
    if (!bgmTimer) tickBgm()
    if (!detailTimer) scheduleDetail()
  }

  function sfxBell() {
    if ((typeof muted !== 'undefined' && muted) || sfxMuted) return
    playTone(1318.5, 0.35, 0.12, 'sine', sfxGain, 0)
    playTone(1568.0, 0.45, 0.10, 'sine', sfxGain, 0.09)
  }
  function sfxShutter() {
    if ((typeof muted !== 'undefined' && muted) || sfxMuted) return
    playNoise(3400, 3.0, 0.04, 0.28, sfxGain, 0)
    playNoise(2200, 2.5, 0.05, 0.20, sfxGain, 0.055)
  }
  function sfxBoxShake() {
    if ((typeof muted !== 'undefined' && muted) || sfxMuted) return
    playNoise(420, 1.5, 0.22, 0.24, sfxGain, 0)
    playNoise(360, 1.6, 0.18, 0.20, sfxGain, 0.16)
  }
  function sfxChess() {
    if ((typeof muted !== 'undefined' && muted) || sfxMuted) return
    playTone(260, 0.05, 0.22, 'triangle', sfxGain, 0, 130)
    playNoise(1800, 3.5, 0.03, 0.15, sfxGain, 0)
  }
  function sfxPurr() {
    if ((typeof muted !== 'undefined' && muted) || sfxMuted) return
    for (let i = 0; i < 4; i++) playTone(56 + (i % 2) * 8, 0.14, 0.14, 'triangle', sfxGain, i * 0.14)
  }

  function toggleBgm() {
    bgmMuted = !bgmMuted
    savePref()
    if (bgmGain && ctx) bgmGain.gain.setTargetAtTime(bgmMuted ? 0 : 0.16, ctx.currentTime, 0.05)
    return bgmMuted
  }
  function toggleSfx() {
    sfxMuted = !sfxMuted
    savePref()
    if (ambGain && ctx) ambGain.gain.setTargetAtTime(sfxMuted ? 0 : 0.22, ctx.currentTime, 0.05)
    if (sfxGain && ctx) sfxGain.gain.setTargetAtTime(sfxMuted ? 0 : 0.45, ctx.currentTime, 0.05)
    return sfxMuted
  }

  document.addEventListener('pointerdown', () => {
    ensure()
    if (!bgmTimer) tickBgm()
    if (!detailTimer) scheduleDetail()
  }, { passive: true })

  window.Sound = {
    step: footstep,
    setScene,
    duck,
    bell: sfxBell,
    shutter: sfxShutter,
    boxShake: sfxBoxShake,
    chess: sfxChess,
    purr: sfxPurr,
    toggleBgm,
    toggleSfx,
    isBgmMuted: () => bgmMuted,
    isSfxMuted: () => sfxMuted
  }
})()
