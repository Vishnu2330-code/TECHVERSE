import React from 'react';
import { motion, Variants } from 'framer-motion';

export type ScrollRevealVariant =
  | 'fade-up'
  | 'fade-down'
  | 'scale-up'
  | 'slide-left'
  | 'slide-right'
  | '3d-tilt';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: ScrollRevealVariant;
  index?: number;
  delay?: number;
  duration?: number;
  className?: string;
  hoverEffect?: boolean;
  id?: string;
}

const variantsMap: Record<ScrollRevealVariant, Variants> = {
  'fade-up': {
    hidden: { opacity: 0, y: 32, filter: 'blur(4px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
  },
  'fade-down': {
    hidden: { opacity: 0, y: -28, filter: 'blur(4px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
  },
  'scale-up': {
    hidden: { opacity: 0, scale: 0.92, filter: 'blur(4px)' },
    visible: { opacity: 1, scale: 1, filter: 'blur(0px)' },
  },
  'slide-left': {
    hidden: { opacity: 0, x: -36, filter: 'blur(4px)' },
    visible: { opacity: 1, x: 0, filter: 'blur(0px)' },
  },
  'slide-right': {
    hidden: { opacity: 0, x: 36, filter: 'blur(4px)' },
    visible: { opacity: 1, x: 0, filter: 'blur(0px)' },
  },
  '3d-tilt': {
    hidden: { opacity: 0, y: 24, rotateX: 12, filter: 'blur(4px)' },
    visible: { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' },
  },
};

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fade-up',
  index = 0,
  delay,
  duration = 0.5,
  className = '',
  hoverEffect = false,
  id,
}) => {
  const calculatedDelay = delay !== undefined ? delay : Math.min(index * 0.07, 0.45);

  return (
    <motion.div
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-20px' }}
      variants={variantsMap[variant]}
      transition={{
        duration,
        delay: calculatedDelay,
        ease: [0.21, 0.47, 0.32, 0.98], // Custom smooth ease-out curve
      }}
      whileHover={
        hoverEffect
          ? {
              y: -4,
              scale: 1.01,
              transition: { duration: 0.2, ease: 'easeOut' },
            }
          : undefined
      }
      className={`${className} will-change-transform`}
    >
      {children}
    </motion.div>
  );
};
