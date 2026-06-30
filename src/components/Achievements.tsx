/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, X, Flame, Check, Lock, Award, Crown, Gem, Flag, Sparkles } from 'lucide-react';
// @ts-ignore
import { eventBus } from '../core/EventBus.js';
import { rubraSynth } from '../utils/audio';

interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: 'flag' | 'flame' | 'award' | 'gem' | 'crown';
  emoji: string;
  requirementText: string;
}

const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-stack',
    title: 'First Stack',
    description: 'Began your civilization by stacking your first brick.',
    iconName: 'flag',
    emoji: '🏁',
    requirementText: 'Reach score 1',
  },
  {
    id: 'combo-master',
    title: 'Combo Master',
    description: 'Achieved perfection 10 times in brick alignment.',
    iconName: 'flame',
    emoji: '🔥',
    requirementText: '10 Perfect Stacks',
  },
  {
    id: 'score-25',
    title: 'Score 25',
    description: 'Erected a sturdy monument lasting 25 levels.',
    iconName: 'award',
    emoji: '🏆',
    requirementText: 'Reach score 25',
  },
  {
    id: 'score-50',
    title: 'Score 50',
    description: 'Carved out a landmark legacy of 50 vertical bricks.',
    iconName: 'gem',
    emoji: '💎',
    requirementText: 'Reach score 50',
  },
  {
    id: 'score-100',
    title: 'Score 100',
    description: 'Stood the ultimate test of time. An empire of 100 bricks.',
    iconName: 'crown',
    emoji: '👑',
    requirementText: 'Reach score 100',
  },
];

interface Toast {
  id: string;
  achievement: Achievement;
}

export default function Achievements() {
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [perfectCount, setPerfectCount] = useState<number>(0);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Synchronized refs to guarantee synchronous checks and zero side-effects in state updaters
  const unlockedRef = useRef<string[]>([]);
  const perfectCountRef = useRef<number>(0);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const savedAchievements = localStorage.getItem('rubra_unlocked_achievements');
      if (savedAchievements) {
        const parsed = JSON.parse(savedAchievements);
        setUnlockedIds(parsed);
        unlockedRef.current = parsed;
      }

      const savedPerfects = localStorage.getItem('rubra_perfect_stacks_total');
      if (savedPerfects) {
        const val = parseInt(savedPerfects, 10);
        setPerfectCount(val);
        perfectCountRef.current = val;
      }
    } catch (err) {
      console.warn('Achievements: Failed to load from localStorage', err);
    }
  }, []);

  const triggerUnlock = (id: string) => {
    // Check ref synchronously to prevent duplicate unlocks or race conditions
    if (unlockedRef.current.includes(id)) return;

    // Immediately save to ref to block any synchronous duplicate calls
    unlockedRef.current = [...unlockedRef.current, id];
    setUnlockedIds(unlockedRef.current);

    // Save to localStorage
    try {
      localStorage.setItem('rubra_unlocked_achievements', JSON.stringify(unlockedRef.current));
    } catch (e) {
      console.warn('Achievements: Failed to save unlocked achievements', e);
    }

    // Add to toasts queue
    const achievement = ACHIEVEMENTS.find((a) => a.id === id);
    if (achievement) {
      const uniqueRandom = Math.floor(Math.random() * 1000000);
      const toastId = `${id}-${Date.now()}-${uniqueRandom}`;
      setToasts((prevToasts) => [...prevToasts, { id: toastId, achievement }]);

      // Play feedback sound
      try {
        rubraSynth.playAchievementUnlocked();
      } catch (soundErr) {
        console.warn('Achievements: Audio play failed', soundErr);
      }

      // Auto remove toast after 2.2 seconds
      setTimeout(() => {
        setToasts((prevToasts) => prevToasts.filter((t) => t.id !== toastId));
      }, 2200);
    }
  };

  // Subscribe to EventBus updates
  useEffect(() => {
    // 1. Listen for score-updated
    const unsubScore = eventBus.on('score-updated', (data: { score: number; bricks: number; height: number }) => {
      const score = data.score;
      if (score >= 1) triggerUnlock('first-stack');
      if (score >= 25) triggerUnlock('score-25');
      if (score >= 50) triggerUnlock('score-50');
      if (score >= 100) triggerUnlock('score-100');
    });

    // 2. Listen for precision combo hits
    const unsubCombo = eventBus.on('precision-combo', (combo: number) => {
      // Increment total perfect stacks
      const next = perfectCountRef.current + 1;
      perfectCountRef.current = next;
      setPerfectCount(next);

      try {
        localStorage.setItem('rubra_perfect_stacks_total', next.toString());
      } catch (e) {
        console.warn('Achievements: Failed to save perfect count', e);
      }

      // Trigger combo master unlock if total perfects >= 10 or current combo >= 10
      if (next >= 10 || combo >= 10) {
        triggerUnlock('combo-master');
      }
    });

    return () => {
      unsubScore();
      unsubCombo();
    };
  }, []);

  const getIcon = (name: string, unlocked: boolean) => {
    const colorClass = unlocked ? 'text-gold' : 'text-dust';
    const size = 18;
    switch (name) {
      case 'flag':
        return <Flag size={size} className={colorClass} />;
      case 'flame':
        return <Flame size={size} className={unlocked ? 'text-glow' : 'text-dust'} />;
      case 'award':
        return <Award size={size} className={colorClass} />;
      case 'gem':
        return <Gem size={size} className={unlocked ? 'text-cyan-400' : 'text-dust'} />;
      case 'crown':
        return <Crown size={size} className={unlocked ? 'text-amber-400' : 'text-dust'} />;
      default:
        return <Trophy size={size} className={colorClass} />;
    }
  };

  const completionPercentage = Math.round((unlockedIds.length / ACHIEVEMENTS.length) * 100);

  return (
    <>
      {/* 1. TROPHY BUTTON (Integrated right inside the navigation bar header) */}
      <button
        id="achievements-trophy-btn"
        onClick={() => {
          setIsPanelOpen(true);
          try {
            rubraSynth.playClick();
          } catch (e) {}
        }}
        className="font-mono text-[9px] tracking-[0.3em] uppercase py-1.5 px-3 border border-ash/80 rounded bg-char/40 text-dust hover:text-gold hover:border-gold transition-all duration-300 cursor-none flex items-center gap-2 relative group"
        title="View Achievements"
      >
        <Trophy size={11} className="text-gold group-hover:scale-110 transition-transform" />
        <span>LEGACY</span>
        {unlockedIds.length > 0 && (
          <span className="w-4 h-4 rounded-full bg-kiln text-bone text-[8px] flex items-center justify-center font-bold font-mono">
            {unlockedIds.length}
          </span>
        )}
      </button>

      {/* 2. TOAST NOTIFICATION POPUPS */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex flex-col space-y-3 items-center pointer-events-none w-full max-w-sm px-4">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="bg-char/95 border border-gold/40 rounded px-4 py-3 shadow-[0_4px_25px_rgba(196,147,90,0.15)] flex items-center space-x-3 w-full pointer-events-auto select-none"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-xl">
                {toast.achievement.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-mono text-[8px] tracking-[0.3em] text-gold uppercase flex items-center gap-1">
                  <Sparkles size={8} className="animate-pulse" /> ACHIEVEMENT UNLOCKED!
                </span>
                <h4 className="font-serif font-light text-bone text-sm mt-0.5 leading-tight">
                  {toast.achievement.title}
                </h4>
                <p className="font-sans font-light text-dust text-[10px] leading-relaxed mt-0.5 truncate">
                  {toast.achievement.description}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 3. ACHIEVEMENT MODAL PANEL */}
      <AnimatePresence>
        {isPanelOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsPanelOpen(false);
                try {
                  rubraSynth.playClick();
                } catch (e) {}
              }}
              className="fixed inset-0 bg-void/85 backdrop-blur-md z-50 cursor-none"
            />

            {/* Centered Panel Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: '-47%', x: '-50%' }}
              animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%' }}
              exit={{ opacity: 0, scale: 0.95, y: '-47%', x: '-50%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed inset-x-4 md:inset-x-auto top-1/2 left-1/2 md:w-[480px] bg-char border border-ash/80 p-6 rounded shadow-2xl z-50 select-none max-h-[85vh] overflow-y-auto no-scrollbar"
            >
              <div className="stone-grain absolute inset-0 opacity-5 pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => {
                  setIsPanelOpen(false);
                  try {
                    rubraSynth.playClick();
                  } catch (e) {}
                }}
                className="absolute top-4 right-4 text-dust hover:text-bone transition-colors p-1 rounded-full cursor-none"
              >
                <X size={16} />
              </button>

              {/* Panel Headers */}
              <div className="space-y-1.5 pb-5 border-b border-ash/40">
                <span className="font-mono text-[8px] tracking-[0.45em] text-kiln uppercase block">
                  CHRONICLE / SYSTEMA
                </span>
                <h3 className="font-serif font-light text-bone text-2xl tracking-tight flex items-center gap-2">
                  <Trophy size={18} className="text-gold" /> Architectural Legacy
                </h3>
                <p className="font-sans font-light text-dust text-xs">
                  Your progress towards permanent physical legacy over 9,000 years.
                </p>
              </div>

              {/* Progress Summary */}
              <div className="py-4 space-y-2">
                <div className="flex justify-between items-end font-mono text-[10px] text-bone tracking-widest">
                  <span>COMPLETION STATUS</span>
                  <span className="text-gold font-bold">
                    {unlockedIds.length} / {ACHIEVEMENTS.length} UNLOCKED ({completionPercentage}%)
                  </span>
                </div>
                {/* Visual Progress Bar */}
                <div className="w-full h-1.5 bg-void border border-ash/40 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${completionPercentage}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-kiln to-gold"
                  />
                </div>
              </div>

              {/* List of achievements */}
              <div className="space-y-3 pt-2">
                {ACHIEVEMENTS.map((achievement) => {
                  const isUnlocked = unlockedIds.includes(achievement.id);
                  return (
                    <div
                      key={achievement.id}
                      className={`relative flex items-start space-x-3.5 p-3.5 border rounded transition-all duration-300 ${
                        isUnlocked
                          ? 'bg-ash/25 border-gold/25'
                          : 'bg-void/40 border-ash/30 opacity-45'
                      }`}
                    >
                      {/* Left Badge: Icon/Emoji */}
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded border flex items-center justify-center text-xl transition-all ${
                          isUnlocked
                            ? 'bg-char border-gold/30 shadow-[0_0_8px_rgba(196,147,90,0.15)]'
                            : 'bg-char/50 border-ash/40'
                        }`}
                      >
                        {isUnlocked ? (
                          <span>{achievement.emoji}</span>
                        ) : (
                          <Lock size={15} className="text-dust" />
                        )}
                      </div>

                      {/* Middle Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4
                            className={`font-serif font-light text-sm tracking-wide ${
                              isUnlocked ? 'text-bone' : 'text-dust/70'
                            }`}
                          >
                            {achievement.title}
                          </h4>
                          <span className="font-mono text-[8px] tracking-wider text-dust uppercase">
                            {achievement.requirementText}
                          </span>
                        </div>
                        <p className="font-sans font-light text-dust text-[11px] leading-relaxed mt-0.5">
                          {achievement.description}
                        </p>
                      </div>

                      {/* Right Completion Indicator */}
                      {isUnlocked && (
                        <div className="flex-shrink-0 self-center">
                          <Check size={14} className="text-gold" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Footer Tip */}
              <div className="mt-5 pt-3.5 border-t border-ash/30 text-center">
                <p className="font-mono text-[8px] text-dust uppercase tracking-[0.2em]">
                  PERSISTED SECURELY IN EARTHEN STORAGE
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
