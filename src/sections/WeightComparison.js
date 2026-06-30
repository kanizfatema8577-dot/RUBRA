/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { rubraSynth } from '../utils/audio';

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

/**
 * WeightComparison Subsystem
 * Orchestrates Phase 5 of the RUBRA experience: high-contrast horizontal/vertical 
 * comparisons of weight and longevity metrics with elastic overshoot visual feedback 
 * and acoustic micro-clicks.
 */
export class WeightComparison {
  /**
   * @param {HTMLElement} container - The element where the WeightComparison section will mount
   */
  constructor(container) {
    this.container = container;
    this.ctx = null;
    this.comparisons = [
      {
        id: 'iphone',
        category: 'CONSUMER ELECTRONICS',
        title: 'iPhone 15 Pro',
        objectSpecs: ['Weighs 187 grams.', 'Obsolete in 3 years.', 'Fades into scrap.'],
        brickSpecs: ['Weighs 1,990 grams.', 'Obsolete: Never.', 'Outlasts the digital.'],
        objectMetricText: '3 YRS',
        brickMetricText: '500+ YRS',
        barRatio: 0.04,
      },
      {
        id: 'dom',
        category: 'PRESTIGE LIQUID',
        title: 'Dom Pérignon',
        objectSpecs: ['Weighs 1.6 kg.', 'Costs $200.', 'Gone in one evening.'],
        brickSpecs: ['Weighs 1.99 kg.', 'Costs $280.', 'Here in 500 years.'],
        objectMetricText: '1 DAY',
        brickMetricText: '182,500 DAYS',
        barRatio: 0.01,
      },
      {
        id: 'patek',
        category: 'HOROLOGY MASTERPIECE',
        title: 'Patek Philippe Nautilus',
        objectSpecs: ['Weighs 200 grams.', 'Costs $50,000.', 'Measures time.'],
        brickSpecs: ['Weighs 1,990 grams.', 'Costs $280.', 'Defeats time.'],
        objectMetricText: 'MEASURES',
        brickMetricText: 'DEFEATS',
        barRatio: 0.12,
      },
    ];
  }

  /**
   * Initialize DOM, setup ScrollTrigger visualizers and sound feedback loops
   */
  init() {
    if (!this.container) {
      console.warn('WeightComparison: Container is null. Aborting init.');
      return;
    }

    this.buildDOM();
    this.initGSAP();
    this.initInteractions();
  }

  /**
   * Inject high-performance layout template
   */
  buildDOM() {
    const comparisonsHTML = this.comparisons.map((c, index) => {
      const objSpecsHTML = c.objectSpecs.map(spec => `<li class="font-sans font-light text-dust text-xs">${spec}</li>`).join('');
      const brickSpecsHTML = c.brickSpecs.map(spec => `<li class="font-sans font-medium text-bone text-xs">${spec}</li>`).join('');

      return `
        <div 
          id="comparison-row-${c.id}" 
          class="comparison-row border border-ash bg-char/40 p-8 md:p-12 rounded grid grid-cols-1 md:grid-cols-2 gap-8 items-center relative overflow-hidden group hover:border-kiln/20 transition-all duration-500"
          data-index="${index}"
        >
          <!-- Info Column -->
          <div class="space-y-6">
            <span class="font-mono text-[9px] tracking-[0.3em] text-kiln uppercase block">
              COMPARISON 0${index + 1} / ${c.category}
            </span>
            
            <h3 class="font-serif font-light text-bone text-3xl md:text-4xl">
              ${c.title}
            </h3>

            <div class="grid grid-cols-2 gap-6 pt-4 border-t border-ash/40">
              <!-- Object Specs -->
              <div class="space-y-2">
                <span class="font-mono text-[8px] text-dust tracking-wider uppercase block">THE LUXURY OBJECT</span>
                <ul class="space-y-1">
                  ${objSpecsHTML}
                </ul>
              </div>

              <!-- Rubra Specs -->
              <div class="space-y-2">
                <span class="font-mono text-[8px] text-glow tracking-wider uppercase block">THE RUBRA BRICK</span>
                <ul class="space-y-1">
                  ${brickSpecsHTML}
                </ul>
              </div>
            </div>
          </div>

          <!-- Graphic Comparison Bars -->
          <div id="comparison-chart-${c.id}" class="space-y-4">
            <span class="font-mono text-[9px] tracking-[0.25em] text-dust uppercase block text-right md:text-left">
              LIFESPAN / PERMANENCE SCALE
            </span>

            <div class="space-y-3 bg-void/50 p-6 border border-ash/40 rounded">
              <!-- Object Lifespan Bar -->
              <div class="space-y-1">
                <div class="flex justify-between font-mono text-[9px] text-dust">
                  <span>${c.title}</span>
                  <span>${c.objectMetricText}</span>
                </div>
                <div class="h-6 w-full bg-ash/20 rounded relative overflow-hidden">
                  <div class="comparison-bar-object h-full bg-ash/60 w-0" data-width="${c.barRatio * 100}"></div>
                </div>
              </div>

              <!-- Brick Lifespan Bar -->
              <div class="space-y-1">
                <div class="flex justify-between font-mono text-[9px] text-glow">
                  <span>RUBRA BRICK</span>
                  <span>${c.brickMetricText}</span>
                </div>
                <div class="h-8 w-full bg-char rounded relative overflow-hidden">
                  <div class="comparison-bar-brick h-full bg-gradient-to-r from-terra to-kiln w-0 relative flex items-center px-4">
                    <!-- Glow element on boundary edge -->
                    <div class="absolute right-0 top-0 bottom-0 w-1 bg-glow shadow-[0_0_12px_#FF7040]"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Boundary Accent Line -->
          <div class="absolute left-0 top-0 bottom-0 w-[1px] bg-kiln opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        </div>
      `;
    }).join('');

    this.container.innerHTML = `
      <section 
        id="weight-comparison-section" 
        class="relative min-h-screen bg-void py-24 px-6 md:px-[8vw] flex flex-col justify-center space-y-16 overflow-hidden select-none"
      >
        <div class="stone-grain absolute inset-0 opacity-5 pointer-events-none"></div>

        <!-- Section Header -->
        <div class="weight-comp-header max-w-xl space-y-4 relative z-10 opacity-0 transform translate-y-8">
          <span class="font-mono text-[10px] tracking-[0.45em] text-kiln uppercase block">
            DATA AS POETRY // WEIGHT
          </span>
          <h2 id="comparison-title" class="font-serif font-light text-bone text-4xl md:text-6xl tracking-tight leading-none">
            Weight vs. The World.
          </h2>
          <p class="font-sans font-light text-dust text-sm max-w-md">
            In an age of infinite lightness, weight is the rarest luxury of all. Observe the comparison in time.
          </p>
        </div>

        <!-- Vertical Comparison Rows Stack -->
        <div id="comparison-stack" class="space-y-12 relative z-10">
          ${comparisonsHTML}
        </div>
      </section>
    `;
  }

  /**
   * Orchestrate high-performance elastic growth animations via GSAP ScrollTrigger
   */
  initGSAP() {
    this.ctx = gsap.context(() => {
      const header = this.container.querySelector('.weight-comp-header');
      const rows = Array.from(this.container.querySelectorAll('.comparison-row'));

      // 1. Core Header entrance
      gsap.to(header, {
        scrollTrigger: {
          trigger: header,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
      });

      // 2. Individual row triggers to expand bars with dramatic elastic overshoot
      rows.forEach((row) => {
        const objBar = row.querySelector('.comparison-bar-object');
        const brickBar = row.querySelector('.comparison-bar-brick');
        const targetObjWidth = objBar ? objBar.getAttribute('data-width') : 0;

        const rowTl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
            onEnter: () => {
              // Acoustic visual entry click feedback
              rubraSynth.playClick();
            }
          }
        });

        // Object Bar expands smoothly
        if (objBar) {
          rowTl.to(objBar, {
            width: `${targetObjWidth}%`,
            duration: 1.2,
            ease: 'power2.out',
          });
        }

        // Brick Bar expands with highly elastic physical overshoot
        if (brickBar) {
          rowTl.to(brickBar, {
            width: '100%',
            duration: 1.8,
            ease: 'elastic.out(1, 0.55)',
          }, '-=0.9'); // overlapping offset
        }
      });

    }, this.container);
  }

  /**
   * Set up auditory tactile click feedback and hovering scale pulses
   */
  initInteractions() {
    const rows = Array.from(this.container.querySelectorAll('.comparison-row'));
    
    rows.forEach(row => {
      row.addEventListener('mouseenter', () => {
        rubraSynth.playClick();
        
        // Gently pulse the corresponding row
        gsap.to(row, {
          y: -2,
          scale: 1.005,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
          borderColor: 'rgba(193, 68, 14, 0.15)',
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });

      row.addEventListener('mouseleave', () => {
        gsap.to(row, {
          y: 0,
          scale: 1,
          boxShadow: 'none',
          borderColor: 'rgba(61, 46, 40, 1)', // matches standard border-ash/border border-char
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });
    });
  }

  /**
   * Complete teardown of GSAP context and memory
   */
  destroy() {
    if (this.ctx) {
      this.ctx.revert();
      this.ctx = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

export default WeightComparison;
