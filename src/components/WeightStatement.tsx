/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
// @ts-ignore
import { Statement } from '../sections/Statement.js';

/**
 * WeightStatement Component Wrapper
 * Bridges our React component lifecycle with the modular, high-performance,
 * GSAP ScrollTrigger and backwards etching text reveal of the Statement section.
 */
export default function WeightStatement() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Instantiate and launch the vanilla GSAP Statement subsystem
    const statement = new Statement(mountRef.current);
    statement.init();

    // Secure complete teardown on unmount
    return () => {
      statement.destroy();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      id="weight-statement-section"
      className="relative w-full overflow-hidden bg-void"
    />
  );
}
