/**
 * Kirana Ambient Noise Simulator
 * Simulates real-world acoustic background environments of Indian stores:
 * - Street traffic hum & scooter honks
 * - Market murmur / customer chatter
 * - Refrigerator / weighing scale hum
 * Used to demonstrate noise thresholding and Push-to-Talk vs Hands-Free reliability.
 */

class NoiseSimulator {
  constructor() {
    this.audioCtx = null;
    this.noiseNode = null;
    this.gainNode = null;
    this.isPlaying = false;
    this.hornInterval = null;
  }

  init() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
  }

  toggle(targetVolume = 0.15) {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start(targetVolume);
      return true;
    }
  }

  start(volume = 0.15) {
    this.init();
    if (!this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    const ctx = this.audioCtx;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate Pink/Brown noise (representing continuous traffic & refrigerator drone)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    // Filter to sound like busy roadside shop
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, ctx.currentTime);

    this.gainNode = ctx.createGain();
    this.gainNode.gain.setValueAtTime(volume, ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(this.gainNode);
    this.gainNode.connect(ctx.destination);

    noiseSource.start();
    this.noiseNode = noiseSource;
    this.isPlaying = true;

    // Periodic random scooter horn beep in the background
    this.hornInterval = setInterval(() => {
      if (this.isPlaying && Math.random() > 0.45) {
        this.playBackgroundHorn();
      }
    }, 4500);
  }

  playBackgroundHorn() {
    if (!this.audioCtx || !this.isPlaying) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.setValueAtTime(440, now + 0.1);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  stop() {
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
        this.noiseNode.disconnect();
      } catch (e) {
        // ignore
      }
      this.noiseNode = null;
    }
    if (this.hornInterval) {
      clearInterval(this.hornInterval);
      this.hornInterval = null;
    }
    this.isPlaying = false;
  }
}

export const noiseSimulator = new NoiseSimulator();
