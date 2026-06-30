/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { eventBus } from '../core/EventBus.js';
import { rubraSynth } from '../utils/audio';
import { stateManager } from '../core/StateManager.js';
import { gsap } from 'gsap';

/**
 * EasterEggs System
 * Coordinates all 6 unique luxury interaction secrets:
 * 1. "BRICK" Keyboard sequence
 * 2. 9-Click Brick Crack (gravity clay debris)
 * 3. 30+ Stacking Score Unlock (Master Builder Seal)
 * 4. Hidden Babylonian Testimonial
 * 5. Dynamic Cursor Smear Trail (canvas particle system)
 * 6. "SERIAL" Secret Registry Overlay
 */
class EasterEggs {
  constructor() {
    this.keyBuffer = [];
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.rafId = null;
    this.isTrailEnabled = true;
    
    this.shulgiRevealed = false;
    this.scoreUnlocked = false;
    this.serialUnlocked = false;

    // Handle mouse movements for smear trail
    this.onMouseMoveHandler = this.onMouseMove.bind(this);
    this.onResizeHandler = this.onResize.bind(this);
  }

  /**
   * Boot up and register event handlers
   */
  init() {
    if (typeof window === 'undefined') return;

    // 1. Create dynamic overlays and smear particle canvas
    this.createCanvas();
    this.createToastsContainer();

    // 2. Bind keyboard and global listener feeds
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('mousemove', this.onMouseMoveHandler);
    window.addEventListener('resize', this.onResizeHandler);

    // 3. Register with EventBus channels
    this.initEventBus();

    // 4. Start high-frequency canvas drawing loops
    this.tick();
  }

  /**
   * Instantiate overlay Canvas for smear trails and clay shards
   */
  createCanvas() {
    if (document.getElementById('rubra-easter-canvas')) return;

    this.canvas = document.createElement('canvas');
    this.canvas.id = 'rubra-easter-canvas';
    this.canvas.style.cssText = `
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 9998;
    `;
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.resizeCanvas();
  }

  /**
   * Prepare toast alert stack container
   */
  createToastsContainer() {
    if (document.getElementById('rubra-toasts-container')) return;

    const toasts = document.createElement('div');
    toasts.id = 'rubra-toasts-container';
    toasts.style.cssText = `
      position: fixed;
      bottom: 40px;
      left: 40px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      z-index: 10005;
      pointer-events: none;
    `;
    document.body.appendChild(toasts);
  }

  /**
   * Handle responsive dimensions updates
   */
  resizeCanvas() {
    if (this.canvas) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
  }

  onResize() {
    this.resizeCanvas();
  }

  /**
   * Stream mouse movements to push high-frequency trailing sparks
   */
  onMouseMove(e) {
    if (!this.isTrailEnabled) return;

    // Spawn 1-2 tiny kiln ember particles on mouse move
    const count = Math.random() > 0.5 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5 - 0.5,
        size: Math.random() * 2 + 1,
        color: Math.random() > 0.4 ? '#FF7040' : '#C4935A', // Kiln Red / Burnished Gold
        alpha: 1.0,
        decay: Math.random() * 0.02 + 0.015,
        gravity: -0.01, // Float slightly upwards
        type: 'spark'
      });
    }
  }

  /**
   * Create explosion debris at specified location (e.g. brick hit fault line)
   */
  spawnClayDebris(x, y, multiplier = 1.0) {
    const particleCount = Math.floor((Math.random() * 20 + 15) * multiplier);
    
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      
      this.particles.push({
        x: x || window.innerWidth / 2,
        y: y || window.innerHeight / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: Math.random() * 5 + 2,
        color: Math.random() > 0.5 ? '#C1440E' : '#7A2E10', // Terracotta/Marl tones
        alpha: 1.0,
        decay: Math.random() * 0.015 + 0.01,
        gravity: 0.18, // Fall downwards like physical shards
        type: 'debris'
      });
    }
  }

  /**
   * Listen to typing strokes to check secret keywords
   */
  handleKeyDown(e) {
    const key = e.key.toLowerCase();
    
    // Ignore non-character entries
    if (key.length !== 1) return;

    this.keyBuffer.push(key);
    if (this.keyBuffer.length > 20) {
      this.keyBuffer.shift();
    }

    const typedStr = this.keyBuffer.join('');

    // Keyword 1: "BRICK"
    if (typedStr.endsWith('brick')) {
      this.triggerBrickSequence();
      this.keyBuffer = [];
    }

    // Keyword 2: "SERIAL"
    if (typedStr.endsWith('serial')) {
      this.triggerSerialRegistry();
      this.keyBuffer = [];
    }

    // Keyword 3: "RUBRA"
    if (typedStr.endsWith('rubra')) {
      this.triggerRubraGenesis();
      this.keyBuffer = [];
    }

    // Keyword 4: "SHULGI" or "TESTIMONY"
    if (typedStr.endsWith('shulgi') || typedStr.endsWith('testimony')) {
      this.triggerShulgiTestimonial();
      this.keyBuffer = [];
    }
  }

  /**
   * Bind EventBus hooks for Game scores, brick crack hits, and certificates
   */
  initEventBus() {
    // 1. Brick Crack tracking (Hero click counts)
    eventBus.on('brick:hit', (data) => {
      if (!data) return;
      const { count, x, y } = data;

      if (count > 0 && count < 9) {
        // Subtle crack flash particles
        this.spawnClayDebris(x, y, 0.4);
        rubraSynth.playClick();
        this.triggerScreenShake(3);
      } else if (count === 9) {
        // Complete structural fracture burst
        this.spawnClayDebris(x, y, 2.5);
        rubraSynth.playThud(1.0, 1.4);
        this.triggerScreenShake(12);
        this.showToast('EASTER EGG 02', 'SOLIDITY CRACK // STRUCTURE FRACTURED', 'The core has split under continuous force. Reassembly initialized.');
      }
    });

    // 2. Score threshold check from MiniGame has been refactored to be called directly in MiniGame.js to avoid duplicate event listeners.

    // 3. Track registration completion from Provenance section
    eventBus.on('provenance:reserved', (serial) => {
      this.showToast('EASTER EGG 06', `REGISTRY SEED SECURED // SERIAL RUBRA-${serial}`, 'Your name has been committed to the Etruria digital ledger.');
    });
  }

  /**
   * Canvas Tick loop executing drawing mechanics at refresh rate
   */
  tick() {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = p.alpha;
      this.ctx.fillStyle = p.color;

      if (p.type === 'spark') {
        // Glowing round sparks
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Flare core
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size * 0.4, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        // Jagged clay chunks
        this.ctx.beginPath();
        this.ctx.moveTo(p.x - p.size, p.y - p.size);
        this.ctx.lineTo(p.x + p.size, p.y - p.size * 0.5);
        this.ctx.lineTo(p.x + p.size * 0.5, p.y + p.size);
        this.ctx.closePath();
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    this.rafId = requestAnimationFrame(this.tick.bind(this));
  }

  /**
   * Screenshake camera feedback effect
   */
  triggerScreenShake(intensity = 5) {
    const main = document.getElementById('root') || document.body;
    gsap.fromTo(main, 
      { x: () => (Math.random() - 0.5) * intensity, y: () => (Math.random() - 0.5) * intensity },
      { x: 0, y: 0, duration: 0.4, ease: 'rough', clearProps: 'transform' }
    );
  }

  /**
   * Display a clean luxury alert toast at bottom left
   */
  showToast(label, title, body) {
    const container = document.getElementById('rubra-toasts-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'rubra-easter-toast';
    toast.style.cssText = `
      background-color: #120F0D;
      border: 1px solid #C4935A;
      padding: 16px 24px;
      max-width: 320px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.8), 0 0 15px rgba(196,147,90,0.1);
      transform: translateX(-40px);
      opacity: 0;
      transition: all 0.4s var(--ease-luxury, cubic-bezier(0.25, 1, 0.5, 1));
      border-radius: 2px;
      pointer-events: auto;
    `;

    toast.innerHTML = `
      <div class="space-y-1">
        <span class="font-mono text-[8px] tracking-[0.3em] text-[#C1440E] uppercase block">${label}</span>
        <h4 class="font-serif text-bone text-xs font-light tracking-wider uppercase">${title}</h4>
        <p class="font-sans text-dust text-[10px] leading-relaxed opacity-80">${body}</p>
      </div>
    `;

    container.appendChild(toast);

    // Slide in
    setTimeout(() => {
      toast.style.transform = 'translateX(0)';
      toast.style.opacity = '1';
    }, 50);

    // Fade out and remove after 4.8 seconds
    setTimeout(() => {
      toast.style.transform = 'translateY(20px)';
      toast.style.opacity = '0';
      setTimeout(() => {
        toast.remove();
      }, 500);
    }, 4800);
  }

  /**
   * Trigger 1: Keyboard Sequence "BRICK"
   */
  triggerBrickSequence() {
    rubraSynth.playThud(1.2, 1.5);
    this.spawnClayDebris(window.innerWidth / 2, window.innerHeight / 2, 3.5);
    this.triggerScreenShake(15);
    this.showToast('EASTER EGG 01', 'COGNIZANCE CODE: "BRICK"', 'You have synchronized the matrix. The physical state vectors are locked.');
  }

  /**
   * Trigger 3: 30+ Stacking Score Master Builder Seal
   */
  triggerMasterBuilderUnlock() {
    rubraSynth.playThud(1.2, 1.8);
    this.showToast('EASTER EGG 03', 'MASTER BUILDER ACHIEVED', 'Score 30+ bypassed. You are admitted into the Golden Circle of the Kiln.');

    // Build gorgeous full-screen golden seal modal overlay
    const overlay = document.createElement('div');
    overlay.id = 'master-builder-seal-overlay';
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      background-color: rgba(8, 6, 4, 0.94);
      backdrop-filter: blur(10px);
      z-index: 10100;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.5s ease-out;
      padding: 24px;
    `;

    overlay.innerHTML = `
      <div class="max-w-md text-center space-y-8 relative">
        <!-- Rotating Gold Seal -->
        <div class="flex justify-center">
          <div class="w-32 h-32 rounded-full border border-gold flex items-center justify-center relative animate-[spin_20s_linear_infinite] shadow-[0_0_40px_rgba(196,147,90,0.2)]">
            <svg class="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
              <path id="sealPath" d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" fill="none" />
              <text font-family="monospace" font-size="7.5" fill="#C4935A" letter-spacing="2">
                <textPath href="#sealPath" startOffset="0%">• MASTER BUILDER SEAL • ORDER OF KILN FOUR </textPath>
              </text>
            </svg>
            <div class="w-20 h-20 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center font-serif text-gold text-2xl italic">
              R
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <span class="font-mono text-[9px] tracking-[0.4em] text-gold uppercase block">LEGENDARY COMPILATION UNLOCKED</span>
          <h3 class="font-serif text-bone font-light text-3xl">Architect of Ur</h3>
          <p class="font-sans text-dust text-xs leading-relaxed max-w-xs mx-auto text-justify">
            You have stacked thirty consecutive structural layers without failing, validating maximum material resilience. This seal marks your entry into the ancient registry of monument designers.
          </p>
        </div>

        <button
          id="close-seal-overlay-btn"
          class="px-8 py-3 border border-gold text-gold hover:bg-gold hover:text-void font-mono text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer"
        >
          RETURN TO CIVILIZATION
        </button>
      </div>
    `;

    document.body.appendChild(overlay);

    // Fade in
    setTimeout(() => {
      overlay.style.opacity = '1';
    }, 50);

    const closeBtn = overlay.querySelector('#close-seal-overlay-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        overlay.style.opacity = '0';
        setTimeout(() => {
          overlay.remove();
        }, 500);
      });
    }
  }

  /**
   * Trigger 4: Hidden Babylonian / Sumerian Testimonial
   */
  triggerShulgiTestimonial() {
    if (this.shulgiRevealed) return;
    this.shulgiRevealed = true;

    rubraSynth.playCreak();
    this.showToast('EASTER EGG 04', 'THE SUMERIAN TESTIMONY REVEALED', 'Archival clay inscription from 2094 BC decoded.');

    const tablet = document.createElement('div');
    tablet.id = 'shulgi-tablet-overlay';
    tablet.style.cssText = `
      position: fixed;
      inset: 0;
      background-color: rgba(5, 4, 3, 0.95);
      z-index: 10100;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.5s ease;
      padding: 24px;
    `;

    tablet.innerHTML = `
      <div class="max-w-lg border border-ash/80 bg-char p-8 md:p-12 space-y-8 rounded text-center relative shadow-2xl">
        <div class="stone-grain absolute inset-0 opacity-10 pointer-events-none"></div>

        <div class="space-y-2">
          <span class="font-mono text-[9px] tracking-[0.45em] text-kiln uppercase block">LOST RECORD // TABLET OF NIPPUR</span>
          <h3 class="font-serif font-light text-bone text-3xl">Lost Testimony of King Shulgi</h3>
        </div>

        <!-- Translated Text -->
        <p class="font-serif italic text-[#C4935A] text-base leading-relaxed text-center max-w-md mx-auto">
          "For my royal temple in Nippur, I demanded clay of the deepest Etruria ridges, purified by the active sun and fired forty-eight hours in the great red winds. It stood secure before the kings of the four quarters, and it shall stand proud when the stars themselves grow cold."
        </p>

        <div class="flex justify-center">
          <span class="font-mono text-[8px] text-dust/60 tracking-widest uppercase">TRANSLATED FROM SUMERIAN CUNEIFORM · ARCHIVAL RECONSTRUCTION</span>
        </div>

        <button
          id="close-tablet-btn"
          class="px-6 py-2.5 bg-kiln text-bone hover:bg-[#FF7040] font-mono text-[10px] tracking-widest uppercase transition-all duration-300 cursor-pointer"
        >
          CLOSE TABLET
        </button>
      </div>
    `;

    document.body.appendChild(tablet);

    setTimeout(() => {
      tablet.style.opacity = '1';
    }, 50);

    const closeBtn = tablet.querySelector('#close-tablet-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        tablet.style.opacity = '0';
        setTimeout(() => {
          tablet.remove();
          this.shulgiRevealed = false;
        }, 500);
      });
    }
  }

  /**
   * Trigger 5: Rubra Genesis Era Warp Secret
   */
  triggerRubraGenesis() {
    rubraSynth.playThud(1.0, 1.0);
    this.spawnClayDebris(window.innerWidth / 2, window.innerHeight / 2, 2.0);
    this.showToast('EASTER EGG 05', 'RUBRA GENESIS ENTRANCE', 'Sensing ancient clay resonance. Initiating deep audio timeline warp...');
    
    // Cycle audio eras dynamically to create an immersive sonic loop
    let cycles = 0;
    const eras = ['mesopotamia', 'egypt', 'rome', 'industrial', 'now'];
    const interval = setInterval(() => {
      if (cycles >= eras.length) {
        clearInterval(interval);
        return;
      }
      rubraSynth.updateTimelineEra(eras[cycles]);
      cycles++;
    }, 1200);
  }

  /**
   * Trigger 6: Serial Registry Special Access Page
   */
  triggerSerialRegistry() {
    if (this.serialUnlocked) return;
    this.serialUnlocked = true;

    rubraSynth.playClick();
    this.showToast('EASTER EGG 06', 'PRESTIGE REGISTER ACCESSED', 'Entering structural database master gate.');

    const registry = document.createElement('div');
    registry.id = 'serial-registry-overlay';
    registry.style.cssText = `
      position: fixed;
      inset: 0;
      background-color: rgba(8, 6, 4, 0.96);
      backdrop-filter: blur(12px);
      z-index: 10100;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.5s ease;
      padding: 24px;
    `;

    registry.innerHTML = `
      <div class="max-w-md border border-gold/40 bg-char p-8 space-y-6 rounded relative shadow-[0_0_50px_rgba(196,147,90,0.1)]">
        <div class="stone-grain absolute inset-0 opacity-10 pointer-events-none"></div>

        <div class="text-center space-y-2">
          <span class="font-mono text-[9px] tracking-[0.45em] text-gold uppercase block">PRESTIGE GATEWAY // SECURE DATABASE</span>
          <h3 class="font-serif font-light text-bone text-2xl tracking-wide">Archival Registry Log</h3>
        </div>

        <div class="space-y-3 font-mono text-[10px] text-dust tracking-wider leading-relaxed bg-void/50 p-4 border border-ash/40">
          <div class="flex justify-between"><span class="text-kiln">SYS_ID:</span> <span>RUBRA_CORE_INIT</span></div>
          <div class="flex justify-between"><span class="text-kiln">KILN_TEMP:</span> <span>1,020°C (STABLE)</span></div>
          <div class="flex justify-between"><span class="text-kiln">ACTIVE_SERI:</span> <span>RUBRA-000001 (COMMITTED)</span></div>
          <div class="flex justify-between"><span class="text-kiln">NEXT_SERI:</span> <span class="text-gold">RUBRA-000002 (RESERVED)</span></div>
          <div class="flex justify-between"><span class="text-kiln">HASH_KEY:</span> <span>F17DF8593-711A-42D3</span></div>
        </div>

        <p class="font-sans font-light text-dust text-xs leading-relaxed text-justify">
          The registry records the geological coordinates of each client. By establishing deep coherence, you have secured pre-authorized access.
        </p>

        <button
          id="close-registry-btn"
          class="w-full py-3 bg-gold text-void hover:bg-[#d6af7e] font-mono text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer"
        >
          DISMISS REGISTRY
        </button>
      </div>
    `;

    document.body.appendChild(registry);

    setTimeout(() => {
      registry.style.opacity = '1';
    }, 50);

    const closeBtn = registry.querySelector('#close-registry-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        registry.style.opacity = '0';
        setTimeout(() => {
          registry.remove();
          this.serialUnlocked = false;
        }, 500);
      });
    }
  }

  /**
   * Release and disconnect all global handlers on unmount
   */
  destroy() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
    window.removeEventListener('keydown', this.handleKeyDown.bind(this));
    window.removeEventListener('mousemove', this.onMouseMoveHandler);
    window.removeEventListener('resize', this.onResizeHandler);

    if (this.canvas) {
      this.canvas.remove();
    }
    
    const toasts = document.getElementById('rubra-toasts-container');
    if (toasts) {
      toasts.remove();
    }
  }
}

// Export singleton instance
export const easterEggs = new EasterEggs();
export default easterEggs;
