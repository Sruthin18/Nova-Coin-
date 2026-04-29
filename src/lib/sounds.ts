
class SoundService {
  private enabled: boolean = true;
  private audioCtx: AudioContext | null = null;

  constructor() {
    // Initialize lazily on first play
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private initAudio() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx?.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, vol: number) {
    if (!this.audioCtx) return;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
    
    gain.gain.setValueAtTime(vol, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    
    osc.start();
    osc.stop(this.audioCtx.currentTime + duration);
  }

  play(soundName: 'tap' | 'upgrade' | 'claim' | 'click') {
    if (!this.enabled || typeof window === 'undefined') return;
    this.initAudio();

    try {
      switch (soundName) {
        case 'tap':
        case 'click':
          this.playTone(600, 'sine', 0.1, 0.1);
          break;
        case 'upgrade':
          this.playTone(800, 'sine', 0.1, 0.1);
          setTimeout(() => this.playTone(1200, 'sine', 0.2, 0.1), 100);
          break;
        case 'claim':
          this.playTone(1000, 'sine', 0.1, 0.1);
          setTimeout(() => this.playTone(1500, 'sine', 0.3, 0.1), 100);
          break;
      }
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }
}

export const soundService = new SoundService();
