/**
 * components/Layout/Navbar.tsx — Navigation Bar
 * 
 * A sleek glass navbar with the app logo and optional back button.
 */

import { motion } from 'framer-motion';
import { Shield, ArrowLeft } from 'lucide-react';

interface NavbarProps {
  showBack?: boolean;
  onBack?: () => void;
}

export default function Navbar({ showBack, onBack }: NavbarProps) {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-0 left-0 right-0 z-30
        bg-[#050816]/70 backdrop-blur-xl border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo */}
          <div className="flex items-center gap-3">
            {showBack && (
              <button
                onClick={onBack}
                className="mr-2 w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center
                  text-slate-400 hover:text-white hover:bg-white/[0.1] transition-colors"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <Shield size={16} className="text-white" />
            </div>
            <span className="text-white font-semibold text-lg tracking-tight">
              Review<span className="text-blue-400">Guard</span>
            </span>
          </div>

          {/* Right: Links */}
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-600 hidden sm:block">
              Smart Fake Review Detection
            </span>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
