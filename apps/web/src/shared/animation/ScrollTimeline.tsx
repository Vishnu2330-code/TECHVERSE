import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Circle } from 'lucide-react';
import { useScrollExperience } from './ScrollExperienceProvider';

export interface TimelineStep {
  id: string;
  title: string;
  subtitle?: string;
  status: 'completed' | 'in_progress' | 'pending';
  date?: string;
  badge?: string;
  content?: React.ReactNode;
}

interface ScrollTimelineProps {
  steps: TimelineStep[];
  className?: string;
}

export const ScrollTimeline: React.FC<ScrollTimelineProps> = ({ steps, className = '' }) => {
  const { roleTheme } = useScrollExperience();

  return (
    <div className={`relative pl-6 space-y-8 ${className}`}>
      {/* Background Vertical Connecting Line */}
      <div className="absolute left-[11px] top-3 bottom-3 w-[2px] bg-slate-800" />

      {/* Animated Glowing Connecting Line */}
      <motion.div
        initial={{ height: 0 }}
        whileInView={{ height: '100%' }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="absolute left-[11px] top-3 bottom-3 w-[2px] origin-top"
        style={{
          background: roleTheme.progressGradient,
          boxShadow: `0 0 10px ${roleTheme.primaryGlow}`,
        }}
      />

      {steps.map((step, index) => {
        const isCompleted = step.status === 'completed';
        const isInProgress = step.status === 'in_progress';

        return (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.45, delay: index * 0.1 }}
            className="relative flex items-start gap-4 group"
          >
            {/* Step Icon Node */}
            <div className="absolute -left-6 mt-1 flex items-center justify-center">
              {isCompleted ? (
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              ) : isInProgress ? (
                <div className="w-6 h-6 rounded-full bg-indigo-500/20 border-2 border-indigo-400 flex items-center justify-center text-indigo-300 animate-pulse shadow-[0_0_14px_rgba(99,102,241,0.5)]">
                  <Clock className="w-3.5 h-3.5" />
                </div>
              ) : (
                <div className="w-6 h-6 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center text-slate-500">
                  <Circle className="w-2.5 h-2.5 fill-current" />
                </div>
              )}
            </div>

            {/* Step Content Card */}
            <div className="flex-1 bg-slate-900/80 border border-slate-800 rounded-xl p-4 transition-all duration-300 group-hover:border-slate-700 group-hover:shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                <span className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                  {step.title}
                  {step.badge && (
                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {step.badge}
                    </span>
                  )}
                </span>
                {step.date && <span className="text-xs text-slate-400 font-mono">{step.date}</span>}
              </div>

              {step.subtitle && <p className="text-xs text-slate-400">{step.subtitle}</p>}
              {step.content && <div className="mt-3">{step.content}</div>}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
