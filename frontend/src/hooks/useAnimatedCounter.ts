/**
 * hooks/useAnimatedCounter.ts — Animated Number Counter Hook
 * 
 * Smoothly animates a number from 0 to its target value.
 * Used for stats like Trust Score, ratings, and percentages.
 */

import { useEffect, useState, useRef } from 'react';

export function useAnimatedCounter(
  target: number,
  duration: number = 2000,
  decimals: number = 0
): number {
  const [value, setValue] = useState(0);
  const startTime = useRef<number | null>(null);
  const animFrame = useRef<number>(0);

  useEffect(() => {
    startTime.current = null;

    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const elapsed = timestamp - startTime.current;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;

      setValue(Number(current.toFixed(decimals)));

      if (progress < 1) {
        animFrame.current = requestAnimationFrame(animate);
      }
    };

    animFrame.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animFrame.current);
  }, [target, duration, decimals]);

  return value;
}
