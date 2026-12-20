import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, ChevronRight } from 'lucide-react';
import { HolographicBioCanvas } from '../auth/HolographicBioCanvas';
import {
  AnimatedEcgLine,
  MagneticButton,
  useReducedMotionPreference
} from '../common/MotionPrimitives';

interface HeroSectionProps {
  onExplore: () => void;
  onDirectSignIn: () => void;
  cursorPx: { x: number; y: number };
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExplore,
  onDirectSignIn,
  cursorPx
}) => {
  const isReduced = useReducedMotionPreference();
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });

  // Scroll-driven editorial choreography as user scrolls from Hero into Section 02
  const textOpacity = useTransform(scrollYProgress, [0, 0.45, 0.78], [1, 0.92, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.78], [0, -56]);
  const canvasOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, 0.96, 0.2]);
  const indicatorOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);

  return (
    <section
      id="hero-experience"
      ref={heroRef}
      className={`relative bg-[#FFFFFF] ${isReduced ? 'min-h-[calc(100vh-4rem)]' : 'min-h-[145vh]'}`}
    >
      {/* Sticky full-viewport stage */}
      <div className="sticky top-16 min-h-[calc(100vh-4rem)] flex items-center overflow-hidden">
        {/* Soft white + mint ambient gradient lighting */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 74% 46%, rgba(231, 242, 238, 0.95) 0%, rgba(213, 232, 223, 0.45) 32%, transparent 62%), radial-gradient(circle at 12% 82%, rgba(245, 245, 247, 0.95) 0%, transparent 50%), #FFFFFF'
          }}
        />

        {/* Subtle geometric architectural grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.28] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(226, 232, 237, 0.85) 1px, transparent 1px), linear-gradient(to bottom, rgba(226, 232, 237, 0.85) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage: 'radial-gradient(ellipse at 65% 45%, black 25%, transparent 78%)'
          }}
        />

        {/* Cursor ambient glow */}
        {!isReduced && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(560px circle at ${cursorPx.x}px ${cursorPx.y}px, rgba(40, 124, 115, 0.065), transparent 60%)`
            }}
          />
        )}

        {/* Interactive 3D Anatomical Heart & DNA Helix Layer (unobstructed right/center stage) */}
        <motion.div
          style={isReduced ? undefined : { opacity: canvasOpacity }}
          className="absolute inset-0 z-10 pointer-events-none"
        >
          <HolographicBioCanvas
            reducedMotion={isReduced}
            scrollProgress={scrollYProgress}
          />
        </motion.div>

        {/* Left soft readability vignette on small viewports so text stays crystal sharp */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-full lg:w-[56%] bg-gradient-to-r from-[#FFFFFF]/92 via-[#FFFFFF]/72 to-transparent z-10 pointer-events-none"
        />

        {/* Editorial Hero Foreground */}
        <motion.div
          style={isReduced ? undefined : { opacity: textOpacity, y: textY }}
          className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
        >
          <div className="max-w-xl space-y-7">
            {/* Typographic Kicker */}
            <motion.p
              initial={isReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[#287C73]"
            >
              AegisHealth · Connected Clinical Platform
            </motion.p>

            {/* Primary Editorial Headline */}
            <h1 className="text-[2.75rem] sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-[-0.03em] text-[#1D1D1F] leading-[1.04] [text-wrap:balance]">
              <motion.span
                initial={isReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                Your Health.
              </motion.span>
              <motion.span
                initial={isReduced ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="block text-[#287C73]"
              >
                Connected. Protected.
              </motion.span>
            </h1>

            {/* Subtle Live ECG Waveform */}
            <motion.div
              initial={isReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="max-w-sm"
            >
              <AnimatedEcgLine className="w-full h-8" strokeColor="#287C73" glow={false} />
            </motion.div>

            {/* Grounded Supporting Description */}
            <motion.p
              initial={isReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-[#626B73] leading-relaxed max-w-lg"
            >
              Uniting patients, attending physicians, ward nurses, and hospital administrators in one synchronized clinical record — from digital prescriptions and 4-hour care confirmations to verifiable access audits.
            </motion.p>

            {/* Action Controls */}
            <motion.div
              initial={isReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <MagneticButton
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-bold shadow-[0_14px_30px_-8px_rgba(40,124,115,0.45)] transition-all cursor-pointer"
              >
                <span>Explore AegisHealth</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <button
                type="button"
                onClick={onDirectSignIn}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FFFFFF] hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#287C73]/40 text-[#1D1D1F] hover:text-[#287C73] text-sm font-semibold transition-all cursor-pointer"
              >
                <span>Sign In</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* Animated Scroll-Down Indicator */}
        <motion.button
          type="button"
          onClick={onExplore}
          style={isReduced ? undefined : { opacity: indicatorOpacity }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-xs font-medium text-[#626B73] hover:text-[#287C73] transition-colors cursor-pointer"
        >
          <span>Scroll to explore</span>
          <motion.div
            animate={isReduced ? undefined : { y: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-7 h-7 rounded-full border border-[#E2E8ED] bg-[#FFFFFF]/90 flex items-center justify-center shadow-xs"
          >
            <ArrowDown className="w-3.5 h-3.5 text-[#287C73]" />
          </motion.div>
        </motion.button>
      </div>
    </section>
  );
};
