import React, { createContext, useContext, useRef, useState, useEffect, useCallback } from 'react';
import { useScroll, useSpring, MotionValue } from 'framer-motion';
import { getRoleTheme, RoleTheme } from './role-themes';

interface ScrollContextValue {
  containerRef: React.RefObject<HTMLDivElement>;
  scrollYProgress: MotionValue<number>;
  smoothProgress: MotionValue<number>;
  progressPercent: number;
  isScrolled: boolean;
  scrollDirection: 'up' | 'down';
  roleTheme: RoleTheme;
  scrollToTop: () => void;
  scrollToId: (id: string) => void;
}

const ScrollContext = createContext<ScrollContextValue | null>(null);

export const ScrollExperienceProvider: React.FC<{
  role?: string;
  children: React.ReactNode;
}> = ({ role, children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const roleTheme = getRoleTheme(role);

  const { scrollYProgress, scrollY } = useScroll({
    container: containerRef,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  const [progressPercent, setProgressPercent] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('up');
  const lastScrollY = useRef(0);

  useEffect(() => {
    const unsubProgress = scrollYProgress.on('change', (latest) => {
      setProgressPercent(Math.round(latest * 100));
    });

    const unsubScrollY = scrollY.on('change', (latest) => {
      setIsScrolled(latest > 20);
      if (Math.abs(latest - lastScrollY.current) > 4) {
        setScrollDirection(latest > lastScrollY.current ? 'down' : 'up');
        lastScrollY.current = latest;
      }
    });

    return () => {
      unsubProgress();
      unsubScrollY();
    };
  }, [scrollYProgress, scrollY]);

  const scrollToTop = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  }, []);

  const scrollToId = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <ScrollContext.Provider
      value={{
        containerRef,
        scrollYProgress,
        smoothProgress,
        progressPercent,
        isScrolled,
        scrollDirection,
        roleTheme,
        scrollToTop,
        scrollToId,
      }}
    >
      {children}
    </ScrollContext.Provider>
  );
};

export function useScrollExperience() {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScrollExperience must be used within ScrollExperienceProvider');
  }
  return context;
}
