/**
 * Romantic ambient music controller.
 * Attempts to play an external MP3 if present in /public/music/wedding.mp3,
 * and seamlessly falls back to a gentle Web Audio API oud/harp-inspired
 * Hijaz maqam arpeggio if no MP3 is supplied.
 */
export class RomanticAudioController {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private loopTimer: number | null = null;
  private masterGain: GainNode | null = null;
  private useSynthFallback = false;
  private playing = false;

  constructor(private src: string) {}

  private initAudioElement(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audioEl) {
      const el = new Audio(this.src);
      el.loop = true;
      el.volume = 0.48;
      el.preload = "metadata";
      el.addEventListener("error", () => {
        this.useSynthFallback = true;
        if (this.playing) {
          this.startSynthLoop();
        }
      });
      this.audioEl = el;
    }
    return this.audioEl;
  }

  private playOudPluck(freq: number, startTime: number, duration: number, gainPeak = 0.05) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const noteGain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.22, startTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1650, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.028);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }

  private schedulePhrase() {
    if (!this.ctx || !this.playing) return;
    // Gentle romantic Fmaj7 -> Dm9 -> Bbmaj7 -> C6 garden arpeggio
    const phrases = [
      [174.61, 261.63, 329.63, 440.0, 523.25, 440.0], // Fmaj7
      [146.83, 220.0, 261.63, 329.63, 440.0, 329.63], // Dm9
      [116.54, 174.61, 293.66, 349.23, 440.0, 349.23], // Bbmaj7
      [130.81, 196.0, 261.63, 329.63, 392.0, 329.63], // C6
    ];

    const now = this.ctx.currentTime + 0.05;
    const step = 0.44;
    const barLength = phrases[0].length * step;

    phrases.forEach((notes, barIdx) => {
      const barStart = now + barIdx * barLength;
      notes.forEach((freq, idx) => {
        this.playOudPluck(freq, barStart + idx * step, 2.1, idx === 0 ? 0.055 : 0.038);
      });
    });
  }

  private startSynthLoop() {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
    }

    this.schedulePhrase();
    this.loopTimer = window.setInterval(() => {
      if (this.playing) {
        this.schedulePhrase();
      }
    }, 10560);
  }

  private stopSynthLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend();
    }
  }

  async play(): Promise<boolean> {
    this.playing = true;
    const el = this.initAudioElement();

    if (el && !this.useSynthFallback) {
      try {
        await el.play();
        return true;
      } catch {
        this.useSynthFallback = true;
      }
    }

    this.startSynthLoop();
    return true;
  }

  pause(): void {
    this.playing = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.stopSynthLoop();
  }

  destroy(): void {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.audioEl = null;
  }
}
