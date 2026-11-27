import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { useScrollExperience } from './ScrollExperienceProvider';

export const ParallaxAmbientBackdrop: React.FC = () => {
  const { scrollYProgress, roleTheme } = useScrollExperience();

  // Multi-tier parallax offsets
  const yOrb1 = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const yOrb2 = useTransform(scrollYProgress, [0, 1], [0, 240]);
  const yOrb3 = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const rotateGrid = useTransform(scrollYProgress, [0, 1], [0, 15]);
  const scaleMesh = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.08, 1]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top Left Fluid Ambient Light Orb */}
      <motion.div
        style={{
          y: yOrb1,
          scale: scaleMesh,
          background: `radial-gradient(circle at center, ${roleTheme.primaryGlow} 0%, transparent 70%)`,
        }}
        className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full blur-3xl opacity-80"
      />

      {/* Center Right Fluid Ambient Light Orb */}
      <motion.div
        style={{
          y: yOrb2,
          background: `radial-gradient(circle at center, ${roleTheme.secondaryGlow} 0%, transparent 65%)`,
        }}
        className="absolute top-1/3 -right-36 w-[550px] h-[550px] rounded-full blur-3xl opacity-70"
      />

      {/* Bottom Floating Counter-Orb */}
      <motion.div
        style={{
          y: yOrb3,
          background: `radial-gradient(circle at center, ${roleTheme.primaryGlow} 0%, transparent 70%)`,
        }}
        className="absolute bottom-10 left-1/4 w-[450px] h-[450px] rounded-full blur-3xl opacity-50"
      />

      {/* Role-Themed Geometric Background Grid */}
      <motion.div
        style={{ rotate: rotateGrid }}
        className="absolute inset-0 opacity-[0.035] bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px]"
      />
    </div>
  );
};
