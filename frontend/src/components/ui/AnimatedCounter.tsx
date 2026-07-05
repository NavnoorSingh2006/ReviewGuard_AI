/**
 * components/ui/AnimatedCounter.tsx — Animated Number Display
 * 
 * Displays a number that animates from 0 to the target value.
 * Used for stats like Trust Score (72), ratings (4.2), percentages (85%).
 */

import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export default function AnimatedCounter({
  value,
  duration = 2000,
  decimals = 0,
  suffix = '',
  prefix = '',
  className = '',
}: AnimatedCounterProps) {
  const animated = useAnimatedCounter(value, duration, decimals);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}{animated}{suffix}
    </span>
  );
}
