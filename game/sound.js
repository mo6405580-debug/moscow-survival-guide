// Clean, restrained Season 1 Soundscape Engine:
// - Throttled human-pace footsteps (min 310ms/step, never rapid-fire)
// - 7 distinct, crisp, low-fatigue surface textures (no muddy low-end hum)
// - Gentle procedural mood BGM (ducked during Russian voice)
// - Clean event SFX (doorbell, shutter, chess, box shake, cat purr)
;(() => {
  let ctx = null, noiseBuf = null, bgmGain = null, sfxGain = null
  let currentScene = 'airport', currentMood = '', bgmTimer = null, detailTimer = null
  let chordStep = 0, stepCounter = 0, lastStepMs = 0, duckTimer = null
  let bgmMuted = false

  try {
    const pref = JSON.parse(localStorage.getItem('m17.sound.pref') || '{}')
    if (pref.bgmMuted) bgmMuted = true
  } catch {}

  function savePref() {
    try { localStorage.setItem('m17.sound.pref', JSON.stringify({ bgmMuted })) } catch {}
  }

  function isAllMuted() {
    return typeof muted !== 'undefined' && muted
  }

  function ensure() {
    if (isAllMuted()) return null
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext
      ctx = new AC()
      bgmGain = ctx.createGain()
      bgmGain.gain.value = bgmMuted ? 0 : 0.06
      bgmGain.connect(ctx.destination)

      sfxGain = ctx.createGain()
      sfxGain.gain.value = 0.28
      sfxGain.connect(ctx.destination)

      // 1.5s soft filtered white/pink noise buffer for delicate snow & brush sounds
      const len = Math.floor(ctx.sampleRate * 1.5)
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      let prev = 0
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1
        prev = 0.7 * prev + 0.3 * w
        data[i] = prev
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  }

  function surfaceOf(sceneId) {
    if (['airport', 'courtyard', 'sparrow', 'cellar', 'bus-stop'].includes(sceneId)) return 'snow_deep'
    if (['market', 'flea', 'stall', 'stall-last', 'stall-sold', 'street'].includes(sceneId)) return 'snow_slush'
    if (['store', 'grocery', 'pharmacy', 'cafe', 'press'].includes(sceneId)) return 'tile_shop'
    if (sceneId === 'metro' || sceneId === 'interchange') return 'marble_echo'
    if (sceneId === 'hall') return 'concrete_hall'
    if (sceneId === 'bus') return 'bus_rubber'
    return 'wood_creak'
  }

  function moodOf(sceneId) {
    if (sceneId === 'jazz') return 'jazz'
    if (sceneId === 'sparrow' || sceneId === 'windowseat') return 'starry'
    if (['market', 'flea', 'stall', 'stall-last', 'stall-sold', 'street', 'metro', 'interchange', 'expo', 'buffet', 'cafe', 'press', 'grocery'].includes(sceneId)) return 'lively'
    if (['entry', 'kitchen', 'dinner', 'dinner-sweet', 'dinner-perfect', 'porridge', 'bakery', 'bedroom'].includes(sceneId)) return 'warm'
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
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.012, dur * 0.25))
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(flt); flt.connect(g); g.connect(dest || sfxGain)
    src.start(t, Math.random() * 0.9, dur + 0.02)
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
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.015, dur * 0.2))
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g); g.connect(dest || sfxGain)
    o.start(t); o.stop(t + dur + 0.02)
  }

  // Human-paced footsteps (throttled to >= 310ms so it NEVER buzzes like a tractor)
  function footstep() {
    if (isAllMuted()) return
    const now = performance.now()
    const coldSlow = typeof s !== 'undefined' && s.food <= 25
    const minGap = coldSlow ? 390 : 310
    if (now - lastStepMs < minGap) return
    lastStepMs = now

    const c = ensure()
    if (!c) return
    stepCounter++
    const sceneId = document.getElementById('bg')?.dataset.scene || currentScene || 'airport'
    const surf = surfaceOf(sceneId)
    const pitch = (0.94 + Math.random() * 0.12) * (coldSlow ? 0.9 : 1)

    if (surf === 'snow_deep') {
      // Soft, crisp high-frequency snow crunch (no muddy bass)
      playNoise(2600 * pitch, 2.4, 0.055, 0.14, sfxGain, 0)
      playNoise(3800 * pitch, 3.0, 0.04, 0.09, sfxGain, 0.022)
    } else if (surf === 'snow_slush') {
      playNoise(1800 * pitch, 1.8, 0.06, 0.12, sfxGain, 0)
    } else if (surf === 'tile_shop') {
      // Crisp, light indoor shop tile tap
      playTone(460 * pitch, 0.026, 0.09, 'triangle', sfxGain, 0, 220)
      playNoise(3200 * pitch, 4.5, 0.018, 0.06, sfxGain, 0)
    } else if (surf === 'marble_echo') {
      playTone(520 * pitch, 0.028, 0.09, 'triangle', sfxGain, 0, 240)
      playTone(480 * pitch, 0.03, 0.035, 'triangle', sfxGain, 0.075, 220)
    } else if (surf === 'concrete_hall') {
      playTone(300 * pitch, 0.032, 0.095, 'triangle', sfxGain, 0, 150)
      playTone(270 * pitch, 0.028, 0.032, 'triangle', sfxGain, 0.055, 140)
    } else if (surf === 'bus_rubber') {
      playTone(170 * pitch, 0.038, 0.09, 'sine', sfxGain, 0, 95)
    } else {
      // Warm wooden floorboard tap
      playTone(210 * pitch, 0.036, 0.10, 'sine', sfxGain, 0, 110)
      if (stepCounter % 6 === 0) {
        playTone(480 * pitch, 0.065, 0.03, 'triangle', sfxGain, 0.015, 360)
      }
    }
  }

  // Subtle occasional environmental accents (never muddy, never overlaps with footsteps)
  function scheduleDetail() {
    clearTimeout(detailTimer)
    detailTimer = setTimeout(() => {
      if (!document.hidden && !isAllMuted() && ctx && ctx.state === 'running') {
        if (currentScene === 'airport') {
          // Very soft distant airport PA 3-note chime
          playTone(587.3, 0.4, 0.035, 'sine', sfxGain, 0)
          playTone(739.9, 0.4, 0.035, 'sine', sfxGain, 0.22)
          playTone(880.0, 0.65, 0.04, 'sine', sfxGain, 0.44)
        } else if (currentScene === 'jazz') {
          playTone(2400, 0.1, 0.025, 'sine', sfxGain, 0)
        }
      }
      scheduleDetail()
    }, 24000 + Math.random() * 16000)
  }

  // Ultra-gentle Moscow winter chords
  const PROGRESSIONS = {
    cold:   [[220, 261.6, 329.6, 493.9], [174.6, 220, 261.6, 329.6], [146.8, 220, 261.6, 329.6], [164.8, 246.9, 293.7, 329.6]],
    warm:   [[261.6, 329.6, 392.0, 493.9], [220, 261.6, 329.6, 392.0], [174.6, 220, 261.6, 329.6], [196.0, 246.9, 329.6, 392.0]],
    lively: [[261.6, 329.6, 392.0], [293.7, 349.2, 440.0], [196.0, 293.7, 392.0], [261.6, 329.6, 440.0]],
    starry: [[220, 329.6, 440, 493.9], [174.6, 261.6, 329.6, 440], [261.6, 392.0, 493.9, 587.3], [196.0, 293.7, 392.0, 493.9]],
    jazz:   [[146.8, 261.6, 329.6, 349.2], [196.0, 246.9, 329.6, 440.0], [130.8, 246.9, 293.7, 329.6], [220.0, 277.2, 349.2, 392.0]]
  }

  function tickBgm() {
    clearTimeout(bgmTimer)
    const interval = currentMood === 'lively' ? 2800 : currentMood === 'starry' ? 4400 : 3800
    bgmTimer = setTimeout(() => {
      if (!document.hidden && !isAllMuted() && !bgmMuted && ctx && ctx.state === 'running' && currentMood) {
        const prog = PROGRESSIONS[currentMood] || PROGRESSIONS.cold
        const chord = prog[chordStep % prog.length]
        chordStep++
        chord.forEach((freq, idx) => {
          playTone(freq, interval / 1000 * 1.1, 0.025 / Math.sqrt(idx + 1), 'sine', bgmGain, idx * 0.09)
        })
      }
      tickBgm()
    }, interval)
  }

  function syncMute() {
    if (!ctx) return
    const t = ctx.currentTime
    const off = isAllMuted()
    if (bgmGain) bgmGain.gain.setTargetAtTime(off || bgmMuted ? 0 : 0.06, t, 0.04)
    if (sfxGain) sfxGain.gain.setTargetAtTime(off ? 0 : 0.28, t, 0.04)
  }

  function duck(ms = 2200) {
    if (!ctx || !bgmGain || isAllMuted() || bgmMuted) return
    const t = ctx.currentTime
    bgmGain.gain.setTargetAtTime(0.015, t, 0.06)
    clearTimeout(duckTimer)
    duckTimer = setTimeout(() => {
      if (ctx && bgmGain && !isAllMuted() && !bgmMuted) {
        bgmGain.gain.setTargetAtTime(0.06, ctx.currentTime, 0.2)
      }
    }, ms)
  }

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
    if (isAllMuted()) return
    playTone(1318.5, 0.28, 0.09, 'sine', sfxGain, 0)
    playTone(1568.0, 0.36, 0.075, 'sine', sfxGain, 0.08)
  }
  function sfxShutter() {
    if (isAllMuted()) return
    playNoise(3400, 3.0, 0.035, 0.18, sfxGain, 0)
    playNoise(2200, 2.5, 0.04, 0.12, sfxGain, 0.05)
  }
  function sfxBoxShake() {
    if (isAllMuted()) return
    playNoise(520, 1.8, 0.16, 0.16, sfxGain, 0)
    playNoise(420, 1.8, 0.14, 0.12, sfxGain, 0.14)
  }
  function sfxChess() {
    if (isAllMuted()) return
    playTone(280, 0.04, 0.14, 'triangle', sfxGain, 0, 140)
  }
  function sfxPurr() {
    if (isAllMuted()) return
    for (let i = 0; i < 3; i++) playTone(68 + (i % 2) * 6, 0.12, 0.08, 'sine', sfxGain, i * 0.13)
  }

  function toggleBgm() {
    bgmMuted = !bgmMuted
    savePref()
    syncMute()
    return bgmMuted
  }

  document.addEventListener('pointerdown', () => {
    ensure()
    syncMute()
    if (!bgmTimer) tickBgm()
    if (!detailTimer) scheduleDetail()
  }, { passive: true })

  window.Sound = {
    step: footstep,
    setScene,
    duck,
    syncMute,
    bell: sfxBell,
    shutter: sfxShutter,
    boxShake: sfxBoxShake,
    chess: sfxChess,
    purr: sfxPurr,
    toggleBgm,
    isBgmMuted: () => bgmMuted
  }
})()
