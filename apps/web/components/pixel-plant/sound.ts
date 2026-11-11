let context: AudioContext | null = null
let noise: AudioBuffer | null = null

/** A short filtered rustle. Call it from a click, key, or drag release. */
export function playRustle() {
  const AudioContextCtor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextCtor) return
  if (!context) context = new AudioContextCtor()
  if (context.state === 'suspended') void context.resume()
  if (!noise) {
    const length = Math.floor(context.sampleRate * 0.16)
    noise = context.createBuffer(1, length, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let index = 0; index < length; index += 1) {
      const envelope = Math.sin((index / length) * Math.PI) ** 2
      data[index] = (Math.random() * 2 - 1) * envelope
    }
  }
  const source = context.createBufferSource()
  source.buffer = noise
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 840 + Math.random() * 700
  filter.Q.value = 0.6
  const gain = context.createGain()
  gain.gain.value = 0.07
  source.connect(filter)
  filter.connect(gain)
  gain.connect(context.destination)
  source.start()
}
