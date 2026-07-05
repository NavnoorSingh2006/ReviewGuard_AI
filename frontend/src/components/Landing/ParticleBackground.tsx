/**
 * components/Landing/ParticleBackground.tsx — Animated Particles
 * 
 * Creates a field of floating particles using GSAP for smooth animation.
 * Particles float upward with subtle horizontal drift for a cosmic feel.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function ParticleBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create particle elements
    const particles: HTMLDivElement[] = [];
    const particleCount = 40;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      const size = Math.random() * 3 + 1;

      particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: rgba(255, 255, 255, ${Math.random() * 0.3 + 0.05});
        pointer-events: none;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
      `;

      container.appendChild(particle);
      particles.push(particle);

      // Animate each particle with GSAP
      gsap.to(particle, {
        y: -(Math.random() * 300 + 100),
        x: (Math.random() - 0.5) * 100,
        opacity: 0,
        duration: Math.random() * 8 + 6,
        repeat: -1,
        delay: Math.random() * 5,
        ease: 'none',
        onRepeat: () => {
          // Reset position when animation loops
          gsap.set(particle, {
            x: 0,
            y: 0,
            opacity: Math.random() * 0.3 + 0.05,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          });
        },
      });
    }

    // Cleanup on unmount
    return () => {
      particles.forEach((p) => {
        gsap.killTweensOf(p);
        p.remove();
      });
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    />
  );
}
