import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HeartPulse,
  Lock,
  MessageSquare,
  Pill,
  ShieldCheck,
  Stethoscope
} from 'lucide-react';
import { SpotlightCard, useReducedMotionPreference } from '../common/MotionPrimitives';

interface FeatureItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  tone: 'green' | 'white' | 'mint' | 'sage';
  wide?: boolean;
  icon: React.ElementType;
  preview: React.ReactNode;
}

const FEATURES: FeatureItem[] = [
  {
    id: 'patient-centered',
    tag: 'Patient Experience',
    title: 'Patient-Centered Care',
    description:
      'Post-discharge recovery tracking, daily vital sign checkpoints, and an interactive 3D anatomy map keeping patients informed at every step.',
    tone: 'green',
    wide: true,
    icon: HeartPulse,
    preview: (
      <div className="mt-5 grid grid-cols-3 gap-2.5 text-left">
        <div className="rounded-xl bg-white/15 border border-white/20 p-3">
          <span className="text-[10px] uppercase tracking-wider text-white/80 block">Recovery Stage</span>
          <span className="text-sm font-bold text-white mt-0.5 block">Post-Op Day 4</span>
        </div>
        <div className="rounded-xl bg-white/15 border border-white/20 p-3">
          <span className="text-[10px] uppercase tracking-wider text-white/80 block">3D Anatomy</span>
          <span className="text-sm font-bold text-white mt-0.5 block">Heart · Lungs · Liver</span>
        </div>
        <div className="rounded-xl bg-white/15 border border-white/20 p-3">
          <span className="text-[10px] uppercase tracking-wider text-white/80 block">Adherence</span>
          <span className="text-sm font-bold text-white mt-0.5 block tabular-nums">92% On Track</span>
        </div>
      </div>
    )
  },
  {
    id: 'medication-management',
    tag: 'Medication-First',
    title: 'Medication & Stock Tracking',
    description:
      'Automated Morning, Afternoon, Evening, and Bedtime schedules with self-logged doses, physical pill inventory countdowns, and refill warnings.',
    tone: 'white',
    icon: Pill,
    preview: (
      <div className="mt-5 p-3.5 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#1D1D1F]">Daily Schedule Sync</span>
          <span className="font-mono text-[#287C73] font-semibold tabular-nums">14 days stock</span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#FFFFFF] border border-[#E2E8ED] overflow-hidden">
          <div className="h-full w-4/5 rounded-full bg-[#287C73]" />
        </div>
      </div>
    )
  },
  {
    id: 'care-verification',
    tag: 'Safety Loop',
    title: '4-Hour Care Verification',
    description:
      'Staff-recorded bedside or home care entries open a structured 4-hour verification window where patients explicitly confirm or flag discrepancies.',
    tone: 'mint',
    icon: ClipboardCheck,
    preview: (
      <div className="mt-5 p-3.5 rounded-xl bg-[#FFFFFF] border border-[#D5E8DF] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#287C73] shrink-0" />
          <span className="text-xs font-semibold text-[#1D1D1F]">Patient Verification Window</span>
        </div>
        <span className="text-[11px] font-mono font-bold text-[#287C73] tabular-nums">03h 42m left</span>
      </div>
    )
  },
  {
    id: 'role-isolation',
    tag: 'Access Security',
    title: 'Strict Role-Based Access',
    description:
      'Dedicated workspaces and permission scopes isolate Patient, Doctor, Nurse, and Hospital Administrator workflows with clinician credential gating.',
    tone: 'white',
    icon: Lock,
    preview: (
      <div className="mt-5 grid grid-cols-2 gap-2 text-[11px] font-semibold">
        {['Patient View', 'Attending MD', 'Ward RN', 'Hospital Admin'].map((role) => (
          <div
            key={role}
            className="px-2.5 py-2 rounded-lg bg-[#F5F5F7] border border-[#E2E8ED] text-[#1D1D1F] flex items-center justify-between"
          >
            <span>{role}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#287C73]" />
          </div>
        ))}
      </div>
    )
  },
  {
    id: 'connected-workflows',
    tag: 'Real-Time Sync',
    title: 'In-Chat Digital Prescriptions',
    description:
      'Two-way Patient–Doctor follow-up conversations include a structured digital prescription composer that syncs prescribed medicines straight into patient care.',
    tone: 'sage',
    wide: true,
    icon: MessageSquare,
    preview: (
      <div className="mt-5 p-3.5 rounded-xl bg-[#FFFFFF]/90 border border-[#D5E8DF] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Stethoscope className="w-4 h-4 text-[#287C73]" />
          <span className="text-xs font-semibold text-[#1D1D1F]">
            Follow-Up Thread → Structured Rx → Patient Medicines
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#287C73]">Synced Live</span>
      </div>
    )
  },
  {
    id: 'clinical-audits',
    tag: 'Compliance',
    title: 'Clinical Audit Capabilities',
    description:
      'Every record view, prescription change, and administrative review writes to immutable Data Access History and Medical Record Change Logs.',
    tone: 'green',
    icon: ShieldCheck,
    preview: (
      <div className="mt-5 p-3.5 rounded-xl bg-white/15 border border-white/20 flex items-center justify-between text-xs text-white">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-white/90" />
          <span className="font-medium">Access & Change Trail</span>
        </div>
        <span className="font-mono text-[11px] text-white/90">Tamper-Evident</span>
      </div>
    )
  }
];

function getToneClasses(tone: FeatureItem['tone']) {
  switch (tone) {
    case 'green':
      return {
        card: 'bg-[#287C73] border-[#287C73] text-white shadow-[0_24px_48px_-16px_rgba(40,124,115,0.42)]',
        tag: 'text-white/80',
        title: 'text-white',
        desc: 'text-white/88',
        iconBox: 'bg-white/15 border border-white/25 text-white',
        spotlight: 'rgba(255, 255, 255, 0.14)'
      };
    case 'mint':
      return {
        card: 'bg-[#E7F2EE] border-[#D5E8DF] text-[#1D1D1F] shadow-[0_18px_36px_-18px_rgba(29,29,31,0.1)]',
        tag: 'text-[#287C73]',
        title: 'text-[#1D1D1F]',
        desc: 'text-[#626B73]',
        iconBox: 'bg-[#FFFFFF] border border-[#D5E8DF] text-[#287C73]',
        spotlight: 'rgba(40, 124, 115, 0.08)'
      };
    case 'sage':
      return {
        card: 'bg-[#D5E8DF] border-[#BBD8CB] text-[#1D1D1F] shadow-[0_18px_36px_-18px_rgba(29,29,31,0.1)]',
        tag: 'text-[#1F655D]',
        title: 'text-[#1D1D1F]',
        desc: 'text-[#394248]',
        iconBox: 'bg-[#FFFFFF] border border-[#BBD8CB] text-[#287C73]',
        spotlight: 'rgba(40, 124, 115, 0.09)'
      };
    case 'white':
    default:
      return {
        card: 'bg-[#FFFFFF] border-[#E2E8ED] text-[#1D1D1F] shadow-[0_18px_40px_-18px_rgba(29,29,31,0.08)]',
        tag: 'text-[#287C73]',
        title: 'text-[#1D1D1F]',
        desc: 'text-[#626B73]',
        iconBox: 'bg-[#E7F2EE] border border-[#D5E8DF] text-[#287C73]',
        spotlight: 'rgba(40, 124, 115, 0.08)'
      };
  }
}

export const CoreFeaturesSection: React.FC = () => {
  const isReduced = useReducedMotionPreference();
  const trackRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001
  });

  // Translate desktop horizontal Bento showcase smoothly from vertical scroll
  const horizontalX = useTransform(smoothProgress, [0.04, 0.94], ['0%', '-52%']);
  const progressBarWidth = useTransform(smoothProgress, [0, 1], ['10%', '100%']);

  const renderCard = (item: FeatureItem, idx: number, desktopCard: boolean) => {
    const Icon = item.icon;
    const tone = getToneClasses(item.tone);

    return (
      <motion.div
        key={item.id}
        initial={isReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
        whileHover={isReduced ? undefined : { scale: 1.015 }}
        className={
          desktopCard
            ? item.wide
              ? 'w-[460px] lg:w-[520px] shrink-0'
              : 'w-[340px] lg:w-[370px] shrink-0'
            : item.wide
            ? 'md:col-span-2'
            : ''
        }
      >
        <SpotlightCard
          enableTilt={!isReduced}
          tiltStrength={3.5}
          spotlightColor={tone.spotlight}
          className={`h-full rounded-3xl p-6 sm:p-7 border flex flex-col justify-between transition-shadow ${tone.card}`}
        >
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tone.iconBox}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${tone.tag}`}>
                {item.tag}
              </span>
            </div>

            <h3 className={`text-xl sm:text-2xl font-bold tracking-tight ${tone.title}`}>
              {item.title}
            </h3>
            <p className={`text-sm leading-relaxed mt-2.5 ${tone.desc}`}>
              {item.description}
            </p>
          </div>

          {item.preview}
        </SpotlightCard>
      </motion.div>
    );
  };

  return (
    <section
      id="core-features"
      ref={trackRef}
      className={`relative bg-[#F5F5F7] border-t border-[#E2E8ED] ${
        isReduced ? 'py-20' : 'md:min-h-[250vh] py-16 md:py-0'
      }`}
    >
      {/* Desktop Sticky Horizontal Bento Showcase */}
      {!isReduced && (
        <div className="hidden md:flex sticky top-16 h-[calc(100vh-4rem)] flex-col justify-center overflow-hidden">
          <div className="max-w-7xl w-full mx-auto px-6 lg:px-8 mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#287C73] mb-2">
                Core Features · Clinical Architecture
              </p>
              <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1D1D1F] [text-wrap:balance]">
                Engineered for every clinical safeguard.
              </h2>
            </div>

            <div className="w-60 space-y-2 shrink-0">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#626B73]">
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#287C73]" />
                  <span>Scroll to pan features</span>
                </span>
                <span className="font-mono text-[#287C73]">06</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#FFFFFF] border border-[#E2E8ED] overflow-hidden">
                <motion.div
                  style={{ width: progressBarWidth }}
                  className="h-full rounded-full bg-[#287C73]"
                />
              </div>
            </div>
          </div>

          <div className="pl-6 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <motion.div
              style={{ x: horizontalX }}
              className="flex items-stretch gap-5 pr-24 w-max"
            >
              {FEATURES.map((item, idx) => renderCard(item, idx, true))}
            </motion.div>
          </div>
        </div>
      )}

      {/* Mobile & Reduced-Motion Asymmetric Bento Grid (no scroll trap or horizontal overflow) */}
      <div className={`${isReduced ? 'block' : 'md:hidden'} max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`}>
        <div className="mb-8 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#287C73]">
            Core Features · Clinical Architecture
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1D1D1F]">
            Engineered for every clinical safeguard.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((item, idx) => renderCard(item, idx, false))}
        </div>
      </div>
    </section>
  );
};
