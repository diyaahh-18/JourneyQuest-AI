// Retro sound generator using browser Web Audio API
class RetroSoundEffects {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // AudioContext will be initialized on first user gesture due to browser policies
  }

  private initCtx() {
    if (!this.ctx) {
      // Support standard and prefixed AudioContext
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  getMuted() {
    return this.isMuted;
  }

  private playTone(
    freqs: number[],
    duration: number,
    type: OscillatorType = 'square',
    gains: number[] = [0.1, 0]
  ) {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;

      // Frequency sweeps
      if (freqs.length === 1) {
        osc.frequency.setValueAtTime(freqs[0], now);
      } else {
        osc.frequency.setValueAtTime(freqs[0], now);
        const step = duration / (freqs.length - 1);
        for (let i = 1; i < freqs.length; i++) {
          osc.frequency.setValueAtTime(freqs[i], now + i * step);
        }
      }

      // Gain envelopes
      gainNode.gain.setValueAtTime(gains[0], now);
      gainNode.gain.exponentialRampToValueAtTime(Math.max(gains[1], 0.0001), now + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      console.warn('Web Audio synthesis failed:', e);
    }
  }

  // Double-pitch classic coin collect sound (e.g. Mario)
  playCoin() {
    this.playTone([987.77, 1318.51], 0.15, 'square', [0.08, 0.001]);
  }

  // Short clicky select blip
  playSelect() {
    this.playTone([400, 600], 0.06, 'triangle', [0.1, 0.01]);
  }

  // dialogue typing beep (randomized frequency slightly for personality)
  playDialogueBlip() {
    const pitch = 150 + Math.random() * 80;
    this.playTone([pitch], 0.04, 'sine', [0.05, 0.001]);
  }

  // Ascending arpeggio for level up
  playLevelUp() {
    const freqs = [523.25, 659.25, 784.00, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
    this.initCtx();
    if (!this.ctx || this.isMuted) return;
    
    freqs.forEach((freq, index) => {
      const timeOffset = index * 0.08;
      setTimeout(() => {
        this.playTone([freq], 0.12, 'square', [0.08, 0.001]);
      }, timeOffset * 1000);
    });
  }

  // Triumphant fan-fare for completing a Kingdom
  playKingdomComplete() {
    const chords = [
      [261.63, 329.63, 392.00], // C major
      [349.23, 440.00, 523.25], // F major
      [392.00, 493.88, 587.33], // G major
      [523.25, 659.25, 784.00]  // C major octave
    ];
    this.initCtx();
    if (!this.ctx || this.isMuted) return;

    chords.forEach((chord, step) => {
      setTimeout(() => {
        chord.forEach(freq => {
          this.playTone([freq], step === 3 ? 0.4 : 0.15, 'triangle', [0.05, 0.001]);
        });
      }, step * 180);
    });
  }

  // Short buzzer for error/disabled
  playError() {
    this.playTone([180, 120], 0.2, 'sawtooth', [0.08, 0.001]);
  }

  // Sound effect of camera clicking
  playCameraClick() {
    this.playTone([1000, 200, 80], 0.15, 'triangle', [0.15, 0.001]);
  }
}

export const soundEffects = new RetroSoundEffects();
