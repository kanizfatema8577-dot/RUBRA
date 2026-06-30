/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { eventBus } from '../core/EventBus.js';
import { stateManager } from '../core/StateManager.js';

/**
 * ScrollProgress
 * Tracks viewport scroll progression, updates global state, and renders
 * a subtle luxury horizontal gauge at the header perimeter.
 */
export class ScrollProgress {
  constructor() {
    this.gauge = null;
    this.onScrollBound = this.handleScroll.bind(this);
  }

  /**
   * Initialize progress tracking and optionally construct a top indicator line
   */
  init() {
    if (typeof window === 'undefined') return;

    this.createGauge();
    window.addEventListener('scroll', this.onScrollBound, { passive: true });
    
    // Run an initial recalculation in case page loaded pre-scrolled
    this.handleScroll();
  }

  /**
   * Setup indicators
   */
  createGauge() {
    if (document.getElementById('rubra-scroll-progress-gauge')) return;

    this.gauge = document.createElement('div');
    this.gauge.id = 'rubra-scroll-progress-gauge';
    this.gauge.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 0%;
      height: 2px;
      background: linear-gradient(to right, #C1440E, #FF7040);
      z-index: 10001; /* Layer directly above navigation bar */
      pointer-events: none;
      transition: width 0.1s ease-out;
    `;

    document.body.appendChild(this.gauge);
  }

  handleScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const progress = Math.min(Math.max(scrollTop / docHeight, 0), 1);

    // Update progress indicator bar
    if (this.gauge) {
      this.gauge.style.width = `${progress * 100}%`;
    }

    // Push into Global State Manager
    stateManager.set('scrollProgress', progress);

    // Broadcast globally via EventBus for discrete listeners
    eventBus.emit('scroll:progress', progress);
  }

  /**
   * Tear down listeners and elements
   */
  destroy() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.onScrollBound);
    }
    if (this.gauge) {
      this.gauge.remove();
    }
  }
}

// Export singleton instance
export const scrollProgress = new ScrollProgress();
export default scrollProgress;
