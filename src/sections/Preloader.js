/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { eventBus } from '../core/EventBus.js';

/**
 * Preloader
 * A premium, pure Vanilla JavaScript loading module.
 * Creates and manipulates DOM elements directly with elegant typography,
 * smooth CSS transitions, and precise asset progress synchronization.
 */
export class Preloader {
  constructor() {
    this.element = null;
    this.progressBar = null;
    this.currentEraIndex = 0;
    this.eras = ['CLAY', 'SUN', 'KILN', 'YOURS'];
    
    // Bind listeners to maintain the correct class context
    this.boundOnProgress = this.handleProgress.bind(this);
    this.boundOnComplete = this.handleComplete.bind(this);
  }

  /**
   * Inject and initialize the loading interface elements
   */
  init() {
    // Prevent duplicate elements
    this.element = document.getElementById('vanilla-preloader');
    if (!this.element) {
      this.createDOM();
    }

    this.progressBar = document.getElementById('v-preloader-bar-fill');

    // Clean up any existing listeners on EventBus to prevent duplicates/leaks
    eventBus.off('asset:progress', this.boundOnProgress);
    eventBus.off('asset:complete', this.boundOnComplete);

    // Sync with AssetLoader progress ticks
    eventBus.on('asset:progress', this.boundOnProgress);
    eventBus.on('asset:complete', this.boundOnComplete);

    // Default initializing baseline
    this.updateProgress(0);
  }

  /**
   * Event listener handler for progress updates
   */
  handleProgress({ progress }) {
    this.updateProgress(progress);
  }

  /**
   * Event listener handler for complete signal
   */
  handleComplete() {
    this.dismiss();
  }

  /**
   * Inject preloader overlay with high-contrast elegant layouts
   */
  createDOM() {
    const preloader = document.createElement('div');
    preloader.id = 'vanilla-preloader';
    preloader.className = 'fixed inset-0 z-[100] bg-[#080604] flex flex-col items-center justify-center p-6 select-none transition-opacity duration-700 ease-in-out';
    
    preloader.innerHTML = `
      <div class="w-full max-w-sm space-y-6 text-center">
        <div id="v-preloader-title" class="font-serif italic text-[#c1440e] text-xl md:text-2xl tracking-wide opacity-0 transform translate-y-3 transition-all duration-600">
          Compressing 9,000 years...
        </div>
        <div class="h-[3px] w-full bg-[#1e1410] relative overflow-hidden rounded-full">
          <div id="v-preloader-bar-fill" class="absolute left-0 top-0 h-full bg-[#c1440e] transition-all duration-150" style="width: 0%"></div>
        </div>
        <div class="grid grid-cols-4 text-[9px] tracking-[0.3em] font-mono text-[#a58d80] uppercase">
          ${this.eras.map((era, i) => `<span id="v-preloader-era-${i}" class="transition-all duration-300 opacity-20 transform scale-100">${era}</span>`).join('')}
        </div>
      </div>
    `;

    document.body.appendChild(preloader);
    this.element = preloader;

    // Trigger subtle title entry
    setTimeout(() => {
      const title = document.getElementById('v-preloader-title');
      if (title) {
        title.style.opacity = '1';
        title.style.transform = 'translateY(0)';
      }
    }, 100);
  }

  /**
   * Transition progress bar fill and highlight active architectural era
   * @param {number} progress 
   */
  updateProgress(progress) {
    if (this.progressBar) {
      this.progressBar.style.width = `${progress}%`;
    }

    const eraIndex = Math.min(
      Math.floor((progress / 100) * this.eras.length),
      this.eras.length - 1
    );

    if (eraIndex !== this.currentEraIndex) {
      this.currentEraIndex = eraIndex;
    }

    this.eras.forEach((_, i) => {
      const label = document.getElementById(`v-preloader-era-${i}`);
      if (label) {
        if (i <= this.currentEraIndex) {
          label.classList.add('text-[#f4efe6]', 'opacity-100', 'font-medium');
          label.classList.remove('opacity-20', 'text-[#a58d80]');
          if (i === this.currentEraIndex) {
            label.style.transform = 'scale(1.12)';
          } else {
            label.style.transform = 'scale(1)';
          }
        } else {
          label.classList.add('opacity-20', 'text-[#a58d80]');
          label.classList.remove('text-[#f4efe6]', 'opacity-100', 'font-medium');
          label.style.transform = 'scale(1)';
        }
      }
    });
  }

  /**
   * Fade out preloader overlay and clean up events
   */
  dismiss() {
    if (!this.element) return;
    
    // Clean up event listeners from EventBus
    eventBus.off('asset:progress', this.boundOnProgress);
    eventBus.off('asset:complete', this.boundOnComplete);

    this.element.style.opacity = '0';
    setTimeout(() => {
      if (this.element && this.element.parentNode) {
        this.element.parentNode.removeChild(this.element);
      }
      eventBus.emit('preloader:complete');
    }, 700);
  }
}

// Export singleton for direct main.js usage as imported
export const vanillaPreloader = new Preloader();
export default vanillaPreloader;
