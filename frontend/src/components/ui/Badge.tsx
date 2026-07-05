/**
 * components/ui/Badge.tsx — Status Badge Component
 * 
 * Color-coded badges for review classifications.
 * Green = Genuine, Yellow = Possibly Fake, Red = Suspicious
 */

interface BadgeProps {
  variant: 'genuine' | 'warning' | 'danger' | 'info' | 'neutral';
  children: React.ReactNode;
  size?: 'sm' | 'md';
}

const variantStyles = {
  genuine: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  warning: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  danger: 'bg-red-500/15 text-red-400 border-red-500/20',
  info: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  neutral: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
};

const sizeStyles = {
  sm: 'text-[11px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
};

export default function Badge({ variant, children, size = 'md' }: BadgeProps) {
  return (
    <span className={`
      inline-flex items-center gap-1 font-medium rounded-full border
      ${variantStyles[variant]}
      ${sizeStyles[size]}
    `}>
      {children}
    </span>
  );
}
