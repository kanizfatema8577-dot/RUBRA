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
 * Provenance Subsystem
 * Orchestrates Phase 8 of the RUBRA experience. Handles the premium certificate
 * layout, the serial number verification process, macro landscape photography spotlights,
 * and high-resolution canvas certificate generation for download.
 */
export class Provenance {
  /**
   * @param {HTMLElement} container - The element where the Provenance section will mount
   */
  constructor(container) {
    this.container = container;
    this.gsapCtx = null;
    
    this.serial = '000001';
    this.isDownloading = false;
    this.downloadProgress = 0;
    this.activeMacroIndex = 0;
    this.spotlightPos = { x: 50, y: 50 };

    this.macros = [
      {
        title: "I. The Etruria Marl Ridge",
        description: "Under 400x magnification, the clay surface resolves into high-iron ridge deposits, resembling the wind-swept basins of ancient Mars.",
        glowColor: "rgba(193, 68, 14, 0.25)"
      },
      {
        title: "II. Sintered Oxide Pockets",
        description: "Sintering points where iron crystals melted and fused, creating high-reflectivity basaltic pockets that absorb the kiln gas flows.",
        glowColor: "rgba(196, 147, 90, 0.2)"
      },
      {
        title: "III. The Gas Kiss",
        description: "A dark carbon flame scar where oxygen was starved for three minutes at peak temperature — cementing the brick's core density.",
        glowColor: "rgba(255, 112, 64, 0.25)"
      }
    ];

    this.passportFields = [
      { id: 'serial', label: 'SERIAL NO.', value: 'RUBRA-000001', isInteractive: true },
      { id: 'origin', label: 'CLAY ORIGIN', value: 'Etruria Marl, Staffordshire' },
      { id: 'fired', label: 'FIRED AT', value: '1,020°C (Kiln 4)' },
      { id: 'density', label: 'DENSITY', value: '1,990g (Dry weight)' },
      { id: 'dimensions', label: 'DIMENSIONS', value: '215 × 102.5 × 65 mm' },
      { id: 'master', label: 'KILN MASTER', value: 'A. Thornton' },
    ];
  }

  /**
   * Set up DOM structures, initialize ScrollTrigger animations, and bind user interactions
   */
  init() {
    if (!this.container) {
      console.warn('Provenance: Container is null. Aborting init.');
      return;
    }

    this.buildDOM();
    this.initGSAP();
    this.initInteractions();
  }

  /**
   * Inject high-contrast, responsive luxury container layout
   */
  buildDOM() {
    const fieldsHTML = this.passportFields.map(f => {
      if (f.isInteractive) {
        return `
          <div id="passport-field-${f.id}" class="flex justify-between items-baseline border-b border-ash/40 pb-4 last:border-0">
            <span class="font-mono text-[9px] text-dust tracking-[0.25em] uppercase">${f.label}</span>
            <button
              id="reserve-serial-button"
              class="font-mono text-xs font-bold tracking-widest uppercase py-0.5 px-2.5 rounded border border-glow text-glow hover:bg-glow hover:text-void animate-pulse cursor-pointer transition-all duration-300"
            >
              RUBRA-${this.serial}
            </button>
          </div>
        `;
      }
      return `
        <div id="passport-field-${f.id}" class="flex justify-between items-baseline border-b border-ash/40 pb-4 last:border-0">
          <span class="font-mono text-[9px] text-dust tracking-[0.25em] uppercase">${f.label}</span>
          <span class="font-serif text-sm text-bone font-light">${f.value}</span>
        </div>
      `;
    }).join('');

    this.container.innerHTML = `
      <section
        id="provenance-section"
        class="relative min-h-screen bg-void py-24 px-6 md:px-[8vw] flex flex-col justify-center select-none overflow-hidden"
      >
        <div class="stone-grain absolute inset-0 opacity-5 pointer-events-none"></div>

        <!-- Section Header -->
        <div class="provenance-header max-w-2xl space-y-4 mb-16 relative z-10 opacity-0 transform translate-y-8">
          <span class="font-mono text-[10px] tracking-[0.45em] text-kiln uppercase block">
            DOCUMENTATION // PROVENANCE
          </span>
          <h2 id="provenance-title" class="font-serif font-light text-bone text-4xl md:text-6xl tracking-tight leading-none">
            Your Brick's Biography.
          </h2>
        </div>

        <!-- Master Content Grid -->
        <div id="provenance-grid" class="grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
          
          <!-- Left: Luxury Custom Passport Certificate -->
          <div id="provenance-passport" class="border border-ash bg-char p-8 md:p-12 space-y-12 rounded shadow-2xl relative opacity-0 transform translate-y-12">
            <div class="clay-texture absolute inset-0 opacity-5 pointer-events-none"></div>

            <!-- Top Header & Wax Seal design -->
            <div class="flex justify-between items-center border-b border-ash pb-6">
              <div class="space-y-1">
                <span class="font-serif text-xl tracking-wide text-bone">Certificate of Origin</span>
                <p class="font-mono text-[8px] text-dust tracking-widest uppercase">AUDITED MMXXV</p>
              </div>
              
              <div class="w-12 h-12 rounded-full bg-kiln/10 border border-kiln/40 flex items-center justify-center text-kiln font-serif italic text-lg shadow-inner select-none">
                R
              </div>
            </div>

            <!-- Dynamic Fields -->
            <div class="space-y-6">
              ${fieldsHTML}
            </div>

            <p class="font-sans font-light text-dust text-[11px] leading-relaxed text-justify opacity-65">
              This passport serves as a continuous record of custody and geological identity. Every grain has survived peak pressure at firing stage, guaranteed to sustain physical integrity for a minimum of 500 years.
            </p>
          </div>

          <!-- Right: Interactive Macro Photography Viewer with spotlight effect -->
          <div id="provenance-macro-viewer" class="space-y-8 flex flex-col justify-between opacity-0 transform translate-y-12">
            <div
              id="macro-image-container"
              class="w-full aspect-[4/3] border border-ash bg-char rounded overflow-hidden relative cursor-crosshair shadow-2xl"
            >
              <!-- Procedural SVG macro-landscape renderers -->
              <div id="macro-svg-holder" class="absolute inset-0 w-full h-full transition-all duration-700">
                <!-- Injected via activeMacroIndex inside updateMacroGallery() -->
              </div>

              <!-- Clay pattern overlay -->
              <div class="absolute inset-0 clay-texture opacity-35 mix-blend-overlay pointer-events-none"></div>

              <!-- Interactive Spotlight beam overlay -->
              <div
                id="macro-spotlight"
                class="absolute pointer-events-none rounded-full w-[240px] h-[240px] -translate-x-1/2 -translate-y-1/2 transition-shadow duration-300"
                style="left: 50%; top: 50%; background: radial-gradient(circle, rgba(255, 112, 64, 0.22) 0%, rgba(255, 112, 64, 0.05) 50%, transparent 100%); box-shadow: 0 0 60px rgba(255, 112, 64, 0.08);"
              ></div>

              <!-- Image Metadata Label -->
              <div id="macro-label-badge" class="absolute bottom-4 left-6 bg-void/80 px-3 py-1.5 border border-ash/40 font-mono text-[9px] text-bone tracking-widest uppercase z-10">
                I. The Etruria Marl Ridge
              </div>
            </div>

            <!-- Description Text & Navigation Controls -->
            <div class="space-y-4">
              <p id="macro-description-text" class="font-sans font-light text-dust text-xs leading-relaxed">
                Under 400x magnification, the clay surface resolves into high-iron ridge deposits, resembling the wind-swept basins of ancient Mars.
              </p>

              <!-- Circle Carousel buttons -->
              <div class="flex space-x-3" id="macro-nav-dots">
                ${this.macros.map((_, idx) => `
                  <button
                    id="macro-nav-dot-${idx}"
                    data-index="${idx}"
                    class="h-2 transition-all duration-300 rounded-full ${idx === 0 ? 'w-10 bg-kiln' : 'w-2 bg-ash hover:bg-dust'}"
                  ></button>
                `).join('')}
              </div>
            </div>
          </div>

        </div>

        <!-- --- RESERVATION MODAL (Easter Egg 6) --- -->
        <div id="reservation-modal-backdrop" class="fixed inset-0 bg-void/90 z-50 flex items-center justify-center p-6 hidden opacity-0 transition-opacity duration-300">
          <div
            id="reservation-modal"
            class="bg-char border border-gold max-w-md w-full p-8 space-y-6 relative rounded shadow-[0_0_50px_rgba(196,147,90,0.25)] transform scale-90 transition-all duration-300"
          >
            <div class="stone-grain absolute inset-0 opacity-10 pointer-events-none"></div>

            <div class="text-center space-y-2">
              <span class="font-mono text-[9px] tracking-[0.45em] text-gold uppercase block">
                EASTER EGG 06 // RESERVATION
              </span>
              <h3 class="font-serif font-light text-bone text-2xl tracking-wide">
                This brick has been reserved.
              </h3>
              <p class="font-sans font-light text-dust text-xs leading-relaxed">
                Serial <span class="text-bone font-mono">RUBRA-000001</span> is locked into the registry. Your connection grants you the reservation of Serial <span class="text-bone font-mono">000002</span>.
              </p>
            </div>

            <!-- Download Progress Bar -->
            <div id="reservation-progress-container" class="space-y-2 hidden">
              <div class="flex justify-between font-mono text-[8px] text-gold tracking-widest uppercase">
                <span>GENERATING CERTIFICATE</span>
                <span id="reservation-progress-text">0%</span>
              </div>
              <div class="h-[2px] bg-void rounded-full overflow-hidden">
                <div id="reservation-progress-bar" class="h-full bg-gold w-0 transition-all duration-100"></div>
              </div>
            </div>

            <div class="flex flex-col space-y-3 pt-2">
              <button
                id="modal-download-btn"
                class="w-full py-3 bg-gold text-void hover:bg-[#d6af7e] font-mono text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300"
              >
                DOWNLOAD CERTIFICATE PNG
              </button>
              <button
                id="modal-cancel-btn"
                class="w-full py-2 border border-ash text-dust hover:text-bone hover:border-dust font-mono text-[10px] tracking-widest uppercase transition-colors"
              >
                RETURN TO DOCUMENTATION
              </button>
            </div>
          </div>
        </div>

        <!-- Hidden canvas for high-fidelity certificate exports -->
        <canvas id="hidden-certificate-canvas" class="hidden"></canvas>
      </section>
    `;

    // Render the initial procedural SVG in macro photography holder
    this.updateMacroGallery();
  }

  /**
   * Orchestrate GSAP ScrollTrigger intro animations
   */
  initGSAP() {
    this.gsapCtx = gsap.context(() => {
      const header = this.container.querySelector('.provenance-header');
      const passport = this.container.querySelector('#provenance-passport');
      const macroViewer = this.container.querySelector('#provenance-macro-viewer');

      // Scroll triggered entrances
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

      gsap.to(passport, {
        scrollTrigger: {
          trigger: passport,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: 'power3.out'
      });

      gsap.to(macroViewer, {
        scrollTrigger: {
          trigger: macroViewer,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: 'power3.out'
      });

    }, this.container);
  }

  /**
   * Bind DOM triggers for spotlight cursor tracking, carousel dots, serial button, and certificates
   */
  initInteractions() {
    const macroContainer = this.container.querySelector('#macro-image-container');
    const spotlight = this.container.querySelector('#macro-spotlight');
    const serialBtn = this.container.querySelector('#reserve-serial-button');
    const cancelBtn = this.container.querySelector('#modal-cancel-btn');
    const downloadBtn = this.container.querySelector('#modal-download-btn');
    const dotsContainer = this.container.querySelector('#macro-nav-dots');

    // 1. Interactive spotlight movement
    if (macroContainer && spotlight) {
      macroContainer.addEventListener('mousemove', (e) => {
        const rect = macroContainer.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        this.spotlightPos = { x, y };

        spotlight.style.left = `${x}%`;
        spotlight.style.top = `${y}%`;
      });
    }

    // 2. Carousel Dots clicks
    if (dotsContainer) {
      dotsContainer.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;
        
        const index = parseInt(target.getAttribute('data-index'), 10);
        if (!isNaN(index)) {
          this.activeMacroIndex = index;
          this.updateMacroGallery();
          rubraSynth.playClick();
        }
      });
    }

    // 3. Serial button clicked to trigger the modal
    if (serialBtn) {
      serialBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.serial === '000001') {
          this.showReservationModal();
        }
      });
    }

    // 4. Close reservation modal
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.hideReservationModal();
      });
    }

    // 5. Trigger PDF/PNG Canvas download
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        this.generateAndDownloadCertificate();
      });
    }
  }

  /**
   * Render dynamic SVG textures inside the macro photography container
   */
  updateMacroGallery() {
    const svgHolder = this.container.querySelector('#macro-svg-holder');
    const badge = this.container.querySelector('#macro-label-badge');
    const descText = this.container.querySelector('#macro-description-text');
    const dots = Array.from(this.container.querySelectorAll('#macro-nav-dots button'));

    if (!svgHolder || !badge || !descText) return;

    const currentMacro = this.macros[this.activeMacroIndex];
    badge.textContent = currentMacro.title;
    descText.textContent = currentMacro.description;

    // Redraw active carousel indicator dots
    dots.forEach((dot, idx) => {
      if (idx === this.activeMacroIndex) {
        dot.className = 'h-2 w-10 bg-kiln transition-all duration-300 rounded-full';
      } else {
        dot.className = 'h-2 w-2 bg-ash hover:bg-dust transition-all duration-300 rounded-full';
      }
    });

    // Inject SVG lines and textures procedurally to ensure perfect rendering without media asset overhead
    if (this.activeMacroIndex === 0) {
      svgHolder.innerHTML = `
        <svg class="w-full h-full bg-void" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <radialGradient id="grad1" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#7A2E10" />
              <stop offset="60%" stop-color="#3D2E28" />
              <stop offset="100%" stop-color="#080604" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#grad1)" />
          <path d="M10,20 Q30,45 20,70 T60,90 T90,30" fill="none" stroke="#C1440E" stroke-width="0.4" opacity="0.4" />
          <path d="M40,10 Q60,30 50,60 T80,80" fill="none" stroke="#C4935A" stroke-width="0.2" opacity="0.3" />
          <circle cx="35" cy="45" r="4" fill="#C1440E" opacity="0.5" />
          <circle cx="75" cy="30" r="2.5" fill="#1E1410" />
        </svg>
      `;
    } else if (this.activeMacroIndex === 1) {
      svgHolder.innerHTML = `
        <svg class="w-full h-full bg-void" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <radialGradient id="grad2" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#C4935A" />
              <stop offset="50%" stop-color="#7A2E10" />
              <stop offset="100%" stop-color="#1E1410" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#grad2)" />
          <circle cx="50" cy="50" r="15" fill="#3D2E28" opacity="0.7" />
          <path d="M5,50 L95,50" stroke="#080604" stroke-width="0.1" stroke-dasharray="1" />
          <circle cx="48" cy="48" r="1" fill="#FF7040" />
          <circle cx="53" cy="51" r="0.7" fill="#FF7040" />
          <circle cx="15" cy="80" r="3" fill="#C1440E" opacity="0.4" />
        </svg>
      `;
    } else if (this.activeMacroIndex === 2) {
      svgHolder.innerHTML = `
        <svg class="w-full h-full bg-void" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <radialGradient id="grad3" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#C1440E" />
              <stop offset="40%" stop-color="#3D2E28" />
              <stop offset="100%" stop-color="#080604" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#grad3)" />
          <path d="M20,30 C35,10 65,50 80,70 L50,90 Z" fill="#1E1410" opacity="0.8" />
          <path d="M10,90 L90,10" stroke="#FF7040" stroke-width="0.3" opacity="0.3" />
        </svg>
      `;
    }
  }

  /**
   * Display modal and trigger scale-up effects
   */
  showReservationModal() {
    const backdrop = this.container.querySelector('#reservation-modal-backdrop');
    const modal = this.container.querySelector('#reservation-modal');

    if (!backdrop || !modal) return;

    backdrop.classList.remove('hidden');
    
    // GSAP animations for gorgeous luxury reveal
    gsap.to(backdrop, { opacity: 1, duration: 0.3 });
    gsap.fromTo(modal, 
      { scale: 0.9, y: 30, opacity: 0 }, 
      { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
    );

    rubraSynth.playClick();
  }

  /**
   * Close the reservation modal gracefully
   */
  hideReservationModal() {
    const backdrop = this.container.querySelector('#reservation-modal-backdrop');
    const modal = this.container.querySelector('#reservation-modal');

    if (!backdrop || !modal) return;

    gsap.to(backdrop, {
      opacity: 0,
      duration: 0.3,
      onComplete: () => backdrop.classList.add('hidden')
    });
  }

  /**
   * High-Resolution Certificate Generation on a <canvas> and download triggered
   */
  generateAndDownloadCertificate() {
    if (this.isDownloading) return;
    
    this.isDownloading = true;
    rubraSynth.playClick();

    const progressContainer = this.container.querySelector('#reservation-progress-container');
    const progressBar = this.container.querySelector('#reservation-progress-bar');
    const progressText = this.container.querySelector('#reservation-progress-text');
    const downloadBtn = this.container.querySelector('#modal-download-btn');

    if (progressContainer) progressContainer.classList.remove('hidden');
    if (downloadBtn) downloadBtn.disabled = true;

    const canvas = this.container.querySelector('#hidden-certificate-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high resolution size
    canvas.width = 1200;
    canvas.height = 800;

    const updateProgress = (progress) => {
      this.downloadProgress = progress;
      if (progressBar) progressBar.style.width = `${progress}%`;
      if (progressText) progressText.textContent = `${progress}%`;
    };

    // Simulate high-density rendering steps to create absolute high-contrast value
    setTimeout(() => {
      updateProgress(20);
      
      // Step 1: Draw Deep Void Base Background
      ctx.fillStyle = '#080604';
      ctx.fillRect(0, 0, 1200, 800);

      // Step 2: Render elegant outer borders
      ctx.strokeStyle = '#3D2E28'; // Ash
      ctx.lineWidth = 15;
      ctx.strokeRect(30, 30, 1140, 740);

      ctx.strokeStyle = '#C4935A'; // Burnished Gold line
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 48, 1104, 704);

    }, 300);

    setTimeout(() => {
      updateProgress(50);

      // Step 3: Draw decorative background patterns
      ctx.fillStyle = 'rgba(122, 46, 16, 0.05)'; // Terra subtle center wash
      ctx.beginPath();
      ctx.arc(600, 400, 250, 0, Math.PI * 2);
      ctx.fill();

      // Step 4: Add high-contrast typography contents
      ctx.textAlign = 'center';

      // Small Category tag
      ctx.font = '300 24px "Courier New", monospace';
      ctx.fillStyle = '#C1440E'; // Kiln
      ctx.fillText('R U B R A   P R O V E N A N C E', 600, 120);

      // Main Title
      ctx.fillStyle = '#C4935A'; // Gold
      ctx.font = 'italic 48px Georgia, "Times New Roman", serif';
      ctx.fillText('Certificate of Origin', 600, 200);

      // Serial Number
      ctx.fillStyle = '#EAE0D5'; // Bone
      ctx.font = '20px "Courier New", monospace';
      ctx.fillText('SERIAL NUMBER: RUBRA-000002', 600, 260);

    }, 600);

    setTimeout(() => {
      updateProgress(80);

      // Step 5: Statement
      ctx.fillStyle = '#6B5444'; // Dust
      ctx.font = '16px Georgia, serif';
      ctx.fillText('This document certifies that the corresponding hand-kneaded solid clay block', 600, 340);
      ctx.fillText('has been extracted from the Staffordshire Etruria Marl formation, dried under air,', 600, 375);
      ctx.fillText('and successfully fired at 1,020°C in an oxidation kiln for forty-eight hours.', 600, 410);

      // Master details
      ctx.fillStyle = '#EAE0D5';
      ctx.font = '15px "Courier New", monospace';
      ctx.fillText('CLAY: ETRURIA MARL   |   KILN NO. 4   |   WEIGHT: 1,990g   |   KILN MASTER: A. THORNTON', 600, 480);

      // Coordinates / Timestamp
      ctx.font = '13px "Courier New", monospace';
      ctx.fillStyle = '#C1440E';
      ctx.fillText('STAMP LOCATION: 53.0027° N, 2.1794° W  ·  ISSUED JUNE 2026', 600, 540);

      // Step 6: Custom Signatures line and layout stamp
      ctx.strokeStyle = '#3D2E28';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(350, 680);
      ctx.lineTo(550, 680);
      ctx.moveTo(650, 680);
      ctx.lineTo(850, 680);
      ctx.stroke();

      ctx.fillStyle = '#6B5444';
      ctx.font = '12px "Courier New", monospace';
      ctx.fillText('KILN MASTER SIGNATURE', 450, 710);
      ctx.fillText('RUBRA TRUST AUDITOR', 750, 710);

      // Render handmade-like signature line
      ctx.strokeStyle = '#C4935A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(370, 665);
      ctx.quadraticCurveTo(420, 630, 450, 670);
      ctx.bezierCurveTo(460, 680, 480, 630, 530, 660);
      ctx.stroke();

      // Rendering physical Red Wax Seal
      ctx.fillStyle = '#C1440E';
      ctx.beginPath();
      ctx.arc(600, 640, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FF7040';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#EAE0D5';
      ctx.font = 'italic 24px Georgia, serif';
      ctx.fillText('R', 600, 648);

    }, 900);

    setTimeout(() => {
      updateProgress(100);

      // Convert canvas drawing to high density PNG download stream
      const imageURL = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = imageURL;
      downloadLink.download = 'rubra_certificate_000002.png';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      // Update local state indicators from serial 000001 -> 000002
      this.serial = '000002';
      const serialBtn = this.container.querySelector('#reserve-serial-button');
      if (serialBtn) {
        serialBtn.textContent = 'RUBRA-000002';
        serialBtn.className = 'font-mono text-xs font-bold tracking-widest uppercase py-0.5 px-2.5 rounded border border-ash text-dust cursor-default transition-all duration-300';
      }

      this.isDownloading = false;
      if (downloadBtn) downloadBtn.disabled = false;
      if (progressContainer) progressContainer.classList.add('hidden');
      
      this.hideReservationModal();

      // Emit global registry notification
      eventBus.emit('provenance:reserved', '000002');

    }, 1300);
  }

  /**
   * Safely detach any GSAP timelines, triggers, and events on unmount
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

export default Provenance;
