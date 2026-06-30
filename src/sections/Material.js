/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

/**
 * Material Science Subsystem
 * Orchestrates a three-column museum-style technical grid with custom GSAP-driven
 * hover micro-interactions, simulated compression squashes, thermal shimmer transitions,
 * active countdown age metrics, and an infinite looping marquee ticker.
 */
export class Material {
  /**
   * @param {HTMLElement} container - The element where the Material section will mount
   */
  constructor(container) {
    this.container = container;
    this.ctx = null;
    this.tickerInterval = null;
    this.activeColumn = null;
    this.tickerTimeline = null;
  }

  /**
   * Initialize layout, ticker engines, and GSAP states
   */
  init() {
    if (!this.container) {
      console.warn('Material: Container is null. Aborting init.');
      return;
    }

    this.buildDOM();
    this.initTicker();
    this.initHoverInteractions();
    this.initGSAP();
  }

  /**
   * Inject high-contrast, responsive semantic structures
   */
  buildDOM() {
    this.container.innerHTML = `
      <section id="material-science-container" class="relative min-h-screen bg-char py-24 px-6 md:px-[8vw] flex flex-col justify-between overflow-hidden select-none">
        
        <!-- Background aesthetic noise -->
        <div class="material-science-grain absolute inset-0 stone-grain opacity-5 pointer-events-none"></div>

        <!-- Header Eyebrow & Title -->
        <div class="material-science-header max-w-2xl space-y-4 relative z-10 opacity-0 transform translate-y-8">
          <span class="font-mono text-[10px] tracking-[0.45em] text-kiln uppercase block">
            PHYSICAL BIOGRAPHY // SPECIFICATION
          </span>
          <h2 class="font-serif font-light text-bone text-4xl md:text-6xl tracking-tight leading-none">
            What It Survived.
          </h2>
          <p class="font-sans font-light text-dust text-sm max-w-lg leading-relaxed">
            Tested by fire, pressure, and epoch. The physical metrics of absolute permanence.
          </p>
        </div>

        <!-- Three Column Museum-style Layout -->
        <div class="material-science-grid grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 py-16 relative z-10">
          
          <!-- Column 1: Temperature Heat Shimmer -->
          <div id="col-thermal" class="material-col border border-ash bg-void/40 p-8 flex flex-col justify-between h-[360px] relative overflow-hidden group cursor-crosshair transition-colors duration-500 hover:border-kiln/40 opacity-0 transform translate-y-8">
            <!-- Heat Shimmer Visual Overlay -->
            <div class="thermal-shimmer-effect absolute inset-0 bg-gradient-to-t from-kiln/10 to-transparent pointer-events-none opacity-0 transition-opacity duration-300"></div>

            <div class="space-y-4">
              <span class="font-mono text-[9px] tracking-[0.3em] text-dust uppercase block">
                METRIC 01 / THERMAL THRESHOLD
              </span>
              <div class="flex items-baseline space-x-1">
                <span class="font-serif text-6xl md:text-7xl font-light text-bone">1,000</span>
                <span class="font-serif text-3xl font-light text-kiln">°C</span>
              </div>
            </div>

            <div class="space-y-4 relative z-10">
              <h4 class="font-serif italic text-xl text-bone">Fired at 1,800°F</h4>
              <p class="font-sans font-light text-dust text-xs leading-relaxed">
                The brick laughs at standard house fires. It has already been baked in the center of the earth. It is charcoal in its heart.
              </p>
            </div>

            <!-- Bottom active state bar -->
            <div class="col-active-bar absolute bottom-0 left-0 h-[2px] bg-kiln transition-all duration-500 w-0 group-hover:w-full"></div>
          </div>

          <!-- Column 2: Compressive Load -->
          <div id="col-compressive" class="material-col border border-ash bg-void/40 p-8 flex flex-col justify-between h-[360px] relative overflow-hidden group cursor-crosshair transition-colors duration-500 hover:border-terra/40 opacity-0 transform translate-y-8">
            <div class="compressive-inner-wrapper w-full h-full flex flex-col justify-between transition-transform duration-300 transform-gpu">
              <div class="space-y-4">
                <span class="font-mono text-[9px] tracking-[0.3em] text-dust uppercase block">
                  METRIC 02 / COMPRESSIVE LOAD
                </span>
                <div class="flex items-baseline space-x-1">
                  <span class="font-serif text-6xl md:text-7xl font-light text-bone">35</span>
                  <span class="font-serif text-3xl font-light text-terra">MPa</span>
                </div>
              </div>

              <div class="space-y-4">
                <h4 class="font-serif italic text-xl text-bone">350 kg/cm² Resistance</h4>
                <p class="font-sans font-light text-dust text-xs leading-relaxed">
                  Supports massive weights without fracture. Stack Rome on top of itself. It holds civilization's total burden.
                </p>
              </div>
            </div>

            <!-- Compressive status active display overlay -->
            <div class="compressive-lines-effect absolute inset-x-0 bottom-4 flex justify-between px-8 text-terra font-mono text-[8px] tracking-widest opacity-0 transition-opacity duration-300">
              <span>[COMPRESSING]</span>
              <span>35 MPa LIMIT</span>
            </div>

            <div class="col-active-bar absolute bottom-0 left-0 h-[2px] bg-terra transition-all duration-500 w-0 group-hover:w-full"></div>
          </div>

          <!-- Column 3: Age Projection -->
          <div id="col-age" class="material-col border border-ash bg-void/40 p-8 flex flex-col justify-between h-[360px] relative overflow-hidden group cursor-crosshair transition-colors duration-500 hover:border-gold/40 opacity-0 transform translate-y-8">
            <div class="space-y-4">
              <span class="font-mono text-[9px] tracking-[0.3em] text-dust uppercase block">
                METRIC 03 / AGE PROJECTION
              </span>
              <div class="flex items-baseline space-x-1">
                <span class="font-serif text-6xl md:text-7xl font-light text-bone">500</span>
                <span class="font-serif text-3xl font-light text-gold">Yrs</span>
              </div>
            </div>

            <!-- Visual year counter ticking flip -->
            <div class="h-8 flex items-center font-mono text-xs text-gold">
              <span class="age-flip-counter tracking-widest transition-all duration-300">MINIMUM GUARANTEED LIFESPAN</span>
            </div>

            <div class="space-y-4">
              <h4 class="font-serif italic text-xl text-bone">Outlasts the Digital</h4>
              <p class="font-sans font-light text-dust text-xs leading-relaxed">
                Your server will rust. Your glass screens will shatter. The brick remains under the soil, waiting for the next archaeologist.
              </p>
            </div>

            <div class="col-active-bar absolute bottom-0 left-0 h-[2px] bg-gold transition-all duration-500 w-0 group-hover:w-full"></div>
          </div>

        </div>

        <!-- Bottom Stock Ticker Tape -->
        <div class="material-ticker-wrapper relative w-full h-14 border-y border-char bg-char/30 overflow-hidden flex items-center z-10 opacity-0 transform translate-y-6">
          <div class="material-ticker-loop flex whitespace-nowrap gap-12 font-mono text-[11px] text-dust uppercase">
            <div class="ticker-content flex items-center gap-12 shrink-0">
              <span>SILICA CONTENT: 68%</span>
              <span class="text-kiln">·</span>
              <span>IRON OXIDE: 8%</span>
              <span class="text-kiln">·</span>
              <span>THERMAL RESISTANCE: 1,000°C</span>
              <span class="text-kiln">·</span>
              <span>COMPRESSIVE STRENGTH: 35 MPa</span>
              <span class="text-kiln">·</span>
              <span>WATER ABSORPTION: &lt;8%</span>
              <span class="text-kiln">·</span>
              <span>ESTIMATED LIFESPAN: 500 YEARS</span>
              <span class="text-kiln">·</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /**
   * GSAP ScrollTrigger for entering reveal animations
   */
  initGSAP() {
    this.ctx = gsap.context(() => {
      const header = this.container.querySelector('.material-science-header');
      const cols = this.container.querySelectorAll('.material-col');
      const ticker = this.container.querySelector('.material-ticker-wrapper');

      // 1. Entrance timeline
      const entryTl = gsap.timeline({
        scrollTrigger: {
          trigger: this.container,
          start: 'top 75%',
          toggleActions: 'play none none reverse'
        }
      });

      entryTl.to(header, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
      });

      entryTl.to(cols, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out'
      }, '-=0.5');

      entryTl.to(ticker, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
      }, '-=0.4');

    }, this.container);
  }

  /**
   * Seamless horizontal loop for the marquee ticker tape
   */
  initTicker() {
    const wrapper = this.container.querySelector('.material-ticker-wrapper');
    const loop = this.container.querySelector('.material-ticker-loop');
    const originalContent = this.container.querySelector('.ticker-content');

    if (!wrapper || !loop || !originalContent) return;

    // Duplicate content twice to guarantee seamless viewport filling
    const clone1 = originalContent.cloneNode(true);
    const clone2 = originalContent.cloneNode(true);
    clone1.setAttribute('aria-hidden', 'true');
    clone2.setAttribute('aria-hidden', 'true');
    
    loop.appendChild(clone1);
    loop.appendChild(clone2);

    // Calculate width of single unit
    const singleWidth = originalContent.offsetWidth;

    // Use high performance, hardware accelerated GSAP horizontal shifts
    this.tickerTimeline = gsap.timeline({ repeat: -1 });
    this.tickerTimeline.to(loop, {
      x: -singleWidth,
      ease: 'none',
      duration: 18,
      modifiers: {
        // Enforce boundary wrapping resets
        x: gsap.utils.unitize(x => parseFloat(x) % singleWidth)
      }
    });

    // Pause horizontal scrolls when user hovers over ticker
    wrapper.addEventListener('mouseenter', () => this.tickerTimeline.pause());
    wrapper.addEventListener('mouseleave', () => this.tickerTimeline.play());
  }

  /**
   * Set up micro-interaction states on card focus
   */
  initHoverInteractions() {
    const colThermal = this.container.querySelector('#col-thermal');
    const colCompressive = this.container.querySelector('#col-compressive');
    const colAge = this.container.querySelector('#col-age');

    // 1. Column 1 (Thermal) - Fade in the gradient heat shimmer overlay
    if (colThermal) {
      const shimmer = colThermal.querySelector('.thermal-shimmer-effect');
      colThermal.addEventListener('mouseenter', () => {
        if (shimmer) shimmer.style.opacity = '1';
      });
      colThermal.addEventListener('mouseleave', () => {
        if (shimmer) shimmer.style.opacity = '0';
      });
    }

    // 2. Column 2 (Compressive) - micro squash transform and status label display
    if (colCompressive) {
      const inner = colCompressive.querySelector('.compressive-inner-wrapper');
      const lines = colCompressive.querySelector('.compressive-lines-effect');
      
      colCompressive.addEventListener('mouseenter', () => {
        if (inner) inner.style.transform = 'scaleY(0.96) translateY(4px)';
        if (lines) lines.style.opacity = '1';
      });
      colCompressive.addEventListener('mouseleave', () => {
        if (inner) inner.style.transform = 'scaleY(1) translateY(0)';
        if (lines) lines.style.opacity = '0';
      });
    }

    // 3. Column 3 (Age) - Year ticking ticker animation
    if (colAge) {
      const counter = colAge.querySelector('.age-flip-counter');
      
      colAge.addEventListener('mouseenter', () => {
        let year = 2026;
        if (this.tickerInterval) clearInterval(this.tickerInterval);

        this.tickerInterval = setInterval(() => {
          year += 10;
          if (year > 2526) year = 2026;
          if (counter) counter.textContent = `PROJECTED TO SURVIVE PAST ${year}`;
        }, 35);
      });

      colAge.addEventListener('mouseleave', () => {
        if (this.tickerInterval) clearInterval(this.tickerInterval);
        if (counter) counter.textContent = 'MINIMUM GUARANTEED LIFESPAN';
      });
    }
  }

  /**
   * Tear down intervals, ScrollTriggers, and GSAP handles cleanly
   */
  destroy() {
    if (this.tickerInterval) {
      clearInterval(this.tickerInterval);
    }
    if (this.tickerTimeline) {
      this.tickerTimeline.kill();
    }
    if (this.ctx) {
      this.ctx.revert();
    }
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

export default Material;
