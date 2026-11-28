/**
 * Web Audio API Retail Earcons & Indic Speech Synthesis
 * Emulates the signature high-trust soundbox tones of Indian retail (Paytm/PhonePe style).
 */

class SoundEngine {
  constructor() {
    this.audioCtx = null;
    this.speechSynth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.hindiVoice = null;
    this.initAudioContext();
  }

  initAudioContext() {
    if (typeof window !== 'undefined' && !this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
  }

  resume() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  /**
   * Soundbox Chime: Signature 2-stage melodic chime (520Hz -> 1040Hz)
   * Signals successful ledger entry and builds confidence.
   */
  playSuccessSoundboxDing() {
    this.initAudioContext();
    this.resume();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    // Primary bell tone
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now);       // C5
    osc1.frequency.exponentialRampToValueAtTime(1046.5, now + 0.12); // Ramp to C6
    gain1.gain.setValueAtTime(0.35, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.65);

    // Harmonic chime sparkle
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1318.5, now + 0.1); // E6
    gain2.gain.setValueAtTime(0, now);
    gain2.gain.setValueAtTime(0.2, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.85);
  }

  /**
   * Mic Active Earcon: Soft rising double-pip
   */
  playMicListeningChime() {
    this.initAudioContext();
    this.resume();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /**
   * Question / Clarification Earcon: Warm inquiring tone
   */
  playQuestionChime() {
    this.initAudioContext();
    this.resume();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(659.25, now);       // E5
    osc.frequency.setValueAtTime(587.33, now + 0.12); // D5
    osc.frequency.setValueAtTime(783.99, now + 0.24); // G5 (rising inflection for question)
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  /**
   * Error / Cancel Earcon: Low subtle double tap
   */
  playCancelChime() {
    this.initAudioContext();
    this.resume();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.setValueAtTime(260, now + 0.1);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  /**
   * Indic TTS Read-Back: Speaks with Indian accent or Hindi voice
   */
  speakText(text, lang = 'hi-IN') {
    if (!this.speechSynth) return;

    // Cancel ongoing speech to avoid queue lag during fast interactions
    this.speechSynth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05; // Slightly brisk for busy counter tempo
    utterance.pitch = 1.0;
    utterance.lang = lang;

    // Pick best available Hindi or Indian English voice
    const voices = this.speechSynth.getVoices();
    const targetVoice = voices.find(v => v.lang === 'hi-IN' || v.lang.startsWith('hi')) ||
                        voices.find(v => v.lang === 'en-IN' || v.name.includes('India')) ||
                        voices[0];

    if (targetVoice) {
      utterance.voice = targetVoice;
    }

    this.speechSynth.speak(utterance);
    return utterance;
  }
}

export const soundEffects = new SoundEngine();
