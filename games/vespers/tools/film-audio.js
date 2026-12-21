import { AbbeyAudio } from '../src/audio.js'

const rate = 48000

// AbbeyAudio creates its own real-time context on unlock. Substitute the
// offline graph for that synchronous call only, before yielding to the page.
function connect(audio, context) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'AudioContext')
  const adapter = function AudioContext() { return context }
  Object.defineProperty(globalThis, 'AudioContext', {
    value: adapter, configurable: descriptor?.configurable ?? true,
    writable: true, enumerable: descriptor?.enumerable ?? false
  })
  try {
    audio.unlock()
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'AudioContext', descriptor)
    else delete globalThis.AudioContext
  }
}

export async function soundtrack(events, duration, ambience = null) {
  const frames = Math.round(duration * rate)
  if (!Number.isSafeInteger(frames) || frames < 1) throw new RangeError('Invalid film duration')
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext
  if (!Offline) throw new Error('Offline Web Audio is unavailable')
  const offline = new Offline(2, frames, rate)
  const audio = new AbbeyAudio()
  let now = 0

  // Pre-schedule the same graph against film time. Native AudioNode factories
  // must run on the actual context and all automation uses absolute seconds.
  const clock = new Proxy(offline, {
    get(target, key) {
      if (key === 'currentTime') return now
      if (key === 'resume') return () => Promise.resolve()
      const value = Reflect.get(target, key, target)
      return typeof value === 'function' ? value.bind(target) : value
    }
  })
  connect(audio, clock)
  // Preserve the original room response, with softer footsteps so the
  // choir and bell decays stay audible on small speakers.
  audio.playerBus.gain.value = .33
  audio.guideBus.gain.value = .26
  audio.bellBus.gain.value = .73
  audio.voices.gain.value = .38

  const atmosphere = ambience?.(audio)
  let previous = null
  for (const event of events) {
    const { time, distance, speed, guideDistance, guideSpeed, chime } = event
    if (!Number.isFinite(time) || time < now) throw new RangeError('Expected chronological film events')
    if (time >= duration) break
    now = time
    const dt = previous === null ? 1 / 30 : now - previous
    audio.update(dt, now, distance, speed, guideDistance, guideSpeed)
    if (chime) audio.chime(chime)
    atmosphere?.(event)
    previous = now
  }

  const result = await offline.startRendering()
  const left = result.getChannelData(0), right = result.getChannelData(1)
  const pcm = new DataView(new ArrayBuffer(frames * 8))
  for (let i = 0; i < frames; i++) {
    pcm.setFloat32(8 * i, left[i], true)
    pcm.setFloat32(8 * i + 4, right[i], true)
  }
  return new Blob([pcm.buffer], { type: 'application/octet-stream' })
}
