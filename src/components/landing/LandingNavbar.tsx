import React, { useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Activity, ArrowRight, Menu, X } from 'lucide-react';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

interface LandingNavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'our-story', label: 'Our Story' },
  { id: 'core-features', label: 'Features' },
  { id: 'connected-healthcare', label: 'Connected Healthcare' },
  { id: 'enter-aegishealth', label: 'Sign In' }
];

export const LandingNavbar: React.FC<LandingNavbarProps> = ({ onNavigateSection }) => {
  const isReduced = useReducedMotionPreference();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001
  });

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/86 backdrop-blur-xl border-b border-[#E2E8ED]">
      {/* Continuous top scroll progress indicator */}
      {!isReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: '0% 50%' }}
          className="absolute top-0 left-0 right-0 h-[2.5px] bg-[#287C73] z-50 pointer-events-none"
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('hero-experience')}
          className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-xl bg-[#287C73] group-hover:bg-[#1F655D] flex items-center justify-center text-white shadow-[0_6px_16px_-4px_rgba(40,124,115,0.34)] transition-colors shrink-0">
            <Activity className="w-4 h-4 stroke-[2.5]" />
          </div>
          <span className="text-base sm:text-lg font-extrabold text-[#1D1D1F] tracking-tight">
            AegisHealth
          </span>
        </button>

        {/* Zone 2: Minimal Section Links */}
        <nav aria-label="Primary landing navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="text-[13px] font-medium text-[#626B73] hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Direct Sign In CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('enter-aegishealth')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-xs sm:text-[13px] font-semibold shadow-[0_8px_20px_-6px_rgba(40,124,115,0.42)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-[#E2E8ED] text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8ED] bg-[#FFFFFF] px-4 py-3 space-y-1">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-[#1D1D1F] hover:bg-[#E7F2EE] hover:text-[#287C73] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
