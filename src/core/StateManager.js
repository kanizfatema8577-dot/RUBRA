/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { eventBus } from './EventBus.js';

/**
 * StateManager
 * Manages core application states (e.g., mute, load, dynamic interactive phases) 
 * for the RUBRA experience. Dispatches changes via the EventBus singleton.
 */
export class StateManager {
  constructor() {
    this.state = {
      isLoading: true,
      isMuted: true,
      scrollProgress: 0,
      activeSection: 'hero',
      brickCrackCount: 0,
      activeMacroIndex: 0,
      archaeologicalModeActive: false,
    };
    this.subscribers = new Set();
  }

  /**
   * Get the current absolute value of a state property
   * @param {string} key 
   * @returns {*}
   */
  get(key) {
    return this.state[key];
  }

  /**
   * Set a state property value and dispatch notifications if it changed
   * @param {string} key 
   * @param {*} value 
   */
  set(key, value) {
    if (this.state[key] === value) return; // No change, avoid unnecessary triggers

    const oldValue = this.state[key];
    this.state[key] = value;

    // Emit event with standard state-change packet
    eventBus.emit(`state:${key}`, { newValue: value, oldValue });
    eventBus.emit('state:change', { key, newValue: value, oldValue, state: this.state });
  }

  /**
   * Set multiple state keys at once
   * @param {Object} partialState 
   */
  setMultiple(partialState) {
    for (const [key, value] of Object.entries(partialState)) {
      this.set(key, value);
    }
  }

  /**
   * Toggle boolean states (e.g., isMuted)
   * @param {string} key 
   * @returns {boolean} New state value
   */
  toggle(key) {
    if (typeof this.state[key] !== 'boolean') {
      console.warn(`StateManager: Cannot toggle non-boolean state: "${key}"`);
      return this.state[key];
    }
    const nextVal = !this.state[key];
    this.set(key, nextVal);
    return nextVal;
  }

  /**
   * Return a snapshot of the current state
   * @returns {Object}
   */
  getStateSnapshot() {
    return { ...this.state };
  }
}

// Export a singleton instance
export const stateManager = new StateManager();
