/**
 * components/Landing/AuroraBackground.tsx — Animated Aurora Effect
 * 
 * Creates mesmerizing animated gradient blobs in the background.
 * Uses CSS keyframe animations for smooth, organic movement.
 */

export default function AuroraBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Primary aurora blob - blue */}
      <div
        className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full opacity-20 animate-aurora-1"
        style={{
          background: 'radial-gradient(circle, #3B82F6 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      {/* Secondary aurora blob - purple */}
      <div
        className="absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full opacity-15 animate-aurora-2"
        style={{
          background: 'radial-gradient(circle, #8B5CF6 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      {/* Tertiary aurora blob - emerald */}
      <div
        className="absolute -bottom-20 left-1/3 w-[450px] h-[450px] rounded-full opacity-10 animate-aurora-3"
        style={{
          background: 'radial-gradient(circle, #10B981 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      {/* Subtle mesh gradient overlay */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `
            radial-gradient(ellipse at 20% 50%, rgba(59,130,246,0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 80%, rgba(16,185,129,0.05) 0%, transparent 50%)
          `,
        }}
      />
    </div>
  );
}
