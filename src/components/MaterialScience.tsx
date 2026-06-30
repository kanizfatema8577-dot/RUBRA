/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
// @ts-ignore
import { Material } from '../sections/Material.js';

/**
 * MaterialScience Component Wrapper
 * Bridges our React component lifecycle with the modular, high-performance,
 * GSAP ScrollTrigger and interactive card triggers of the Material section.
 */
export default function MaterialScience() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Instantiate and launch the vanilla GSAP Material subsystem
    const material = new Material(mountRef.current);
    material.init();

    // Secure complete teardown and scroll spacing cleanup on unmount
    return () => {
      material.destroy();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      id="material-science-section"
      className="relative w-full overflow-hidden bg-char"
    />
  );
}
