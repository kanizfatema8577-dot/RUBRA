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
 * Footer Subsystem
 * Orchestrates Phase 11 (the final coda) of the RUBRA experience.
 * Features a dynamic 2.5D structural brick perspective, luxury legal credits,
 * navigation hubs with micro-acoustics, and automated viewport alignment.
 */
export class Footer {
  /**
   * @param {HTMLElement} container - The element where the Footer section will mount
   */
  constructor(container) {
    this.container = container;
    this.gsapCtx = null;
  }

  /**
   * Initialize layout build, run GSAP introductions, and link callbacks
   */
  init() {
    if (!this.container) {
      console.warn('Footer: Container is null. Aborting init.');
      return;
    }

    this.buildDOM();
    this.initGSAP();
    this.bindEvents();
  }

  /**
   * Inject deep carbon black layout, elegant line grids, and procedural SVG graphics
   */
  buildDOM() {
    this.container.innerHTML = `
      <footer
        id="footer-section"
        class="relative bg-void border-t border-ash/40 py-24 px-6 md:px-[8vw] overflow-hidden select-none"
      >
        <div class="stone-grain absolute inset-0 opacity-5 pointer-events-none"></div>

        <div class="max-w-6xl mx-auto flex flex-col justify-between min-h-[40vh] relative z-10">
          
          <!-- Top Section: Interactive Logo & Main Hub -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-ash/40">
            
            <!-- Left: Dynamic 2.5D Brick Perspective Illustration -->
            <div class="md:col-span-4 flex flex-col items-start justify-center space-y-6">
              <div id="footer-brick-interactive" class="relative w-40 h-24 cursor-pointer group">
                <!-- 2.5D SVG Clay Block Wireframe -->
                <svg
                  class="w-full h-full transform group-hover:scale-105 group-hover:-rotate-1 transition-all duration-500"
                  viewBox="0 0 200 120"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="terracotta-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#C1440E" />
                      <stop offset="100%" stop-color="#7A2E10" />
                    </linearGradient>
                    <linearGradient id="brass-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#C4935A" />
                      <stop offset="100%" stop-color="#8c6239" />
                    </linearGradient>
                  </defs>

                  <!-- Left Face -->
                  <path d="M10 50 L70 80 L70 110 L10 80 Z" fill="url(#terracotta-grad)" opacity="0.85" />
                  <!-- Right Face -->
                  <path d="M70 80 L190 40 L190 70 L70 110 Z" fill="#3D2E28" />
                  <!-- Top Face -->
                  <path d="M10 50 L130 10 L190 40 L70 80 Z" fill="url(#brass-grad)" opacity="0.3" />

                  <!-- Grid pattern lines overlay for high technical look -->
                  <path d="M10 50 L70 80" stroke="#EAE0D5" stroke-width="0.5" opacity="0.4" />
                  <path d="M70 80 L190 40" stroke="#EAE0D5" stroke-width="0.5" opacity="0.4" />
                  <path d="M130 10 L70 80" stroke="#EAE0D5" stroke-width="0.5" opacity="0.2" />
                  <path d="M70 110 L70 80" stroke="#EAE0D5" stroke-width="0.5" opacity="0.4" />

                  <!-- Outer bounding wires -->
                  <path d="M10 50 L130 10 L190 40 L190 70 L70 110 L10 80 Z" stroke="#C4935A" stroke-width="1.2" />
                </svg>

                <!-- Subtle interactive glow -->
                <div class="absolute inset-0 bg-kiln/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
              </div>

              <div class="space-y-1">
                <span class="font-serif text-bone tracking-widest text-xl font-light">RUBRA</span>
                <p class="font-mono text-[9px] text-dust tracking-[0.4em] uppercase">Etruria Marl, Staffordshire</p>
              </div>
            </div>

            <!-- Right: Dynamic Links Sections -->
            <div class="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
              
              <!-- Column 1: Provenance -->
              <div class="space-y-4">
                <h4 class="font-mono text-[9px] text-kiln tracking-[0.3em] uppercase">PROVENANCE</h4>
                <ul class="space-y-2">
                  <li>
                    <button
                      data-target="provenance-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Certificate Registry
                    </button>
                  </li>
                  <li>
                    <button
                      data-target="timeline-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Civilization Timeline
                    </button>
                  </li>
                  <li>
                    <button
                      data-target="testimonials-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Archival Testimonials
                    </button>
                  </li>
                </ul>
              </div>

              <!-- Column 2: Material Science -->
              <div class="space-y-4">
                <h4 class="font-mono text-[9px] text-kiln tracking-[0.3em] uppercase">MATERIAL</h4>
                <ul class="space-y-2">
                  <li>
                    <button
                      data-target="material-science-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Etruria Marl Clay
                    </button>
                  </li>
                  <li>
                    <button
                      data-target="weight-comparison-wrapper-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Physical Comparison
                    </button>
                  </li>
                  <li>
                    <button
                      data-target="gravity-game-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Gravity Simulator
                    </button>
                  </li>
                </ul>
              </div>

              <!-- Column 3: Contact & Store -->
              <div class="space-y-4">
                <h4 class="font-mono text-[9px] text-kiln tracking-[0.3em] uppercase">ACQUISITION</h4>
                <ul class="space-y-2">
                  <li>
                    <button
                      data-target="acquisition-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Acquire Original
                    </button>
                  </li>
                  <li>
                    <button
                      data-target="acquisition-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Kiln Selections
                    </button>
                  </li>
                  <li>
                    <button
                      data-target="acquisition-section"
                      class="footer-nav-link font-sans text-xs text-dust hover:text-bone transition-colors cursor-pointer"
                    >
                      Monument Display
                    </button>
                  </li>
                </ul>
              </div>

            </div>

          </div>

          <!-- Bottom Section: Legal & Credits -->
          <div class="pt-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div class="space-y-2 max-w-md">
              <p class="font-mono text-[9px] text-dust/50 tracking-[0.25em] uppercase leading-relaxed">
                © RUBRA MMXXV. FIRED ACCORDING TO ARCHIVAL KILN CODE 4. ALL COGNITIVE ASSETS ARE PERMANENT IN THE LEDGER.
              </p>
            </div>

            <!-- Coordinate GPS Badge -->
            <div class="font-mono text-[9px] text-dust/60 tracking-widest border border-ash/40 px-3 py-1.5 rounded bg-void">
              GRID LOCATION: 53.0027° N, 2.1794° W
            </div>
          </div>

        </div>
      </footer>
    `;
  }

  /**
   * Animate layout elements into view using GSAP scroll triggers
   */
  initGSAP() {
    this.gsapCtx = gsap.context(() => {
      const footer = this.container.querySelector('#footer-section');
      const interactiveBrick = this.container.querySelector('#footer-brick-interactive');
      const links = this.container.querySelectorAll('.footer-nav-link');
      const credits = this.container.querySelector('.pt-12');

      // Scroll triggered animations
      gsap.fromTo([interactiveBrick, credits], 
        { opacity: 0, y: 20 },
        {
          scrollTrigger: {
            trigger: footer,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out'
        }
      );

      gsap.fromTo(links,
        { opacity: 0, x: -10 },
        {
          scrollTrigger: {
            trigger: footer,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          x: 0,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power2.out'
        }
      );

    }, this.container);
  }

  /**
   * Setup click listeners for interactive brick and navigational smooth scrolling
   */
  bindEvents() {
    const links = this.container.querySelectorAll('.footer-nav-link');
    const brick = this.container.querySelector('#footer-brick-interactive');

    // Smooth-scroll alignment triggers with click acoustic sound effects
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('data-target');
        const targetEl = document.getElementById(targetId);

        if (targetEl) {
          rubraSynth.playClick();
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Special click Easter Egg trigger on the 2.5D wireframe brick
    if (brick) {
      brick.addEventListener('click', () => {
        rubraSynth.playThud(0.8, 1.2);
        
        // Spin effect
        gsap.to(brick.querySelector('svg'), {
          rotation: '+=360',
          duration: 1.2,
          ease: 'power3.out'
        });
      });
    }
  }

  /**
   * Safeguard teardown of triggers on unmount
   */
  destroy() {
    if (this.gsapCtx) {
      this.gsapCtx.revert();
      this.gsapCtx = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

export default Footer;
