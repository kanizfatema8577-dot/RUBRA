/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { eventBus } from '../core/EventBus.js';

/**
 * Gyroscope
 * Hooks into HTML5 device orientation parameters, manages secure iOS touch approvals, 
 * and broadcasts normalized tilt offsets for immersive mobile experiences.
 */
export class Gyroscope {
  constructor() {
    this.active = false;
    this.hasPermission = false;
    this.orientationHandler = this.handleOrientation.bind(this);
    this.touchHandler = this.requestPermission.bind(this);
  }

  /**
   * Evaluate browser support and bind permissions/handlers
   */
  init() {
    if (typeof window === 'undefined') return;

    if (!window.DeviceOrientationEvent) {
      return;
    }

    // Standard iOS 13+ permission approval check
    const requiresPermissionRequest = typeof DeviceOrientationEvent !== 'undefined' && 
                                      typeof DeviceOrientationEvent.requestPermission === 'function';

    if (requiresPermissionRequest) {
      // Prompt iOS dialogue on first touch sequence
      window.addEventListener('touchstart', this.touchHandler);
    } else {
      this.active = true;
      window.addEventListener('deviceorientation', this.orientationHandler);
    }
  }

  /**
   * Request orientation capabilities permissions from user gesture context
   */
  async requestPermission() {
    if (this.hasPermission) return;

    try {
      // eslint-disable-next-line no-undef
      const response = await DeviceOrientationEvent.requestPermission();
      if (response === 'granted') {
        this.hasPermission = true;
        this.active = true;
        window.addEventListener('deviceorientation', this.orientationHandler);
      }
    } catch (err) {
      console.warn('Gyroscope: Approval denied or failed:', err);
    } finally {
      window.removeEventListener('touchstart', this.touchHandler);
    }
  }

  /**
   * Compute normalized orientation and broadcast offsets
   * @param {DeviceOrientationEvent} event 
   */
  handleOrientation(event) {
    if (event.beta === null || event.gamma === null) return;

    // Standard hand grip resting tilt baseline (~45°)
    const pitchBaseline = 45;
    const beta = event.beta;   // Range: [-180, 180] (Pitch)
    const gamma = event.gamma; // Range: [-90, 90] (Roll)

    // Compute normalized offsets capped inside standard bounds [-1, 1]
    const pitchOffset = Math.max(-1, Math.min(1, (beta - pitchBaseline) / 45));
    const yawOffset = Math.max(-1, Math.min(1, gamma / 45));

    eventBus.emit('gyro:move', {
      pitch: pitchOffset,
      yaw: yawOffset
    });
  }

  /**
   * Clean listener attachment points
   */
  destroy() {
    if (typeof window === 'undefined') return;
    window.removeEventListener('touchstart', this.touchHandler);
    window.removeEventListener('deviceorientation', this.orientationHandler);
    this.active = false;
  }
}

export const gyroscope = new Gyroscope();
export default gyroscope;
