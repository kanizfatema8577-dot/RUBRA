/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
// @ts-ignore
import { Civilization } from '../sections/Civilization.js';

/**
 * Timeline Component Wrapper
 * Bridges our React component lifecycle with the modular, high-performance,
 * GSAP ScrollTrigger and scroll-velocity-enabled Civilization section.
 */
export default function Timeline() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Instantiate and launch the vanilla GSAP Civilization subsystem
    const civilization = new Civilization(mountRef.current);
    civilization.init();

    // Secure complete teardown and scroll spacing cleanup on unmount
    return () => {
      civilization.destroy();
    };
  }, []);

  return (
    <section
      ref={mountRef}
      id="civilization-timeline-section"
      className="relative w-full overflow-hidden bg-void"
    />
  );
}
