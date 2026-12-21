import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Building2,
  ClipboardCheck,
  FileHeart,
  HeartPulse,
  Pill,
  ShieldCheck,
  Stethoscope,
  UserRound
} from 'lucide-react';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

export type LandingRoleKey = 'patient' | 'doctor' | 'nurse' | 'admin';

interface HeroSectionProps {
  onExploreDemo: () => void;
  onDiscoverPlatform: () => void;
  onQuickRoleLogin: (role: LandingRoleKey) => void;
}

interface EcosystemNode {
  role: LandingRoleKey;
  label: string;
  shortTitle: string;
  summary: string;
  signalLabel: string;
  signalMeta: string;
  cx: number;
  cy: number;
  positionClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    role: 'patient',
    label: 'Patient',
    shortTitle: 'Elena Garza · Patient Portal',
    summary: 'Reviews medications, tracks recovery, and confirms bedside care within the 4-hour window.',
    signalLabel: 'Care Verification Request',
    signalMeta: 'Awaiting confirmation · Fictional record',
    cx: 120,
    cy: 112,
    positionClass: 'top-[4%] left-[2%]',
    icon: UserRound
  },
  {
    role: 'doctor',
    label: 'Doctor',
    shortTitle: 'Dr. Marcus Chen · Physician Portal',
    summary: 'Updates treatment plans, writes prescriptions, and reviews escalated care disputes.',
    signalLabel: 'Prescription Synchronized',
    signalMeta: 'Dose schedule updated · Shared record',
    cx: 380,
    cy: 112,
    positionClass: 'top-[4%] right-[2%]',
    icon: Stethoscope
  },
  {
    role: 'nurse',
    label: 'Nurse',
    shortTitle: 'RN Maya Patel · Nursing Workstation',
    summary: 'Executes assigned ward orders, records vital signs, and logs bedside medication outcomes.',
    signalLabel: 'Outcome Logged',
    signalMeta: 'Linked to physician order · Timeline',
    cx: 120,
    cy: 348,
    positionClass: 'bottom-[4%] left-[2%]',
    icon: HeartPulse
  },
  {
    role: 'admin',
    label: 'Hospital Admin',
    shortTitle: 'Admin Command Center',
    summary: 'Coordinates bed allocations, staff credentials, billing reconciliation, and department capacity.',
    signalLabel: 'Operational Snapshot',
    signalMeta: 'Beds, staffing & billing aligned',
    cx: 380,
    cy: 348,
    positionClass: 'bottom-[4%] right-[2%]',
    icon: Building2
  }
];

const CENTER_X = 250;
const CENTER_Y = 230;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreDemo,
  onDiscoverPlatform,
  onQuickRoleLogin
}) => {
  const isReduced = useReducedMotionPreference();
  const [selectedRole, setSelectedRole] = useState<LandingRoleKey>('doctor');

  const activeNode =
    ECOSYSTEM_NODES.find((node) => node.role === selectedRole) ?? ECOSYSTEM_NODES[1];

  return (
    <section
      id="hero-experience"
      className="relative bg-[#FFFFFF] overflow-hidden border-b border-[#E2E8ED]"
    >
      {/* Subtle architectural mint wash & restrained ECG background motif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[-8%] w-[640px] h-[640px] rounded-full bg-radial from-[#E7F2EE]/90 via-[#D5E8DF]/30 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden opacity-[0.07]"
      >
        <svg viewBox="0 0 1440 120" className="w-full h-full" preserveAspectRatio="none">
          <motion.path
            d="M0 72 H220 L248 72 L264 38 L280 96 L298 18 L316 84 L334 72 H610 L638 72 L654 44 L670 92 L688 26 L706 82 L724 72 H1010 L1038 72 L1054 40 L1070 94 L1088 22 L1106 84 L1124 72 H1440"
            fill="none"
            stroke="#287C73"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={isReduced ? false : { pathLength: 0.25, opacity: 0.5 }}
            animate={isReduced ? undefined : { pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Oversized Editorial Hero Typography & CTAs */}
          <div className="lg:col-span-6 space-y-7 text-left">
            <motion.p
              initial={isReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]"
            >
              Interactive Healthcare Prototype · Four Connected Portals
            </motion.p>

            <motion.h1
              initial={isReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05 }}
              className="text-[44px] sm:text-[60px] lg:text-[72px] font-extrabold tracking-[-0.035em] text-[#1D1D1F] leading-[1.03] [text-wrap:balance]"
            >
              Your Health.
              <br />
              Connected.
              <br />
              <span className="text-[#287C73]">Protected.</span>
            </motion.h1>

            <motion.p
              initial={isReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="text-base sm:text-[18px] text-[#586169] leading-[1.6] max-w-[54ch]"
            >
              One connected healthcare platform bringing patients, physicians, nurses and hospital
              administrators together through coordinated care, medication tracking and transparent
              medical records.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={isReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18 }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <button
                type="button"
                onClick={onExploreDemo}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold shadow-[0_14px_30px_-10px_rgba(40,124,115,0.48)] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73]/40 focus-visible:ring-offset-2"
              >
                <span>Explore Live Demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onDiscoverPlatform}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#287C73]/30 text-[#1D1D1F] text-sm font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73]/30"
              >
                <span>Discover the Platform</span>
              </button>
            </motion.div>

            {/* Immediate Demo Role Shortcut Strip */}
            <motion.div
              initial={isReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.28 }}
              className="pt-4 border-t border-[#E2E8ED] flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#586169]"
            >
              <span className="font-medium text-[#1D1D1F]">Launch demo role:</span>
              {(['patient', 'doctor', 'nurse', 'admin'] as LandingRoleKey[]).map((role, idx) => (
                <React.Fragment key={role}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#CBD5DB]">
                      ·
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onQuickRoleLogin(role)}
                    className="font-semibold text-[#287C73] hover:text-[#1F655D] hover:underline capitalize cursor-pointer"
                  >
                    {role === 'admin' ? 'Admin' : role}
                  </button>
                </React.Fragment>
              ))}
            </motion.div>
          </div>

          {/* Right Column: Lightweight Interactive Healthcare Ecosystem Visualization */}
          <motion.div
            initial={isReduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-[28px] bg-[#F5F5F7] border border-[#E2E8ED] p-4 sm:p-6 shadow-[0_28px_72px_-32px_rgba(29,29,31,0.16)] overflow-hidden">
              {/* Subtle double-helix / geometric background grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.35]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 1px 1px, #CBD5DB 1px, transparent 0)',
                  backgroundSize: '28px 28px'
                }}
              />

              {/* Top Interactive Caption */}
              <div className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8ED]/80">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F]">
                  <Activity className="w-3.5 h-3.5 text-[#287C73]" />
                  <span>Connected Care Ecosystem</span>
                </div>
                <span className="text-[11px] font-medium text-[#586169]">
                  Select a role to inspect flow
                </span>
              </div>

              {/* Interactive Node Diagram (SVG Links + Crisp HTML Role Cards) */}
              <div className="relative z-10 mt-3 h-[350px] sm:h-[400px] w-full">
                {/* SVG Connecting Lines & Signal Dots */}
                <svg
                  viewBox="0 0 500 460"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                >
                  {/* Orbital guide rings */}
                  <circle
                    cx={CENTER_X}
                    cy={CENTER_Y}
                    r="118"
                    fill="none"
                    stroke="#D5E8DF"
                    strokeWidth="1.2"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx={CENTER_X}
                    cy={CENTER_Y}
                    r="172"
                    fill="none"
                    stroke="#E2E8ED"
                    strokeWidth="1"
                  />

                  {/* Subtle DNA-like double wave curve vertically behind hub */}
                  <path
                    d="M250 40 C286 95, 214 150, 250 230 C286 310, 214 365, 250 420"
                    fill="none"
                    stroke="#287C73"
                    strokeOpacity="0.12"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M250 40 C214 95, 286 150, 250 230 C214 310, 286 365, 250 420"
                    fill="none"
                    stroke="#287C73"
                    strokeOpacity="0.09"
                    strokeWidth="1.5"
                  />

                  {/* Dynamic Connectors */}
                  {ECOSYSTEM_NODES.map((node) => {
                    const isActive = node.role === selectedRole;
                    return (
                      <g key={node.role}>
                        <line
                          x1={node.cx}
                          y1={node.cy}
                          x2={CENTER_X}
                          y2={CENTER_Y}
                          stroke={isActive ? '#287C73' : '#CBD5DB'}
                          strokeWidth={isActive ? 2.5 : 1.4}
                          strokeDasharray={isActive ? 'none' : '5 5'}
                          style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
                        />
                        {isActive && !isReduced && (
                          <motion.circle
                            r="5"
                            fill="#287C73"
                            initial={{ cx: node.cx, cy: node.cy, opacity: 0.9 }}
                            animate={{
                              cx: [node.cx, CENTER_X, node.cx],
                              cy: [node.cy, CENTER_Y, node.cy],
                              opacity: [0.35, 1, 0.35]
                            }}
                            transition={{
                              duration: 2.8,
                              repeat: Infinity,
                              ease: 'easeInOut'
                            }}
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Central Shared Health Record Hub */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[138px] sm:w-[158px] rounded-[24px] bg-[#FFFFFF] border border-[#D5E8DF] p-3.5 sm:p-4 text-center shadow-[0_22px_48px_-16px_rgba(40,124,115,0.28)]">
                  <div className="mx-auto w-11 h-11 rounded-2xl bg-[#287C73] text-white flex items-center justify-center shadow-[0_10px_22px_-8px_rgba(40,124,115,0.5)]">
                    <FileHeart className="w-5 h-5" />
                  </div>
                  <p className="mt-2.5 text-[12.5px] font-bold text-[#1D1D1F] leading-tight">
                    Shared Patient Record
                  </p>
                  <div className="mt-2 flex items-center justify-center gap-2 text-[#287C73]">
                    <Pill className="w-3.5 h-3.5" aria-label="Medications" />
                    <ClipboardCheck className="w-3.5 h-3.5" aria-label="Verification" />
                    <ShieldCheck className="w-3.5 h-3.5" aria-label="Protected access" />
                  </div>
                </div>

                {/* 4 Interactive Role Nodes */}
                {ECOSYSTEM_NODES.map((node) => {
                  const Icon = node.icon;
                  const isActive = node.role === selectedRole;
                  return (
                    <button
                      key={node.role}
                      type="button"
                      onClick={() => setSelectedRole(node.role)}
                      onMouseEnter={() => setSelectedRole(node.role)}
                      className={`absolute ${node.positionClass} w-[42%] max-w-[172px] rounded-2xl p-3 text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73]/50 ${
                        isActive
                          ? 'bg-[#287C73] text-white border border-[#287C73] shadow-[0_18px_36px_-14px_rgba(40,124,115,0.55)] -translate-y-0.5'
                          : 'bg-[#FFFFFF] text-[#1D1D1F] border border-[#E2E8ED] hover:border-[#287C73]/40 shadow-[0_10px_24px_-16px_rgba(29,29,31,0.16)]'
                      }`}
                      aria-pressed={isActive}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isActive ? 'bg-white/18 text-white' : 'bg-[#E7F2EE] text-[#287C73]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`text-[13px] font-bold truncate ${
                              isActive ? 'text-white' : 'text-[#1D1D1F]'
                            }`}
                          >
                            {node.label}
                          </p>
                          <p
                            className={`text-[10.5px] truncate ${
                              isActive ? 'text-white/80' : 'text-[#586169]'
                            }`}
                          >
                            {isActive ? 'Selected' : 'View role'}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Role Detail Bar */}
              <div className="relative z-10 mt-3 rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] p-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeNode.role}
                    initial={isReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#287C73]">
                        {activeNode.signalLabel} · {activeNode.signalMeta}
                      </p>
                      <p className="text-[13px] font-bold text-[#1D1D1F]">{activeNode.shortTitle}</p>
                      <p className="text-[12.5px] text-[#586169] leading-snug">
                        {activeNode.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickRoleLogin(activeNode.role)}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E7F2EE] hover:bg-[#D5E8DF] text-[#1F655D] text-xs font-semibold transition-colors cursor-pointer self-start sm:self-center"
                    >
                      <span>Open Portal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
