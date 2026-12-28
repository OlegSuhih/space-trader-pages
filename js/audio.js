// Space Trader // Dark Dossier — Procedural Web Audio Synthesizer

const MUTE_KEY = 'st_audio_muted';

class ProceduralAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this.ambientRunning = false;
    this.ambientNodes = [];
    this.noiseTimer = null;
    this.muted = (() => {
      try {
        return localStorage.getItem(MUTE_KEY) === '1';
      } catch (_) {
        return false;
      }
    })();
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.ambientGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();

    this.ambientGain.gain.value = 0.22;
    this.sfxGain.gain.value = 0.48;
    this.masterGain.gain.value = this.muted ? 0 : 0.75;

    this.ambientGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    return this.ctx;
  }

  unlock(startMuted = false) {
    if (startMuted) {
      this.setMuted(true);
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.muted) {
      this.startAmbient();
    }
  }

  isMuted() {
    return this.muted;
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch (_) {}
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.75, this.ctx.currentTime, 0.06);
    }
    if (!this.muted && this.ctx) {
      this.startAmbient();
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    if (!this.muted) this.playClick();
    return this.muted;
  }

  startAmbient() {
    if (this.ambientRunning) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.ambientRunning = true;

    const now = ctx.currentTime;

    // Deep station hull drone (2 detuned oscillators + lowpass)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 140;
    lp.Q.value = 1.4;
    lp.connect(this.ambientGain);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 46;
    const g1 = ctx.createGain();
    g1.gain.value = 0.14;
    osc1.connect(g1).connect(lp);
    osc1.start(now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 69.2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.18;
    osc2.connect(g2).connect(lp);
    osc2.start(now);

    // Subtle LFO breathing on lowpass filter
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 45;
    lfo.connect(lfoGain).connect(lp.frequency);
    lfo.start(now);

    // Filtered air-vent pink-ish noise buffer
    const bufLen = ctx.sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.035 * white) / 1.035;
      data[i] = lastOut * 1.8;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 320;
    bp.Q.value = 0.8;
    const ng = ctx.createGain();
    ng.gain.value = 0.16;
    noiseSrc.connect(bp).connect(ng).connect(this.ambientGain);
    noiseSrc.start(now);

    this.ambientNodes.push(osc1, osc2, lfo, noiseSrc);

    const scheduleStationBlip = () => {
      if (!this.ambientRunning) return;
      const delay = 4500 + Math.random() * 9000;
      this.noiseTimer = setTimeout(() => {
        if (!this.muted && this.ctx && this.ctx.state === 'running') {
          this._playStationTelemetry();
        }
        scheduleStationBlip();
      }, delay);
    };
    scheduleStationBlip();
  }

  _playStationTelemetry() {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const baseFreq = 620 + Math.random() * 900;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.setValueAtTime(baseFreq * (Math.random() > 0.5 ? 1.25 : 0.8), now + 0.07);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.035, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(g).connect(this.ambientGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  _tone({ freq = 440, freqEnd = null, type = 'sine', dur = 0.08, vol = 0.25, delay = 0 }) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(g).connect(this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noiseBurst({ dur = 0.08, freq = 900, vol = 0.18, delay = 0 }) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter).connect(g).connect(this.sfxGain);
    src.start(t0);
    src.stop(t0 + dur + 0.01);
  }

  playClick() {
    this._tone({ freq: 860, freqEnd: 520, type: 'triangle', dur: 0.045, vol: 0.18 });
  }

  playTab() {
    this._tone({ freq: 420, freqEnd: 680, type: 'sine', dur: 0.06, vol: 0.15 });
  }

  playTrade() {
    this._tone({ freq: 523.25, type: 'triangle', dur: 0.08, vol: 0.22, delay: 0 });
    this._tone({ freq: 783.99, type: 'triangle', dur: 0.12, vol: 0.24, delay: 0.065 });
  }

  playBank() {
    this._tone({ freq: 392, type: 'sine', dur: 0.09, vol: 0.22, delay: 0 });
    this._tone({ freq: 493.88, type: 'sine', dur: 0.09, vol: 0.22, delay: 0.07 });
    this._tone({ freq: 587.33, type: 'triangle', dur: 0.15, vol: 0.22, delay: 0.14 });
  }

  playStamp() {
    this._noiseBurst({ dur: 0.09, freq: 450, vol: 0.35 });
    this._tone({ freq: 145, freqEnd: 55, type: 'sawtooth', dur: 0.14, vol: 0.34 });
  }

  playError() {
    this._tone({ freq: 210, freqEnd: 140, type: 'sawtooth', dur: 0.12, vol: 0.25, delay: 0 });
    this._tone({ freq: 165, freqEnd: 110, type: 'sawtooth', dur: 0.14, vol: 0.25, delay: 0.1 });
  }

  playAlarm() {
    this._tone({ freq: 740, freqEnd: 520, type: 'sawtooth', dur: 0.16, vol: 0.28, delay: 0 });
    this._tone({ freq: 740, freqEnd: 520, type: 'sawtooth', dur: 0.18, vol: 0.28, delay: 0.2 });
  }

  playDark() {
    this._noiseBurst({ dur: 0.14, freq: 1400, vol: 0.16 });
    this._tone({ freq: 220, freqEnd: 130, type: 'triangle', dur: 0.22, vol: 0.24, delay: 0.04 });
    this._tone({ freq: 110, freqEnd: 78, type: 'sine', dur: 0.26, vol: 0.25, delay: 0.12 });
  }

  playRomance() {
    this._tone({ freq: 329.63, type: 'sine', dur: 0.18, vol: 0.2, delay: 0 });
    this._tone({ freq: 415.30, type: 'sine', dur: 0.22, vol: 0.2, delay: 0.09 });
    this._tone({ freq: 493.88, type: 'triangle', dur: 0.28, vol: 0.18, delay: 0.18 });
  }

  playTurn() {
    this._noiseBurst({ dur: 0.06, freq: 700, vol: 0.18, delay: 0 });
    this._tone({ freq: 180, freqEnd: 290, type: 'triangle', dur: 0.11, vol: 0.22, delay: 0.02 });
    this._tone({ freq: 440, freqEnd: 520, type: 'sine', dur: 0.09, vol: 0.18, delay: 0.11 });
  }

  playPowerShift() {
    this._noiseBurst({ dur: 0.2, freq: 350, vol: 0.3, delay: 0 });
    this._tone({ freq: 130, freqEnd: 62, type: 'sawtooth', dur: 0.35, vol: 0.3, delay: 0 });
    this._tone({ freq: 520, freqEnd: 260, type: 'square', dur: 0.25, vol: 0.18, delay: 0.15 });
  }

  playConsume() {
    this._tone({ freq: 260, freqEnd: 780, type: 'sine', dur: 0.25, vol: 0.24, delay: 0 });
    this._tone({ freq: 620, freqEnd: 390, type: 'triangle', dur: 0.22, vol: 0.18, delay: 0.18 });
  }
}

export const audio = new ProceduralAudio();