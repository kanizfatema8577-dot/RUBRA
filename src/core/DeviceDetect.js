/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * DeviceDetect
 * Evaluates host device specifications (touch support, mobile screen sizes,
 * reduced motion settings, etc.) for high-end cinematic scaling or degradation.
 */
export class DeviceDetect {
  constructor() {
    this.isMobile = false;
    this.hasTouch = false;
    this.prefersReducedMotion = false;
    this.pixelRatio = 1;
    
    this.analyze();
    this.bindListeners();
  }

  /**
   * Run immediate client environment tests
   */
  analyze() {
    if (typeof window === 'undefined') return;

    // Standard width checks (<1024px is treated as mobile/tablet interface)
    this.isMobile = window.innerWidth < 1024;
    
    // Check coarse pointer or touch support
    this.hasTouch = 'ontouchstart' in window || 
                     navigator.maxTouchPoints > 0 || 
                     window.matchMedia('(pointer: coarse)').matches;

    // Check system Accessibility reduced motion preference
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Device Pixel Ratio for optimized canvas rendering
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2); // Cap at 2 for performance
  }

  /**
   * Handle resize listeners to update mobile/desktop context dynamically
   */
  bindListeners() {
    if (typeof window === 'undefined') return;

    let resizeTimeout;
    window.addEventListener('resize', () => {
      // Debounce resize evaluations
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth < 1024;
        
        if (wasMobile !== this.isMobile) {
          // Trigger custom event or dispatch on resize breakpoint transition
          const event = new CustomEvent('rubra:device-type-change', { 
            detail: { isMobile: this.isMobile } 
          });
          window.dispatchEvent(event);
        }
      }, 150);
    });
  }

  /**
   * Helper utility to determine whether custom premium cursor or canvas features should run
   * @returns {boolean}
   */
  shouldEnablePremiumInteractions() {
    return !this.isMobile && !this.hasTouch && !this.prefersReducedMotion;
  }
}

// Export singleton instance
export const deviceDetect = new DeviceDetect();
export default deviceDetect;
