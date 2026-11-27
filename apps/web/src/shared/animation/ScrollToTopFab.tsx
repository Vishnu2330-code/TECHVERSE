import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp } from 'lucide-react';
import { useScrollExperience } from './ScrollExperienceProvider';

export const ScrollToTopFab: React.FC = () => {
  const { isScrolled, progressPercent, scrollToTop, roleTheme } = useScrollExperience();

  // SVG circular progress calculation
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <AnimatePresence>
      {isScrolled && (
        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed bottom-8 right-8 z-50 flex items-center gap-3"
        >
          <motion.button
            onClick={scrollToTop}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.92 }}
            title="Scroll back to top"
            className="relative w-12 h-12 rounded-full bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 shadow-2xl flex items-center justify-center text-slate-200 hover:text-white transition group focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            {/* Circular Progress Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-0.5">
              <circle
                cx="24"
                cy="24"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="2.5"
                fill="none"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                stroke="currentColor"
                className={roleTheme.accentTextClass}
                strokeWidth="2.5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
                style={{ transition: 'stroke-dashoffset 0.15s ease' }}
              />
            </svg>

            {/* Inner Arrow Icon */}
            <ChevronUp className="w-5 h-5 relative z-10 transition-transform group-hover:-translate-y-0.5" />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
