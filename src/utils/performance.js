/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Performance Subsystem
 * Implements high-performance utilities, FPS monitoring, event debouncing/throttling,
 * hardware capabilities detection, and respects user reduced-motion media preferences.
 */
class PerformanceOptimizer {
  constructor() {
    this.fps = 60;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.startTime = performance.now();
    this.isLowEndDevice = false;
    this.prefersReducedMotion = false;
    this.fpsListeners = [];

    if (typeof window !== 'undefined') {
      this.checkReducedMotion();
      this.checkDeviceCapabilities();
      this.startFPSMonitor();
    }
  }

  /**
   * Check system prefers-reduced-motion media query
   */
  checkReducedMotion() {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.prefersReducedMotion = mediaQuery.matches;

    // Attach dynamic listener
    mediaQuery.addEventListener('change', (e) => {
      this.prefersReducedMotion = e.matches;
      document.documentElement.classList.toggle('prefers-reduced-motion', e.matches);
    });

    if (this.prefersReducedMotion) {
      document.documentElement.classList.add('prefers-reduced-motion');
    }
  }

  /**
   * Heuristically evaluate device hardware capabilities to auto-downgrade performance tiers
   */
  checkDeviceCapabilities() {
    if (typeof navigator === 'undefined') return;

    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4; // in GB

    // Flag low-end devices with <= 2 cores or <= 2GB RAM
    if (cores <= 2 || memory <= 2) {
      this.isLowEndDevice = true;
      document.documentElement.classList.add('low-end-device');
      console.warn('PerformanceOptimizer: Low-end device detected. High-overhead canvas visual systems throttled.');
    }
  }

  /**
   * Monitor FPS in background to throttle high-frequency rendering if frames drop below 40fps
   */
  startFPSMonitor() {
    let frameTimes = [];
    const measure = (now) => {
      this.frameCount++;
      const delta = now - this.lastTime;

      if (delta >= 1000) {
        this.fps = Math.round((this.frameCount * 1000) / delta);
        this.frameCount = 0;
        this.lastTime = now;

        // Auto-throttle heavy background components if frames dip continuously
        // Ignore drops during the first 5 seconds to account for asset loading and shader compilation
        const elapsedTime = now - this.startTime;
        if (this.fps < 40 && !this.isLowEndDevice && elapsedTime > 5000) {
          frameTimes.push(this.fps);
          if (frameTimes.length >= 6) {
            this.isLowEndDevice = true;
            document.documentElement.classList.add('low-end-device');
            console.warn('PerformanceOptimizer: Critical frame drop detected. Downgrading to static fallback modes.');
          }
        } else if (this.fps >= 50) {
          frameTimes = []; // Reset if performance recovers
        }

        this.fpsListeners.forEach(listener => listener(this.fps));
      }

      requestAnimationFrame(measure);
    };

    requestAnimationFrame(measure);
  }

  /**
   * Throttle execution of high-frequency events (scroll, resize, mousemove)
   * @param {Function} func 
   * @param {number} limit 
   * @returns {Function}
   */
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  /**
   * Debounce execution of structural triggers
   * @param {Function} func 
   * @param {number} delay 
   * @returns {Function}
   */
  debounce(func, delay) {
    let timeoutId;
    return function(...args) {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  }

  /**
   * Subscribe to frame rate updates
   * @param {Function} listener 
   */
  onFPSUpdate(listener) {
    this.fpsListeners.push(listener);
    return () => {
      this.fpsListeners = this.fpsListeners.filter(l => l !== listener);
    };
  }
}

export const performanceOptimizer = new PerformanceOptimizer();
export default performanceOptimizer;
