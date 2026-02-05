
import { Emotion } from '../types';

class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: { osc: OscillatorNode; gain: GainNode }[] = [];
  private isPlaying = false;
  private currentEmotion: Emotion = Emotion.NEUTRAL;
  private interval: number | null = null;

  private scales = {
    [Emotion.HAPPY]: [261.63, 293.66, 329.63, 392.00, 440.00], // Do Mayor Pentatónica
    [Emotion.BLUSH]: [349.23, 392.00, 440.00, 523.25, 587.33], // Fa Mayor
    [Emotion.NEUTRAL]: [440.00, 493.88, 523.25, 587.33, 659.25], // La menor
    [Emotion.SAD]: [220.00, 246.94, 261.63, 329.63, 392.00], // La menor (grave)
    [Emotion.ANGRY]: [110.00, 116.54, 138.59, 146.83], // Disonante
    [Emotion.SURPRISED]: [523.25, 587.33, 659.25, 783.99, 880.00] // Agudo
  };

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.masterGain.gain.setValueAtTime(0.1, this.ctx.currentTime);
  }

  // Efecto de sonido corto para los botones
  playClickSound() {
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    // Un tono agudo y corto (como un blip de UI)
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.1);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  setMood(emotion: Emotion) {
    this.currentEmotion = emotion;
    if (this.isPlaying) {
      this.updateAtmosphere();
    }
  }

  private updateAtmosphere() {
    if (!this.ctx || !this.masterGain) return;
    
    // Suavizar la salida de los osciladores anteriores
    const now = this.ctx.currentTime;
    this.oscillators.forEach(({ gain, osc }) => {
      gain.gain.linearRampToValueAtTime(0, now + 1.5);
      setTimeout(() => osc.stop(), 1600);
    });
    this.oscillators = [];
    
    const scale = this.scales[this.currentEmotion] || this.scales[Emotion.NEUTRAL];

    // Nuevas capas atmosféricas basadas en la emoción
    [0, 2, 4].forEach((idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(scale[idx] / 2, now);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 3);
      
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start();
      
      this.oscillators.push({ osc, gain });
    });

    if (this.interval) window.clearInterval(this.interval);
    // Melodía aleatoria que cambia de ritmo según la emoción
    const melodySpeed = this.currentEmotion === Emotion.SAD ? 4000 : 2500;
    this.interval = window.setInterval(() => this.playRandomNote(), melodySpeed);
  }

  private playRandomNote() {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    
    const scale = this.scales[this.currentEmotion] || this.scales[Emotion.NEUTRAL];
    const freq = scale[Math.floor(Math.random() * scale.length)];
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.02, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(now + 2.5);
  }

  private stopOscillators() {
    const now = this.ctx?.currentTime || 0;
    this.oscillators.forEach(({ osc, gain }) => {
      gain.gain.linearRampToValueAtTime(0, now + 0.5);
      setTimeout(() => {
        try { osc.stop(); } catch(e) {}
      }, 600);
    });
    this.oscillators = [];
  }

  toggle() {
    this.init();
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  private start() {
    if (this.ctx?.state === 'suspended') this.ctx.resume();
    this.isPlaying = true;
    this.updateAtmosphere();
  }

  private stop() {
    this.isPlaying = false;
    this.stopOscillators();
    if (this.interval) window.clearInterval(this.interval);
  }
}

export const audioService = new AudioService();
