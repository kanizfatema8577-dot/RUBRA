/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { rubraSynth } from '../utils/audio';
import { eventBus } from '../core/EventBus.js';

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

/**
 * Acquisition Subsystem
 * Orchestrates Phase 9 of the RUBRA experience. Handles the high-contrast luxury
 * purchase tier layout, museum-case hover elevation, client information inputs,
 * automatic GPS coordinate locking for the custom brass plate, and order success states.
 */
export class Acquisition {
  /**
   * @param {HTMLElement} container - The element where the Acquisition section will mount
   */
  constructor(container) {
    this.container = container;
    this.gsapCtx = null;
    this.selectedTier = null;
    this.isOrdered = false;
    this.gpsCoords = 'Retrieving...';

    this.tiers = [
      {
        id: 'original',
        name: 'THE ORIGINAL',
        price: 280,
        specs: [
          'The raw kiln block.',
          'Unboxed, unwrapped, uncompromised.',
          'Ships wrapped in archival kraft paper.',
          'Includes raw custody registry certificate.',
        ],
        ctaText: 'ACQUIRE ORIGINAL',
      },
      {
        id: 'provenance',
        name: 'THE PROVENANCE',
        price: 380,
        badge: 'KILN SELECTION',
        specs: [
          'The kiln selected brick.',
          'Handwritten certificate of origin.',
          'Signed by the active Kiln Master.',
          'A glass vial of Etruria Marl clay powder.',
          'Premium linen presentation box.',
        ],
        ctaText: 'ACQUIRE PROVENANCE',
        isPopular: true,
      },
      {
        id: 'monument',
        name: 'THE MONUMENT',
        price: 680,
        badge: 'MUSEUM STANDARD',
        specs: [
          'The selected masterpiece brick.',
          'All elements of The Provenance tier.',
          'Custom engraved heavy brass plate.',
          'Inscribed with your name and GPS coordinates.',
          'American Black Walnut shadow-box stand.',
        ],
        ctaText: 'ACQUIRE MONUMENT',
      },
    ];
  }

  /**
   * Initialize layout build, launch animations, and register interaction bindings
   */
  init() {
    if (!this.container) {
      console.warn('Acquisition: Container is null. Aborting init.');
      return;
    }

    this.buildDOM();
    this.initGSAP();
    this.bindEvents();
  }

  /**
   * Inject high-end responsive ecommerce layouts and interactive dialog panels
   */
  buildDOM() {
    const tiersHTML = this.tiers.map((tier) => {
      const badgeHTML = tier.badge 
        ? `<span class="acquisition-badge font-mono text-[8px] tracking-[0.3em] uppercase block py-1 px-3 border rounded-full w-max ${
            tier.id === 'monument' ? 'border-gold text-gold' : 'border-kiln text-kiln'
          }">${tier.badge}</span>`
        : '';

      const specsHTML = tier.specs.map(spec => `
        <li class="font-sans font-light text-dust text-xs flex items-start space-x-2">
          <span class="text-kiln font-mono text-[8px] mt-1">▪</span>
          <span>${spec}</span>
        </li>
      `).join('');

      return `
        <div
          id="tier-card-${tier.id}"
          class="acquisition-tier-card bg-char/80 border p-8 flex flex-col justify-between rounded relative overflow-hidden transition-all duration-500 hover:translate-y-[-10px] group ${
            tier.id === 'monument'
              ? 'border-gold/60 shadow-[0_0_35px_rgba(196,147,90,0.08)]'
              : 'border-ash hover:border-kiln/40'
          }"
        >
          <!-- Glass Lid Museum Case Reflection overlay -->
          <div class="museum-case-glare absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>

          <div class="space-y-6">
            ${badgeHTML}

            <div class="space-y-2">
              <h3 class="font-serif text-dust tracking-wider font-light text-sm uppercase">${tier.name}</h3>
              <div class="flex items-baseline space-x-1 font-serif text-3xl font-light text-bone">
                <span>$</span>
                <span id="tier-price-${tier.id}" class="${tier.id === 'monument' ? 'text-gold' : 'text-bone'}">${tier.price}</span>
              </div>
            </div>

            <!-- List separator -->
            <ul class="space-y-3 pt-6 border-t border-ash/40">
              ${specsHTML}
            </ul>
          </div>

          <!-- Acquire Button CTA -->
          <button
            id="acquire-btn-${tier.id}"
            data-tier-id="${tier.id}"
            class="acquire-tier-cta w-full h-12 font-mono text-xs tracking-widest uppercase transition-all duration-300 mt-12 flex items-center justify-center border cursor-pointer ${
              tier.id === 'monument'
                ? 'bg-gold border-gold text-void hover:bg-[#d6af7e]'
                : 'bg-void border-ash text-bone hover:border-kiln hover:bg-kiln'
            }"
          >
            ${tier.ctaText}
          </button>

          <!-- Top Museum Lid Slide highlight line -->
          <div class="absolute top-0 left-0 right-0 h-[3px] bg-kiln opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
      `;
    }).join('');

    this.container.innerHTML = `
      <section
        id="acquisition-section"
        class="relative min-h-screen bg-void py-24 px-6 md:px-[8vw] flex flex-col justify-center items-center overflow-hidden select-none"
      >
        <div class="stone-grain absolute inset-0 opacity-5 pointer-events-none"></div>

        <div class="max-w-5xl w-full space-y-16 relative z-10">
          
          <!-- Centered Section Headline headers -->
          <div class="acquisition-headlines text-center space-y-4 opacity-0 transform translate-y-8">
            <span class="font-mono text-[9px] tracking-[0.45em] text-kiln uppercase block animate-pulse">
              LIMITED EDITION REGISTRY // RELEASE 01
            </span>
            <h2 id="acquisition-title" class="font-serif font-light text-bone text-4xl md:text-7xl tracking-tight leading-none">
              One Object.
            </h2>
            <p class="font-serif italic text-dust text-2xl md:text-3xl lg:text-4xl">
              Nine thousand years in the making.
            </p>
          </div>

          <!-- Grid containing tiers -->
          <div id="acquisition-tiers" class="grid grid-cols-1 md:grid-cols-3 gap-8">
            ${tiersHTML}
          </div>

          <!-- Footnote info labels -->
          <p class="text-center font-mono text-[9px] text-dust/60 tracking-wider uppercase">
            EACH WORK PIECE REGISTERED INDIVIDUALLY · TRACKABLE GEOLOGICAL AUDIT
          </p>
        </div>

        <!-- --- SECURE CHECKOUT FORM DIALOG MODAL --- -->
        <div id="acquire-modal-backdrop" class="fixed inset-0 bg-void/90 z-50 flex items-center justify-center p-6 hidden opacity-0 transition-opacity duration-300">
          <div
            id="acquire-modal"
            class="bg-char border border-ash max-w-md w-full p-8 space-y-6 relative rounded shadow-[0_0_50px_rgba(0,0,0,0.8)] transform scale-90 transition-all duration-300"
          >
            <div class="stone-grain absolute inset-0 opacity-10 pointer-events-none"></div>

            <!-- Injected via showCheckoutModal() -->
            <div id="modal-dynamic-content" class="w-full"></div>
          </div>
        </div>
      </section>
    `;
  }

  /**
   * Set up scroll entrances using GSAP
   */
  initGSAP() {
    this.gsapCtx = gsap.context(() => {
      const headlines = this.container.querySelector('.acquisition-headlines');
      const cards = this.container.querySelectorAll('.acquisition-tier-card');

      gsap.to(headlines, {
        scrollTrigger: {
          trigger: headlines,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
      });

      gsap.fromTo(cards, 
        { opacity: 0, y: 30 },
        {
          scrollTrigger: {
            trigger: '#acquisition-tiers',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out'
        }
      );

    }, this.container);
  }

  /**
   * Hook up click listeners for CTAs, dismissals, form submissions, and coordinate validations
   */
  bindEvents() {
    const ctas = this.container.querySelectorAll('.acquire-tier-cta');
    const backdrop = this.container.querySelector('#acquire-modal-backdrop');

    // Click tier card buy buttons
    ctas.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tierId = btn.getAttribute('data-tier-id');
        const tier = this.tiers.find(t => t.id === tierId);
        if (tier) {
          this.showCheckoutModal(tier);
        }
      });
    });

    // Handle background dismissals safely
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          this.hideCheckoutModal();
        }
      });
    }
  }

  /**
   * Open checkout dialog and calculate GPS coordinate positions if Monument tier selected
   * @param {Object} tier - The active selected purchase Tier
   */
  showCheckoutModal(tier) {
    this.selectedTier = tier;
    this.isOrdered = false;
    rubraSynth.playClick();

    const backdrop = this.container.querySelector('#acquire-modal-backdrop');
    const modal = this.container.querySelector('#acquire-modal');
    const dynamicContent = this.container.querySelector('#modal-dynamic-content');

    if (!backdrop || !modal || !dynamicContent) return;

    // Load form content
    this.renderFormHTML(dynamicContent, tier);

    // Fade-in backdrop & zoom modal
    backdrop.classList.remove('hidden');
    gsap.to(backdrop, { opacity: 1, duration: 0.3 });
    gsap.fromTo(modal, 
      { scale: 0.9, y: 20 },
      { scale: 1, y: 0, duration: 0.4, ease: 'power2.out' }
    );

    // Fetch GPS coordinates asynchronously for Monument tier engraving
    if (tier.id === 'monument') {
      this.gpsCoords = 'Retrieving Coordinates...';
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            this.gpsCoords = `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° W`;
            const input = this.container.querySelector('#acquire-gps-coords');
            if (input) input.value = this.gpsCoords;
          },
          () => {
            this.gpsCoords = '53.0027° N, 2.1794° W'; // Default Etruria coordinates fallback
            const input = this.container.querySelector('#acquire-gps-coords');
            if (input) input.value = this.gpsCoords;
          }
        );
      } else {
        this.gpsCoords = '53.0027° N, 2.1794° W';
      }
    }

    // Attach listeners inside modal dynamically
    this.bindModalEvents();
  }

  /**
   * Build the interactive checkout form layout inside the dialog
   */
  renderFormHTML(target, tier) {
    const isMonument = tier.id === 'monument';
    const gpsField = isMonument
      ? `
        <div class="space-y-1.5 p-4 border border-gold/20 bg-void/50 rounded">
          <div class="flex justify-between items-baseline">
            <label class="font-mono text-[9px] text-gold tracking-wider uppercase">GPS EMBOSSING COORDINATES</label>
            <span class="font-mono text-[8px] text-dust tracking-widest">[GEOLOCATION LOCKED]</span>
          </div>
          <input
            id="acquire-gps-coords"
            type="text"
            readOnly
            value="${this.gpsCoords}"
            class="w-full bg-transparent border-0 p-0 text-bone font-mono text-xs tracking-widest focus:outline-none"
          />
        </div>
      `
      : '';

    target.innerHTML = `
      <form id="acquire-form" class="space-y-6">
        <div class="text-center space-y-1">
          <span class="font-mono text-[9px] tracking-[0.45em] text-kiln uppercase block">
            SECURE CHECKOUT // DISPATCH
          </span>
          <h3 class="font-serif font-light text-bone text-2xl">
            ${tier.name}
          </h3>
          <p class="font-sans font-light text-dust text-xs">
            Acquiring 9,000 years of civilization for <span class="text-bone font-mono font-bold">$${tier.price}</span>.
          </p>
        </div>

        <div class="space-y-4">
          <!-- Client Name -->
          <div class="space-y-1.5">
            <label class="font-mono text-[9px] text-dust tracking-wider uppercase block">CLIENT FULL NAME</label>
            <input
              id="acquire-client-name"
              type="text"
              required
              placeholder="ALEXANDER THORNTON"
              class="w-full bg-void border border-ash/80 px-4 py-2.5 text-bone font-mono text-xs tracking-wider focus:outline-none focus:border-kiln transition-colors"
            />
          </div>

          ${gpsField}
        </div>

        <button
          id="acquire-submit-btn"
          type="submit"
          class="w-full h-12 bg-kiln text-bone hover:bg-glow font-mono text-xs font-bold tracking-[0.2em] uppercase transition-colors cursor-pointer"
        >
          CONFIRM ACQUISITION
        </button>

        <button
          id="acquire-cancel-btn"
          type="button"
          class="w-full py-2 border border-ash/40 text-dust hover:text-bone hover:border-dust font-mono text-[9px] tracking-widest uppercase transition-colors cursor-pointer"
        >
          ABORT INSTRUCTIONS
        </button>
      </form>
    `;
  }

  /**
   * Handle interactive submissions or dismissals inside the dialog
   */
  bindModalEvents() {
    const form = this.container.querySelector('#acquire-form');
    const cancelBtn = this.container.querySelector('#acquire-cancel-btn');

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitOrder();
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.hideCheckoutModal();
      });
    }
  }

  /**
   * Process reservation submission, transition to success screens, and fire EventBus notifications
   */
  submitOrder() {
    this.isOrdered = true;
    rubraSynth.playThud(1.0, 1.2);

    const dynamicContent = this.container.querySelector('#modal-dynamic-content');
    const clientInput = this.container.querySelector('#acquire-client-name');
    const clientName = clientInput ? clientInput.value : 'ANONYMOUS BUILDER';

    if (!dynamicContent) return;

    // Inject gorgeous high-contrast success screen
    dynamicContent.innerHTML = `
      <div id="acquire-success" class="text-center py-12 space-y-4">
        <div class="flex justify-center">
          <div class="w-16 h-16 rounded-full bg-gold/10 border-2 border-gold flex items-center justify-center text-gold font-bold text-2xl animate-bounce">
            ✓
          </div>
        </div>
        <h3 class="font-serif font-light text-bone text-2xl">Acquisition Initialized</h3>
        <p class="font-sans font-light text-dust text-xs leading-relaxed">
          A secure dispatch agent is validating your registry ledger for <span class="text-bone font-serif italic">${this.selectedTier.name}</span>. Your geological signature is locked.
        </p>
        <p class="font-mono text-[9px] text-kiln tracking-widest uppercase pt-2 block">
          MMXXV COGNIZANCE REGISTRY
        </p>
      </div>
    `;

    // Dispatch global EventBus ledger lock notification
    eventBus.emit('acquisition:success', {
      tier: this.selectedTier.id,
      client: clientName,
      price: this.selectedTier.price,
      gps: this.gpsCoords
    });

    // Auto dismiss after 3.8s
    setTimeout(() => {
      this.hideCheckoutModal();
    }, 3800);
  }

  /**
   * Gracefully slide out the checkout modal backdrop
   */
  hideCheckoutModal() {
    const backdrop = this.container.querySelector('#acquire-modal-backdrop');
    if (backdrop) {
      gsap.to(backdrop, {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          backdrop.classList.add('hidden');
          this.selectedTier = null;
        }
      });
    }
  }

  /**
   * Clean up GSAP timelines, triggers, and events on unmount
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

export default Acquisition;
