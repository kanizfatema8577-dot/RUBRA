/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { eventBus } from '../core/EventBus.js';
import { stateManager } from '../core/StateManager.js';
import { deviceDetect } from '../core/DeviceDetect.js';

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

/**
 * Civilization Section Subsystem
 * Orchestrates a highly responsive, high-contrast chronological horizontal 
 * scroll stage of material development with deep parallax layers and 
 * aerodynamic scroll velocity deformations.
 */
export class Civilization {
  /**
   * @param {HTMLElement} container - The element where the Civilization section will mount
   */
  constructor(container) {
    this.container = container;
    this.rail = null;
    this.progressFill = null;
    this.dots = [];
    this.ctx = null;
    this.currentPanelIndex = -1;
    this.isMobile = false;

    // Era metadata arrays for seamless EventBus communications
    this.eraNames = [
      'Mesopotamia',
      'Ancient Egypt',
      'Imperial Rome',
      'Industrial Revolution',
      'Present Day'
    ];
    this.eraKeys = ['mesopotamia', 'egypt', 'rome', 'industrial', 'now'];
    this.eraYears = ['7,000 BC', '3,000 BC', '300 BC', 'AD 1760', 'Today'];
  }

  /**
   * Initialize DOM structure, check responsive bounds, and construct GSAP timelines
   */
  init() {
    if (!this.container) {
      console.warn('Civilization: Container is null. Aborting init.');
      return;
    }

    // Determine current responsive layout threshold
    this.isMobile = deviceDetect.isMobile || window.innerWidth < 1024;

    // Build complete high-contrast semantic markup
    this.buildDOM();

    // Bind UI elements
    this.rail = this.container.querySelector('#civ-rail');
    this.progressFill = this.container.querySelector('#civ-progress');
    this.dots = Array.from(this.container.querySelectorAll('.civ-dot'));

    // Bind event dot listeners for rapid horizontal jumps
    this.dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => this.scrollToPanel(idx));
    });

    // Boot layout engines based on device form factor
    if (this.isMobile) {
      this.initMobileTimeline();
    } else {
      this.initDesktopTimeline();
    }
  }

  /**
   * Inject pristine layout templates directly into container context
   */
  buildDOM() {
    this.container.innerHTML = `
      <div class="civ-scroll-container">
        <div class="civ-viewport">
          
          <!-- Large Backplate Giant Year Overlay -->
          <div class="civ-giant-year-wrapper">
            <div class="civ-giant-year" id="civ-active-year">${this.eraYears[0]}</div>
          </div>
          
          <!-- Main Horizontal Tracking Rail -->
          <div class="civ-panels-rail" id="civ-rail">
            
            <!-- ERA 1: Mesopotamia -->
            <div class="civ-panel" data-index="0">
              <div class="civ-panel-content">
                <!-- Abstract silhouetted vector backdrops -->
                <div class="civ-layer civ-layer-bg">
                  <svg viewBox="0 0 100 100" class="civ-svg-bg text-[#7A2E10]/15">
                    <circle cx="50" cy="50" r="40" stroke="currentColor" stroke-width="0.3" stroke-dasharray="1 3" fill="none"/>
                    <path d="M50 10 L50 90 M10 50 L90 50" stroke="currentColor" stroke-width="0.1" stroke-dasharray="2 2"/>
                  </svg>
                </div>
                
                <div class="civ-layer civ-layer-mg">
                  <svg viewBox="0 0 100 100" class="civ-svg-mg text-[#7A2E10]/35 fill-none">
                    <polygon points="10,85 25,60 35,60 45,35 55,35 65,60 75,60 90,85" stroke="currentColor" stroke-width="0.4"/>
                    <line x1="5" y1="85" x2="95" y2="85" stroke="currentColor" stroke-width="0.8"/>
                  </svg>
                </div>

                <!-- Textual Storytelling -->
                <div class="civ-layer civ-layer-text">
                  <span class="civ-tag font-mono text-[9px] tracking-[0.45em] text-[#C1440E] uppercase block mb-3">ERA 01 // ORIGIN</span>
                  <h2 class="civ-title font-serif italic text-5xl md:text-7xl text-[#EAE0D5] tracking-tight leading-none mb-6">Mesopotamia</h2>
                  <p class="civ-desc font-sans font-light text-[#6B5444] text-xs md:text-sm leading-relaxed tracking-wide text-justify">
                    Before writing. Before the wheel. A human pressed wet clay into a mold and left it under the sun. The brick was civilization's first commitment: we are not passing through. We are staying.
                  </p>
                </div>

                <!-- Physical tactile 3D CSS Brick Block -->
                <div class="civ-layer civ-layer-fg">
                  <div class="civ-brick-wrapper">
                    <div class="civ-brick-3d civ-brick-meso">
                      <div class="civ-brick-face civ-brick-top"></div>
                      <div class="civ-brick-face civ-brick-front">
                        <div class="cuneiform-crack"></div>
                        <div class="cuneiform-symbol">楔</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- ERA 2: Egypt -->
            <div class="civ-panel" data-index="1">
              <div class="civ-panel-content">
                <div class="civ-layer civ-layer-bg">
                  <svg viewBox="0 0 100 100" class="civ-svg-bg text-[#C4935A]/15">
                    <circle cx="50" cy="50" r="30" stroke="currentColor" stroke-width="0.3" fill="none"/>
                    <polygon points="50,20 20,80 80,80" stroke="currentColor" stroke-width="0.1" stroke-dasharray="1" fill="none"/>
                  </svg>
                </div>
                
                <div class="civ-layer civ-layer-mg">
                  <svg viewBox="0 0 100 100" class="civ-svg-mg text-[#C4935A]/35 fill-none">
                    <polygon points="50,15 10,85 90,85" stroke="currentColor" stroke-width="0.5"/>
                    <line x1="50" y1="15" x2="50" y2="85" stroke="currentColor" stroke-width="0.3"/>
                    <line x1="30" y1="50" x2="70" y2="50" stroke="currentColor" stroke-width="0.3"/>
                  </svg>
                </div>

                <div class="civ-layer civ-layer-text">
                  <span class="civ-tag font-mono text-[9px] tracking-[0.45em] text-[#C4935A] uppercase block mb-3">ERA 02 // STABILITY</span>
                  <h2 class="civ-title font-serif italic text-5xl md:text-7xl text-[#EAE0D5] tracking-tight leading-none mb-6">Ancient Egypt</h2>
                  <p class="civ-desc font-sans font-light text-[#6B5444] text-xs md:text-sm leading-relaxed tracking-wide text-justify">
                    The pyramids were clad in brilliant, white limestone. But their massive, unyielding structural cores? Brick. The monuments that define history's scale were anchored by the material we often overlook.
                  </p>
                </div>

                <div class="civ-layer civ-layer-fg">
                  <div class="civ-brick-wrapper">
                    <div class="civ-brick-3d civ-brick-egypt">
                      <div class="civ-brick-face civ-brick-top"></div>
                      <div class="civ-brick-face civ-brick-front">
                        <div class="egypt-hieroglyph">𓂀</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- ERA 3: Rome -->
            <div class="civ-panel" data-index="2">
              <div class="civ-panel-content">
                <div class="civ-layer civ-layer-bg">
                  <svg viewBox="0 0 100 100" class="civ-svg-bg text-[#C1440E]/15">
                    <circle cx="50" cy="50" r="45" stroke="currentColor" stroke-width="0.2" stroke-dasharray="5 2" fill="none"/>
                  </svg>
                </div>
                
                <div class="civ-layer civ-layer-mg">
                  <svg viewBox="0 0 100 100" class="civ-svg-mg text-[#C1440E]/35 fill-none">
                    <path d="M5,85 L5,40 A45,45 0 0,1 95,40 L95,85" stroke="currentColor" stroke-width="0.5"/>
                    <path d="M20,85 L20,50 A30,30 0 0,1 80,50 L80,85" stroke="currentColor" stroke-width="0.4"/>
                  </svg>
                </div>

                <div class="civ-layer civ-layer-text">
                  <span class="civ-tag font-mono text-[9px] tracking-[0.45em] text-[#C1440E] uppercase block mb-3">ERA 03 // TRANSFORMATION</span>
                  <h2 class="civ-title font-serif italic text-5xl md:text-7xl text-[#EAE0D5] tracking-tight leading-none mb-6">Imperial Rome</h2>
                  <p class="civ-desc font-sans font-light text-[#6B5444] text-xs md:text-sm leading-relaxed tracking-wide text-justify">
                    Rome fired clay in subterranean kilns at 1,800°F—hotter than volcanic lava. Their aqueducts still carry water; their roads still bear weight. Their bricks outlasted their empire.
                  </p>
                </div>

                <div class="civ-layer civ-layer-fg">
                  <div class="civ-brick-wrapper">
                    <div class="civ-brick-3d civ-brick-rome">
                      <div class="civ-brick-face civ-brick-top"></div>
                      <div class="civ-brick-face civ-brick-front">
                        <div class="roman-stamp">SPQR</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- ERA 4: Industrial Revolution -->
            <div class="civ-panel" data-index="3">
              <div class="civ-panel-content">
                <div class="civ-layer civ-layer-bg">
                  <svg viewBox="0 0 100 100" class="civ-svg-bg text-[#3D2E28]/20">
                    <line x1="0" y1="85" x2="100" y2="85" stroke="currentColor" stroke-width="0.5"/>
                    <line x1="20" y1="85" x2="20" y2="10" stroke="currentColor" stroke-width="0.2" stroke-dasharray="1 2"/>
                    <line x1="80" y1="85" x2="80" y2="10" stroke="currentColor" stroke-width="0.2" stroke-dasharray="1 2"/>
                  </svg>
                </div>
                
                <div class="civ-layer civ-layer-mg">
                  <svg viewBox="0 0 100 100" class="civ-svg-mg text-[#3D2E28]/45 fill-none">
                    <polygon points="5,85 5,45 25,60 25,35 45,50 45,25 65,40 65,15 85,30 85,85" stroke="currentColor" stroke-width="0.4"/>
                    <line x1="85" y1="30" x2="85" y2="5" stroke="currentColor" stroke-width="0.4"/>
                  </svg>
                </div>

                <div class="civ-layer civ-layer-text">
                  <span class="civ-tag font-mono text-[9px] tracking-[0.45em] text-[#3D2E28] uppercase block mb-3">ERA 04 // EXPANSION</span>
                  <h2 class="civ-title font-serif italic text-5xl md:text-7xl text-[#EAE0D5] tracking-tight leading-none mb-6">Industrial Age</h2>
                  <p class="civ-desc font-sans font-light text-[#6B5444] text-xs md:text-sm leading-relaxed tracking-wide text-justify">
                    The factories, the cathedrals, the canals, and universities. The entire physical apparatus of the modern world stacked itself on this single object—virtually unchanged since Mesopotamia.
                  </p>
                </div>

                <div class="civ-layer civ-layer-fg">
                  <div class="civ-brick-wrapper">
                    <div class="civ-brick-3d civ-brick-ind">
                      <div class="civ-brick-face civ-brick-top"></div>
                      <div class="civ-brick-face civ-brick-front">
                        <div class="ind-frog">
                          <span>RUBRA</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- ERA 5: Present Day -->
            <div class="civ-panel" data-index="4">
              <div class="civ-panel-content">
                <div class="civ-layer civ-layer-bg">
                  <svg viewBox="0 0 100 100" class="civ-svg-bg text-[#FF7040]/10">
                    <circle cx="50" cy="50" r="35" stroke="currentColor" stroke-width="0.2" fill="none"/>
                    <path d="M50,10 L50,90 M10,50 L90,50" stroke="currentColor" stroke-width="0.1" stroke-dasharray="1 2"/>
                  </svg>
                </div>
                
                <div class="civ-layer civ-layer-mg">
                  <svg viewBox="0 0 100 100" class="civ-svg-mg text-[#FF7040]/30 fill-none">
                    <rect x="25" y="25" width="50" height="50" rx="1" stroke="currentColor" stroke-width="0.4"/>
                    <line x1="25" y1="50" x2="75" y2="50" stroke="currentColor" stroke-width="0.2" stroke-dasharray="1"/>
                  </svg>
                </div>

                <div class="civ-layer civ-layer-text">
                  <span class="civ-tag font-mono text-[9px] tracking-[0.45em] text-[#FF7040] uppercase block mb-3">ERA 05 // ETERNITY</span>
                  <h2 class="civ-title font-serif italic text-5xl md:text-7xl text-[#EAE0D5] tracking-tight leading-none mb-6">The Present</h2>
                  <p class="civ-desc font-sans font-light text-[#6B5444] text-xs md:text-sm leading-relaxed tracking-wide text-justify">
                    Your phone lasts three years. Your car, fifteen. Your house, eighty. This brick will remain when all of it is dust. In an age of digital noise, density is the ultimate luxury.
                  </p>
                </div>

                <div class="civ-layer civ-layer-fg">
                  <div class="civ-brick-wrapper">
                    <div class="civ-brick-3d civ-brick-now">
                      <div class="civ-brick-face civ-brick-top"></div>
                      <div class="civ-brick-face civ-brick-front">
                        <div class="glow-core-line"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
          </div>
          
          <!-- Bottom Navigation Progress Controls -->
          <div class="civ-navigation">
            <div class="civ-progress-track">
              <div class="civ-progress-fill" id="civ-progress" style="width: 0%"></div>
            </div>
            <div class="civ-dots">
              <span class="civ-dot active" data-index="0">I</span>
              <span class="civ-dot" data-index="1">II</span>
              <span class="civ-dot" data-index="2">III</span>
              <span class="civ-dot" data-index="3">IV</span>
              <span class="civ-dot" data-index="4">V</span>
            </div>
          </div>
          
        </div>
      </div>
    `;
  }

  /**
   * Build Desktop Horizontally Pinned Parallax Timeline with GSAP ScrollTrigger
   */
  initDesktopTimeline() {
    this.ctx = gsap.context(() => {
      // 1. Calculate rail translation extent
      const scrollWidth = this.rail.scrollWidth;
      const amountToScroll = scrollWidth - window.innerWidth;

      // 2. Primary Timeline for Main Rail and Progress bar
      const mainTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: this.container,
          start: 'top top',
          end: `+=${amountToScroll * 1.25}`, // Dynamic height proportional to scroll content
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            this.handleScrollUpdate(self.progress, self.getVelocity());
          }
        }
      });

      // Animate the main rail horizontally
      mainTimeline.to(this.rail, {
        x: -amountToScroll,
        ease: 'none'
      });

      // 3. Staggered, Multi-layered Parallax coordinates mapping
      // We query all panels to animate their inner elements relative to scroll progress
      const panels = Array.from(this.container.querySelectorAll('.civ-panel'));
      panels.forEach((panel, i) => {
        const fg = panel.querySelector('.civ-layer-fg');
        const mg = panel.querySelector('.civ-layer-mg');
        const bg = panel.querySelector('.civ-layer-bg');
        const text = panel.querySelector('.civ-layer-text');

        // Normalize triggers inside the main timeline space [0, 1]
        const duration = 1 / panels.length;
        const startOffset = Math.max(0, (i - 1) * duration);
        const endOffset = Math.min(1, (i + 1) * duration);

        // Map subtle counter-scrolling displacements to simulate organic parallax depths
        if (fg) {
          mainTimeline.fromTo(fg, 
            { x: -100, rotateY: -15 }, 
            { x: 100, rotateY: 15, ease: 'power1.out' }, 
            startOffset
          );
        }
        if (mg) {
          mainTimeline.fromTo(mg, 
            { x: 75, opacity: 0.35 }, 
            { x: -75, opacity: 0.85, ease: 'none' }, 
            startOffset
          );
        }
        if (bg) {
          mainTimeline.fromTo(bg, 
            { x: 150 }, 
            { x: -150, ease: 'none' }, 
            startOffset
          );
        }
        if (text) {
          mainTimeline.fromTo(text, 
            { x: -40, opacity: 0.2 }, 
            { x: 40, opacity: 1, ease: 'power1.inOut' }, 
            startOffset
          );
        }
      });

    }, this.container);
  }

  /**
   * Build Mobile Vertically Stacked Scroll Trigger Animations for lightweight, fluid touch scrolling
   */
  initMobileTimeline() {
    this.ctx = gsap.context(() => {
      const panels = Array.from(this.container.querySelectorAll('.civ-panel'));
      
      panels.forEach((panel, i) => {
        const fg = panel.querySelector('.civ-layer-fg');
        const mg = panel.querySelector('.civ-layer-mg');
        const text = panel.querySelector('.civ-layer-text');

        // Simple high-performance vertical scroll entry animations
        const panelTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: panel,
            start: 'top 85%',
            end: 'bottom 15%',
            scrub: 1,
            onEnter: () => this.handleMobileActiveChange(i),
            onEnterBack: () => this.handleMobileActiveChange(i)
          }
        });

        if (text) {
          panelTimeline.fromTo(text, 
            { y: 50, opacity: 0 }, 
            { y: 0, opacity: 1, ease: 'power1.out', duration: 0.5 }
          );
        }

        if (fg) {
          panelTimeline.fromTo(fg, 
            { y: 70, scale: 0.85, rotateX: 20 }, 
            { y: 0, scale: 1, rotateX: 0, ease: 'power2.out', duration: 0.7 }, 
            '-=0.3'
          );
        }

        if (mg) {
          panelTimeline.fromTo(mg, 
            { y: 30, opacity: 0 }, 
            { y: 0, opacity: 0.4, ease: 'none', duration: 0.6 }, 
            '-=0.5'
          );
        }
      });
      
    }, this.container);
  }

  /**
   * Jump timeline pointer directly to specific panel
   * @param {number} index 
   */
  scrollToPanel(index) {
    if (this.isMobile) {
      const panels = Array.from(this.container.querySelectorAll('.civ-panel'));
      const targetPanel = panels[index];
      if (targetPanel) {
        targetPanel.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      const scrollTrigger = ScrollTrigger.getById(this.container.id) || ScrollTrigger.getAll().find(st => st.trigger === this.container);
      if (scrollTrigger) {
        const totalHeight = scrollTrigger.end - scrollTrigger.start;
        const targetProgress = index / (this.eraNames.length - 1);
        const targetScrollY = scrollTrigger.start + targetProgress * totalHeight;
        
        window.scrollTo({
          top: targetScrollY,
          behavior: 'smooth'
        });
      }
    }
  }

  /**
   * Handle scroll progress and velocity updates
   * @param {number} progress - Normalised value from 0 to 1
   * @param {number} velocity - Current speed of scrolling
   */
  handleScrollUpdate(progress, velocity) {
    // 1. Update horizontal progress line
    if (this.progressFill) {
      this.progressFill.style.width = `${progress * 100}%`;
    }

    // 2. Identify and trigger active era change
    const index = Math.min(
      this.eraNames.length - 1,
      Math.floor(progress * (this.eraNames.length - 0.01))
    );

    if (index !== this.currentPanelIndex) {
      this.triggerActivePanel(index);
    }

    // 3. Dynamic velocity deformation skewing to satisfy "Scroll velocity integration"
    // Keep it smooth, fast, and clamped to avoid heavy visual breaks
    const clampedVelocity = Math.max(-2800, Math.min(2800, velocity));
    const normalizedVelocity = clampedVelocity / 2800; // [-1, 1]

    // Create a dynamic trailing tilt angle
    const skewAngle = normalizedVelocity * -8; // skew slightly away from direction of scroll
    const scaleShift = 1 + Math.abs(normalizedVelocity) * 0.05; // pop out slightly on fast scrolls
    
    // Apply aerodynamic shear selectively to active card
    const activeFg = this.rail.querySelector(`.civ-panel[data-index="${this.currentPanelIndex}"] .civ-layer-fg`);
    if (activeFg) {
      gsap.to(activeFg, {
        skewX: skewAngle,
        scale: scaleShift,
        overwrite: 'auto',
        duration: 0.35,
        ease: 'power2.out'
      });
    }
  }

  /**
   * Trigger active change for mobile layouts
   */
  handleMobileActiveChange(index) {
    if (index !== this.currentPanelIndex) {
      this.triggerActivePanel(index);
      
      // Update mobile visual dots
      if (this.dots) {
        this.dots.forEach((dot, idx) => {
          if (idx === index) {
            dot.classList.add('active');
          } else {
            dot.classList.remove('active');
          }
        });
      }

      // Update mobile horizontal progress fill mock
      if (this.progressFill) {
        this.progressFill.style.width = `${(index / (this.eraNames.length - 1)) * 100}%`;
      }
    }
  }

  /**
   * Transition active era headers, dots, state blocks, and broadcast EventBus payload
   * @param {number} index 
   */
  triggerActivePanel(index) {
    const oldIndex = this.currentPanelIndex;
    this.currentPanelIndex = index;

    const name = this.eraNames[index];
    const key = this.eraKeys[index];
    const year = this.eraYears[index];

    // Transition Giant Year watermark
    const yearDisplay = this.container.querySelector('#civ-active-year');
    if (yearDisplay) {
      gsap.to(yearDisplay, {
        opacity: 0,
        y: -15,
        duration: 0.3,
        ease: 'power1.in',
        onComplete: () => {
          yearDisplay.textContent = year;
          gsap.to(yearDisplay, {
            opacity: this.isMobile ? 0.06 : 0.08,
            y: 0,
            duration: 0.45,
            ease: 'power1.out'
          });
        }
      });
    }

    // Toggle DOT markers
    this.dots.forEach((dot, idx) => {
      if (idx === index) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Save global alignment states
    stateManager.set('activeEra', key);
    stateManager.set('activeEraIndex', index);

    // Broadcast EventBus transition payload to keep audio synthetics/interactive bricks synced
    eventBus.emit('civ:panelChange', {
      index,
      key,
      name,
      year,
      oldIndex
    });
  }

  /**
   * Safe, complete teardown of GSAP and ScrollTriggers to prevent duplicate pinned spacers
   */
  destroy() {
    // 1. Revert and destroy GSAP Context completely
    if (this.ctx) {
      this.ctx.revert();
      this.ctx = null;
    }

    // 2. Clear element context
    if (this.container) {
      this.container.innerHTML = '';
    }

    this.currentPanelIndex = -1;
  }
}

export default Civilization;
