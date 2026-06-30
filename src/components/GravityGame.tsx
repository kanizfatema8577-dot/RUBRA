/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
// @ts-ignore
import { MiniGame } from '../sections/MiniGame.js';

/**
 * GravityGame Component Wrapper
 * Bridges our React component lifecycle with the modular, Matter.js powered,
 * high-performance physical stacking simulation of the MiniGame section.
 */
export default function GravityGame() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Instantiate and launch the vanilla Matter.js MiniGame subsystem
    const miniGame = new MiniGame(mountRef.current);
    miniGame.init();

    // Secure complete teardown and engine/eventBus cleanups on unmount
    return () => {
      miniGame.destroy();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      id="gravity-game-wrapper-section"
      className="relative w-full overflow-hidden bg-void"
    />
  );
}
