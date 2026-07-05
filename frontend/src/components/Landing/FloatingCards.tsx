/**
 * components/Landing/FloatingCards.tsx — Floating Review Cards
 * 
 * Animated sample review cards that float around the hero section.
 * They respond to mouse movement for a parallax effect.
 */

import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Star, ShieldCheck, ShieldAlert } from 'lucide-react';

// Sample review cards shown on the landing page
const sampleCards = [
  {
    text: '"Absolutely love this product! The quality is outstanding."',
    rating: 5,
    genuine: true,
    name: 'Sarah M.',
  },
  {
    text: '"BEST EVER!!! BUY NOW!!! AMAZING!!!"',
    rating: 5,
    genuine: false,
    name: 'Bot_User42',
  },
  {
    text: '"Decent quality for the price. Battery could be better."',
    rating: 3,
    genuine: true,
    name: 'Michael R.',
  },
  {
    text: '"good good good good good good"',
    rating: 5,
    genuine: false,
    name: 'ReviewBot',
  },
];

export default function FloatingCards() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {sampleCards.map((card, i) => {
        // Position each card at different locations
        const positions = [
          { x: -680, y: -100, rotate: -6 },
          { x: 380, y: -120, rotate: 4 },
          { x: -620, y: 200, rotate: 3 },
          { x: 400, y: 180, rotate: -4 },
        ];
        const pos = positions[i];
        const parallaxStrength = (i + 1) * 8;

        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 + i * 0.15, duration: 0.6 }}
            className="absolute left-1/2 top-1/2 hidden lg:block"
            style={{
              x: pos.x + mousePos.x * parallaxStrength,
              y: pos.y + mousePos.y * parallaxStrength,
              rotate: pos.rotate,
            }}
          >
            <div className={`
              w-64 rounded-xl p-4 border backdrop-blur-lg
              ${card.genuine
                ? 'bg-emerald-500/[0.06] border-emerald-500/20'
                : 'bg-red-500/[0.06] border-red-500/20'
              }
            `}>
              {/* Stars */}
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: card.rating }).map((_, j) => (
                  <Star key={j} size={12} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              {/* Review text */}
              <p className="text-[13px] text-slate-300 leading-relaxed mb-3 italic">
                {card.text}
              </p>
              {/* Footer */}
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500">{card.name}</span>
                {card.genuine ? (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                    <ShieldCheck size={12} /> Genuine
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] text-red-400">
                    <ShieldAlert size={12} /> Suspicious
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
