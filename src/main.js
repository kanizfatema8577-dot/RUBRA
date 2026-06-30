/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { deviceDetect } from './core/DeviceDetect.js';
import { stateManager } from './core/StateManager.js';
import { eventBus } from './core/EventBus.js';
import { customCursor } from './interactions/CustomCursor.js';
import { scrollProgress } from './interactions/ScrollProgress.js';
import { easterEggs } from './interactions/EasterEggs.js';
import { performanceOptimizer } from './utils/performance.js';

// Phase 2 Subsystems
import { assetLoader } from './core/AssetLoader.js';
import { vanillaPreloader } from './sections/Preloader.js';
import { gyroscope } from './interactions/Gyroscope.js';
import { HeroSection } from './sections/Hero.js';

/**
 * Rubra App Engine
 * Orchestrates core frameworks, interactions, WebGL 3D stages, and loading workflows.
 */
class RubraAppEngine {
  constructor() {
    this.initialized = false;
    this.heroSection = null;
  }

  /**
   * Initialize all core, WebGL, and interaction systems
   */
  init() {
    if (this.initialized) return;
    this.initialized = true;

    // 1. Analyze hardware capability thresholds
    deviceDetect.analyze();

    // 2. Custom premium cursors (Desktop pointer devices only)
    if (deviceDetect.shouldEnablePremiumInteractions()) {
      customCursor.init();
    }

    // 3. Scroll trackers
    scrollProgress.init();

    // 4. Mobile Gyroscopes
    gyroscope.init();

    // 5. Build State sync auditing
    this.setupStateLogging();

    // 5.5 Active Easter Eggs Subsystem
    easterEggs.init();

    // 6. Hook Phase 2 WebGL Hero Section (runs standalone or binds if containers exist)
    // We check if a mount anchor for vanilla elements is present, or create it
    const vanillaAnchor = document.getElementById('vanilla-hero-anchor');
    if (vanillaAnchor || !document.getElementById('root')?.hasChildNodes()) {
      this.heroSection = new HeroSection();
      this.heroSection.init();
      
      // Initialize preloader Overlay
      vanillaPreloader.init();
      
      // Queue interactive assets (procedurals fallback automatically if any request fails)
      const SILENT_SOUND = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      assetLoader.queue('ambient-rumble', 'audio', SILENT_SOUND);
      assetLoader.queue('metal-chime', 'audio', SILENT_SOUND);
      
      // Start Asset preloading sequence
      assetLoader.loadAll();
    } else {
      // Direct fast transition for React hybrid modes
      setTimeout(() => {
        stateManager.set('isLoading', false);
        eventBus.emit('app:ready', { timestamp: Date.now() });
      }, 500);
    }
  }

  /**
   * Monitor state movements and log changes for auditing
   */
  setupStateLogging() {
    // State logging disabled
  }

  /**
   * Pause execution of child rendering loops instead of destroying the entire engine
   */
  pauseRendering() {
    if (this.heroSection) {
      this.heroSection.pauseRendering();
    }
  }

  /**
   * Resume child rendering loops on visibility recovery
   */
  resumeRendering() {
    if (this.heroSection) {
      this.heroSection.resumeRendering();
    }
  }

  /**
   * Safely tear down all active systems
   */
  destroy() {
    customCursor.destroy();
    scrollProgress.destroy();
    easterEggs.destroy();
    this.initialized = false;
  }
}

// Export singleton instance
export const rubraEngine = new RubraAppEngine();

// Auto-boot if loaded in browser context
if (typeof window !== 'undefined') {
  const bootstrapApplication = () => {
    // 1. & 2. Singleton Guard: Ensure execution exactly ONCE per page load
    if (window.__RUBRA_INITIALIZED__) {
      console.warn("Bootstrap blocked: RubraAppEngine is already initialized.");
      return;
    }

    // Set guard immediately before initializing
    window.__RUBRA_INITIALIZED__ = true;

    rubraEngine.init();
  };

  // 3. Safe environment initialization (Handles both direct execution and readyState shifts)
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    bootstrapApplication();
  } else {
    window.addEventListener('DOMContentLoaded', bootstrapApplication, { once: true });
  }

  // 4. Fixed Lifecycle: Only destroy on actual page unload, NOT visibilitychange
  window.addEventListener('beforeunload', () => {
    if (typeof rubraEngine !== 'undefined' && rubraEngine.destroy) {
      rubraEngine.destroy();
    }
  });

  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      rubraEngine.pauseRendering?.(); 
    } else {
      rubraEngine.resumeRendering?.();
    }
  });

  // EventBus context check:
  eventBus.on('network:reconnect', () => {
      if (!rubraEngine.initialized) {
          console.warn("INIT SOURCE A: EventBus network:reconnect triggered.");
          rubraEngine.init();
      }
  });

  eventBus.on('network:disconnect', () => {
      if (rubraEngine.initialized) {
          console.warn("DESTROY SOURCE A: EventBus network:disconnect triggered.");
          rubraEngine.destroy();
      }
  });
}

if (import.meta.hot) {
    import.meta.hot.accept(() => {
        console.warn("INIT SOURCE B: Vite HMR accept() triggered re-initialization.");
        rubraEngine.init();
    });

    import.meta.hot.dispose(() => {
        console.warn("DESTROY SOURCE B: Vite HMR dispose() triggered.");
        rubraEngine.destroy();
    });
}

export default rubraEngine;
