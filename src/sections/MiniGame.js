/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PhysicsGame } from '../engine/PhysicsGame.js';
import { eventBus } from '../core/EventBus.js';
import { rubraSynth } from '../utils/audio';
import { gsap } from 'gsap';
import { GameState } from '../core/GameState.js';
import { easterEggs } from '../interactions/EasterEggs.js';

/**
 * MiniGame Subsystem
 * Orchestrates Phase 6 of the RUBRA experience. Handles layout construction,
 * high-score displays, active game statistics, mobile sliders, golden seal easter eggs,
 * and bridges user actions to the PhysicsGame engine.
 */
export class MiniGame {
  /**
   * @param {HTMLElement} container - Element where the MiniGame will mount
   */
  constructor(container) {
    this.container = container;
    this.game = null;
    this.canvas = null;
    
    // Subscriptions for EventBus
    this.subs = [];
    
    this.highScore = 0;
    this.gameStatus = 'ready';
    
    this.isMobile = false;
    this.mobileSliderVal = 50;
  }

  /**
   * Set up DOM, instantiate PhysicsGame engine, and register event bindings
   */
  init() {
    if (!this.container) {
      console.warn('MiniGame: Container is null. Aborting init.');
      return;
    }

    try {
      this.isMobile = (('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.matchMedia('(pointer: coarse)').matches) && window.innerWidth < 768;
      this.loadHighScore();
      
      this.buildDOM();
      this.initPhysics();
      this.bindEvents();
      this.initEventBus();
    } catch (err) {
      console.error('MiniGame: Error during initialization:', err);
    }
  }

  /**
   * Pull high score from local storage
   */
  loadHighScore() {
    try {
      const saved = localStorage.getItem('rubra_high_score');
      if (saved) {
        this.highScore = parseInt(saved, 10);
      }
    } catch (e) {
      console.warn('MiniGame: Failed to access localStorage.', e);
    }
  }

  /**
   * Inject complete high-contrast DOM structure
   */
  buildDOM() {
    this.container.innerHTML = `
      <section 
        id="gravity-game-section" 
        class="relative min-h-screen bg-void flex flex-col justify-center items-center py-16 px-6 select-none overflow-hidden"
      >
        <!-- Background Gold shift if 30+ score reached (Golden Seal state) -->
        <div id="game-gold-overlay" class="absolute inset-0 bg-gold/10 transition-opacity duration-1000 pointer-events-none opacity-0"></div>

        <div class="w-full max-w-xl flex flex-col space-y-6 relative z-10">
          <!-- Game Headers -->
          <div class="flex justify-between items-end">
            <div class="space-y-1">
              <span class="font-mono text-[9px] tracking-[0.45em] text-kiln uppercase block">
                EXPERIMENT 05 / STACKING ENGINE
              </span>
              <h2 id="game-title" class="font-serif font-light text-bone text-3xl md:text-4xl tracking-tight">
                Build Your Legacy.
              </h2>
            </div>

            <div class="text-right font-mono text-xs text-dust">
              <span>HIGH SCORE: </span>
              <span id="high-score-display" class="text-gold font-bold">${this.highScore.toString().padStart(2, '0')}</span>
            </div>
          </div>

          <!-- Game Canvas Box Container -->
          <div id="game-playground" class="relative border border-ash bg-char/80 overflow-hidden w-full aspect-[4/3] rounded shadow-2xl">
            <!-- Canvas -->
            <canvas id="gravity-canvas-element" class="w-full h-full block cursor-pointer"></canvas>

            <!-- Floating UI stats -->
            <div class="absolute top-4 inset-x-6 flex justify-between pointer-events-none font-mono text-[10px] text-bone tracking-widest z-20">
              <div id="bricks-laid-stat">
                BRICKS LAID: <span id="stat-score-value" class="text-glow">00</span>
              </div>
              <div id="bricks-height-stat">
                HEIGHT: <span id="stat-height-value" class="text-glow">0.000m</span>
              </div>
            </div>

            <!-- Precision combo notification float -->
            <div id="precision-combo-notif" class="absolute inset-0 flex items-center justify-center pointer-events-none z-30 opacity-0 transform scale-50">
              <span class="font-serif italic text-3xl text-gold tracking-widest uppercase">
                PRECISION COMBO!
              </span>
            </div>

            <!-- Ready Overlay -->
            <div id="game-ready-cover" class="absolute inset-0 bg-void/90 flex flex-col items-center justify-center space-y-4 cursor-pointer p-6 text-center z-40 transition-opacity duration-300">
              <p class="font-serif italic text-2xl text-bone">"Civilizations are built, brick by brick."</p>
              <button id="game-play-button" class="px-6 py-2 border border-kiln text-bone hover:bg-kiln font-mono text-xs tracking-widest uppercase transition-all duration-300">
                INITIATE FOUNDATION
              </button>
            </div>

            <!-- Collapsed Overlay (GameOver) -->
            <div id="game-collapsed-cover" class="absolute inset-0 bg-void/95 flex flex-col items-center justify-center space-y-6 p-6 text-center z-40 hidden opacity-0 transition-opacity duration-300">
              <div class="space-y-2">
                <span class="font-mono text-[9px] tracking-[0.45em] text-kiln uppercase block">
                  COLLAPSE DETECTED
                </span>
                <h3 class="font-serif font-light text-bone text-2xl md:text-3xl">
                  Civilizations fall.
                </h3>
                <p id="game-ended-quote" class="font-serif italic text-gold text-lg max-w-sm">
                  "Yours lasted 00 bricks."
                </p>
                <p id="game-collapse-message" class="font-sans font-light text-dust text-xs max-w-sm mt-1">
                  Your tower has lost its balance.
                </p>
              </div>

              <div class="flex space-x-4">
                <button id="game-replay-btn" class="px-5 py-2.5 border border-bone text-bone hover:bg-bone hover:text-void font-mono text-[10px] tracking-widest uppercase transition-all duration-300">
                  REBUILD
                </button>
                <button id="game-share-btn" class="px-5 py-2.5 bg-kiln text-bone hover:bg-glow font-mono text-[10px] tracking-widest uppercase transition-all duration-300">
                  SHARE SCORE
                </button>
              </div>
            </div>
          </div>

          <!-- Mobile inputs panel -->
          <div id="game-mobile-inputs" class="space-y-4 bg-char p-4 border border-ash rounded relative z-10 ${this.isMobile ? 'block' : 'hidden'}">
            <div class="space-y-1">
              <div class="flex justify-between font-mono text-[8px] text-dust tracking-widest uppercase">
                <span>POSITIONING BAR</span>
                <span id="mobile-slider-val-display">50%</span>
              </div>
              <input
                id="game-position-slider"
                type="range"
                min="0"
                max="100"
                value="50"
                class="w-full h-1 bg-void rounded-lg appearance-none cursor-pointer accent-kiln"
              />
            </div>
            <button
              id="game-drop-btn-mobile"
              class="w-full h-12 bg-kiln text-bone active:bg-glow font-mono text-xs tracking-[0.25em] uppercase transition-colors"
            >
              RELEASE BRICK
            </button>
          </div>

          <!-- Informational Help Subtitle -->
          <p id="game-help-text" class="text-center font-mono text-[9px] text-dust uppercase tracking-[0.2em]">
            ${this.isMobile ? 'DRAG SLIDER TO POSITION · TAP RELEASE TO DROP' : 'CLICK CANVAS TO DROP BRICK FROM AIRBORNE BAR'}
          </p>
        </div>

        <!-- Master Builder Seal Overlay (Easter Egg) -->
        <div id="master-builder-seal-container" class="fixed inset-0 bg-void/80 z-50 flex items-center justify-center p-6 hidden opacity-0">
          <div class="bg-char border border-gold p-8 text-center max-w-sm space-y-6 rounded shadow-[0_0_50px_rgba(196,147,90,0.3)] relative overflow-hidden transform scale-75">
            <div class="stone-grain absolute inset-0 opacity-10 pointer-events-none"></div>
            
            <div class="flex justify-center">
              <div class="w-24 h-24 rounded-full bg-gold/10 border-4 border-gold/40 flex items-center justify-center text-gold font-serif italic text-3xl shadow-inner relative">
                R
                <div class="absolute inset-1 rounded-full border border-dashed border-gold/30"></div>
              </div>
            </div>

            <div class="space-y-2 relative z-10">
              <span class="font-mono text-[8px] tracking-[0.45em] text-gold uppercase block">
                EASTER EGG UNLOCKED // 30+ LEVEL
              </span>
              <h3 class="font-serif font-light text-bone text-2xl tracking-wide">
                RUBRA MASTER BUILDER
              </h3>
              <p class="font-sans font-light text-dust text-xs leading-relaxed">
                You stacked 30+ bricks without collapse. Your name is written in clay. MMXXV.
              </p>
            </div>

            <button id="seal-close-btn" class="px-6 py-2 border border-gold text-gold hover:bg-gold hover:text-void font-mono text-[9px] tracking-widest uppercase transition-colors">
              RESUME CIVILIZATION
            </button>
          </div>
        </div>
      </section>
    `;
  }

  /**
   * Instantiate and tie up the Matter.js core engine
   */
  initPhysics() {
    try {
      this.canvas = this.container.querySelector('#gravity-canvas-element');
      if (!this.canvas) {
        console.warn('MiniGame: Canvas element (#gravity-canvas-element) not found.');
        return;
      }

      // Fixed internal coordinates for perfect relative canvas sizing
      const parentWidth = this.canvas.parentElement ? this.canvas.parentElement.clientWidth : 400;
      this.canvas.width = parentWidth || 400;
      this.canvas.height = 420;

      this.game = new PhysicsGame(this.canvas);
      this.game.init();
    } catch (err) {
      console.error('MiniGame: Error during physics initialization:', err);
    }
  }

  /**
   * Bind DOM event listeners (clicks, mobile sliders, overlay interactions)
   */
  bindEvents() {
    const playBtn = this.container.querySelector('#game-play-button');
    const readyCover = this.container.querySelector('#game-ready-cover');
    const replayBtn = this.container.querySelector('#game-replay-btn');
    const shareBtn = this.container.querySelector('#game-share-btn');
    const sealCloseBtn = this.container.querySelector('#seal-close-btn');
    const slider = this.container.querySelector('#game-position-slider');
    const mobileReleaseBtn = this.container.querySelector('#game-drop-btn-mobile');

    // Tap on ready screen to start (support clicking anywhere on the cover overlay or the button itself)
    if (readyCover) {
      readyCover.addEventListener('click', (e) => {
        e.stopPropagation();
        this.startGame();
      });
      readyCover.addEventListener('touchstart', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.startGame();
      }, { passive: false });
    }

    if (playBtn) {
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.startGame();
      });
      playBtn.addEventListener('touchstart', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.startGame();
      }, { passive: false });
    }

    // Direct canvas click to drop
    if (this.canvas) {
      this.canvas.addEventListener('click', (e) => {
        if (this.gameStatus === 'playing') {
          this.game.dropBrick();
        }
      });
      this.canvas.addEventListener('touchstart', (e) => {
        if (this.gameStatus === 'playing') {
          e.preventDefault();
          this.game.dropBrick();
        }
      }, { passive: false });
    }

    // Replay/Rebuild
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        this.startGame();
      });
      replayBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.startGame();
      }, { passive: false });
    }

    // Share Score
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        this.shareResult();
      });
      shareBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.shareResult();
      }, { passive: false });
    }

    // Close seal overlay
    if (sealCloseBtn) {
      sealCloseBtn.addEventListener('click', () => {
        this.hideSeal();
      });
      sealCloseBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.hideSeal();
      }, { passive: false });
    }

    // Mobile slider tracking
    if (slider) {
      slider.addEventListener('input', (e) => {
        this.mobileSliderVal = parseInt(e.target.value, 10);
        const display = this.container.querySelector('#mobile-slider-val-display');
        if (display) display.textContent = `${this.mobileSliderVal}%`;
        
        if (this.game) {
          this.game.mobileSliderVal = this.mobileSliderVal;
        }
      });
    }

    // Mobile release button
    if (mobileReleaseBtn) {
      mobileReleaseBtn.addEventListener('click', () => {
        if (this.gameStatus === 'playing' && this.game) {
          this.game.dropBrick();
        }
      });
      mobileReleaseBtn.addEventListener('touchstart', (e) => {
        if (this.gameStatus === 'playing' && this.game) {
          e.preventDefault();
          this.game.dropBrick();
        }
      }, { passive: false });
    }

    // Dynamic keyboard shortcuts: space or arrow down to drop, space/enter to start or restart
    this.handleKeyDown = (e) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      if (this.gameStatus === 'playing') {
        if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') {
          e.preventDefault();
          if (this.game) {
            this.game.dropBrick();
          }
        }
      } else if (this.gameStatus === 'ready') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.startGame();
        }
      } else if (this.gameStatus === 'collapsed') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.startGame();
        }
      }
    };
    window.addEventListener('keydown', this.handleKeyDown);

    // Bound resize response
    this.boundResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.boundResize);
  }

  /**
   * Register with global EventBus to update high score displays and unlock Easter Eggs
   */
  initEventBus() {
    // Prevent duplicate listeners for 'score-updated'
    eventBus.clear('score-updated');

    // 1. Monitor score changes
    const unsubScore = eventBus.on('score-updated', (data) => {
      // Update HUD metrics using direct document resolution for 100% active-DOM reliability
      const scoreValue = document.getElementById('stat-score-value');
      const heightValue = document.getElementById('stat-height-value');
      const brickCount = document.getElementById('brick-count');

      if (scoreValue) {
        scoreValue.textContent = data.score.toString().padStart(2, '0');
      }
      if (heightValue) {
        heightValue.textContent = `${data.height.toFixed(3)}m`;
      }
      if (brickCount) {
        brickCount.textContent = data.bricks.toString().padStart(2, '0');
      }

      // Sync high score on score exceeds previous high score
      if (data.score > this.highScore) {
        this.highScore = data.score;
        localStorage.setItem('rubra_high_score', this.highScore.toString());
        const highScoreDisplay = document.getElementById('high-score-display');
        if (highScoreDisplay) {
          highScoreDisplay.textContent = this.highScore.toString().padStart(2, '0');
        }
      }

      // Master Builder Easter Egg activation (30+ levels)
      if (data.score >= 30) {
        this.showSeal();
        if (!easterEggs.scoreUnlocked) {
          easterEggs.scoreUnlocked = true;
          easterEggs.triggerMasterBuilderUnlock();
        }
      }
    });

    // 2. Monitor combo precision hits
    const unsubCombo = eventBus.on('precision-combo', (combo) => {
      if (combo >= 3) {
        this.triggerPrecisionPulse();
      }
    });

    // 3. Monitor game status variations
    const unsubStatus = eventBus.on('game-status-changed', (status) => {
      this.gameStatus = status;
      this.handleStatusOverlay(status);
    });

    // Save subscriptions for unmount safety
    this.subs = [unsubScore, unsubCombo, unsubStatus];
  }

  /**
   * Launch new game session
   */
  startGame() {
    // Load high score from localStorage when starting the game
    this.loadHighScore();
    const highScoreDisplay = document.getElementById('high-score-display');
    if (highScoreDisplay) {
      highScoreDisplay.textContent = this.highScore.toString().padStart(2, '0');
    }

    const readyOverlay = this.container.querySelector('#game-ready-cover');
    const collapsedOverlay = this.container.querySelector('#game-collapsed-cover');

    if (readyOverlay) {
      gsap.to(readyOverlay, {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          readyOverlay.classList.add('hidden');
        }
      });
    }

    if (collapsedOverlay) {
      gsap.to(collapsedOverlay, {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          collapsedOverlay.classList.add('hidden');
        }
      });
    }

    if (this.game) {
      this.game.reset();
    } else {
      console.error('MiniGame: Physics game instance is not initialized!');
    }
  }

  /**
   * Show transition states for start or collapsed screens
   */
  handleStatusOverlay(status) {
    const collapsedOverlay = document.getElementById('game-collapsed-cover');
    const endedQuote = document.getElementById('game-ended-quote');
    const collapseMsg = document.getElementById('game-collapse-message');

    // Dynamically show/hide mobile inputs on status transition
    const mobileInputs = this.container.querySelector('#game-mobile-inputs');
    if (mobileInputs) {
      if (this.isMobile && status === 'playing') {
        mobileInputs.classList.remove('hidden');
      } else {
        mobileInputs.classList.add('hidden');
      }
    }

    if (status === 'collapsed') {
      if (endedQuote) endedQuote.textContent = `"Yours lasted ${GameState.score} bricks."`;
      if (collapseMsg) collapseMsg.textContent = this.game.gameMessage;

      // Sync high score
      this.loadHighScore();
      const highScoreDisplay = document.getElementById('high-score-display');
      if (highScoreDisplay) highScoreDisplay.textContent = this.highScore.toString().padStart(2, '0');

      if (collapsedOverlay) {
        collapsedOverlay.classList.remove('hidden');
        gsap.to(collapsedOverlay, {
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out'
        });
      }
    }
  }

  /**
   * Scale pulsing effect on 3+ perfect combos
   */
  triggerPrecisionPulse() {
    const pulse = this.container.querySelector('#precision-combo-notif');
    if (!pulse) return;

    gsap.killTweensOf(pulse);
    gsap.set(pulse, { opacity: 0.9, scale: 0.5 });
    
    gsap.to(pulse, {
      scale: 1.4,
      opacity: 0,
      duration: 1.4,
      ease: 'power3.out'
    });
  }

  /**
   * Show the Golden Wax Seal Easter Egg (30+ stack master)
   */
  showSeal() {
    const seal = this.container.querySelector('#master-builder-seal-container');
    const innerBox = seal ? seal.querySelector('.bg-char') : null;
    const goldOverlay = this.container.querySelector('#game-gold-overlay');

    if (seal) {
      seal.classList.remove('hidden');
      gsap.to(seal, {
        opacity: 1,
        duration: 0.5,
        ease: 'power2.out'
      });
    }

    if (innerBox) {
      gsap.fromTo(innerBox, {
        scale: 0.7,
        rotate: -15
      }, {
        scale: 1,
        rotate: 0,
        duration: 0.8,
        ease: 'back.out(1.5)'
      });
    }

    if (goldOverlay) {
      goldOverlay.classList.remove('opacity-0');
      goldOverlay.classList.add('opacity-100');
    }

    rubraSynth.playClick();
  }

  /**
   * Close the Golden Seal overlay
   */
  hideSeal() {
    const seal = this.container.querySelector('#master-builder-seal-container');
    if (seal) {
      gsap.to(seal, {
        opacity: 0,
        duration: 0.4,
        onComplete: () => seal.classList.add('hidden')
      });
    }
  }

  /**
   * Sync canvas size on viewport changes
   */
  handleResize() {
    this.isMobile = (('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.matchMedia('(pointer: coarse)').matches) && window.innerWidth < 768;
    if (this.game) {
      this.game.isMobile = this.isMobile;
    }

    const mobileInputs = this.container.querySelector('#game-mobile-inputs');
    if (mobileInputs) {
      if (this.isMobile && this.gameStatus === 'playing') {
        mobileInputs.classList.remove('hidden');
      } else {
        mobileInputs.classList.add('hidden');
      }
    }

    if (this.canvas && this.canvas.parentElement) {
      this.canvas.width = this.canvas.parentElement.clientWidth;
      if (this.game) {
        this.game.width = this.canvas.width;
        this.game.checkMobile();
      }
    }
  }

  /**
   * Native share API integration
   */
  shareResult() {
    const text = `My empire built with RUBRA brick reached ${GameState.score} levels (${GameState.towerHeight}m). Can you build higher?`;
    if (navigator.share) {
      navigator.share({
        title: 'RUBRA Empire Stacking',
        text: text,
        url: window.location.href,
      }).catch(console.error);
    } else {
      try {
        navigator.clipboard.writeText(text);
        alert('Copied your legacy scorecard to clipboard!');
      } catch (e) {
        console.warn('MiniGame: Clipboard API blocked.', e);
      }
    }
  }

  /**
   * Unsubscribe, stop physics ticks, and release DOM nodes
   */
  destroy() {
    // Unsubscribe all EventBus listeners
    this.subs.forEach(unsub => unsub());
    this.subs = [];

    // Stop engine
    if (this.game) {
      this.game.destroy();
      this.game = null;
    }

    if (this.handleKeyDown) {
      window.removeEventListener('keydown', this.handleKeyDown);
    }

    if (this.boundResize) {
      window.removeEventListener('resize', this.boundResize);
    }
    
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

export default MiniGame;
