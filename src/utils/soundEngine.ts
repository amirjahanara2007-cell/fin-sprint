import type { ReactionKind } from '../game/types';

/**
 * Cinema-grade procedural Web Audio studio tailored for a sovereign trading desk:
 * combines warm analog-style detuned pads, tactile mechanical ticks, filtered air whooshes,
 * sub-bass impacts, and lush harmonic chords with zero external audio asset latency.
 */
class SovereignSoundStudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (!this.muted) {
      this.playExecutiveConfirm();
    }
    return this.muted;
  }

  private playFilteredVoice(opts: {
    freq: number;
    endFreq?: number;
    duration: number;
    type: OscillatorType;
    volume: number;
    delay?: number;
    attack?: number;
    filterFreq?: number;
    detune?: number;
  }): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const delay = opts.delay ?? 0;
    const attack = opts.attack ?? 0.014;
    const now = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = opts.type;
    osc.frequency.setValueAtTime(opts.freq, now);
    if (opts.detune) osc.detune.setValueAtTime(opts.detune, now);
    if (opts.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, opts.endFreq), now + opts.duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(opts.filterFreq ?? 2400, now);
    filter.Q.setValueAtTime(1.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + opts.duration + 0.03);
  }

  private playAirWhoosh(duration: number, startHz: number, endHz: number, volume = 0.045, delay = 0): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.6;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startHz, now);
    filter.frequency.exponentialRampToValueAtTime(endHz, now + duration);
    filter.Q.setValueAtTime(2.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  /** Luxury watch-crown subtle hover click */
  public playHoverTick(): void {
    const pitchJitter = 1 + (Math.random() * 0.08 - 0.04);
    this.playFilteredVoice({
      freq: 1320 * pitchJitter,
      endFreq: 980,
      duration: 0.038,
      type: 'triangle',
      volume: 0.022,
      attack: 0.004,
      filterFreq: 3200,
    });
  }

  /** Weighty executive seal / confirmation chime */
  public playExecutiveConfirm(): void {
    // Warm sub-bass body thump
    this.playFilteredVoice({
      freq: 135,
      endFreq: 68,
      duration: 0.14,
      type: 'sine',
      volume: 0.12,
      attack: 0.006,
      filterFreq: 300,
    });
    // Crisp glassy trading-bell harmonic pair
    this.playFilteredVoice({
      freq: 523.25,
      duration: 0.18,
      type: 'triangle',
      volume: 0.055,
      delay: 0.015,
      filterFreq: 2800,
    });
    this.playFilteredVoice({
      freq: 783.99,
      duration: 0.24,
      type: 'sine',
      volume: 0.045,
      delay: 0.04,
      filterFreq: 3400,
    });
  }

  public playDecisionClick(): void {
    this.playExecutiveConfirm();
  }

  /** Sleek velvet air sweep + muted emerald chord between chapters */
  public playSprintTransition(): void {
    this.playAirWhoosh(0.24, 340, 1450, 0.04);
    this.playFilteredVoice({
      freq: 293.66,
      duration: 0.24,
      type: 'triangle',
      volume: 0.05,
      delay: 0.04,
      filterFreq: 1600,
    });
    this.playFilteredVoice({
      freq: 440,
      duration: 0.28,
      type: 'sine',
      volume: 0.045,
      delay: 0.09,
      filterFreq: 2200,
    });
  }

  /** Distinct rich musical signature for each investor philosophy (all charismatic, none punitive!) */
  public playReactionSound(kind: ReactionKind): void {
    // Tactile stamp thump at t=0
    this.playFilteredVoice({
      freq: 118,
      endFreq: 58,
      duration: 0.16,
      type: 'sine',
      volume: 0.13,
      attack: 0.006,
      filterFreq: 260,
    });

    switch (kind) {
      case 'bull_surge': {
        // Ascending lush major-9th wealth momentum chord
        const notes = [329.63, 415.3, 493.88, 659.25, 739.99];
        notes.forEach((f, idx) => {
          this.playFilteredVoice({
            freq: f,
            duration: 0.42,
            type: idx < 2 ? 'triangle' : 'sine',
            volume: 0.062,
            delay: 0.04 + idx * 0.065,
            filterFreq: 2600,
          });
        });
        this.playAirWhoosh(0.26, 520, 2400, 0.032, 0.02);
        break;
      }
      case 'gold_vault': {
        // Metallic vault lock + crystalline coin resonance
        this.playFilteredVoice({
          freq: 220,
          endFreq: 165,
          duration: 0.08,
          type: 'square',
          volume: 0.03,
          filterFreq: 700,
        });
        this.playFilteredVoice({
          freq: 880,
          duration: 0.36,
          type: 'sine',
          volume: 0.065,
          delay: 0.06,
          filterFreq: 3800,
        });
        this.playFilteredVoice({
          freq: 1318.5,
          duration: 0.44,
          type: 'sine',
          volume: 0.048,
          delay: 0.13,
          detune: 4,
          filterFreq: 4200,
        });
        break;
      }
      case 'fortress': {
        // Deep velvet sovereign pad chord (warm Cmaj7/G stability)
        [196.0, 261.63, 329.63, 392.0].forEach((f, idx) => {
          this.playFilteredVoice({
            freq: f,
            duration: 0.56,
            type: 'triangle',
            volume: 0.055,
            delay: idx * 0.035,
            attack: 0.04,
            filterFreq: 1450,
            detune: idx % 2 === 0 ? -4 : 4,
          });
        });
        break;
      }
      case 'chess_master': {
        // Crisp wooden chess-piece tap + sophisticated Rhodes-like minor9 resolve
        this.playFilteredVoice({
          freq: 380,
          endFreq: 190,
          duration: 0.055,
          type: 'triangle',
          volume: 0.08,
          attack: 0.003,
          filterFreq: 1200,
        });
        [349.23, 440.0, 523.25, 659.25].forEach((f, idx) => {
          this.playFilteredVoice({
            freq: f,
            duration: 0.42,
            type: 'sine',
            volume: 0.055,
            delay: 0.05 + idx * 0.06,
            filterFreq: 2500,
          });
        });
        break;
      }
      case 'high_voltage': {
        // High-conviction dramatic synth brass swell (bold, energetic, never error-buzz!)
        [146.83, 293.66, 440.0, 587.33].forEach((f, idx) => {
          this.playFilteredVoice({
            freq: f,
            duration: 0.45,
            type: idx === 0 ? 'sawtooth' : 'triangle',
            volume: idx === 0 ? 0.04 : 0.06,
            delay: idx * 0.055,
            filterFreq: 1900,
          });
        });
        this.playAirWhoosh(0.28, 380, 1900, 0.036, 0.04);
        break;
      }
    }
  }

  /** Dramatic orchestral wealth reveal fanfare for the famous caricature finale */
  public playGrandFinaleFanfare(): void {
    this.playAirWhoosh(0.55, 220, 2800, 0.05, 0);
    // Deep cinematic sub swell
    this.playFilteredVoice({
      freq: 98.0,
      duration: 1.25,
      type: 'sine',
      volume: 0.14,
      delay: 0.08,
      attack: 0.12,
      filterFreq: 260,
    });
    // Rich rising emerald brass/chime major-9th arpeggio
    const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      this.playFilteredVoice({
        freq,
        duration: 0.72 + idx * 0.08,
        type: idx < 3 ? 'triangle' : 'sine',
        volume: 0.065,
        delay: 0.12 + idx * 0.08,
        attack: 0.025,
        detune: idx % 2 === 0 ? -5 : 5,
        filterFreq: 3000,
      });
    });
  }

  /** Charismatic spotlight click when interacting with the famous caricature */
  public playCaricatureCue(): void {
    this.playFilteredVoice({
      freq: 480,
      endFreq: 690,
      duration: 0.12,
      type: 'triangle',
      volume: 0.06,
      attack: 0.008,
      filterFreq: 2600,
    });
    this.playFilteredVoice({
      freq: 987.77,
      duration: 0.28,
      type: 'sine',
      volume: 0.048,
      delay: 0.06,
      filterFreq: 3600,
    });
  }
}

export const soundEngine = new SovereignSoundStudio();
