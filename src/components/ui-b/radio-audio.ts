export type RadioMode = "normal" | "noir";
export type NormalTrackType = "lofi-synth" | "mp3";
export type RadioStatus = "idle" | "loading" | "playing" | "fallback";

export interface RadioUrlConfig {
  normalUrl?: string | null;
  noirUrl?: string | null;
  sameTrack?: boolean;
}

function extractYouTubeId(url: string): string | null {
  try {
    const trimmed = url.trim();
    if (!trimmed) return null;
    const match = trimmed.match(
      /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match?.[1] || null;
  } catch {
    return null;
  }
}

/**
 * Vintage Radio Audio Engine:
 * - Supports CMS-configured YouTube URLs (hidden IFrame player) & uploaded Audio URLs
 *   for Normal mode, Noir mode, or shared across both themes.
 * - Falls back to built-in Web Audio Lo-Fi Beat / Noir Ambient generators & local MP3s.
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
  private ytPlayer: any = null;
  private ytContainer: HTMLDivElement | null = null;
  private activeCustomUrl: string | null = null;
  private statusListeners = new Set<(status: RadioStatus) => void>();
  private step = 0;

  subscribeStatus(cb: (status: RadioStatus) => void): () => void {
    this.statusListeners.add(cb);
    return () => {
      this.statusListeners.delete(cb);
    };
  }

  private emitStatus(status: RadioStatus) {
    this.statusListeners.forEach((cb) => cb(status));
  }

  async previewUrl(url: string, mode: RadioMode = "normal"): Promise<void> {
    this.stop();
    this.mode = mode;
    this.isPlaying = true;
    this.step = 0;
    const trimmed = url.trim();
    if (!trimmed) {
      await this.startSynthLoop(mode);
      this.emitStatus("playing");
      return;
    }
    const ytId = extractYouTubeId(trimmed);
    if (ytId) {
      this.activeCustomUrl = trimmed;
      await this.playYouTube(ytId);
      return;
    }
    this.emitStatus("loading");
    const ok = await this.tryPlayAudioUrl(trimmed);
    if (ok) {
      this.activeCustomUrl = trimmed;
      this.emitStatus("playing");
    } else if (this.isPlaying) {
      this.emitStatus("fallback");
      await this.startSynthLoop(mode);
    }
  }

  private config: RadioUrlConfig = {
    normalUrl: null,
    noirUrl: null,
    sameTrack: false,
  };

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

  configureUrls(cfg: RadioUrlConfig) {
    this.config = {
      normalUrl: cfg.normalUrl?.trim() || null,
      noirUrl: cfg.noirUrl?.trim() || null,
      sameTrack: Boolean(cfg.sameTrack),
    };
  }

  hasCustomTrackForMode(mode: RadioMode = this.mode): boolean {
    return Boolean(this.resolveTargetUrl(mode));
  }

  private resolveTargetUrl(mode: RadioMode): string | null {
    if (this.config.sameTrack) {
      return this.config.normalUrl || this.config.noirUrl || null;
    }
    return mode === "noir" ? this.config.noirUrl || null : this.config.normalUrl || null;
  }

  getTrackLabel(isEn = false): string {
    const customUrl = this.resolveTargetUrl(this.mode);
    if (customUrl) {
      return extractYouTubeId(customUrl) ? "YT" : isEn ? "AUDIO" : "LAGU";
    }
    if (this.mode === "noir") return "NOIR";
    return this.normalTrack === "lofi-synth" ? "LO-FI" : isEn ? "MP3" : "LAGU";
  }

  async setMode(mode: RadioMode) {
    if (this.mode === mode) return;
    const prevUrl = this.resolveTargetUrl(this.mode);
    const nextUrl = this.resolveTargetUrl(mode);
    this.mode = mode;

    // Keep playing uninterrupted if sameTrack is enabled or both modes resolve to the exact same URL
    if (this.isPlaying && prevUrl && nextUrl && prevUrl === nextUrl) {
      return;
    }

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

    // 1. Check CMS-configured URL first (YouTube or Audio URL)
    const customUrl = this.resolveTargetUrl(mode);
    if (customUrl) {
      const ytId = extractYouTubeId(customUrl);
      if (ytId) {
        this.activeCustomUrl = customUrl;
        await this.playYouTube(ytId);
        return;
      }

      const playedCustomAudio = await this.tryPlayAudioUrl(customUrl);
      if (playedCustomAudio) {
        this.activeCustomUrl = customUrl;
        this.emitStatus("playing");
        return;
      }
    }

    this.activeCustomUrl = null;

    // 2. Built-in Noir mode fallback
    if (mode === "noir") {
      const playedMp3 = await this.tryPlayMp3(["/audio/noir.mp3"]);
      if (playedMp3) {
        this.emitStatus("playing");
        return;
      }
      await this.startSynthLoop("noir");
      this.emitStatus("playing");
      return;
    }

    // 3. Built-in Normal mode fallback (MP3 or Lo-Fi synth)
    if (this.normalTrack === "mp3") {
      const playedMp3 = await this.tryPlayMp3([
        encodeURI("/audio/The_Macarons_Project_-_Put_Your_Head_On_My_Shoulder_(mp3.pm).mp3"),
        "/audio/radio.mp3",
      ]);
      if (playedMp3) {
        this.emitStatus("playing");
        return;
      }
    }

    await this.startSynthLoop("normal");
    this.emitStatus("playing");
  }

  private async tryPlayAudioUrl(src: string): Promise<boolean> {
    try {
      if (!this.isPlaying) return false;
      this.htmlAudio = new Audio(src);
      this.htmlAudio.loop = true;
      this.htmlAudio.volume = 0.45;
      await this.htmlAudio.play();
      return true;
    } catch {
      this.htmlAudio = null;
      return false;
    }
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

  private loadYouTubeApi(): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === "undefined") {
        resolve();
        return;
      }
      const win = window as any;
      if (win.YT && win.YT.Player) {
        resolve();
        return;
      }

      const prevCallback = win.onYouTubeIframeAPIReady;
      win.onYouTubeIframeAPIReady = () => {
        if (typeof prevCallback === "function") prevCallback();
        resolve();
      };

      if (!document.getElementById("hag-yt-iframe-api")) {
        const tag = document.createElement("script");
        tag.id = "hag-yt-iframe-api";
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
    });
  }

  private async playYouTube(videoId: string) {
    if (typeof window === "undefined") return;
    this.emitStatus("loading");
    await this.loadYouTubeApi();
    if (!this.isPlaying) return;

    this.destroyYouTube();

    const container = document.createElement("div");
    container.id = "hag-yt-radio-player";
    container.style.position = "fixed";
    container.style.width = "1px";
    container.style.height = "1px";
    container.style.opacity = "0.001";
    container.style.pointerEvents = "none";
    container.style.bottom = "0";
    container.style.left = "0";
    document.body.appendChild(container);
    this.ytContainer = container;

    const YT = (window as any).YT;
    if (!YT?.Player) return;

    this.ytPlayer = new YT.Player(container, {
      height: "1",
      width: "1",
      videoId,
      playerVars: {
        autoplay: 1,
        loop: 1,
        playlist: videoId,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
      },
      events: {
        onReady: (event: any) => {
          if (!this.isPlaying) {
            this.destroyYouTube();
            return;
          }
          try {
            event.target.setVolume(45);
            event.target.playVideo();
            this.emitStatus("playing");
          } catch {
            // ignore player errors
          }
        },
        onError: () => {
          // Fallback to built-in synth if YouTube video blocks embedding
          this.destroyYouTube();
          if (this.isPlaying) {
            this.emitStatus("fallback");
            void this.startSynthLoop(this.mode);
          }
        },
      },
    });
  }

  private destroyYouTube() {
    if (this.ytPlayer) {
      try {
        this.ytPlayer.stopVideo?.();
        this.ytPlayer.destroy?.();
      } catch {
        // ignore destroy error
      }
      this.ytPlayer = null;
    }
    if (this.ytContainer) {
      try {
        this.ytContainer.remove();
      } catch {
        // ignore DOM remove error
      }
      this.ytContainer = null;
    }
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

    if (barStep === 0) {
      const chordIdx = Math.floor(this.step / 8);
      this.playChord(mode, chordIdx);
    }

    if (mode === "normal") {
      if (barStep === 0 || barStep === 3 || barStep === 4) {
        this.playKick();
      }
      if (barStep === 2 || barStep === 6) {
        this.playSnare();
      }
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
    this.activeCustomUrl = null;
    this.emitStatus("idle");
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
    this.destroyYouTube();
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
