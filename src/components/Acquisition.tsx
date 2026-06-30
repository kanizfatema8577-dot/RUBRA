/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
// @ts-ignore
import { Acquisition as AcquisitionSubsystem } from '../sections/Acquisition.js';

/**
 * Acquisition Component Wrapper
 * Bridges our React component lifecycle with the modular, high-performance,
 * GSAP ScrollTrigger, museum-display elevation, and interactive coordinate checking
 * system of the Acquisition section.
 */
export default function Acquisition() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Instantiate and launch the vanilla GSAP Acquisition subsystem
    const acquisition = new AcquisitionSubsystem(mountRef.current);
    acquisition.init();

    // Secure complete teardown and scroll trigger/event cleanups on unmount
    return () => {
      acquisition.destroy();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      id="acquisition-wrapper-section"
      className="relative w-full overflow-hidden bg-void"
    />
  );
}
