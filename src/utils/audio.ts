/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// @ts-ignore
import { audioManager } from '../engine/AudioManager.js';

/**
 * RubraSynth Bridge
 * Integrates existing sound hooks directly with the newly engineered,
 * high-performance procedural AudioManager subsystem.
 */
class RubraSynth {
  init() {
    audioManager.init();
  }

  setMute(muted: boolean) {
    audioManager.setMute(muted);
  }

  getMuted() {
    return audioManager.getMuted();
  }

  playThud(volume = 1.0, duration = 0.8) {
    audioManager.playThud(volume, duration);
  }

  playNormalStack(volume = 0.6) {
    audioManager.playNormalStack(volume);
  }

  playBlockCut() {
    audioManager.playBlockCut();
  }

  playAchievementUnlocked() {
    audioManager.playAchievementUnlocked();
  }

  playGameOver() {
    audioManager.playGameOver();
  }

  playClick() {
    audioManager.playClick();
  }

  playCreak() {
    audioManager.playCreak();
  }

  updateTimelineEra(era: 'mesopotamia' | 'egypt' | 'rome' | 'industrial' | 'now') {
    audioManager.transitionToEra(era);
  }
}

export const rubraSynth = new RubraSynth();
