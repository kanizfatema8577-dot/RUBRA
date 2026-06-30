/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
// @ts-ignore
import { WeightComparison as WeightComparisonSubsystem } from '../sections/WeightComparison.js';

/**
 * WeightComparison Component Wrapper
 * Bridges our React component lifecycle with the modular, high-performance,
 * GSAP ScrollTrigger and elastic bar comparison visualizer of the WeightComparison section.
 */
export default function WeightComparison() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Instantiate and launch the vanilla GSAP WeightComparison subsystem
    const comparison = new WeightComparisonSubsystem(mountRef.current);
    comparison.init();

    // Secure complete teardown and scroll trigger/event cleanups on unmount
    return () => {
      comparison.destroy();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      id="weight-comparison-wrapper-section"
      className="relative w-full overflow-hidden bg-void"
    />
  );
}
