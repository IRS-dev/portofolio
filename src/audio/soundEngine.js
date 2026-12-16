// Clean Audio Engine playing Lukrembo - Rose (/audio/rose.mp3) + subtle Web Audio UI SFX
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.sfxGain = null;

    this.trackUrl = `${import.meta.env.BASE_URL}audio/rose.mp3`;
    this.trackTitle = 'Lukrembo — Rose';
    this.audioEl = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.24;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  async toggle() {
    if (this.enabled) {
      this.stopMusic();
      this.enabled = false;
      return { enabled: false };
    }

    this.ensureContext();
    this.enabled = true;
    this.playClick(580);

    try {
      if (!this.audioEl) {
        this.audioEl = new Audio(this.trackUrl);
        this.audioEl.loop = true;
        this.audioEl.preload = 'auto';
        this.audioEl.volume = 0.42;
      }
      await this.audioEl.play();
    } catch (_) {
      // Autoplay / play failure handled silently
      this.enabled = false;
    }

    return { enabled: this.enabled };
  }

  stopMusic() {
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  playHover() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.04);
    gain.gain.setValueAtTime(0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  playClick(freq = 520) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, t + 0.06);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  playDiskRead() {
    if (!this.enabled || !this.ctx) return;
    [0, 0.09, 0.19, 0.31].forEach((offset, idx) => {
      const t = this.ctx.currentTime + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(140 + (idx % 2) * 55, t);
      gain.gain.setValueAtTime(0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.055);
    });
  }
}

export const soundEngine = new SoundEngine();
