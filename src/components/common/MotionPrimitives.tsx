import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useAccessibility } from '../../context/AccessibilityContext';

export function useReducedMotionPreference(): boolean {
  const { reducedMotion } = useAccessibility();
  const [osPrefersReduced, setOsPrefersReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setOsPrefersReduced(mq.matches);
    const listener = (e: MediaQueryListEvent) => setOsPrefersReduced(e.matches);
    mq.addEventListener?.('change', listener);
    return () => mq.removeEventListener?.('change', listener);
  }, []);

  return reducedMotion || osPrefersReduced;
}

interface AnimatedCounterProps {
  value: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  formatLocale?: boolean;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  durationMs = 750,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
  formatLocale = true
}) => {
  const isReduced = useReducedMotionPreference();
  const [displayValue, setDisplayValue] = useState<number>(isReduced ? value : 0);
  const prevValueRef = useRef<number>(isReduced ? value : 0);

  useEffect(() => {
    if (isReduced) {
      setDisplayValue(value);
      prevValueRef.current = value;
      return;
    }

    const startValue = prevValueRef.current;
    const delta = value - startValue;
    if (delta === 0) {
      setDisplayValue(value);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + delta * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
        prevValueRef.current = value;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs, isReduced]);

  const rounded = decimals > 0
    ? displayValue.toFixed(decimals)
    : Math.round(displayValue);

  const formatted = formatLocale && decimals === 0
    ? Number(rounded).toLocaleString('en-IN')
    : rounded;

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}{formatted}{suffix}
    </span>
  );
};

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  enableTilt?: boolean;
  tiltStrength?: number;
  variant?: 'light' | 'dark';
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor,
  enableTilt = true,
  tiltStrength = 5,
  variant = 'light',
  onClick,
  ...rest
}) => {
  const isReduced = useReducedMotionPreference();
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotPos, setSpotPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false
  });

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const smoothX = useSpring(normX, springConfig);
  const smoothY = useSpring(normY, springConfig);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-tiltStrength, tiltStrength]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [tiltStrength, -tiltStrength]);

  const resolvedSpotColor =
    spotlightColor ||
    (variant === 'dark'
      ? 'rgba(40, 124, 115, 0.09)'
      : 'rgba(40, 124, 115, 0.08)');

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setSpotPos({ x, y, active: true });
    if (enableTilt) {
      normX.set(x / rect.width - 0.5);
      normY.set(y / rect.height - 0.5);
    }
  };

  const handleMouseLeave = () => {
    setSpotPos((prev) => ({ ...prev, active: false }));
    normX.set(0);
    normY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={
        !isReduced && enableTilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: 'preserve-3d'
            }
          : undefined
      }
      whileHover={isReduced ? undefined : { y: -2 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`relative overflow-hidden ${className}`}
      {...(rest as any)}
    >
      {!isReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px transition-opacity duration-300 z-0"
          style={{
            opacity: spotPos.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${spotPos.x}px ${spotPos.y}px, ${resolvedSpotColor}, transparent 65%)`
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
};

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.22,
  disabled,
  ...props
}) => {
  const isReduced = useReducedMotionPreference();
  const btnRef = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 20 });
  const springY = useSpring(y, { stiffness: 320, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isReduced || disabled || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={btnRef}
      style={isReduced ? undefined : { x: springX, y: springY }}
      whileTap={isReduced || disabled ? undefined : { scale: 0.97 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      disabled={disabled}
      className={className}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};

interface AnimatedEcgLineProps {
  className?: string;
  strokeColor?: string;
  glow?: boolean;
}

export const AnimatedEcgLine: React.FC<AnimatedEcgLineProps> = ({
  className = 'w-full h-10',
  strokeColor = '#287C73',
  glow = true
}) => {
  return (
    <svg
      viewBox="0 0 620 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0 36 H110 L125 36 L133 26 L142 36 L160 36 L168 42 L179 8 L191 56 L201 30 L212 36 H320 L335 36 L343 26 L352 36 L370 36 L378 42 L389 8 L401 56 L411 30 L422 36 H530 L545 36 L553 26 L562 36 H620"
        stroke={strokeColor}
        strokeOpacity="0.2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M0 36 H110 L125 36 L133 26 L142 36 L160 36 L168 42 L179 8 L191 56 L201 30 L212 36 H320 L335 36 L343 26 L352 36 L370 36 L378 42 L389 8 L401 56 L411 30 L422 36 H530 L545 36 L553 26 L562 36 H620"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-ecg-trace"
        style={glow ? { filter: `drop-shadow(0 0 4px rgba(40, 124, 115, 0.35))` } : undefined}
      />
    </svg>
  );
};

interface PageTransitionWrapperProps {
  children: React.ReactNode;
  routeKey: string;
  className?: string;
}

export const PageTransitionWrapper: React.FC<PageTransitionWrapperProps> = ({
  children,
  routeKey,
  className = ''
}) => {
  const isReduced = useReducedMotionPreference();

  if (isReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
