class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    // AudioContext is initialized lazily on the first user interaction
    // to comply with strict modern browser autoplay restrictions.
  }

  private initContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    // Resume context if suspended
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setMute(isMuted: boolean) {
    this.muted = isMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  // Play a quick, satisfying mechanical/casino tick sound
  public playTick() {
    if (this.muted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      // Short click/woodblock style sound
      osc.type = "sine";
      osc.frequency.setValueAtTime(350, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch (e) {
      console.warn("Web Audio failed to play tick:", e);
    }
  }

  // Play a crying/sobbing sound effect
  public playCry() {
    if (this.muted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const duration = 2.5;

      // Two oscillators for a thicker, warbly cry sound
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc1.type = "sawtooth";
      osc2.type = "sine";

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      // Sobbing frequency wobble
      const wobble = (t: number) => {
        const cycle = Math.sin(t * 6) * 0.5 + 0.5; // 0-1
        return 300 + cycle * 200 + Math.sin(t * 12) * 50;
      };

      // Step through time to create crying pattern
      const steps = 30;
      for (let i = 0; i < steps; i++) {
        const t = now + (i / steps) * duration;
        const freq = wobble(t);
        osc1.frequency.setValueAtTime(freq, t);
        osc2.frequency.setValueAtTime(freq * 0.5, t);
      }

      // Volume envelope - pulsing to mimic sobbing
      gain.gain.setValueAtTime(0, now);
      for (let i = 0; i < 8; i++) {
        const t = now + i * 0.3;
        const vol = i % 2 === 0 ? 0.12 : 0.04;
        gain.gain.setValueAtTime(vol, t);
        gain.gain.linearRampToValueAtTime(vol, t + 0.15);
      }
      gain.gain.setValueAtTime(0, now + duration);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration);
      osc2.stop(now + duration);
    } catch (e) {
      console.warn("Web Audio failed to play cry:", e);
    }
  }

  // Play a funny cartoonish baby-cry / blubbering sound
  public playFunnyCry() {
    if (this.muted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const duration = 3;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = "square";
      filter.type = "bandpass";
      filter.Q.setValueAtTime(10, now);
      filter.frequency.setValueAtTime(600, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      // Rapid wah-wah frequency wobble (cartoon cry)
      for (let i = 0; i < 60; i++) {
        const t = now + (i / 60) * duration;
        const wobble = Math.sin(t * 12) * 0.5 + 0.5;
        const freq = 400 + wobble * 600 + Math.sin(t * 8) * 100;
        osc.frequency.setValueAtTime(freq, t);
        filter.frequency.setValueAtTime(freq * 1.5, t);
      }

      // Sobbing volume pulses
      gain.gain.setValueAtTime(0, now);
      for (let i = 0; i < 12; i++) {
        const t = now + i * 0.25;
        const vol = i % 2 === 0 ? 0.08 : 0.02;
        gain.gain.setValueAtTime(vol, t);
        gain.gain.linearRampToValueAtTime(vol, t + 0.12);
      }
      gain.gain.setValueAtTime(0, now + duration);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      console.warn("Web Audio failed to play funny cry:", e);
    }
  }

  // Play a sad game over trombone (wah wah wah waaah)
  public playSadTrombone() {
    if (this.muted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;

      // Four descending notes: G4 -> Eb4 -> C4 -> G3
      const notes = [
        { freq: 392, time: 0, dur: 0.4 },
        { freq: 311, time: 0.35, dur: 0.4 },
        { freq: 262, time: 0.7, dur: 0.4 },
        { freq: 196, time: 1.05, dur: 0.8 },
      ];

      notes.forEach(({ freq, time, dur }) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const filter = this.ctx!.createBiquadFilter();

        osc.type = "sawtooth";
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1200, now + time);
        filter.frequency.exponentialRampToValueAtTime(400, now + time + dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.frequency.setValueAtTime(freq, now + time);
        // Slight pitch bend down for trombone feel
        osc.frequency.linearRampToValueAtTime(freq * 0.96, now + time + dur * 0.8);

        const attack = 0.05;
        gain.gain.setValueAtTime(0, now + time);
        gain.gain.linearRampToValueAtTime(0.2, now + time + attack);
        gain.gain.setValueAtTime(0.15, now + time + dur * 0.6);
        gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

        osc.start(now + time);
        osc.stop(now + time + dur);
      });
    } catch (e) {
      console.warn("Web Audio failed to play sad trombone:", e);
    }
  }

  // Play a beautiful, futuristic neon game arpeggio reveal sound
  public playReveal() {
    if (this.muted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      
      // We will play a rapid 3-note synth arpeggio (C5 -> E5 -> G5 -> C6)
      const playTone = (freq: number, start: number, duration: number) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.2, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

        osc.start(start);
        osc.stop(start + duration);
      };

      // Play major neon swell chimes
      playTone(523.25, now, 0.4);        // C5
      playTone(659.25, now + 0.1, 0.4);  // E5
      playTone(783.99, now + 0.2, 0.4);  // G5
      playTone(1046.50, now + 0.3, 0.6); // C6
    } catch (e) {
      console.warn("Web Audio failed to play reveal:", e);
    }
  }
}

// Export a singleton instance of the Sound Manager
export const soundManager = new SoundManager();
