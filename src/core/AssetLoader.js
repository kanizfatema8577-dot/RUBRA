/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { eventBus } from './EventBus.js';
import { stateManager } from './StateManager.js';

/**
 * AssetLoader
 * Coordinates the systematic cache-loading and progress tracking of premium assets 
 * (clay bump normals, kiln acoustics, heavy sound waves, etc.) across the RUBRA app.
 */
export class AssetLoader {
  constructor() {
    this.assets = new Map();
    this.toLoad = 0;
    this.loaded = 0;
    this.progress = 0;
    this.isCompleted = false;
  }

  /**
   * Register an asset into the loader queue
   * @param {string} key 
   * @param {'image'|'audio'|'json'} type 
   * @param {string} url 
   */
  queue(key, type, url) {
    this.assets.set(key, { type, url, loaded: false, data: null });
    this.toLoad++;
  }

  /**
   * Start asynchronous loading of all queued files
   * @returns {Promise<void>}
   */
  async loadAll() {
    if (this.toLoad === 0) {
      this.complete();
      return;
    }

    const promises = Array.from(this.assets.entries()).map(([key, asset]) => {
      return this.loadAsset(key, asset)
        .then((data) => {
          asset.loaded = true;
          asset.data = data;
          this.loaded++;
          this.updateProgress(key);
        })
        .catch((err) => {
          console.warn(`AssetLoader: Failed to retrieve "${key}" from ${asset.url}. Using procedurals.`, err);
          // Flag as loaded to not freeze preloader, allowing fallback/procedural usage
          asset.loaded = true;
          this.loaded++;
          this.updateProgress(key);
        });
    });

    await Promise.all(promises);
    this.complete();
  }

  /**
   * Individual async asset resolver
   */
  async loadAsset(key, asset) {
    if (asset.type === 'image') {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = (e) => reject(e);
        img.src = asset.url;
      });
    } else if (asset.type === 'audio') {
      return new Promise((resolve, reject) => {
        const audio = new Audio();
        audio.crossOrigin = 'anonymous';
        audio.oncanplaythrough = () => resolve(audio);
        audio.onerror = (e) => reject(e);
        audio.src = asset.url;
        audio.load();
      });
    } else if (asset.type === 'json') {
      const res = await fetch(asset.url);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } else {
      return Promise.resolve(null);
    }
  }

  /**
   * Broadcast current loading increment percentage
   */
  updateProgress(lastLoadedKey) {
    this.progress = Math.min(100, Math.round((this.loaded / this.toLoad) * 100));
    eventBus.emit('asset:progress', {
      progress: this.progress,
      loaded: this.loaded,
      total: this.toLoad,
      key: lastLoadedKey
    });
  }

  /**
   * Trigger clean load finalizing states
   */
  complete() {
    this.isCompleted = true;
    stateManager.set('isLoading', false);
    eventBus.emit('asset:complete', { assets: this.assets });
  }

  /**
   * Direct fetch for a cached asset
   */
  get(key) {
    return this.assets.get(key)?.data;
  }
}

export const assetLoader = new AssetLoader();
export default assetLoader;
