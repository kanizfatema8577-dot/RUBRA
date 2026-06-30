/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
// @ts-ignore
import { Footer as FooterSubsystem } from '../sections/Footer.js';

/**
 * Footer Component Wrapper
 * Bridges our React component lifecycle with the modular, high-performance,
 * GSAP ScrollTrigger and interactive 2.5D wireframe illustration of the Footer section.
 */
export default function Footer() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Instantiate and launch the vanilla GSAP Footer subsystem
    const footer = new FooterSubsystem(mountRef.current);
    footer.init();

    // Secure complete teardown on unmount
    return () => {
      footer.destroy();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      id="footer-wrapper-section"
      className="relative w-full overflow-hidden bg-void"
    />
  );
}
