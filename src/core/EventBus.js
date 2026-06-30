/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EventBus
 * A simple, lightweight publish-subscribe system for handling decoupled 
 * communications across different systems of the RUBRA application.
 */
export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  /**
   * Subscribe to an event
   * @param {string} eventName 
   * @param {Function} callback 
   * @returns {Function} unsubscribe function
   */
  on(eventName, callback) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, []);
    }
    this.listeners.get(eventName).push(callback);

    // Return an unsubscribe handler for easy cleanup
    return () => this.off(eventName, callback);
  }

  /**
   * Unsubscribe from an event
   * @param {string} eventName 
   * @param {Function} callback 
   */
  off(eventName, callback) {
    if (!this.listeners.has(eventName)) return;
    
    const callbacks = this.listeners.get(eventName);
    const index = callbacks.indexOf(callback);
    
    if (index !== -1) {
      callbacks.splice(index, 1);
    }
    
    if (callbacks.length === 0) {
      this.listeners.delete(eventName);
    }
  }

  /**
   * Publish/Trigger an event with custom payload data
   * @param {string} eventName 
   * @param {*} data 
   */
  emit(eventName, data) {
    if (!this.listeners.has(eventName)) return;
    
    const callbacks = this.listeners.get(eventName);
    // Execute callbacks with safety try-catch to prevent breaking the event chain
    for (const callback of callbacks) {
      try {
        callback(data);
      } catch (err) {
        console.error(`Error in event callback for event: "${eventName}"`, err);
      }
    }
  }

  /**
   * Clear all subscribers for a given event, or all events if none specified
   * @param {string} [eventName] 
   */
  clear(eventName) {
    if (eventName) {
      this.listeners.delete(eventName);
    } else {
      this.listeners.clear();
    }
  }
}

// Export a singleton instance as standard
export const eventBus = new EventBus();
