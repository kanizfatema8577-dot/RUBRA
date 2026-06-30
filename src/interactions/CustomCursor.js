/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { deviceDetect } from '../core/DeviceDetect.js';

/**
 * CustomCursor
 * Drives the high-fidelity twin custom cursor (Ember dot + smooth trailing ring)
 * for desktop environments, utilizing requestAnimationFrame with custom micro-inertia.
 */
export class CustomCursor {
  constructor() {
    this.dot = null;
    this.ring = null;
    
    // Position targets
    this.targetX = -100;
    this.targetY = -100;
    
    // Smooth follower positions
    this.dotX = -100;
    this.dotY = -100;
    this.ringX = -100;
    this.ringY = -100;

    this.isHoveringInteractive = false;
    this.rafId = null;
  }

  /**
   * Initialize custom cursor elements and bind listeners
   */
  init() {
    if (typeof document === 'undefined') return;
    if (!deviceDetect.shouldEnablePremiumInteractions()) return;

    // Create the DOM elements dynamically if they don't exist
    this.createElements();

    // Bind event listeners
    window.addEventListener('mousemove', this.handleMouseMove.bind(this));
    
    // Monitor hover states over interactive elements
    document.addEventListener('mouseover', this.handleMouseOver.bind(this));

    // Hide default cursor
    document.documentElement.style.cursor = 'none';

    // Start loop
    this.tick();
  }

  createElements() {
    if (document.getElementById('rubra-vanilla-cursor-dot')) return;

    // Dot element
    this.dot = document.createElement('div');
    this.dot.id = 'rubra-vanilla-cursor-dot';
    this.dot.style.cssText = `
      position: fixed;
      width: 12px;
      height: 12px;
      background-color: #FF7040;
      border-radius: 50%;
      pointer-events: none;
      z-index: 10000;
      transform: translate(-50%, -50%);
      box-shadow: 0 0 10px #FF7040, 0 0 40px #C1440E;
      mix-blend-mode: screen;
      transition: width 0.15s ease-out, height 0.15s ease-out, background-color 0.15s ease-out;
    `;

    // Ring element
    this.ring = document.createElement('div');
    this.ring.id = 'rubra-vanilla-cursor-ring';
    this.ring.style.cssText = `
      position: fixed;
      width: 32px;
      height: 32px;
      border: 1px solid rgba(193, 68, 14, 0.6);
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      box-shadow: 0 0 8px rgba(193, 68, 14, 0.2);
      transition: opacity 0.3s ease-out, border-color 0.3s ease-out;
    `;

    document.body.appendChild(this.dot);
    document.body.appendChild(this.ring);
  }

  handleMouseMove(e) {
    this.targetX = e.clientX;
    this.targetY = e.clientY;
  }

  handleMouseOver(e) {
    const target = e.target;
    if (!target) return;

    // Check if hovering interactive target
    const isInteractive = 
      target.tagName === 'BUTTON' || 
      target.tagName === 'A' || 
      target.tagName === 'INPUT' || 
      target.closest('button') || 
      target.closest('a') || 
      target.style.cursor === 'pointer';

    if (isInteractive) {
      this.isHoveringInteractive = true;
      if (this.dot) {
        this.dot.style.width = '20px';
        this.dot.style.height = '20px';
        this.dot.style.backgroundColor = '#FF7040';
      }
      if (this.ring) {
        this.ring.style.opacity = '0';
      }
    } else {
      this.isHoveringInteractive = false;
      if (this.dot) {
        this.dot.style.width = '12px';
        this.dot.style.height = '12px';
        this.dot.style.backgroundColor = '#FF7040';
      }
      if (this.ring) {
        this.ring.style.opacity = '0.8';
      }
    }
  }

  /**
   * requestAnimationFrame draw loop running at screen refresh rate
   */
  tick() {
    // Linear interpolation for smooth micro-lag following
    const dotEase = 0.35;
    const ringEase = 0.16; // 120ms lag emulation

    this.dotX += (this.targetX - this.dotX) * dotEase;
    this.dotY += (this.targetY - this.dotY) * dotEase;

    this.ringX += (this.targetX - this.ringX) * ringEase;
    this.ringY += (this.targetY - this.ringY) * ringEase;

    if (this.dot) {
      this.dot.style.left = `${this.dotX}px`;
      this.dot.style.top = `${this.dotY}px`;
    }

    if (this.ring) {
      this.ring.style.left = `${this.ringX}px`;
      this.ring.style.top = `${this.ringY}px`;
    }

    this.rafId = requestAnimationFrame(this.tick.bind(this));
  }

  /**
   * Clean up elements and listeners if destroyed or deactivated
   */
  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.dot) this.dot.remove();
    if (this.ring) this.ring.remove();
    document.documentElement.style.cursor = 'auto';
  }
}

// Export singleton instance
export const customCursor = new CustomCursor();
export default customCursor;
