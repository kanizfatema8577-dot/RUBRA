/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function Testimonials() {
  const [hadrianHovered, setHadrianHovered] = useState(false);
  const [showSecretQuote, setShowSecretQuote] = useState(false);
  const hoverTimer = useRef<NodeJS.Timeout | null>(null);

  // Easter Egg 5: Hadrian 4s Hover
  const handleHadrianMouseEnter = () => {
    setHadrianHovered(true);
    // Start timer for 4 seconds
    hoverTimer.current = setTimeout(() => {
      setShowSecretQuote(true);
    }, 4000);
  };

  const handleHadrianMouseLeave = () => {
    setHadrianHovered(false);
    setShowSecretQuote(false);
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (hoverTimer.current) {
        clearTimeout(hoverTimer.current);
      }
    };
  }, []);

  const quotes = [
    {
      id: 'hadrian',
      text: "“Had I known the brick would outlast my name, I would have signed each one.”",
      author: "Hadrian, Emperor of Rome (imagined)",
      isHadrian: true,
    },
    {
      id: 'imhotep',
      text: "“The pyramid is memory. But the brick is the thought behind it.”",
      author: "Imhotep, Architect (imagined)",
    },
    {
      id: 'brunel',
      text: "“Permanence is the only luxury I could not engineer.”",
      author: "Isambard Kingdom Brunel (imagined)",
    },
  ];

  return (
    <section
      id="testimonials-section"
      className="relative min-h-screen bg-char py-24 px-6 md:px-[8vw] flex flex-col justify-center items-center overflow-hidden select-none"
    >
      {/* Stone Grain Texture overlay */}
      <div id="testimonials-stone" className="absolute inset-0 stone-grain opacity-[0.06] pointer-events-none" />

      {/* Decorative vertical center line representing physical depth alignment */}
      <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-gradient-to-b from-transparent via-ash/30 to-transparent pointer-events-none" />

      <div className="max-w-4xl space-y-16 relative z-10 w-full">
        {/* Header Eyebrow */}
        <div className="text-center space-y-2">
          <span className="font-mono text-[9px] tracking-[0.45em] text-kiln uppercase block">
            HISTORICAL SPECULATION // INSCRIPTIONS
          </span>
          <h2 id="testimonials-headline" className="font-serif font-light text-bone text-4xl md:text-5xl tracking-tight leading-none">
            Those Who Understood.
          </h2>
        </div>

        {/* Quotes list with engraved stone look */}
        <div id="testimonial-quotes-stack" className="space-y-16">
          {quotes.map((q) => (
            <div
              key={q.id}
              id={`quote-block-${q.id}`}
              className="text-center space-y-4 max-w-2xl mx-auto"
              onMouseEnter={q.isHadrian ? handleHadrianMouseEnter : undefined}
              onMouseLeave={q.isHadrian ? handleHadrianMouseLeave : undefined}
            >
              {/* Engraved pullquote */}
              <p
                id={`quote-text-${q.id}`}
                className="font-serif font-light text-bone/90 text-2xl md:text-3xl leading-relaxed italic tracking-wide transition-all duration-700"
                style={{
                  // Engraved shadow look
                  textShadow: '0 2px 4px rgba(0, 0, 0, 0.9), 0 -1px 0.5px rgba(234, 224, 213, 0.15)',
                }}
              >
                {q.text}
              </p>

              {/* Author */}
              <p className="font-mono text-[9px] tracking-[0.3em] text-dust uppercase">
                — {q.author}
              </p>

              {/* Secret Hadrian Tip */}
              {q.isHadrian && hadrianHovered && !showSecretQuote && (
                <div className="flex justify-center">
                  <span className="font-mono text-[7px] text-kiln/40 tracking-[0.35em] uppercase block animate-pulse">
                    HOVER FOR 4 SECONDS TO UNLOCK HADRIAN\'S CODE
                  </span>
                </div>
              )}
            </div>
          ))}

          {/* Secret Fourth Quote (Easter Egg 5) */}
          <AnimatePresence>
            {showSecretQuote && (
              <motion.div
                id="hadrian-secret-quote"
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="text-center border border-dashed border-gold bg-void/90 p-8 max-w-xl mx-auto rounded relative shadow-[0_0_30px_rgba(196,147,90,0.15)]"
              >
                <div className="stone-grain absolute inset-0 opacity-10 pointer-events-none" />
                <p className="font-serif italic text-gold text-2xl md:text-3xl tracking-wide">
                  “You found this. That means something.”
                </p>
                <p className="font-mono text-[9px] tracking-[0.35em] text-bone uppercase mt-4">
                  — RUBRA, THE MAKER
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Minimal Disclaimer Footnote */}
        <p className="text-center font-serif italic text-[11px] text-dust/60 tracking-wider">
          These quotes are imagined. The history is not.
        </p>
      </div>
    </section>
  );
}
