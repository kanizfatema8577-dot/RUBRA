/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
// @ts-ignore
import { Provenance as ProvenanceSubsystem } from '../sections/Provenance.js';

/**
 * Provenance Component Wrapper
 * Bridges our React component lifecycle with the modular, high-performance,
 * GSAP ScrollTrigger, macro spotlight explorer, and reservation canvas system
 * of the Provenance section.
 */
export default function Provenance() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Instantiate and launch the vanilla GSAP Provenance subsystem
    const provenance = new ProvenanceSubsystem(mountRef.current);
    provenance.init();

    // Secure complete teardown and scroll trigger/event cleanups on unmount
    return () => {
      provenance.destroy();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      id="provenance-wrapper-section"
      className="relative w-full overflow-hidden bg-void"
    />
  );
}
