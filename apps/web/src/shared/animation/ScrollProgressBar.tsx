import React from 'react';
import { motion } from 'framer-motion';
import { useScrollExperience } from './ScrollExperienceProvider';

export const ScrollProgressBar: React.FC = () => {
  const { smoothProgress, progressPercent, isScrolled, roleTheme } = useScrollExperience();

  return (
    <div className="sticky top-0 left-0 right-0 z-40 pointer-events-none">
      {/* Glow Blur Shadow under progress line */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-1 blur-[3px] opacity-75 origin-left"
        style={{
          scaleX: smoothProgress,
          background: roleTheme.progressGradient,
        }}
      />

      {/* Main Crisp Progress Bar */}
      <motion.div
        className="h-[3px] w-full origin-left relative shadow-sm"
        style={{
          scaleX: smoothProgress,
          background: roleTheme.progressGradient,
        }}
      >
        {/* Trailing Comet Sparkle at head */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white/80 rounded-full blur-[2px] shadow-[0_0_12px_#fff]" />
      </motion.div>

      {/* Real-time Telemetry Pill (Appears upon scrolling) */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{
          opacity: isScrolled ? 1 : 0,
          y: isScrolled ? 0 : -8,
        }}
        transition={{ duration: 0.2 }}
        className="absolute top-2 right-6 pointer-events-auto"
      >
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/90 backdrop-blur-md border border-slate-700/60 shadow-lg text-[10px] font-mono tracking-wider text-slate-300">
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: roleTheme.progressGradient.includes('#10b981') ? '#34d399' : '#818cf8' }}
          />
          <span className="font-semibold text-slate-100">{progressPercent}%</span>
          <span className="text-slate-400">DEPTH</span>
        </div>
      </motion.div>
    </div>
  );
};
