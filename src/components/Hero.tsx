/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import Brick3DCanvas from './Brick3DCanvas';
import { eventBus } from '../core/EventBus.js';

interface HeroProps {
  onBrickCrackCount: (count: number) => void;
  isCracked: boolean;
}

export default function Hero({ onBrickCrackCount, isCracked }: HeroProps) {
  const handleBrickClick = (count: number) => {
    console.log('Hero.onBrickClick called');
    console.log('brick:hit emitted');
    eventBus.emit('brick:hit', { count, x: window.innerWidth / 2, y: window.innerHeight / 2 });
  };

  return (
    <section
      id="hero-section"
      className="relative w-full h-screen bg-void flex flex-col justify-between items-center px-6 py-12 overflow-hidden select-none"
    >
      {/* Absolute background 3D canvas of the brick */}
      <div id="hero-brick-wrapper" className="absolute inset-0 z-0 flex items-center justify-center">
        <div className="w-full h-full max-w-2xl max-h-[70vh]">
          <Brick3DCanvas
            onCrackClickCount={onBrickCrackCount}
            isCrackedExternal={isCracked}
            onBrickClick={handleBrickClick}
          />
        </div>
      </div>

      {/* Top Header Eyebrow */}
      <motion.div
        id="hero-eyebrow"
        className="z-10 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, ease: 'easeOut', delay: 0.2 }}
      >
        <span className="text-[10px] tracking-[0.45em] font-sans font-light uppercase text-kiln">
          EST. 7,000 BC · HAND FIRED · SERIAL NO. 000001
        </span>
      </motion.div>

      {/* Centered Typography: Title and Subtitle */}
      <div id="hero-text-block" className="z-10 text-center space-y-4 pointer-events-none mt-[10vh] md:mt-[15vh]">
        <motion.h1
          id="hero-title"
          className="font-serif font-light text-bone text-[80px] md:text-[140px] lg:text-[180px] leading-none tracking-[-0.03em]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.8, ease: [0.23, 1, 0.32, 1], delay: 1.2 }}
        >
          RUBRA
        </motion.h1>

        <motion.p
          id="hero-subtitle"
          className="font-serif italic text-dust text-2xl md:text-3xl lg:text-4xl leading-tight"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 1.5 }}
        >
          The first material.
        </motion.p>
      </div>

      {/* Bottom Pulsing Down Arrow */}
      <motion.div
        id="hero-scroll-indicator"
        className="z-10 flex flex-col items-center space-y-2 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ duration: 1.0, delay: 2.2 }}
      >
        <span className="text-[9px] tracking-[0.3em] font-mono text-dust uppercase">
          SCROLL TO WEIGH
        </span>
        <motion.div
          id="hero-arrow-icon"
          animate={{ y: [0, 8, 0] }}
          transition={{
            repeat: Infinity,
            duration: 1.6,
            ease: 'easeInOut',
          }}
          className="text-kiln font-light text-2xl"
        >
          ↓
        </motion.div>
      </motion.div>

      {/* Ambient Rising Dust overlay in background */}
      <div id="hero-dust-overlay" className="absolute inset-0 z-0 pointer-events-none opacity-20 bg-radial-[circle_at_center,transparent_40%,rgba(8,6,4,0.9)]" />
    </section>
  );
}
