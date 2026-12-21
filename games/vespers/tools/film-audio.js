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

