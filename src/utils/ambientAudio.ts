/**
 * Original Web Audio API ambient music-box synthesizer.
 * Generates soft pastel F-Lydian / F-major chords and gentle celesta chimes
 * locally in the browser — zero external files, zero copyright risk,
 * never autoplays, and requires explicit user interaction.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private isPlaying = false;
  private step = 0;

  // Soft F-major / Lydian dreamy arpeggio notes (Hz)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 392.0, 523.25], // Fmaj9
    [146.83, 174.61, 220.0, 261.63, 329.63, 440.0], // Dm9
    [233.08, 293.66, 349.23, 440.0, 523.25, 659.25], // Bbmaj9
    [130.81, 196.0, 246.94, 293.66, 392.0, 493.88], // Cmaj9 (warm suspension)
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1850;
      filter.Q.value = 0.6;
      this.masterGain.connect(filter);
      filter.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, peakGain: number, offset = 0, type: OscillatorType = 'sine') {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const env = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);
    harmonicGain.gain.value = 0.14;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(peakGain, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(env);
    env.connect(master);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  private scheduleNote() {
    if (!this.isPlaying) return;
    const chordIndex = Math.floor(this.step / 4) % this.chords.length;
    const noteInChord = this.step % 4;
    const chord = this.chords[chordIndex];

    // Warm pad bloom at start of each chord bar
    if (noteInChord === 0) {
      this.playTone(chord[0], 4.2, 0.08, 0, 'sine');
      this.playTone(chord[1], 3.8, 0.045, 0.12, 'sine');
    }

    // Gentle celesta / music-box pluck
    const melodyPattern = [2, 4, 3, 5];
    const freq = chord[melodyPattern[noteInChord]];
    this.playTone(freq, 2.35, 0.065, 0, 'sine');

    // Occasional delicate sparkle octave
    if (noteInChord === 2) {
      this.playTone(chord[5] * 1.5 > 1200 ? chord[5] : chord[5] * 2, 1.6, 0.022, 0.42, 'sine');
    }

    this.step += 1;
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public async start(): Promise<boolean> {
    try {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      this.isPlaying = true;
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.45, now + 0.9);

      if (this.intervalId === null) {
        this.scheduleNote();
        this.intervalId = window.setInterval(() => this.scheduleNote(), 980);
      }
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  public playGiftChime(): void {
    if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
    const sparkle = [523.25, 659.25, 783.99, 1046.5, 1174.66];
    sparkle.forEach((f, idx) => {
      this.playTone(f, 1.8, 0.055, idx * 0.09, 'sine');
    });
  }
}

export const ambientAudio = new AmbientAudioEngine();
