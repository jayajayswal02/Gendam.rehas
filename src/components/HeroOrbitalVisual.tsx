"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface HeroOrbitalVisualProps {
  alt: string;
}

export function HeroOrbitalVisual({ alt }: HeroOrbitalVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 100, damping: 20, mass: 0.7 });
  const springY = useSpring(mouseY, { stiffness: 100, damping: 20, mass: 0.7 });

  const rotateY = useTransform(springX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [8, -8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[460px] aspect-square flex items-center justify-center select-none"
      style={{ perspective: 1100 }}
    >
      {/* Subtle soft ambient glow matching the royal purple & gold palette */}
      <div
        className="absolute inset-8 rounded-full blur-3xl opacity-45 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(216,184,120,0.28) 0%, rgba(86,0,103,0.48) 55%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      {/* Clean circular 3D emblem with gentle float and subtle cursor tilt */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative w-full h-full p-2 rounded-full border border-[var(--secondary)]/35 bg-[var(--primary-dark)]/50 shadow-[var(--shadow-lg)]"
      >
        <img
          src="/images/gendam-hero-simple-3d.jpg"
          alt={alt}
          className="w-full h-full rounded-full object-cover block"
          draggable={false}
        />
      </motion.div>
    </div>
  );
}
