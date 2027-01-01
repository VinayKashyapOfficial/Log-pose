/**
 * Optional synthesized nautical audio (Web Audio API — zero external assets).
 * Soft filtered ocean surf loop + warm brass bell chime when checking off episodes.
 */

class SeaAudioEngine {
  private ctx: AudioContext | null = null;
  private oceanNode: AudioBufferSourceNode | null = null;
  private oceanGain: GainNode | null = null;
  private active = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setAmbience(enabled: boolean): void {
    if (enabled === this.active) return;
    this.active = enabled;

    if (!enabled) {
      if (this.oceanGain && this.ctx) {
        this.oceanGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
      }
      window.setTimeout(() => {
        if (!this.active && this.oceanNode) {
          try {
            this.oceanNode.stop();
          } catch {
            // already stopped
          }
          this.oceanNode.disconnect();
          this.oceanNode = null;
        }
      }, 600);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    // Synthesize gentle rolling ocean surf (brown-pink filtered noise modulated by slow LFO)
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 170;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(0.08, ctx.currentTime, 0.6);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.oceanNode = src;
    this.oceanGain = gain;
  }

  public playCheckChime(): void {
    if (!this.active) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.0001, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.4);
    });
  }
}

export const seaAudio = new SeaAudioEngine();
