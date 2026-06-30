/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { eventBus } from '../core/EventBus.js';
import { stateManager } from '../core/StateManager.js';
import { deviceDetect } from '../core/DeviceDetect.js';
import { ThreeBrick } from '../engine/ThreeBrick.js';
import { ParticleSystem } from '../engine/ParticleSystem.js';

/**
 * HeroSection
 * Coordinates the main screen presentation view, including the Three.js Stage, 
 * the floating dust ParticleSystem canvas layer, resizing bounds, and user interaction coordinates.
 */
export class HeroSection {
  constructor() {
    this.container = null;
    this.brickWrapper = null;
    this.dustCanvas = null;
    this.threeBrick = null;
    this.particleSystem = null;
    this.clickCount = 0;
    this.isReassembling = false;
    this.isPaused = false;
    
    this.mouseMoveHandler = this.onMouseMove.bind(this);
    this.clickHandler = this.onBrickClick.bind(this);
    this.touchMoveHandler = this.onTouchMove.bind(this);
    this.renderLoopId = null;
  }

  /**
   * Bind DOM containers and boot up underlying 3D/ambient subsystems
   */
  init() {
    this.container = document.getElementById('hero-section-container');
    if (!this.container) {
      this.createDOM();
    }

    this.brickWrapper = document.getElementById('v-three-brick-canvas-wrapper');
    this.dustCanvas = document.getElementById('v-dust-canvas');

    // 1. Kick off particle drifts
    if (this.dustCanvas) {
      this.particleSystem = new ParticleSystem(this.dustCanvas);
      this.particleSystem.init();
    }

    // 2. Initialize Three.js WebGL brick
    if (this.brickWrapper) {
      this.threeBrick = new ThreeBrick(this.brickWrapper);
      this.threeBrick.init();
    }

    // 3. Setup mouse and touch parallax feeds
    if (deviceDetect.shouldEnablePremiumInteractions()) {
      window.addEventListener('mousemove', this.mouseMoveHandler);
    } else if (deviceDetect.hasTouch) {
      window.addEventListener('touchmove', this.touchMoveHandler, { passive: true });
    }

    // 4. Click interaction mechanics
    if (this.brickWrapper) {
      this.brickWrapper.addEventListener('click', this.clickHandler);
    }

    // Start localized render/physics ticks for non-WebGL elements
    this.tick();
  }

  /**
   * Inject high-performance layout template into page context
   */
  createDOM() {
    const hero = document.createElement('section');
    hero.id = 'hero-section-container';
    hero.className = 'relative w-full h-screen bg-[#080604] overflow-hidden flex flex-col items-center justify-center';
    
    hero.innerHTML = `
      <!-- Drifting Kiln Dust Particles -->
      <canvas id="v-dust-canvas" class="absolute inset-0 w-full h-full pointer-events-none z-10"></canvas>
      
      <!-- Subtle Backglow -->
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] max-w-[700px] max-h-[700px] bg-[radial-gradient(circle_at_center,rgba(193,68,14,0.1)_0%,transparent_70%)] rounded-full blur-[110px] opacity-35 pointer-events-none z-0"></div>

      <!-- WebGL Three.js Brick Stage -->
      <div id="v-three-brick-canvas-wrapper" class="w-full h-full absolute inset-0 z-20 cursor-pointer" role="button" aria-label="3D clay brick. Click to verify material solidity" tabindex="0"></div>

      <!-- Molten Red Split Indicator text -->
      <div id="v-still-standing-indicator" class="absolute bottom-20 inset-x-0 text-center pointer-events-none z-30 transition-all duration-700 opacity-0 transform translate-y-3">
        <p class="font-serif italic text-3xl md:text-4xl text-[#ea9c7d] tracking-widest uppercase">Still standing.</p>
        <p class="font-mono text-[9px] text-[#a58d80] tracking-[0.4em] uppercase mt-2">9 Millennia in Red Clay</p>
      </div>

      <!-- Section Watermark -->
      <div class="absolute top-12 left-12 z-30 font-mono text-[9px] text-[#a58d80] tracking-[0.3em] uppercase select-none pointer-events-none">
        RUBRA // MATERIAL ENGINE
      </div>
    `;

    // Prepend to top of body context
    document.body.prepend(hero);
    this.container = hero;
  }

  /**
   * Monitor frame calculations for particles
   */
  tick() {
    if (this.isPaused) return;
    if (this.particleSystem) {
      this.particleSystem.update();
      
      // Clear canvas before drawing
      const ctx = this.dustCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, this.dustCanvas.width, this.dustCanvas.height);
      }
      this.particleSystem.draw();
    }
    this.renderLoopId = requestAnimationFrame(this.tick.bind(this));
  }

  /**
   * Stream mouse movements as normalized parallax angles
   */
  onMouseMove(e) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    // Normalized coordinates [-0.5, 0.5]
    const x = (e.clientX / w) - 0.5;
    const y = (e.clientY / h) - 0.5;

    eventBus.emit('cursor:move', { x, y });

    // Update particle proximity forces
    if (this.particleSystem) {
      this.particleSystem.setMouse(e.clientX, e.clientY);
    }
  }

  /**
   * Stream finger tracking on mobile touch panels
   */
  onTouchMove(e) {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    const x = (touch.clientX / w) - 0.5;
    const y = (touch.clientY / h) - 0.5;

    eventBus.emit('cursor:move', { x, y });

    if (this.particleSystem) {
      this.particleSystem.setMouse(touch.clientX, touch.clientY);
    }
  }

  /**
   * Process clicks on brick and trigger crack offsets
   */
  onBrickClick(e) {
    console.log('Brick clicked');
    if (this.isReassembling) {
      return;
    }

    this.clickCount++;
    console.log('Hero.onBrickClick called');
    stateManager.set('brickCrackCount', this.clickCount);
    console.log('brick:hit emitted');
    eventBus.emit('brick:hit', { count: this.clickCount, x: e.clientX, y: e.clientY });

    if (this.clickCount === 9) {
      this.isReassembling = true;
      this.showIndicator(true);

      // Reassemble and restore properties after 4 seconds automatically
      setTimeout(() => {
        this.clickCount = 0;
        stateManager.set('brickCrackCount', 0);
        eventBus.emit('brick:hit', { count: 0 });
        this.showIndicator(false);
        this.isReassembling = false;
      }, 4000);
    }
  }

  /**
   * Toggle visibility of screen feedback markers
   */
  showIndicator(visible) {
    const indicator = document.getElementById('v-still-standing-indicator');
    if (!indicator) return;

    if (visible) {
      indicator.classList.remove('opacity-0', 'translate-y-3');
      indicator.classList.add('opacity-100', 'translate-y-0');
    } else {
      indicator.classList.remove('opacity-100', 'translate-y-0');
      indicator.classList.add('opacity-0', 'translate-y-3');
    }
  }

  /**
   * Pause background particle drift ticks and propagates down to the 3D sub-context
   */
  pauseRendering() {
    this.isPaused = true;
    if (this.renderLoopId) {
      cancelAnimationFrame(this.renderLoopId);
      this.renderLoopId = null;
    }
    if (this.threeBrick) {
      this.threeBrick.pauseRendering();
    }
  }

  /**
   * Resume particle simulation and WebGL animation loop on visibility recovery
   */
  resumeRendering() {
    if (this.isPaused) {
      this.isPaused = false;
      this.tick();
      if (this.threeBrick) {
        this.threeBrick.resumeRendering();
      }
    }
  }

  /**
   * Tear down and release listeners
   */
  destroy() {
    if (this.renderLoopId) {
      cancelAnimationFrame(this.renderLoopId);
    }
    window.removeEventListener('mousemove', this.mouseMoveHandler);
    window.removeEventListener('touchmove', this.touchMoveHandler);
    if (this.brickWrapper) {
      this.brickWrapper.removeEventListener('click', this.clickHandler);
    }
    if (this.threeBrick) {
      this.threeBrick.destroy();
    }
    if (this.particleSystem) {
      this.particleSystem.destroy();
    }
  }
}

export default HeroSection;
