/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// Import Modular Components
import Preloader from './components/Preloader';
import Hero from './components/Hero';
import Achievements from './components/Achievements';
import Stats from './components/Stats';
import WeightStatement from './components/WeightStatement';
import Timeline from './components/Timeline';
import MaterialScience from './components/MaterialScience';
import GravityGame from './components/GravityGame';
import Provenance from './components/Provenance';
import WeightComparison from './components/WeightComparison';
import Testimonials from './components/Testimonials';
import Acquisition from './components/Acquisition';
import Footer from './components/Footer';

// Sound utility
import { rubraSynth } from './utils/audio';
import { Volume2, VolumeX } from 'lucide-react';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      const saved = localStorage.getItem('rubra_audio_muted');
      if (saved !== null) {
        return saved === 'true';
      }
    } catch (e) {}
    return false; // Default: ON (unmuted)
  });

  // Keep audio system in sync with isMuted state
  useEffect(() => {
    rubraSynth.setMute(isMuted);
  }, [isMuted]);

  // Support lazy initialization via first user interaction if sound is ON
  useEffect(() => {
    const handleGesture = () => {
      if (!isMuted) {
        rubraSynth.init();
      }
    };
    window.addEventListener('click', handleGesture);
    window.addEventListener('keydown', handleGesture);
    window.addEventListener('touchstart', handleGesture);
    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
    };
  }, [isMuted]);

  // Easter Egg 1: B-R-I-C-K Keyboard Code state
  const [archaeologicalActive, setArchaeologicalActive] = useState(false);
  const [keySequence, setKeySequence] = useState<string[]>([]);

  // Interactive brick crack status (communicates between sections if needed)
  const [heroBrickCrackCount, setHeroBrickCrackCount] = useState(0);
  const [isHeroBrickCracked, setIsHeroBrickCracked] = useState(false);

  // Custom Cursor coordinates (120ms lag simulation)
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [ghostPos, setGhostPos] = useState({ x: -100, y: -100 });
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  // Monitor device sizes
  useEffect(() => {
    setIsMobileDevice(window.innerWidth < 1024);
    const handleResize = () => {
      setIsMobileDevice(window.innerWidth < 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Global click listener for all button elements to play click sound
  useEffect(() => {
    const handleButtonClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button')) {
        rubraSynth.playClick();
      }
    };
    window.addEventListener('click', handleButtonClick, { capture: true });
    return () => {
      window.removeEventListener('click', handleButtonClick, { capture: true });
    };
  }, []);

  // Keyboard Konami detector (Egg 1)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const char = e.key.toLowerCase();
      if (char.length === 1 && /[a-z]/.test(char)) {
        setKeySequence((prev) => {
          const next = [...prev, char].slice(-5); // Track last 5 chars
          if (next.join('') === 'brick') {
            setArchaeologicalActive(true);
            document.documentElement.classList.add('archaeological-mode');
            rubraSynth.playThud(1.2, 1.2);

            // Revert after 5 seconds
            setTimeout(() => {
              setArchaeologicalActive(false);
              document.documentElement.classList.remove('archaeological-mode');
            }, 5000);
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Custom Cursor Position & Lag Tracker
  useEffect(() => {
    if (isMobileDevice) return;

    const updateMouse = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });

      // Determine if cursor is hovering over buttons, cards, canvas or links
      const target = e.target as HTMLElement;
      const isInteractive =
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.tagName === 'INPUT' ||
        target.closest('canvas') !== null ||
        target.closest('#provenance-passport') !== null ||
        target.closest('#hero-eyebrow') !== null ||
        target.closest('#preloader-container') !== null;
      setIsHoveringInteractive(!!isInteractive);
    };

    window.addEventListener('mousemove', updateMouse);
    return () => window.removeEventListener('mousemove', updateMouse);
  }, [isMobileDevice]);

  // Smooth lag follower for the ghost ring (120ms lag)
  useEffect(() => {
    if (isMobileDevice) return;
    let animId: number;

    const follow = () => {
      setGhostPos((prev) => {
        const dx = mousePos.x - prev.x;
        const dy = mousePos.y - prev.y;
        // smooth ease-out tracking
        return {
          x: prev.x + dx * 0.16,
          y: prev.y + dy * 0.16,
        };
      });
      animId = requestAnimationFrame(follow);
    };
    animId = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(animId);
  }, [mousePos, isMobileDevice]);

  // Initial user audio interaction fallback
  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    rubraSynth.setMute(nextMuted);
  };

  return (
    <div
      id="rubra-app-root"
      className={`min-h-screen bg-void text-bone selection:bg-kiln selection:text-void relative ${
        isMobileDevice ? 'cursor-auto' : 'cursor-none'
      }`}
    >
      {/* 1. SECTOR 0: PRELOADER */}
      <AnimatePresence>
        {loading && (
          <Preloader
            onComplete={() => {
              setLoading(false);
              // Audio initialized after loading completes
            }}
          />
        )}
      </AnimatePresence>

      {!loading && (
        <>
          {/* Subtle Background Glow (Sophisticated Dark theme element) */}
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-[radial-gradient(circle_at_center,rgba(193,68,14,0.06)_0%,transparent_70%)] rounded-full blur-[120px] opacity-35 pointer-events-none z-0" />

          {/* Luxury Frame (Sophisticated Dark theme element) */}
          <div className="fixed inset-0 pointer-events-none border-[12px] md:border-[20px] border-void z-50" />

          {/* Header & Sticky Sound Controls */}
          <header
            id="app-navigation-bar"
            className="fixed top-0 inset-x-0 h-20 md:h-24 z-40 px-8 md:px-[10vw] flex justify-between items-center bg-gradient-to-b from-void/90 via-void/40 to-transparent backdrop-blur-xs select-none"
          >
            {/* Left side: Logo & Est. */}
            <div className="flex flex-col">
              <div
                id="nav-logo"
                className="font-serif italic font-light text-xl text-bone tracking-wider cursor-pointer leading-tight"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                RUBRA
              </div>
              <span className="font-mono text-[8px] tracking-[0.45em] text-kiln uppercase mt-1 hidden md:block">
                EST. 7,000 BC
              </span>
            </div>

            {/* Center navigation (Sophisticated Dark style) */}
            <nav className="hidden lg:flex gap-10 font-sans text-[11px] tracking-[0.25em] text-dust uppercase">
              <button
                onClick={() => document.getElementById('provenance-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="hover:text-bone transition-colors cursor-none relative group bg-transparent border-0"
              >
                Provenance
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-kiln transition-all duration-300 group-hover:w-full" />
              </button>
              <button
                onClick={() => document.getElementById('material-science-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="hover:text-bone transition-colors cursor-none relative group bg-transparent border-0"
              >
                Material
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-kiln transition-all duration-300 group-hover:w-full" />
              </button>
              <button
                onClick={() => document.getElementById('acquisition-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="hover:text-bone transition-colors cursor-none relative group bg-transparent border-0"
              >
                Acquire
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-kiln transition-all duration-300 group-hover:w-full" />
              </button>
            </nav>

            {/* Right side: Achievements Trophy, Stats & Sound Mute/Unmute controller */}
            <div className="flex items-center gap-3">
              <Achievements />
              <Stats />
              <button
                id="sound-mute-toggle"
                onClick={() => {
                  toggleMute();
                  rubraSynth.playClick();
                }}
                title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                className="flex items-center justify-center p-2 border border-ash/80 rounded bg-char/40 text-dust hover:text-glow hover:border-kiln transition-all duration-300 cursor-none"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-dust/80" />
                ) : (
                  <Volume2 className="w-4 h-4 text-glow" />
                )}
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase ml-2 hidden md:inline">
                  {isMuted ? 'SOUND OFF' : 'SOUND ON'}
                </span>
              </button>
            </div>
          </header>

          {/* 2. MAIN TOP-TO-BOTTOM SECTIONS */}
          <main id="scrollable-document">
            {/* SECTION 1: HERO */}
            <Hero
              onBrickCrackCount={(count) => {
                setHeroBrickCrackCount(count);
                if (count === 9) {
                  setIsHeroBrickCracked(true);
                  setTimeout(() => {
                    setIsHeroBrickCracked(false);
                    setHeroBrickCrackCount(0);
                  }, 4000);
                }
              }}
              isCracked={isHeroBrickCracked}
            />

            {/* SECTION 2: STATEMENT */}
            <WeightStatement />

            {/* SECTION 3: TIMELINE CIVILIZATION */}
            <Timeline />

            {/* SECTION 4: THE MATERIAL */}
            <MaterialScience />

            {/* SECTION 5: PHYSICS MINI-GAME */}
            <GravityGame />

            {/* SECTION 6: PROVENANCE CERTIFICATION */}
            <Provenance />

            {/* SECTION 7: WEIGHT VS THE WORLD */}
            <WeightComparison />

            {/* SECTION 8: POETIC INSCRIPTIONS */}
            <Testimonials />

            {/* SECTION 9: THE ACQUISITION */}
            <Acquisition />
          </main>

          {/* 3. FOOTER */}
          <Footer />

          {/* --- EASTER EGG 1: Archaeological Sepia Stamp Overlay --- */}
          <AnimatePresence>
            {archaeologicalActive && (
              <motion.div
                id="archaeological-stamp-modal"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-transparent pointer-events-none"
              >
                {/* Vintage Wax Seal / Victorian Natural History Museum stamp */}
                <div className="bg-[#e4d1b9] border-4 border-[#5d4037] p-8 text-center max-w-sm rounded shadow-2xl relative select-none">
                  {/* Victorian double circle border outline */}
                  <div className="absolute inset-1.5 border-2 border-[#5d4037] border-dashed rounded" />
                  
                  <div className="space-y-3 relative z-10 p-4">
                    <p className="font-serif italic text-4xl text-[#3e2723] tracking-wide leading-none">
                      Authenticated
                    </p>
                    <div className="h-[1px] bg-[#5d4037]/40 w-1/2 mx-auto" />
                    <p className="font-mono text-[9px] tracking-[0.35em] text-[#5d4037] uppercase">
                      RUBRA GEOLOGICAL LAB
                    </p>
                    <p className="font-mono text-[7px] text-[#5d4037]/60 tracking-widest uppercase">
                      SERIAL REGISTRY NO. 000001
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* --- DESKTOP LUXURY CUSTOM CURSOR (12px Ember Dot + 32px Ghost ring) --- */}
          {!isMobileDevice && (
            <>
              {/* 12px Ember dot */}
              <div
                id="custom-cursor-dot"
                className="fixed pointer-events-none z-50 rounded-full bg-glow select-none transition-all duration-150 ease-out"
                style={{
                  left: `${mousePos.x}px`,
                  top: `${mousePos.y}px`,
                  width: isHoveringInteractive ? '20px' : '12px',
                  height: isHoveringInteractive ? '20px' : '12px',
                  transform: 'translate(-50%, -50%)',
                  boxShadow: '0 0 10px #FF7040, 0 0 40px #C1440E',
                  mixBlendMode: 'screen',
                }}
              />

              {/* 32px Ghost ring (fades out on interactive hover) */}
              <div
                id="custom-cursor-ring"
                className="fixed pointer-events-none z-50 rounded-full border border-kiln/60 select-none transition-opacity duration-300 ease-out"
                style={{
                  left: `${ghostPos.x}px`,
                  top: `${ghostPos.y}px`,
                  width: '32px',
                  height: '32px',
                  transform: 'translate(-50%, -50%)',
                  opacity: isHoveringInteractive ? 0 : 0.8,
                  boxShadow: '0 0 8px rgba(193, 68, 14, 0.2)',
                }}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
