import React from 'react';
import { motion } from 'framer-motion';
import { useScrollExperience } from './ScrollExperienceProvider';

interface StickyScrollHeaderProps {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export const StickyScrollHeader: React.FC<StickyScrollHeaderProps> = ({
  title,
  description,
  badge,
  actions,
  children,
}) => {
  const { isScrolled, roleTheme } = useScrollExperience();

  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`sticky top-0 z-30 transition-all duration-300 -mx-8 px-8 py-4 mb-6 ${
        isScrolled
          ? 'bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 shadow-xl'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            {badge || (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${roleTheme.badgeClass}`}
              >
                {roleTheme.domain} domain
              </span>
            )}
            <span className="text-xs text-slate-500 font-mono">/</span>
            <span className="text-xs text-slate-400 font-medium">{roleTheme.tagline}</span>
          </div>

          <h1
            className={`font-bold tracking-tight text-white transition-all duration-300 ${
              isScrolled ? 'text-xl' : 'text-2xl mt-1'
            }`}
          >
            {title}
          </h1>

          {!isScrolled && description && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-slate-400 text-sm mt-1 max-w-3xl"
            >
              {description}
            </motion.p>
          )}
        </div>

        {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
      </div>

      {children}
    </motion.div>
  );
};
