/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface PreloaderProps {
  onComplete: () => void;
}

const ERAS = ['CLAY', 'SUN', 'KILN', 'YOURS'];

export default function Preloader({ onComplete }: PreloaderProps) {
  const [currentEraIndex, setCurrentEraIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // 2.2 seconds total duration
    const duration = 2200;
    const intervalTime = 20;
    const totalSteps = duration / intervalTime;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const currentProgress = (step / totalSteps) * 100;
      setProgress(currentProgress);

      // Determine current era based on progress
      const eraIndex = Math.min(
        Math.floor((currentProgress / 100) * ERAS.length),
        ERAS.length - 1
      );
      setCurrentEraIndex(eraIndex);

      if (step >= totalSteps) {
        clearInterval(timer);
        setTimeout(() => {
          onComplete();
        }, 100);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <motion.div
      id="preloader-container"
      className="fixed inset-0 z-50 bg-void flex flex-col items-center justify-center p-6 select-none"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
    >
      <div className="w-full max-w-md space-y-6 text-center">
        {/* Subtle, premium, non-telemetry progress information */}
        <motion.div
          id="preloader-title"
          className="font-serif italic text-kiln text-xl md:text-2xl tracking-wide"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          Compressing 9,000 years...
        </motion.div>

        {/* Progress bar container */}
        <div id="preloader-bar-bg" className="h-[4px] w-full bg-char relative overflow-hidden rounded-full">
          {/* Fills with clay texture */}
          <motion.div
            id="preloader-bar-fill"
            className="absolute left-0 top-0 h-full bg-kiln clay-texture"
            style={{ width: `${progress}%` }}
            layoutId="progressFill"
          />
        </div>

        {/* Era labels */}
        <div id="preloader-eras" className="grid grid-cols-4 text-[10px] tracking-[0.3em] font-mono uppercase">
          {ERAS.map((era, index) => {
            const isActive = index <= currentEraIndex;
            return (
              <span
                key={era}
                id={`preloader-era-${index}`}
                className={`transition-all duration-300 ${
                  isActive ? 'text-bone font-medium' : 'text-dust opacity-30'
                } ${index === currentEraIndex ? 'text-glow scale-110' : ''}`}
              >
                {era}
              </span>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
