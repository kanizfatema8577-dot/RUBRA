/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { eventBus } from '../core/EventBus.js';

/**
 * AudioManager Subsystem
 * Implements high-fidelity, high-performance procedural audio synthesis for RUBRA
 * using the Web Audio API. Decouples dependencies on static MP3 assets by generating
 * rich atmospheric soundscapes, epoch transitions, tactile impacts, and game cues procedurally.
 */
class AudioManager {
  constructor() {
    this.ctx = null;
    this.isMuted = false; // Default sound = ON
    
    // Master Gain for smooth absolute volume ducking
    this.masterGain = null;

    // Dynamics Compressor node to prevent distortion from overlapping sounds
    this.compressor = null;

    // Ambient procedural components
    this.ambientOsc1 = null;
    this.ambientOsc2 = null;
    this.ambientGain = null;
    
    // Wind/Atmosphere noise generator
    this.windSource = null;
    this.windFilter = null;
    this.windGain = null;
    this.windModulatorInterval = null;

    // Keep track of active era to handle transitions
    this.currentEra = 'now';

    // Subscriptions to EventBus
    this.unsubs = [];

    // Auto load user mute preference
    this.loadMutePreference();
  }

  /**
   * Load previous audio setting from local storage
   */
  loadMutePreference() {
    try {
      const saved = localStorage.getItem('rubra_audio_muted');
      if (saved !== null) {
        this.isMuted = saved === 'true';
      } else {
        this.isMuted = false; // Default is sound ON
      }
    } catch (e) {
      console.warn('AudioManager: Failed to read mute preference from localStorage.', e);
      this.isMuted = false;
    }
  }

  /**
   * Persist user mute preference
   */
  saveMutePreference() {
    try {
      localStorage.setItem('rubra_audio_muted', this.isMuted.toString());
    } catch (e) {
      console.warn('AudioManager: Failed to write mute preference to localStorage.', e);
    }
  }

  /**
   * Lazy-initialize the Web Audio Context and Node Graph
   */
  init() {
    if (this.ctx) {
      // Resume context if suspended (browser security policy fallback)
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        console.warn('AudioManager: Web Audio API not supported in this browser.');
        return;
      }

      this.ctx = new AudioContextClass();
      
      // Setup Dynamics Compressor to prevent distortion on overlapping sounds
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-24, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(30, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

      // Establish master volume gain node at 40% volume limit
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.4, this.ctx.currentTime);
      
      // Connect: Sources -> Compressor -> Master Gain -> Destination
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Start the core ambient sound engine
      this.startAmbient();

      // Hook up automated EventBus triggers
      this.setupEventBindings();

    } catch (err) {
      console.error('AudioManager: AudioContext initialization failed.', err);
    }
  }

  /**
   * Bind event listeners to automate background soundscapes and interaction effects
   */
  setupEventBindings() {
    // 1. Civilization/Era change transitions
    const unsubCiv = eventBus.on('civ:panelChange', (payload) => {
      if (payload && payload.era) {
        this.transitionToEra(payload.era);
      }
    });

    // 2. Physical brick hits in Hero section
    const unsubHit = eventBus.on('brick:hit', (payload) => {
      // Scale intensity based on hit sequence count
      const count = (payload && payload.count) || 1;
      const vol = Math.min(1.2, 0.45 + count * 0.15);
      this.playThud(vol, 0.75);
    });

    // 3. Perfect precision alignment chime
    const unsubPrecision = eventBus.on('precision-combo', (combo) => {
      this.playPrecisionChime(combo);
    });

    // 4. Stacking game collapse trigger
    const unsubCollapse = eventBus.on('game-status-changed', (status) => {
      if (status === 'collapsed') {
        // Play deep structural thunder crash & game over sound
        this.playGameOver();
      } else if (status === 'playing') {
        // Click and reset
        this.playClick();
      }
    });

    this.unsubs = [unsubCiv, unsubHit, unsubPrecision, unsubCollapse];
  }

  /**
   * Set user mute state and gracefully slide volume levels to prevent clicks/pops
   * @param {boolean} muted - New mute target
   */
  setMute(muted) {
    this.isMuted = !!muted;
    this.saveMutePreference();

    if (this.isMuted) {
      if (this.masterGain && this.ctx) {
        // Ramp master gain to 0 over 0.2s before suspending context
        this.masterGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
        setTimeout(() => {
          if (this.isMuted && this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend();
          }
        }, 220);
      }
    } else {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        this.masterGain.gain.exponentialRampToValueAtTime(0.4, this.ctx.currentTime + 0.3);
      }
    }

    eventBus.emit('audio:mute-changed', this.isMuted);
  }

  /**
   * Return active mute status
   * @returns {boolean}
   */
  getMuted() {
    return this.isMuted;
  }

  /**
   * Generate continuous procedural thermal kiln furnace hum and sand/ash winds
   */
  startAmbient() {
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. Dual-oscillator low beating frequency (Kiln core humming)
    this.ambientOsc1 = this.ctx.createOscillator();
    this.ambientOsc2 = this.ctx.createOscillator();
    this.ambientGain = this.ctx.createGain();

    this.ambientOsc1.type = 'sine';
    this.ambientOsc1.frequency.setValueAtTime(52.0, now); // Low Ab/G key hum

    this.ambientOsc2.type = 'sine';
    this.ambientOsc2.frequency.setValueAtTime(52.4, now); // Subtle 0.4Hz beat detuning for spatial movement

    this.ambientGain.gain.setValueAtTime(0.001, now);
    // Smoothly lift the kiln hum level to a comfortable atmospheric level
    this.ambientGain.gain.linearRampToValueAtTime(0.09, now + 4.0);

    this.ambientOsc1.connect(this.ambientGain);
    this.ambientOsc2.connect(this.ambientGain);
    this.ambientGain.connect(this.masterGain);

    this.ambientOsc1.start(now);
    this.ambientOsc2.start(now);

    // 2. Procedural White Noise generator for organic wind gusts
    this.startWindNoise();
  }

  /**
   * Synthesize organic, resonant white noise to build natural breeze
   */
  startWindNoise() {
    if (!this.ctx) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = sampleRate * 2.0;
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    // Fill buffer with random white noise distribution
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2.0 - 1.0;
    }

    this.windSource = this.ctx.createBufferSource();
    this.windSource.buffer = buffer;
    this.windSource.loop = true;

    // Create narrow resonant filter to turn noise into hollow wind
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.setValueAtTime(130, this.ctx.currentTime);
    this.windFilter.Q.setValueAtTime(2.5, this.ctx.currentTime);

    this.windGain = this.ctx.createGain();
    this.windGain.gain.setValueAtTime(0.024, this.ctx.currentTime);

    this.windSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);

    this.windSource.start();

    // Dynamically modulate the filter to simulate gusting bellows
    const modulate = () => {
      if (!this.ctx || this.isMuted || !this.windFilter) return;
      const t = this.ctx.currentTime;
      
      // Infinite organic sinewave oscillations
      const frequencyTarget = 120 + Math.sin(t * 0.35) * 45 + Math.cos(t * 0.8) * 15;
      this.windFilter.frequency.linearRampToValueAtTime(frequencyTarget, t + 1.0);
    };

    // Cycle every second
    this.windModulatorInterval = setInterval(modulate, 1000);
  }

  /**
   * Seamless transition between historical era atmosphere profiles
   * @param {string} era - 'mesopotamia' | 'egypt' | 'rome' | 'industrial' | 'now'
   */
  transitionToEra(era) {
    this.currentEra = era;
    if (this.isMuted || !this.ctx || !this.windFilter || !this.windGain || !this.ambientGain) return;

    const now = this.ctx.currentTime;
    const rampTime = 2.5; // smooth blend duration

    switch (era) {
      case 'mesopotamia':
        // Desert heat wind (hollow, low resonance)
        this.windFilter.type = 'bandpass';
        this.windFilter.frequency.exponentialRampToValueAtTime(140, now + rampTime);
        this.windFilter.Q.linearRampToValueAtTime(1.8, now + rampTime);
        this.windGain.gain.linearRampToValueAtTime(0.05, now + rampTime);
        
        this.ambientGain.gain.linearRampToValueAtTime(0.08, now + rampTime);
        this.ambientOsc1.frequency.exponentialRampToValueAtTime(52.0, now + rampTime); // G1
        this.ambientOsc2.frequency.exponentialRampToValueAtTime(52.4, now + rampTime);
        break;

      case 'egypt':
        // Dry sand ochre whispers (whistling high-resonance filter)
        this.windFilter.type = 'bandpass';
        this.windFilter.frequency.exponentialRampToValueAtTime(260, now + rampTime);
        this.windFilter.Q.linearRampToValueAtTime(4.5, now + rampTime);
        this.windGain.gain.linearRampToValueAtTime(0.035, now + rampTime);
        
        this.ambientGain.gain.linearRampToValueAtTime(0.06, now + rampTime);
        this.ambientOsc1.frequency.exponentialRampToValueAtTime(58.27, now + rampTime); // A#1
        this.ambientOsc2.frequency.exponentialRampToValueAtTime(58.67, now + rampTime);
        break;

      case 'rome':
        // Majestic cathedral organ hum (rich sub bass with double volume)
        this.windFilter.type = 'lowpass';
        this.windFilter.frequency.exponentialRampToValueAtTime(190, now + rampTime);
        this.windFilter.Q.linearRampToValueAtTime(1.2, now + rampTime);
        this.windGain.gain.linearRampToValueAtTime(0.04, now + rampTime);
        
        this.ambientGain.gain.linearRampToValueAtTime(0.14, now + rampTime);
        this.ambientOsc1.frequency.exponentialRampToValueAtTime(65.41, now + rampTime); // C2
        this.ambientOsc2.frequency.exponentialRampToValueAtTime(65.81, now + rampTime);
        break;

      case 'industrial':
        // Factory steam pressure and heavy rhythmic boiler rumbling
        this.windFilter.type = 'lowpass';
        this.windFilter.frequency.exponentialRampToValueAtTime(90, now + rampTime);
        this.windFilter.Q.linearRampToValueAtTime(3.0, now + rampTime);
        this.windGain.gain.linearRampToValueAtTime(0.09, now + rampTime);
        
        this.ambientGain.gain.linearRampToValueAtTime(0.16, now + rampTime);
        this.ambientOsc1.frequency.exponentialRampToValueAtTime(43.65, now + rampTime); // F1
        this.ambientOsc2.frequency.exponentialRampToValueAtTime(44.05, now + rampTime);
        break;

      case 'now':
      default:
        // Clinical, sterile digital silent vacuum
        this.windFilter.type = 'lowpass';
        this.windFilter.frequency.exponentialRampToValueAtTime(40, now + rampTime);
        this.windFilter.Q.linearRampToValueAtTime(0.5, now + rampTime);
        this.windGain.gain.linearRampToValueAtTime(0.004, now + rampTime);
        
        this.ambientGain.gain.linearRampToValueAtTime(0.03, now + rampTime);
        this.ambientOsc1.frequency.exponentialRampToValueAtTime(52.0, now + rampTime); // G1
        this.ambientOsc2.frequency.exponentialRampToValueAtTime(52.4, now + rampTime);
        break;
    }
  }

  /**
   * Synthesize an earthy, high-mass thud/impact sound for brick contact
   * @param {number} volume - Volume scale coefficient
   * @param {number} duration - Tail ringing out length
   */
  playThud(volume = 1.0, duration = 0.8) {
    if (this.isMuted || !this.ctx) return;
    this.init();

    const now = this.ctx.currentTime;

    // 1. Heavy Sub sine bass drop
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(70.0, now);
    subOsc.frequency.exponentialRampToValueAtTime(10.0, now + duration);
    
    subGain.gain.setValueAtTime(volume * 0.75, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    subOsc.connect(subGain);
    subGain.connect(this.compressor || this.masterGain);

    // 2. High-frequency click crack representing immediate ceramic collision
    const clickOsc = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    const clickFilter = this.ctx.createBiquadFilter();

    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(220.0, now);
    clickOsc.frequency.exponentialRampToValueAtTime(40.0, now + 0.12);

    clickFilter.type = 'lowpass';
    clickFilter.frequency.setValueAtTime(250.0, now);

    clickGain.gain.setValueAtTime(volume * 0.28, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    clickOsc.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(this.compressor || this.masterGain);

    // Launch synthesizers
    subOsc.start(now);
    subOsc.stop(now + duration + 0.1);

    clickOsc.start(now);
    clickOsc.stop(now + 0.15);
  }

  /**
   * Synthesize a crisp triangle click to represent mechanical switch actions or brick drops
   */
  playClick() {
    if (this.isMuted || !this.ctx) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440.0, now);
    osc.frequency.setValueAtTime(110.0, now + 0.024);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.compressor || this.masterGain);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  /**
   * Synthesize structural wooden creaks under extreme stress
   * @param {number} volume - Volume scale coefficient
   */
  playCreak(volume = 0.5) {
    if (this.isMuted || !this.ctx) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(75.0, now);
    osc.frequency.linearRampToValueAtTime(105.0, now + 0.28);
    osc.frequency.linearRampToValueAtTime(85.0, now + 0.45);

    // Apply lowpass to make it sound hollow and organic rather than electronic
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140.0, now);

    gain.gain.setValueAtTime(volume * 0.04, now);
    gain.gain.linearRampToValueAtTime(volume * 0.01, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.compressor || this.masterGain);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  /**
   * Synthesize a pristine pentatonic chime ring out for consecutive perfect alignment stack hits
   * @param {number} combo - Alignment combo sequence (scales frequency notes)
   */
  playPrecisionChime(combo = 1) {
    if (this.isMuted || !this.ctx) return;
    this.init();

    const now = this.ctx.currentTime;
    const pentatonicNotes = [440.0, 493.88, 554.37, 659.25, 739.99, 880.0]; // A4, B4, C#5, E5, F#5, A5
    const noteIndex = Math.min(pentatonicNotes.length - 1, combo - 1);
    const frequency = pentatonicNotes[noteIndex];

    const carrier = this.ctx.createOscillator();
    const modulator = this.ctx.createOscillator();
    const fmGain = this.ctx.createGain();
    const envelope = this.ctx.createGain();

    // FM Frequency Synthesis
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(frequency, now);

    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(frequency * 1.5, now); // perfect fifth modulator ratio

    fmGain.gain.setValueAtTime(180, now); // modulation depth
    fmGain.gain.exponentialRampToValueAtTime(5, now + 1.2);

    envelope.gain.setValueAtTime(0.14, now);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    modulator.connect(fmGain);
    fmGain.connect(carrier.frequency);
    carrier.connect(envelope);
    envelope.connect(this.compressor || this.masterGain);

    carrier.start(now);
    modulator.start(now);

    carrier.stop(now + 1.5);
    modulator.stop(now + 1.5);
  }

  /**
   * Synthesize normal stack brick landing sound
   */
  playNormalStack(volume = 0.6) {
    if (this.isMuted || !this.ctx) return;
    this.init();
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, now);
    
    gain.gain.setValueAtTime(volume * 0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.compressor || this.masterGain);
    
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /**
   * Synthesize a block slicing/cut sound when overhang is discarded
   */
  playBlockCut() {
    if (this.isMuted || !this.ctx) return;
    this.init();
    const now = this.ctx.currentTime;
    
    // Noise burst for chisel/scrape sound
    const bufferSize = this.ctx.sampleRate * 0.15; // 150ms scrape
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
       data[i] = Math.random() * 2.0 - 1.0;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.12);
    filter.Q.setValueAtTime(3.0, now);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.compressor || this.masterGain);
    
    noise.start(now);
    noise.stop(now + 0.15);
    
    // Also a subtle high click for the snap
    const click = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    click.type = 'sine';
    click.frequency.setValueAtTime(1500, now);
    click.frequency.exponentialRampToValueAtTime(400, now + 0.05);
    
    clickGain.gain.setValueAtTime(0.08, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    
    click.connect(clickGain);
    clickGain.connect(this.compressor || this.masterGain);
    click.start(now);
    click.stop(now + 0.06);
  }

  /**
   * Synthesize a majestic ascending triad arpeggio for achievement unlocks
   */
  playAchievementUnlocked() {
    if (this.isMuted || !this.ctx) return;
    this.init();
    const now = this.ctx.currentTime;
    
    const playTone = (freq, delay, dur) => {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now + delay);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2.0, now + delay); // harmonic octave
      
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(0.15, now + delay + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.compressor || this.masterGain);
      
      osc1.start(now + delay);
      osc2.start(now + delay);
      osc1.stop(now + delay + dur + 0.05);
      osc2.stop(now + delay + dur + 0.05);
    };
    
    // A major triad arpeggio (A4 -> C#5 -> E5 -> A5)
    playTone(440.00, 0.0, 0.4);
    playTone(554.37, 0.10, 0.4);
    playTone(659.25, 0.20, 0.4);
    playTone(880.00, 0.30, 0.7);
  }

  /**
   * Synthesize a dramatic descending collapse for Game Over
   */
  playGameOver() {
    if (this.isMuted || !this.ctx) return;
    this.init();
    const now = this.ctx.currentTime;
    
    // 1. Descending pitch sweep
    const sweep = this.ctx.createOscillator();
    const sweepGain = this.ctx.createGain();
    
    sweep.type = 'sawtooth';
    sweep.frequency.setValueAtTime(180, now);
    sweep.frequency.linearRampToValueAtTime(45, now + 0.8);
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(60, now + 0.8);
    
    sweepGain.gain.setValueAtTime(0.15, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    
    sweep.connect(filter);
    filter.connect(sweepGain);
    sweepGain.connect(this.compressor || this.masterGain);
    
    sweep.start(now);
    sweep.stop(now + 0.9);
    
    // 2. Heavy crash and creak
    this.playThud(1.4, 2.0);
    this.playCreak(1.3);
  }

  /**
   * Teardown procedural nodes and unsubscribe EventBus listeners
   */
  destroy() {
    this.unsubs.forEach(unsub => unsub());
    this.unsubs = [];

    if (this.windModulatorInterval) {
      clearInterval(this.windModulatorInterval);
      this.windModulatorInterval = null;
    }

    if (this.ambientOsc1) {
      try { this.ambientOsc1.stop(); } catch (e) {}
      this.ambientOsc1 = null;
    }
    if (this.ambientOsc2) {
      try { this.ambientOsc2.stop(); } catch (e) {}
      this.ambientOsc2 = null;
    }
    if (this.windSource) {
      try { this.windSource.stop(); } catch (e) {}
      this.windSource = null;
    }

    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}

export const audioManager = new AudioManager();
export default audioManager;
