import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import { Activity, ArrowRight, Menu, X } from 'lucide-react';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

interface LandingNavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'our-story', label: 'Platform' },
  { id: 'core-features', label: 'Features' },
  { id: 'verification-workflow', label: 'How It Works' },
  { id: 'connected-healthcare', label: 'Explore Portals' }
];

export const LandingNavbar: React.FC<LandingNavbarProps> = ({ onNavigateSection }) => {
  const isReduced = useReducedMotionPreference();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FFFFFF]/90 backdrop-blur-xl border-b border-[#E2E8ED] shadow-[0_6px_24px_-16px_rgba(29,29,31,0.16)]'
          : 'bg-[#FFFFFF]/75 backdrop-blur-md border-b border-transparent'
      }`}
    >
      {/* Continuous top scroll progress indicator */}
      {!isReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: '0% 50%' }}
          className="absolute top-0 left-0 right-0 h-[2.5px] bg-[#287C73] z-50 pointer-events-none"
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('hero-experience')}
          className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73]/40 rounded-xl pr-1"
        >
          <div className="w-8 h-8 rounded-xl bg-[#287C73] group-hover:bg-[#1F655D] flex items-center justify-center text-white shadow-[0_8px_18px_-6px_rgba(40,124,115,0.42)] transition-colors shrink-0">
            <Activity className="w-4 h-4 stroke-[2.5]" />
          </div>
          <span className="text-[17px] font-extrabold text-[#1D1D1F] tracking-tight">
            AegisHealth
          </span>
        </button>

        {/* Primary Section Links */}
        <nav aria-label="Primary landing navigation" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="text-[13.5px] font-medium text-[#586169] hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:text-[#287C73]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Single Sign In Link + Primary Demo CTA + Mobile Toggle */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('auth-gateway')}
            className="hidden sm:inline-flex text-[13.5px] font-semibold text-[#586169] hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:text-[#287C73]"
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('enter-aegishealth')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-[13px] font-semibold shadow-[0_10px_24px_-8px_rgba(40,124,115,0.45)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73]/40 focus-visible:ring-offset-2"
          >
            <span>Explore Live Demo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-xl border border-[#E2E8ED] text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={isReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={isReduced ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={isReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden border-t border-[#E2E8ED] bg-[#FFFFFF]"
          >
            <div className="px-4 py-3 space-y-1">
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
              <button
                type="button"
                onClick={() => handleLinkClick('auth-gateway')}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-[#287C73] hover:bg-[#E7F2EE] transition-colors cursor-pointer sm:hidden"
              >
                Sign In
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
