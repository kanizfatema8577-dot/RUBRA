/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, X, Flame, Clock, Award, Activity, RotateCcw } from 'lucide-react';
// @ts-ignore
import { eventBus } from '../core/EventBus.js';
import { rubraSynth } from '../utils/audio';
import { GameState } from '../core/GameState.js';

export default function Stats() {
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(false);
  const [bestScore, setBestScore] = useState<number>(0);
  const [gamesPlayed, setGamesPlayed] = useState<number>(0);
  const [perfectStacks, setPerfectStacks] = useState<number>(0);
  const [highestCombo, setHighestCombo] = useState<number>(0);
  const [totalPlayTime, setTotalPlayTime] = useState<number>(0); // in seconds
  const [totalScore, setTotalScore] = useState<number>(0);

  // For double-click reset confirmation
  const [resetConfirm, setResetConfirm] = useState<boolean>(false);
  const resetTimerRef = useRef<any>(null);

  // Active game session tracking refs
  const isGameActiveRef = useRef<boolean>(false);
  const currentGameScoreRef = useRef<number>(0);

  // Sync state with local state variables to be accessible in EventBus listeners
  const statsRef = useRef({
    bestScore: 0,
    gamesPlayed: 0,
    perfectStacks: 0,
    highestCombo: 0,
    totalPlayTime: 0,
    totalScore: 0,
  });

  // Load stats from localStorage on mount
  useEffect(() => {
    try {
      const savedBest = localStorage.getItem('rubra_best_score');
      const savedGames = localStorage.getItem('rubra_games_played');
      const savedPerfects = localStorage.getItem('rubra_perfect_stacks_total');
      const savedCombo = localStorage.getItem('rubra_highest_combo');
      const savedTime = localStorage.getItem('rubra_total_play_time');
      const savedTotalScore = localStorage.getItem('rubra_total_score');

      const bs = savedBest ? parseInt(savedBest, 10) : 0;
      const gp = savedGames ? parseInt(savedGames, 10) : 0;
      const ps = savedPerfects ? parseInt(savedPerfects, 10) : 0;
      const hc = savedCombo ? parseInt(savedCombo, 10) : 0;
      const pt = savedTime ? parseInt(savedTime, 10) : 0;
      const ts = savedTotalScore ? parseInt(savedTotalScore, 10) : 0;

      setBestScore(bs);
      setGamesPlayed(gp);
      setPerfectStacks(ps);
      setHighestCombo(hc);
      setTotalPlayTime(pt);
      setTotalScore(ts);

      statsRef.current = {
        bestScore: bs,
        gamesPlayed: gp,
        perfectStacks: ps,
        highestCombo: hc,
        totalPlayTime: pt,
        totalScore: ts,
      };
    } catch (err) {
      console.warn('Stats: Failed to load stats from localStorage', err);
    }
  }, []);

  // Real-time active play timer tick (increments totalPlayTime by 1 second while game is active)
  useEffect(() => {
    let interval: any = null;
    
    // Check every second if the game is active
    interval = setInterval(() => {
      if (isGameActiveRef.current) {
        setTotalPlayTime((prev) => {
          const next = prev + 1;
          statsRef.current.totalPlayTime = next;
          try {
            localStorage.setItem('rubra_total_play_time', next.toString());
          } catch (e) {}
          return next;
        });
      }
    }, 1000);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  // Subscribe to EventBus updates for live gameplay metrics
  useEffect(() => {
    // 1. Listen for game status transitions
    const unsubStatus = eventBus.on('game-status-changed', (status: string) => {
      if (status === 'playing') {
        if (!isGameActiveRef.current) {
          isGameActiveRef.current = true;
          currentGameScoreRef.current = 0;

          // Increment games played
          setGamesPlayed((prev) => {
            const next = prev + 1;
            statsRef.current.gamesPlayed = next;
            try {
              localStorage.setItem('rubra_games_played', next.toString());
            } catch (e) {}
            return next;
          });
        }
      } else if (status === 'collapsed') {
        if (isGameActiveRef.current) {
          isGameActiveRef.current = false;
          const finalScore = currentGameScoreRef.current;

          // Update total accumulated score
          setTotalScore((prev) => {
            const next = prev + finalScore;
            statsRef.current.totalScore = next;
            try {
              localStorage.setItem('rubra_total_score', next.toString());
            } catch (e) {}
            return next;
          });

          // Check for new best score
          if (finalScore > statsRef.current.bestScore) {
            setBestScore(finalScore);
            statsRef.current.bestScore = finalScore;
            try {
              localStorage.setItem('rubra_best_score', finalScore.toString());
            } catch (e) {}
          }
        }
      }
    });

    // 2. Listen for score updates during live play
    const unsubScore = eventBus.on('score-updated', (data: { score: number }) => {
      if (isGameActiveRef.current) {
        currentGameScoreRef.current = data.score;

        // Proactively update best score in real-time if they beat it mid-game
        if (data.score > statsRef.current.bestScore) {
          setBestScore(data.score);
          statsRef.current.bestScore = data.score;
          try {
            localStorage.setItem('rubra_best_score', data.score.toString());
          } catch (e) {}
        }
      }
    });

    // 3. Listen for combo milestones and alignment achievements
    const unsubCombo = eventBus.on('precision-combo', (combo: number) => {
      // Keep perfect stacks total in sync
      setPerfectStacks((prev) => {
        const next = prev + 1;
        statsRef.current.perfectStacks = next;
        // Shared key with Achievements
        try {
          localStorage.setItem('rubra_perfect_stacks_total', next.toString());
        } catch (e) {}
        return next;
      });

      // Update highest alignment combo
      if (combo > statsRef.current.highestCombo) {
        setHighestCombo(combo);
        statsRef.current.highestCombo = combo;
        try {
          localStorage.setItem('rubra_highest_combo', combo.toString());
        } catch (e) {}
      }
    });

    return () => {
      unsubStatus();
      unsubScore();
      unsubCombo();
    };
  }, []);

  // Handle stats reset with double-click safety confirmation
  const handleReset = () => {
    if (!resetConfirm) {
      setResetConfirm(true);
      rubraSynth.playClick();
      
      // Auto-revert confirmation after 3 seconds of inactivity
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        setResetConfirm(false);
      }, 3000);
    } else {
      // Confirmed reset!
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      setResetConfirm(false);

      // Reset values in React states
      setBestScore(0);
      setGamesPlayed(0);
      setPerfectStacks(0);
      setHighestCombo(0);
      setTotalPlayTime(0);
      setTotalScore(0);

      // Reset values in refs
      statsRef.current = {
        bestScore: 0,
        gamesPlayed: 0,
        perfectStacks: 0,
        highestCombo: 0,
        totalPlayTime: 0,
        totalScore: 0,
      };
      
      // Clear localStorage
      try {
        localStorage.setItem('rubra_best_score', '0');
        localStorage.setItem('rubra_games_played', '0');
        localStorage.setItem('rubra_perfect_stacks_total', '0');
        localStorage.setItem('rubra_highest_combo', '0');
        localStorage.setItem('rubra_total_play_time', '0');
        localStorage.setItem('rubra_total_score', '0');
      } catch (err) {
        console.warn('Stats: Failed to clear localStorage', err);
      }

      // Play success feedback sound
      try {
        rubraSynth.playGameOver(); // Descending sweep represents clearing / blank slate
      } catch (e) {}
    }
  };

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  // Format Play Time (decimal minutes, e.g. 1.2 MIN)
  const formattedPlayTime = (totalPlayTime / 60).toFixed(1) + ' MIN';

  // Calculate Average Score
  const averageScore = gamesPlayed > 0 ? (totalScore / gamesPlayed).toFixed(1) : '0.0';

  return (
    <>
      {/* 1. STATS TOGGLE BUTTON */}
      <button
        id="stats-panel-btn"
        onClick={() => {
          setIsPanelOpen(true);
          try {
            rubraSynth.playClick();
          } catch (e) {}
        }}
        className="font-mono text-[9px] tracking-[0.3em] uppercase py-1.5 px-3 border border-ash/80 rounded bg-char/40 text-dust hover:text-gold hover:border-gold transition-all duration-300 cursor-none flex items-center gap-2 relative group"
        title="View Player Statistics"
      >
        <BarChart3 size={11} className="text-gold group-hover:scale-110 transition-transform" />
        <span>STATS</span>
      </button>

      {/* 2. STATS MODAL PANEL */}
      <AnimatePresence>
        {isPanelOpen && (
          <>
            {/* Dark blur backdrop */}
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
              className="fixed inset-0 bg-void/80 backdrop-blur-md z-50 select-none cursor-none"
            />

            {/* Main Stats Modal Container */}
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
                  METRICS / HISTORIA
                </span>
                <h3 className="font-serif font-light text-bone text-2xl tracking-tight flex items-center gap-2">
                  <BarChart3 size={18} className="text-gold" /> Monument Statistics
                </h3>
                <p className="font-sans font-light text-dust text-xs">
                  A quantitative chronicle of your architectural accomplishments.
                </p>
              </div>

              {/* Grid of Stats Cards (Matches Rubra Bento Theme) */}
              <div className="grid grid-cols-2 gap-4 pt-5">
                {/* Best Score Card */}
                <div className="bg-void/40 border border-ash/30 rounded p-4 flex flex-col justify-between h-24 relative overflow-hidden group hover:border-gold/30 transition-colors duration-300">
                  <span className="font-mono text-[8px] tracking-[0.2em] text-dust uppercase">BEST SCORE</span>
                  <span className="font-serif text-3xl text-gold font-light tracking-tight">{bestScore}</span>
                  <Award size={14} className="absolute right-3 bottom-3 text-gold/10 group-hover:text-gold/20 transition-colors" />
                </div>

                {/* Games Played Card */}
                <div className="bg-void/40 border border-ash/30 rounded p-4 flex flex-col justify-between h-24 relative overflow-hidden group hover:border-ash/50 transition-colors duration-300">
                  <span className="font-mono text-[8px] tracking-[0.2em] text-dust uppercase">GAMES PLAYED</span>
                  <span className="font-serif text-3xl text-bone font-light tracking-tight">{gamesPlayed}</span>
                  <Activity size={14} className="absolute right-3 bottom-3 text-bone/10 group-hover:text-bone/20 transition-colors" />
                </div>

                {/* Perfect Stacks Card */}
                <div className="bg-void/40 border border-ash/30 rounded p-4 flex flex-col justify-between h-24 relative overflow-hidden group hover:border-glow/30 transition-colors duration-300">
                  <span className="font-mono text-[8px] tracking-[0.2em] text-dust uppercase">PERFECT STACKS</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif text-3xl text-glow font-light tracking-tight">{perfectStacks}</span>
                    <Flame size={12} className="text-glow animate-pulse" />
                  </div>
                  <Flame size={14} className="absolute right-3 bottom-3 text-glow/10 group-hover:text-glow/20 transition-colors" />
                </div>

                {/* Highest Combo Card */}
                <div className="bg-void/40 border border-ash/30 rounded p-4 flex flex-col justify-between h-24 relative overflow-hidden group hover:border-kiln/30 transition-colors duration-300">
                  <span className="font-mono text-[8px] tracking-[0.2em] text-dust uppercase">HIGHEST COMBO</span>
                  <span className="font-serif text-3xl text-kiln font-light tracking-tight">{highestCombo}x</span>
                  <Flame size={14} className="absolute right-3 bottom-3 text-kiln/10 group-hover:text-kiln/20 transition-colors" />
                </div>

                {/* Total Play Time Card */}
                <div className="bg-void/40 border border-ash/30 rounded p-4 flex flex-col justify-between h-24 relative overflow-hidden group hover:border-ash/50 transition-colors duration-300">
                  <span className="font-mono text-[8px] tracking-[0.2em] text-dust uppercase">PLAY TIME</span>
                  <span className="font-serif text-2xl text-bone font-light tracking-tight">{formattedPlayTime}</span>
                  <Clock size={14} className="absolute right-3 bottom-3 text-bone/10 group-hover:text-bone/20 transition-colors" />
                </div>

                {/* Average Score Card */}
                <div className="bg-void/40 border border-ash/30 rounded p-4 flex flex-col justify-between h-24 relative overflow-hidden group hover:border-ash/50 transition-colors duration-300">
                  <span className="font-mono text-[8px] tracking-[0.2em] text-dust uppercase">AVERAGE SCORE</span>
                  <span className="font-serif text-3xl text-bone font-light tracking-tight">{averageScore}</span>
                  <Award size={14} className="absolute right-3 bottom-3 text-bone/10 group-hover:text-bone/20 transition-colors" />
                </div>
              </div>

              {/* Action Buttons Section */}
              <div className="mt-6 pt-4 border-t border-ash/30 flex items-center justify-between">
                <span className="font-mono text-[8px] text-dust/50 uppercase tracking-[0.2em] hidden sm:inline">
                  CIVILIZATION TRACKER
                </span>
                
                <button
                  onClick={handleReset}
                  className={`font-mono text-[9px] tracking-[0.2em] uppercase py-2 px-4 border rounded transition-all duration-300 cursor-none flex items-center gap-1.5 ${
                    resetConfirm 
                      ? 'border-kiln bg-kiln/10 text-glow font-bold' 
                      : 'border-ash/50 bg-char/20 text-dust hover:text-bone hover:border-ash'
                  }`}
                >
                  <RotateCcw size={10} className={resetConfirm ? 'animate-spin' : ''} />
                  {resetConfirm ? 'CONFIRM RESET? (CLICK AGAIN)' : 'RESET STATISTICS'}
                </button>
              </div>

              {/* Bottom Footer Tip */}
              <div className="mt-5 text-center">
                <p className="font-mono text-[8px] text-dust/45 uppercase tracking-[0.2em]">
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
