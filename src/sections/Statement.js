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
 * Statement Subsystem
 * Orchestrates the "You can't delete this" character-by-character backwards etching reveal
 * with physics dust particle bursts, deep acoustic audio integration, and viewport vignette tuning.
 */
export class Statement {
  /**
   * @param {HTMLElement} container - The element where the Statement section will mount
   */
  constructor(container) {
    this.container = container;
    this.ctx = null;
    this.fullText = "You can't delete this.";
    this.particles = [];
    this.isMobile = false;
  }

  /**
   * Initialize layout and GSAP ScrollTrigger animations
   */
  init() {
    if (!this.container) {
      console.warn('Statement: Container is null. Aborting init.');
      return;
    }

    this.isMobile = window.innerWidth < 1024;
    this.buildDOM();

    // Start GSAP animation context
    this.initGSAP();
  }

  /**
   * Inject high-contrast structural markup
   */
  buildDOM() {
    // Split the sentence into characters for surgical targeting
    const charactersHTML = this.fullText
      .split('')
      .map((char, index) => {
        const displayChar = char === ' ' ? '&nbsp;' : char;
        return `<span class="etch-char inline-block opacity-0" data-index="${index}">${displayChar}</span>`;
      })
      .join('');

    this.container.innerHTML = `
      <div class="statement-wrapper relative w-full h-screen bg-void flex flex-col justify-center items-center overflow-hidden px-6">
        
        <!-- Canvas/Container for scatter dust particles -->
        <div class="statement-particles-layer absolute inset-0 pointer-events-none z-10"></div>
        
        <!-- Typographic Statement -->
        <div class="statement-text-container text-center max-w-4xl select-none z-20 space-y-6">
          <h2 class="statement-headline font-serif italic text-bone text-5xl md:text-8xl tracking-tight leading-none min-h-[1.5em] flex justify-center items-center flex-wrap">
            ${charactersHTML}
          </h2>
          
          <!-- Minimal info subtitle -->
          <div class="statement-subtitle font-mono text-[9px] tracking-[0.45em] text-kiln uppercase opacity-0 transform translate-y-4">
            9,000 YEARS OF RESISTANCE
          </div>
        </div>

        <!-- Vignette shading for intense focus effect -->
        <div class="statement-vignette absolute inset-0 pointer-events-none z-0"></div>
      </div>
    `;
  }

  /**
   * Create backwards character-by-character GSAP timeline hooked to ScrollTrigger
   */
  initGSAP() {
    this.ctx = gsap.context(() => {
      const chars = Array.from(this.container.querySelectorAll('.etch-char'));
      const subtitle = this.container.querySelector('.statement-subtitle');
      const particlesContainer = this.container.querySelector('.statement-particles-layer');

      // Sort characters from end to start to satisfy "backwards etching"
      const reversedChars = [...chars].reverse();

      // GSAP ScrollTrigger configuration
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: this.container,
          start: 'top 60%',
          end: 'bottom 40%',
          toggleActions: 'play none none reverse',
          onEnter: () => {
            // Play deep thud and scatter dust particles once upon entrance
            rubraSynth.playThud(1.0, 0.8);
            this.createDustParticles(particlesContainer);
          }
        }
      });

      // Backward etching animation utilizing ONLY transform, opacity, and custom filters
      tl.to(reversedChars, {
        opacity: 1,
        scale: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.05,
        stagger: 0.03,
        ease: 'power1.out',
        startAt: {
          opacity: 0,
          scale: 0.95,
          y: 4,
          filter: 'blur(4px)'
        }
      });

      // Subtle subtitle slide in
      tl.to(subtitle, {
        opacity: 0.6,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
      }, '-=0.2');

    }, this.container);
  }

  /**
   * Generate lightweight scatter dust particles bursting upwards from center-bottom
   * @param {HTMLElement} parent - Target layer container
   */
  createDustParticles(parent) {
    if (!parent) return;

    // Clear previous particles
    parent.innerHTML = '';
    const count = this.isMobile ? 18 : 35;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2 + 50;

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.className = 'statement-particle absolute rounded-full bg-terra pointer-events-none';
      
      const size = Math.random() * 6 + 2;
      const angle = Math.PI + (Math.random() - 0.5) * Math.PI; // Upward-pointing arc
      const speed = Math.random() * 6 + 3;

      // Inline layout
      particle.style.left = `${centerX}px`;
      particle.style.top = `${centerY}px`;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.boxShadow = `0 0 6px rgba(193, 68, 14, 0.4)`;
      
      parent.appendChild(particle);

      // Animate with high-performance CSS transforms handled by GSAP
      const tx = Math.cos(angle) * speed * 35;
      const ty = Math.sin(angle) * speed * 35 - 50; // gravity pull bias

      gsap.to(particle, {
        x: tx,
        y: ty,
        opacity: 0,
        scale: 0.2,
        duration: 1.5 + Math.random(),
        ease: 'power2.out',
        onComplete: () => {
          particle.remove();
        }
      });
    }
  }

  /**
   * Safe clean-up of GSAP context and memory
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

export default Statement;
