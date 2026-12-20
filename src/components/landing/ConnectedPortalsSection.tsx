import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  Activity,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  HeartPulse,
  Layers,
  MessageSquare,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope
} from 'lucide-react';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

type PortalKey = 'patient' | 'doctor' | 'nurse' | 'admin';

interface PortalDefinition {
  id: PortalKey;
  step: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: React.ElementType;
}

const PORTALS: PortalDefinition[] = [
  {
    id: 'patient',
    step: '01',
    label: 'Patient Portal',
    title: 'Clear daily medication & recovery guidance.',
    subtitle: 'Medication Schedule · 4-Hour Care Confirmations · 3D Body Map',
    description:
      'Patients manage scheduled doses across Morning, Afternoon, Evening, and Bedtime windows, monitor remaining tablet supply, confirm staff-recorded care within 4 hours, and inspect organ recovery progress.',
    highlights: [
      'Physical pill inventory countdown & refill alerts',
      '1-click confirmation or dispute on staff care entries',
      'Direct doctor follow-up chat with synced digital prescriptions'
    ],
    icon: HeartPulse
  },
  {
    id: 'doctor',
    step: '02',
    label: 'Doctor Dashboard',
    title: 'Focused inpatient & follow-up clinical workspace.',
    subtitle: '3-Day Planner · In-Chat Digital Rx · AI SBAR Handoff',
    description:
      'Attending clinicians review assigned post-op and outpatient charts, author structured digital prescriptions directly inside patient chat threads, and prepare AI-assisted SBAR shift handoffs.',
    highlights: [
      'Structured Rx composer synchronized straight to patient medicines',
      'Yesterday, Today & Tomorrow round & consultation timeline',
      'Diagnostic reports, medication review, and clinical audit log'
    ],
    icon: Stethoscope
  },
  {
    id: 'nurse',
    step: '03',
    label: 'Nurse Dashboard',
    title: 'Real-time ward rounds & MAR administration.',
    subtitle: 'Bed Roster · Bedside Care Tasks · MAR Execution Log',
    description:
      'Ward nurses switch cleanly across beds, execute due bedside orders, record medication administration (MAR) outcomes, and monitor the 4-hour patient verification queue.',
    highlights: [
      'Bed-by-bed patient selector with priority status indicators',
      'Direct recording of bedside care outcomes & vitals',
      'Live tracking of patient-confirmed vs pending tasks'
    ],
    icon: Activity
  },
  {
    id: 'admin',
    step: '04',
    label: 'Admin Dashboard',
    title: 'Hospital-wide visibility, credentialing & governance.',
    subtitle: 'Bed Census · Clinician Verification · Revenue & Audit Trail',
    description:
      'Hospital administrators oversee admissions and discharges, inspect room & bed occupancy across clinical units, verify incoming physician licenses, and audit every record access.',
    highlights: [
      'Live admissions, discharges & department bed utilization',
      'Doctor & nurse credential verification approval queue',
      'Billing, insurance claims, reconciliation & security audit trail'
    ],
    icon: Building2
  }
];

const PortalPreviewCanvas: React.FC<{ activePortal: PortalKey }> = ({ activePortal }) => {
  if (activePortal === 'patient') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8ED] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white flex items-center justify-center font-bold text-xs">
              PT
            </div>
            <div>
              <p className="text-sm font-bold text-[#1D1D1F]">Post-Op Recovery Overview</p>
              <p className="text-[11px] text-[#626B73]">Ward 4B Outpatient Follow-Up · Day 4</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#287C73] bg-[#E7F2EE] border border-[#D5E8DF] px-3 py-1 rounded-lg">
            Adherence 92%
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-2xl bg-[#287C73] text-white space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-white/80">
              <span>Next Scheduled Dose</span>
              <span className="font-mono">14:00</span>
            </div>
            <p className="text-base font-bold">Amoxicillin 500 mg</p>
            <p className="text-xs text-white/85">1 Capsule · After Lunch · 18 capsules left</p>
            <div className="pt-1 flex items-center gap-2 text-xs font-semibold text-white">
              <CheckCircle2 className="w-4 h-4" />
              <span>Ready to Log Dose</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED] space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#626B73]">
              <span>4-Hour Care Verification</span>
              <span className="font-mono text-[#287C73] font-semibold">03h 18m left</span>
            </div>
            <p className="text-sm font-bold text-[#1D1D1F]">Post-Op Dressing & Vital Check</p>
            <p className="text-xs text-[#626B73]">Logged by Ward Nursing · Awaiting patient verification</p>
            <div className="pt-1 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#287C73] text-white text-[11px] font-semibold">
                Confirm Care
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#E2E8ED] text-[#626B73] text-[11px] font-medium">
                Flag Issue
              </span>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#E7F2EE]/75 border border-[#D5E8DF] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Pill className="w-4 h-4 text-[#287C73]" />
            <span className="text-xs font-semibold text-[#1D1D1F]">
              Doctor Chat Prescription Sync Active
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#287C73] font-semibold">
            3D Anatomy Ready
          </span>
        </div>
      </div>
    );
  }

  if (activePortal === 'doctor') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8ED] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1D1D1F]">Physician Clinical Workspace</p>
              <p className="text-[11px] text-[#626B73]">Cardiothoracic & Post-Op Follow-Up</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#287C73] bg-[#E7F2EE] border border-[#D5E8DF] px-3 py-1 rounded-lg">
            SBAR Synced
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED] space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#626B73]">
              <span className="font-semibold text-[#287C73]">3-Day Schedule</span>
              <Calendar className="w-3.5 h-3.5 text-[#287C73]" />
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8ED] flex justify-between">
                <span className="font-semibold text-[#1D1D1F]">Morning Ward Rounds</span>
                <span className="font-mono text-[#287C73]">09:30</span>
              </div>
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8ED] flex justify-between">
                <span className="font-semibold text-[#1D1D1F]">Discharge Medication Review</span>
                <span className="font-mono text-[#626B73]">14:00</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#287C73] text-white space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-white/85">
              <span>In-Chat Rx Composer</span>
              <MessageSquare className="w-3.5 h-3.5" />
            </div>
            <p className="text-sm font-bold">Digital Prescription Card</p>
            <p className="text-xs text-white/88 leading-relaxed">
              Send structured dosage, duration & timing inside conversation — auto-updates patient Medicines tab.
            </p>
            <div className="pt-1 text-[11px] font-mono text-white/95">
              ✓ Synced to Patient Schedule
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#E7F2EE]/80 border border-[#D5E8DF] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F]">
            <Sparkles className="w-4 h-4 text-[#287C73]" />
            <span>AI SBAR Shift Handoff Generator Ready</span>
          </div>
          <span className="text-[11px] font-semibold text-[#287C73]">Review Summary</span>
        </div>
      </div>
    );
  }

  if (activePortal === 'nurse') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8ED] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1D1D1F]">Inpatient Ward 4B Station</p>
              <p className="text-[11px] text-[#626B73]">Bed Roster & Medication Administration Record</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#287C73] bg-[#E7F2EE] border border-[#D5E8DF] px-3 py-1 rounded-lg tabular-nums">
            3 Active Beds
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          {[
            { bed: 'Bed 4B-12', status: 'Due Now', active: true },
            { bed: 'Bed 4B-14', status: 'Verified', active: false },
            { bed: 'Bed 4B-18', status: 'Monitoring', active: false }
          ].map((b) => (
            <div
              key={b.bed}
              className={`p-3 rounded-xl border ${
                b.active
                  ? 'bg-[#287C73] border-[#287C73] text-white'
                  : 'bg-[#F5F5F7] border-[#E2E8ED] text-[#1D1D1F]'
              }`}
            >
              <p className="font-bold">{b.bed}</p>
              <p className={`text-[11px] mt-0.5 ${b.active ? 'text-white/85' : 'text-[#626B73]'}`}>
                {b.status}
              </p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED] space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#1D1D1F]">Bedside MAR Execution</span>
            <span className="font-mono text-[#287C73] font-semibold">4h Window Triggered</span>
          </div>
          <p className="text-xs text-[#626B73]">
            Administered doses and wound checks immediately notify the patient portal for transparent 4-hour verification.
          </p>
        </div>
      </div>
    );
  }

  // Admin Dashboard Preview
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8ED] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#1D1D1F]">Hospital Operations Console</p>
            <p className="text-[11px] text-[#626B73]">Census · Credentialing · Governance Audit</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-[#287C73] bg-[#E7F2EE] border border-[#D5E8DF] px-3 py-1 rounded-lg">
          Audit Trail Active
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: 'Bed Occupancy', value: '84%' },
          { label: 'Credential Queue', value: 'Pending Review' },
          { label: 'Billing Sync', value: 'Reconciled' }
        ].map((metric) => (
          <div
            key={metric.label}
            className="p-3.5 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED]"
          >
            <span className="text-[11px] text-[#626B73] block">{metric.label}</span>
            <span className="text-sm font-bold text-[#1D1D1F] mt-1 block tabular-nums">
              {metric.value}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#287C73] text-white flex items-center justify-between">
          <div>
            <p className="text-xs font-bold">License & Board Verification</p>
            <p className="text-[11px] text-white/85 mt-0.5">Gate clinician portal access safely</p>
          </div>
          <FileCheck2 className="w-5 h-5 shrink-0" />
        </div>
        <div className="p-3.5 rounded-2xl bg-[#E7F2EE] border border-[#D5E8DF] flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#1D1D1F]">Rooms & Clinical Units</p>
            <p className="text-[11px] text-[#626B73] mt-0.5">Live admit & discharge transfers</p>
          </div>
          <Layers className="w-5 h-5 text-[#287C73] shrink-0" />
        </div>
      </div>
    </div>
  );
};

export const ConnectedPortalsSection: React.FC = () => {
  const isReduced = useReducedMotionPreference();
  const showcaseRef = useRef<HTMLElement>(null);
  const [selectedPortal, setSelectedPortal] = useState<PortalKey>('patient');

  const { scrollYProgress } = useScroll({
    target: showcaseRef,
    offset: ['start start', 'end end']
  });

  // Sync sticky scroll progress to active portal cleanly on desktop
  useEffect(() => {
    if (isReduced) return;
    return scrollYProgress.on('change', (v) => {
      if (v < 0.25) setSelectedPortal('patient');
      else if (v < 0.52) setSelectedPortal('doctor');
      else if (v < 0.78) setSelectedPortal('nurse');
      else setSelectedPortal('admin');
    });
  }, [scrollYProgress, isReduced]);

  const cardY = useTransform(scrollYProgress, [0, 1], [18, -14]);
  const floatBadgeY = useTransform(scrollYProgress, [0, 1], [-18, 22]);

  const activeDef = PORTALS.find((p) => p.id === selectedPortal) || PORTALS[0];
  const ActiveIcon = activeDef.icon;

  const handleSelectPortal = (idx: number, key: PortalKey) => {
    setSelectedPortal(key);
    if (!isReduced && showcaseRef.current && window.innerWidth >= 1024) {
      const rect = showcaseRef.current.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      const scrollable = Math.max(1, showcaseRef.current.offsetHeight - window.innerHeight);
      const targetProgress = Math.min(0.92, idx * 0.27 + 0.08);
      window.scrollTo({
        top: sectionTop + scrollable * targetProgress,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section
      id="connected-healthcare"
      ref={showcaseRef}
      className={`relative bg-[#FFFFFF] border-t border-[#E2E8ED] ${
        isReduced ? 'py-20' : 'lg:min-h-[320vh] py-16 lg:py-0'
      }`}
    >
      <div
        className={`${
          isReduced
            ? 'relative'
            : 'lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] lg:flex lg:items-center lg:overflow-hidden py-8 lg:py-12'
        }`}
      >
        {/* Ambient soft sage backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-[780px] h-[440px] rounded-full bg-radial from-[#E7F2EE]/90 via-[#D5E8DF]/35 to-transparent blur-3xl"
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Header & Role Selector */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#287C73] mb-2">
                Connected Healthcare · Four Coordinated Portals
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1D1D1F] [text-wrap:balance]">
                One shared source of truth across every clinical role.
              </h2>
            </div>

            {/* Interactive Portal Step Tabs */}
            <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED] self-start lg:self-auto">
              {PORTALS.map((portal, idx) => {
                const active = portal.id === selectedPortal;
                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => handleSelectPortal(idx, portal.id)}
                    className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'text-white' : 'text-[#626B73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="portalShowcasePill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-[#287C73] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">
                      {portal.step} · {portal.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Sticky Showcase Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Role Storytelling Column */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDef.id}
                  initial={isReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={isReduced ? undefined : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#E7F2EE] border border-[#D5E8DF] text-[#287C73] flex items-center justify-center shrink-0">
                      <ActiveIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-mono font-bold text-[#287C73] uppercase tracking-wider">
                        Portal {activeDef.step} / 04
                      </span>
                      <p className="text-xs font-semibold text-[#626B73]">{activeDef.subtitle}</p>
                    </div>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1D1D1F] leading-tight">
                    {activeDef.title}
                  </h3>

                  <p className="text-sm sm:text-[15px] text-[#626B73] leading-relaxed">
                    {activeDef.description}
                  </p>

                  <ul className="space-y-2.5 pt-1">
                    {activeDef.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5 text-sm text-[#1D1D1F]">
                        <CheckCircle2 className="w-4 h-4 text-[#287C73] shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Floating Perspective Dashboard Preview */}
            <div className="lg:col-span-7 relative">
              <motion.div
                style={isReduced ? undefined : { y: cardY }}
                className="relative rounded-3xl bg-[#FFFFFF] border border-[#E2E8ED] p-5 sm:p-7 shadow-[0_32px_70px_-22px_rgba(29,29,31,0.12)]"
              >
                {/* Browser / Window Top Chrome */}
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#E2E8ED]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D5E8DF]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E7F2EE]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#287C73]/60" />
                    <span className="ml-2 text-[11px] font-mono text-[#626B73]">
                      aegishealth.clinical/{activeDef.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#287C73]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Role-Isolated Session</span>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDef.id}
                    initial={isReduced ? false : { opacity: 0, scale: 0.985, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={isReduced ? undefined : { opacity: 0, scale: 0.99, y: -8 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <PortalPreviewCanvas activePortal={activeDef.id} />
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* Subtle Parallax Depth Anchor Badge */}
              <motion.div
                style={isReduced ? undefined : { y: floatBadgeY }}
                className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -right-3 px-4 py-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D5E8DF] shadow-[0_14px_30px_-10px_rgba(40,124,115,0.22)] text-xs font-semibold text-[#1D1D1F]"
              >
                <Clock className="w-4 h-4 text-[#287C73]" />
                <span>Simulated Clinical Clock & Audit Active</span>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
