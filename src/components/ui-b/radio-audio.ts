export type RadioMode = "normal" | "noir";
export type NormalTrackType = "lofi-synth" | "mp3";

/**
 * Vintage Radio Audio Engine:
 * - Normal mode supports both a built-in Web Audio Lo-Fi Beat Generator (chords + soft drums + vinyl crackle)
 *   and custom MP3 files in /public/audio/.
 * - Noir mode checks /audio/noir.mp3 or falls back to a dark detective ambient generator.
 */
class VintageRadioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private mode: RadioMode = "normal";
  private normalTrack: NormalTrackType = "lofi-synth";
  private intervalId: number | null = null;
  private masterGain: GainNode | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private step = 0;

  // Warm Lo-Fi jazz 7th chords (Fmaj7 - Em7 - Dm7 - Cmaj7)
  private lofiChords = [
    [174.61, 220.0, 261.63, 329.63],
    [164.81, 196.0, 246.94, 293.66],
    [146.83, 174.61, 220.0, 261.63],
    [130.81, 164.81, 196.0, 246.94],
  ];

  // Eerie minor / diminished detective noir chords
  private noirChords = [
    [110.0, 130.81, 164.81, 207.65],
    [103.83, 123.47, 155.56, 196.0],
    [98.0, 116.54, 146.83, 185.0],
    [92.5, 110.0, 138.59, 174.61],
  ];

  getTrackLabel(isEn = false): string {
    if (this.mode === "noir") return "NOIR";
    return this.normalTrack === "lofi-synth" ? "LO-FI" : isEn ? "MP3" : "LAGU";
  }

  async setMode(mode: RadioMode) {
    if (this.mode === mode) return;
    this.mode = mode;
    if (this.isPlaying) {
      this.stop();
      await this.start(mode);
    }
  }

  async nextNormalTrack(): Promise<NormalTrackType> {
    this.normalTrack = this.normalTrack === "lofi-synth" ? "mp3" : "lofi-synth";
    if (this.isPlaying && this.mode === "normal") {
      this.stop();
      await this.start("normal");
    }
    return this.normalTrack;
  }

  async toggle(mode: RadioMode = this.mode): Promise<boolean> {
    this.mode = mode;
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    await this.start(mode);
    return true;
  }

  async start(mode: RadioMode = this.mode) {
    this.mode = mode;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.step = 0;

    if (mode === "noir") {
      const playedMp3 = await this.tryPlayMp3(["/audio/noir.mp3"]);
      if (playedMp3) return;
      await this.startSynthLoop("noir");
      return;
    }

    if (this.normalTrack === "mp3") {
      const playedMp3 = await this.tryPlayMp3([
        encodeURI("/audio/The_Macarons_Project_-_Put_Your_Head_On_My_Shoulder_(mp3.pm).mp3"),
        "/audio/radio.mp3",
      ]);
      if (playedMp3) return;
    }

    await this.startSynthLoop("normal");
  }

  private async tryPlayMp3(candidates: string[]): Promise<boolean> {
    for (const src of candidates) {
      try {
        const res = await fetch(src, { method: "HEAD" });
        if (res.ok && this.isPlaying) {
          this.htmlAudio = new Audio(src);
          this.htmlAudio.loop = true;
          this.htmlAudio.volume = 0.45;
          await this.htmlAudio.play();
          return true;
        }
      } catch {
        // Try next candidate or fallback to synth
      }
    }
    return false;
  }

  private async startSynthLoop(mode: RadioMode) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    if (!this.isPlaying) return;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(mode === "noir" ? 0.08 : 0.11, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.startVinylCrackle(mode);

    // 75 BPM eighth-note / quarter-note groove (400ms per step)
    const stepMs = mode === "noir" ? 650 : 400;
    this.tickStep(mode);
    this.intervalId = window.setInterval(() => {
      if (this.isPlaying) this.tickStep(mode);
    }, stepMs);
  }

  private startVinylCrackle(mode: RadioMode) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      // Subtle dust crackle spikes + very soft tape hiss
      const rand = Math.random();
      data[i] = rand > 0.996 ? (Math.random() * 2 - 1) * 0.45 : (Math.random() * 2 - 1) * 0.025;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = mode === "noir" ? 1100 : 1800;
    bandpass.Q.value = 0.7;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = mode === "noir" ? 0.16 : 0.11;

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start();
    this.vinylSource = noise;
  }

  private tickStep(mode: RadioMode) {
    if (!this.ctx || !this.masterGain) return;
    const barStep = this.step % 8;

    // Trigger chord on beat 0 of every 8-step bar
    if (barStep === 0) {
      const chordIdx = Math.floor(this.step / 8);
      this.playChord(mode, chordIdx);
    }

    if (mode === "normal") {
      // Soft lo-fi kick on steps 0, 3, 4
      if (barStep === 0 || barStep === 3 || barStep === 4) {
        this.playKick();
      }
      // Soft brushed snare on steps 2, 6
      if (barStep === 2 || barStep === 6) {
        this.playSnare();
      }
      // Subtle closed hi-hat on every even step
      if (barStep % 2 === 0) {
        this.playHat();
      }
    }

    this.step++;
  }

  private playChord(mode: RadioMode, chordIdx: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const activeChords = mode === "noir" ? this.noirChords : this.lofiChords;
    const freqs = activeChords[chordIdx % activeChords.length];
    const dur = mode === "noir" ? 4.8 : 3.1;

    freqs.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      // Slight lo-fi detune warmth
      osc.frequency.setValueAtTime(freq * (1 + (idx - 1.5) * 0.0015), now + idx * 0.045);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(mode === "noir" ? 620 : 950, now);

      gain.gain.setValueAtTime(0.001, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(mode === "noir" ? 0.18 : 0.22, now + idx * 0.045 + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + idx * 0.045);
      osc.stop(now + dur + 0.05);
    });
  }

  private playKick() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  private playSnare() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.12);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1400;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  private playHat() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.04);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 5000;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  stop() {
    this.isPlaying = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.vinylSource) {
      try {
        this.vinylSource.stop();
        this.vinylSource.disconnect();
      } catch {
        // ignore stop error
      }
      this.vinylSource = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.currentTime = 0;
      this.htmlAudio = null;
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.15);
      } catch {
        // ignore ramp error
      }
    }
  }

  playSfx(type: "click" | "switch" | "portal" | "coffee" = "click", enabled = true) {
    if (!enabled || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      if (type === "portal") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (type === "switch") {
        osc.type = "square";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.setValueAtTime(420, now + 0.03);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === "coffee") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.06);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        osc.type = "square";
        osc.frequency.setValueAtTime(480, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      }
    } catch {
      // Ignore audio errors
    }
  }
}

export const vintageRadio = new VintageRadioEngine();
