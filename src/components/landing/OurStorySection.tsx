import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionValue,
  useScroll,
  useSpring,
  useTransform
} from 'motion/react';
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HeartPulse,
  Lock,
  Pill,
  ShieldCheck,
  Stethoscope,
  Users
} from 'lucide-react';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

type ChapterId = 'connected' | 'accountability' | 'architecture';

interface StoryChapterMeta {
  id: ChapterId;
  index: string;
  label: string;
  headlineWords: Array<{ text: string; accent?: boolean }>;
  description: string;
  keyPoints: string[];
  icon: React.ElementType;
}

const CHAPTERS: StoryChapterMeta[] = [
  {
    id: 'connected',
    index: '01',
    label: 'Connected Care',
    headlineWords: [
      { text: 'Healthcare' },
      { text: 'should' },
      { text: 'feel' },
      { text: 'connected.', accent: true }
    ],
    description:
      'When a physician writes a digital prescription inside a patient conversation, dosage schedules and physical tablet inventory sync directly into the patient’s active medication timeline.',
    keyPoints: [
      'Digital prescription fields flow straight into active patient medicines',
      'Live capsule inventory tracks remaining doses and refill thresholds'
    ],
    icon: Activity
  },
  {
    id: 'accountability',
    index: '02',
    label: 'Shared Accountability',
    headlineWords: [
      { text: 'Every' },
      { text: 'patient.' },
      { text: 'Every' },
      { text: 'professional.' },
      { text: 'Every' },
      { text: 'moment' },
      { text: 'of' },
      { text: 'care.', accent: true }
    ],
    description:
      'Patients, doctors, and ward nurses stay aligned inside one clinical loop. Staff-recorded bedside care and medication administration open a transparent 4-hour patient verification window.',
    keyPoints: [
      'Doctors author treatment plans, rounds, and SBAR shift handoffs',
      'Nurses log MAR doses while patients confirm or review care within 4 hours'
    ],
    icon: Users
  },
  {
    id: 'architecture',
    index: '03',
    label: 'Patient-First Architecture',
    headlineWords: [
      { text: 'One' },
      { text: 'unified' },
      { text: 'platform.' },
      { text: 'Built' },
      { text: 'around' },
      { text: 'the' },
      { text: 'patient.', accent: true }
    ],
    description:
      'Strict role isolation, clinician license verification, and tamper-evident data access logs surround every digital patient record from inpatient admission to home recovery.',
    keyPoints: [
      'Separate authenticated boundaries across Patient, Doctor, Nurse, and Admin',
      'Every record access and prescription edit is logged to immutable audit history'
    ],
    icon: ShieldCheck
  }
];

/* -------------------------------------------------------------------------- */
/* Chapter 01 Visual: 3D-Style Prescription + Capsule + Patient Record Link   */
/* -------------------------------------------------------------------------- */
const ConnectedCareScene: React.FC<{
  progress: MotionValue<number>;
  isReduced: boolean;
}> = ({ progress, isReduced }) => {
  const pathDraw = useTransform(progress, [0.02, 0.28], [0.15, 1]);
  const cardTiltY = useTransform(progress, [0, 0.35], [-6, 4]);
  const cardTiltX = useTransform(progress, [0, 0.35], [5, -3]);
  const capsuleFloatY = useTransform(progress, [0, 0.35], [14, -14]);
  const recordY = useTransform(progress, [0, 0.35], [18, -6]);

  return (
    <div className="relative w-full h-full min-h-[380px] sm:min-h-[430px] flex items-center justify-center p-4 sm:p-6 [perspective:1200px]">
      {/* Animated SVG Connection Paths linking Rx -> Capsule -> Patient Record */}
      <svg
        viewBox="0 0 600 420"
        fill="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="storyGreenFlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#287C73" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#6BB5A6" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Track guidelines */}
        <path
          d="M 165 125 C 245 125, 255 180, 340 185"
          stroke="#D5E8DF"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
        <path
          d="M 415 215 C 415 285, 325 305, 240 315"
          stroke="#D5E8DF"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />

        {/* Scroll-drawn active medical-green connections */}
        <motion.path
          d="M 165 125 C 245 125, 255 180, 340 185"
          stroke="url(#storyGreenFlow)"
          strokeWidth="3"
          strokeLinecap="round"
          style={isReduced ? undefined : { pathLength: pathDraw }}
        />
        <motion.path
          d="M 415 215 C 415 285, 325 305, 240 315"
          stroke="url(#storyGreenFlow)"
          strokeWidth="3"
          strokeLinecap="round"
          style={isReduced ? undefined : { pathLength: pathDraw }}
        />

        {/* Travelling data nodes along connection lines */}
        {!isReduced && (
          <>
            <circle r="5" fill="#287C73">
              <animateMotion
                dur="2.8s"
                repeatCount="indefinite"
                path="M 165 125 C 245 125, 255 180, 340 185"
              />
            </circle>
            <circle r="5" fill="#287C73">
              <animateMotion
                dur="3.1s"
                repeatCount="indefinite"
                path="M 415 215 C 415 285, 325 305, 240 315"
              />
            </circle>
          </>
        )}
      </svg>

      {/* 3D Layered Floating Cards & Capsule Assembly */}
      <motion.div
        style={
          isReduced
            ? undefined
            : { rotateY: cardTiltY, rotateX: cardTiltX, transformStyle: 'preserve-3d' }
        }
        className="relative w-full max-w-[520px] h-[360px] sm:h-[380px]"
      >
        {/* Node 1: Digital Prescription Card (Top Left) */}
        <motion.div
          initial={isReduced ? false : { opacity: 0, x: -18, y: 12 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="absolute top-2 left-0 sm:left-2 w-[235px] sm:w-[258px] rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] p-4 shadow-[0_22px_45px_-16px_rgba(29,29,31,0.12)]"
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#E7F2EE] text-[#287C73] flex items-center justify-center">
                <Stethoscope className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-bold text-[#1D1D1F]">Digital Prescription</span>
            </div>
            <span className="text-[10px] font-mono font-semibold text-[#287C73]">RX-409</span>
          </div>

          <p className="text-sm font-bold text-[#1D1D1F]">Amoxicillin 500 mg</p>
          <p className="text-[11px] text-[#626B73] mt-0.5">1 Capsule · Twice Daily · 14 Days</p>

          <div className="mt-3 pt-2.5 border-t border-[#E2E8ED] flex items-center justify-between text-[11px]">
            <span className="text-[#626B73]">In-Chat Rx Issued</span>
            <span className="font-semibold text-[#287C73]">Synced</span>
          </div>
        </motion.div>

        {/* Node 2: Sculptural 3D-Style Medical Capsule (Center Right) */}
        <motion.div
          style={isReduced ? undefined : { y: capsuleFloatY }}
          initial={isReduced ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="absolute top-16 sm:top-20 right-0 sm:right-2 w-[210px] sm:w-[230px] rounded-3xl bg-[#287C73] text-white p-4 shadow-[0_26px_54px_-16px_rgba(40,124,115,0.48)]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
              Active Supply
            </span>
            <Pill className="w-4 h-4 text-white/90" />
          </div>

          {/* 3D Glossy Two-Tone Medical Capsule SVG */}
          <div className="my-2 flex justify-center">
            <svg viewBox="0 0 180 76" className="w-36 h-14 drop-shadow-md" aria-hidden="true">
              <defs>
                <linearGradient id="capGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#43A498" />
                  <stop offset="55%" stopColor="#1F655D" />
                  <stop offset="100%" stopColor="#174E47" />
                </linearGradient>
                <linearGradient id="capPearl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="65%" stopColor="#E7F2EE" />
                  <stop offset="100%" stopColor="#C9DFD6" />
                </linearGradient>
              </defs>
              <g transform="rotate(-14 90 38)">
                <rect x="22" y="16" width="68" height="44" rx="22" fill="url(#capGreen)" />
                <rect x="78" y="16" width="76" height="44" rx="22" fill="url(#capPearl)" />
                <rect x="76" y="16" width="12" height="44" fill="#287C73" fillOpacity="0.22" />
                {/* Specular glass reflection */}
                <rect x="34" y="23" width="106" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.48" />
              </g>
            </svg>
          </div>

          <div className="flex items-center justify-between text-xs pt-1 border-t border-white/20">
            <span className="text-white/85">Inventory</span>
            <span className="font-mono font-bold tabular-nums">28 / 28 doses</span>
          </div>
        </motion.div>

        {/* Node 3: Patient Medication Record (Bottom Left/Center) */}
        <motion.div
          style={isReduced ? undefined : { y: recordY }}
          initial={isReduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-2 left-4 sm:left-10 right-4 sm:right-20 rounded-2xl bg-[#FFFFFF]/95 backdrop-blur-md border border-[#D5E8DF] p-4 shadow-[0_22px_48px_-18px_rgba(29,29,31,0.14)]"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#E7F2EE] text-[#287C73] flex items-center justify-center">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1D1D1F]">Patient Medicines Schedule</p>
                <p className="text-[10px] text-[#626B73]">Automatic Chart Synchronization</p>
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-[#287C73]" />
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px]">
            {[
              { slot: '08:00 AM', state: 'Logged' },
              { slot: '02:00 PM', state: 'Scheduled' },
              { slot: '08:00 PM', state: 'Upcoming' }
            ].map((dose, idx) => (
              <div
                key={dose.slot}
                className={`px-2.5 py-2 rounded-xl border ${
                  idx === 0
                    ? 'bg-[#E7F2EE] border-[#D5E8DF] text-[#287C73]'
                    : 'bg-[#F5F5F7] border-[#E2E8ED] text-[#626B73]'
                }`}
              >
                <span className="font-mono font-semibold block tabular-nums">{dose.slot}</span>
                <span className="text-[10px] font-medium block mt-0.5">{dose.state}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Chapter 02 Visual: Interactive Patient–Doctor–Nurse Care Ecosystem         */
/* -------------------------------------------------------------------------- */
type EcosystemRole = 'patient' | 'doctor' | 'nurse';

const ROLE_DETAILS: Record<
  EcosystemRole,
  { title: string; roleLabel: string; action: string; icon: React.ElementType }
> = {
  patient: {
    title: 'Patient Confirmation',
    roleLabel: 'Patient Portal',
    action: 'Confirms or flags staff-recorded care within a 4-hour verification window.',
    icon: HeartPulse
  },
  doctor: {
    title: 'Physician Oversight',
    roleLabel: 'Doctor Workspace',
    action: 'Issues digital prescriptions, reviews discrepancies, and signs SBAR handoffs.',
    icon: Stethoscope
  },
  nurse: {
    title: 'Ward Administration',
    roleLabel: 'Nurse Station',
    action: 'Executes bedside rounds, logs MAR doses, and triggers confirmation alerts.',
    icon: ClipboardCheck
  }
};

const EcosystemScene: React.FC<{
  progress: MotionValue<number>;
  isReduced: boolean;
}> = ({ progress, isReduced }) => {
  const [selectedRole, setSelectedRole] = useState<EcosystemRole>('patient');

  // Progressive connection lines drawn as scroll moves across Chapter 02 (0.33 -> 0.66)
  const linkPatientDoctor = useTransform(progress, [0.33, 0.44], [0.15, 1]);
  const linkDoctorNurse = useTransform(progress, [0.4, 0.52], [0.15, 1]);
  const linkNursePatient = useTransform(progress, [0.47, 0.6], [0.15, 1]);
  const hubRotate = useTransform(progress, [0.33, 0.66], [0, 36]);
  const counterHubRotate = useTransform(hubRotate, (r) => -r);

  const activeInfo = ROLE_DETAILS[selectedRole];

  return (
    <div className="relative w-full h-full min-h-[390px] sm:min-h-[430px] flex flex-col justify-between p-4 sm:p-6">
      {/* Interactive Triangular Ecosystem Diagram */}
      <div className="relative flex-1 min-h-[270px] flex items-center justify-center">
        <svg
          viewBox="0 0 560 300"
          fill="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Base triangle guide */}
          <path d="M 280 54 L 448 232 L 112 232 Z" stroke="#E2E8ED" strokeWidth="2" />

          {/* Progressively animated edges */}
          <motion.path
            d="M 280 54 L 448 232"
            stroke="#287C73"
            strokeWidth="2.8"
            strokeLinecap="round"
            style={isReduced ? undefined : { pathLength: linkPatientDoctor }}
          />
          <motion.path
            d="M 448 232 L 112 232"
            stroke="#287C73"
            strokeWidth="2.8"
            strokeLinecap="round"
            style={isReduced ? undefined : { pathLength: linkDoctorNurse }}
          />
          <motion.path
            d="M 112 232 L 280 54"
            stroke="#287C73"
            strokeWidth="2.8"
            strokeLinecap="round"
            style={isReduced ? undefined : { pathLength: linkNursePatient }}
          />

          {/* Spokes to Unified Core */}
          <motion.line
            x1="280"
            y1="54"
            x2="280"
            y2="164"
            stroke="#7CB8AA"
            strokeWidth="2"
            strokeDasharray="4 4"
            style={isReduced ? undefined : { pathLength: linkPatientDoctor }}
          />
          <motion.line
            x1="448"
            y1="232"
            x2="280"
            y2="164"
            stroke="#7CB8AA"
            strokeWidth="2"
            strokeDasharray="4 4"
            style={isReduced ? undefined : { pathLength: linkDoctorNurse }}
          />
          <motion.line
            x1="112"
            y1="232"
            x2="280"
            y2="164"
            stroke="#7CB8AA"
            strokeWidth="2"
            strokeDasharray="4 4"
            style={isReduced ? undefined : { pathLength: linkNursePatient }}
          />
        </svg>

        {/* Central Unified Care Core */}
        <motion.div
          style={isReduced ? undefined : { rotate: hubRotate }}
          className="relative z-10 mt-8 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#E7F2EE] border-2 border-[#287C73] flex items-center justify-center shadow-[0_18px_40px_-14px_rgba(40,124,115,0.34)]"
        >
          <motion.div
            style={isReduced ? undefined : { rotate: counterHubRotate }}
            className="text-center px-2"
          >
            <Activity className="w-5 h-5 text-[#287C73] mx-auto mb-1" />
            <span className="text-[11px] font-bold text-[#1D1D1F] block leading-tight">
              Unified Care
            </span>
            <span className="text-[10px] font-mono text-[#287C73] font-semibold">4h Loop</span>
          </motion.div>
        </motion.div>

        {/* Top Node: Doctor */}
        <button
          type="button"
          onClick={() => setSelectedRole('doctor')}
          className={`absolute top-1 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border transition-all cursor-pointer ${
            selectedRole === 'doctor'
              ? 'bg-[#287C73] border-[#287C73] text-white shadow-[0_14px_30px_-10px_rgba(40,124,115,0.45)]'
              : 'bg-[#FFFFFF] border-[#E2E8ED] text-[#1D1D1F] hover:border-[#287C73]/50 shadow-sm'
          }`}
        >
          <Stethoscope className="w-4 h-4 shrink-0" />
          <div className="text-left">
            <span className="text-xs font-bold block leading-none">Doctor</span>
            <span
              className={`text-[10px] block mt-0.5 ${
                selectedRole === 'doctor' ? 'text-white/85' : 'text-[#626B73]'
              }`}
            >
              Rx & Oversight
            </span>
          </div>
        </button>

        {/* Bottom Left Node: Nurse */}
        <button
          type="button"
          onClick={() => setSelectedRole('nurse')}
          className={`absolute bottom-3 left-2 sm:left-6 z-20 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border transition-all cursor-pointer ${
            selectedRole === 'nurse'
              ? 'bg-[#287C73] border-[#287C73] text-white shadow-[0_14px_30px_-10px_rgba(40,124,115,0.45)]'
              : 'bg-[#FFFFFF] border-[#E2E8ED] text-[#1D1D1F] hover:border-[#287C73]/50 shadow-sm'
          }`}
        >
          <ClipboardCheck className="w-4 h-4 shrink-0" />
          <div className="text-left">
            <span className="text-xs font-bold block leading-none">Nurse</span>
            <span
              className={`text-[10px] block mt-0.5 ${
                selectedRole === 'nurse' ? 'text-white/85' : 'text-[#626B73]'
              }`}
            >
              MAR & Rounds
            </span>
          </div>
        </button>

        {/* Bottom Right Node: Patient */}
        <button
          type="button"
          onClick={() => setSelectedRole('patient')}
          className={`absolute bottom-3 right-2 sm:right-6 z-20 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border transition-all cursor-pointer ${
            selectedRole === 'patient'
              ? 'bg-[#287C73] border-[#287C73] text-white shadow-[0_14px_30px_-10px_rgba(40,124,115,0.45)]'
              : 'bg-[#FFFFFF] border-[#E2E8ED] text-[#1D1D1F] hover:border-[#287C73]/50 shadow-sm'
          }`}
        >
          <HeartPulse className="w-4 h-4 shrink-0" />
          <div className="text-left">
            <span className="text-xs font-bold block leading-none">Patient</span>
            <span
              className={`text-[10px] block mt-0.5 ${
                selectedRole === 'patient' ? 'text-white/85' : 'text-[#626B73]'
              }`}
            >
              4h Verification
            </span>
          </div>
        </button>
      </div>

      {/* Interactive Role Summary Footer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedRole}
          initial={isReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={isReduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="rounded-2xl bg-[#FFFFFF] border border-[#D5E8DF] p-4 flex items-center justify-between gap-4 shadow-xs"
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-[#1D1D1F]">{activeInfo.title}</span>
              <span className="text-[#E2E8ED]">·</span>
              <span className="font-semibold text-[#287C73]">{activeInfo.roleLabel}</span>
            </div>
            <p className="text-xs text-[#626B73] leading-relaxed">{activeInfo.action}</p>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[#287C73] shrink-0 hidden sm:inline">
            Click nodes to inspect
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Chapter 03 Visual: Translucent Medical-Green Shield Forming Around Record  */
/* -------------------------------------------------------------------------- */
const SecurityArchitectureScene: React.FC<{
  progress: MotionValue<number>;
  isReduced: boolean;
}> = ({ progress, isReduced }) => {
  const shieldDraw = useTransform(progress, [0.66, 0.88], [0.15, 1]);
  const shieldScale = useTransform(progress, [0.66, 0.92], [1.14, 1]);
  const shieldFillOpacity = useTransform(progress, [0.68, 0.92], [0.06, 0.24]);
  const recordScale = useTransform(progress, [0.66, 0.92], [0.94, 1]);

  return (
    <div className="relative w-full h-full min-h-[390px] sm:min-h-[430px] flex items-center justify-center p-4 sm:p-6 [perspective:1200px]">
      {/* Translucent Animated Security Shield SVG Perimeter Forming Around Record */}
      <motion.div
        style={isReduced ? undefined : { scale: shieldScale }}
        className="relative w-full max-w-[440px] h-[360px] flex items-center justify-center"
      >
        <svg
          viewBox="0 0 360 360"
          fill="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Outer concentric verification ring */}
          <motion.circle
            cx="180"
            cy="180"
            r="164"
            stroke="#D5E8DF"
            strokeWidth="1.5"
            strokeDasharray="6 6"
            style={isReduced ? undefined : { pathLength: shieldDraw }}
          />

          {/* Translucent green shield fill forming progressively */}
          <motion.path
            d="M 180 28 L 306 74 V 168 C 306 250 248 304 180 332 C 112 304 54 250 54 168 V 74 L 180 28 Z"
            fill="#287C73"
            style={isReduced ? { fillOpacity: 0.16 } : { fillOpacity: shieldFillOpacity }}
          />

          {/* Crisp animated shield contour */}
          <motion.path
            d="M 180 28 L 306 74 V 168 C 306 250 248 304 180 332 C 112 304 54 250 54 168 V 74 L 180 28 Z"
            stroke="#287C73"
            strokeWidth="3"
            strokeLinejoin="round"
            style={isReduced ? undefined : { pathLength: shieldDraw }}
          />

          {/* Inner secondary armor ring */}
          <motion.path
            d="M 180 46 L 288 86 V 166 C 288 236 238 284 180 310 C 122 284 72 236 72 166 V 86 L 180 46 Z"
            stroke="#7CB8AA"
            strokeWidth="1.5"
            strokeLinejoin="round"
            style={isReduced ? undefined : { pathLength: shieldDraw }}
          />
        </svg>

        {/* Protected Digital Patient Record Card Centered Inside Shield */}
        <motion.div
          style={isReduced ? undefined : { scale: recordScale }}
          className="relative z-10 w-[264px] sm:w-[295px] rounded-2xl bg-[#FFFFFF]/95 backdrop-blur-xl border border-[#287C73]/30 p-5 shadow-[0_28px_60px_-18px_rgba(40,124,115,0.28)] space-y-3.5"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8ED] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#287C73] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1D1D1F]">Digital Patient Record</p>
                <p className="text-[10px] font-mono text-[#287C73]">Role-Isolated Chart</p>
              </div>
            </div>
            <Lock className="w-4 h-4 text-[#287C73]" />
          </div>

          <div className="space-y-2 text-[11px]">
            {[
              { scope: 'Patient Ownership', status: 'Verified' },
              { scope: 'Clinician License Gate', status: 'Enforced' },
              { scope: 'Access Audit Trail', status: 'Recorded' }
            ].map((row) => (
              <div
                key={row.scope}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED]"
              >
                <span className="font-medium text-[#1D1D1F]">{row.scope}</span>
                <span className="font-mono font-semibold text-[#287C73]">{row.status}</span>
              </div>
            ))}
          </div>

          <div className="pt-1 flex items-center justify-between text-[10px] text-[#626B73]">
            <span>Right Data · Right Person</span>
            <span className="font-semibold text-[#287C73]">Protected</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Main Sticky Scroll Storytelling Section                                    */
/* -------------------------------------------------------------------------- */
export const OurStorySection: React.FC = () => {
  const isReduced = useReducedMotionPreference();
  const storyRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start start', 'end end']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    restDelta: 0.001
  });

  // Track scroll position -> active chapter (0, 1, 2) smoothly without fading all text out
  useEffect(() => {
    if (isReduced) return;
    return smoothProgress.on('change', (v) => {
      if (v < 0.34) setActiveIndex(0);
      else if (v < 0.67) setActiveIndex(1);
      else setActiveIndex(2);
    });
  }, [smoothProgress, isReduced]);

  // Background layered parallax + progress bar + ECG trace
  const parallaxOrbY = useTransform(smoothProgress, [0, 1], [-36, 48]);
  const parallaxStageY = useTransform(smoothProgress, [0, 1], [10, -10]);
  const progressBarScaleX = useTransform(smoothProgress, [0, 1], [0.08, 1]);
  const ecgPathLength = useTransform(smoothProgress, [0, 1], [0.12, 1]);

  const activeChapter = CHAPTERS[activeIndex] || CHAPTERS[0];
  const ActiveIcon = activeChapter.icon;

  const handleSelectChapter = (idx: number) => {
    setActiveIndex(idx);
    if (!isReduced && storyRef.current && window.innerWidth >= 1024) {
      const rect = storyRef.current.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      const scrollable = Math.max(1, storyRef.current.offsetHeight - window.innerHeight);
      const targetProgress = idx === 0 ? 0.12 : idx === 1 ? 0.48 : 0.84;
      window.scrollTo({
        top: top + scrollable * targetProgress,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section
      id="our-story"
      ref={storyRef}
      className={`relative bg-[#FFFFFF] border-t border-[#E2E8ED] ${
        isReduced ? 'py-20' : 'lg:min-h-[340vh] py-16 lg:py-0'
      }`}
    >
      <div
        className={`${
          isReduced
            ? 'relative'
            : 'lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:flex lg:flex-col lg:justify-center lg:overflow-hidden py-8 lg:py-10'
        }`}
      >
        {/* Subtle Layered Mint Parallax Glow */}
        <motion.div
          aria-hidden="true"
          style={isReduced ? undefined : { y: parallaxOrbY }}
          className="pointer-events-none absolute -right-24 top-12 w-[540px] h-[540px] rounded-full bg-radial from-[#E7F2EE]/90 via-[#D5E8DF]/40 to-transparent blur-3xl"
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-6 lg:space-y-8">
          {/* Top Story Bar: Section Header + Interactive Animated Chapter Progress */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8ED] pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73] mb-1">
                Our Story · Clinical Continuity
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1D1D1F]">
                Built around connected, verified care.
              </h2>
            </div>

            {/* Interactive Chapter Stepper + Animated Scroll Track */}
            <div className="flex flex-col gap-2.5 lg:items-end">
              <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED]">
                {CHAPTERS.map((chap, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      onClick={() => handleSelectChapter(idx)}
                      className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive ? 'text-white' : 'text-[#626B73] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="storyActiveChapterPill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-[#287C73] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">
                        {chap.index}. {chap.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="w-full lg:w-72 h-1 rounded-full bg-[#F5F5F7] overflow-hidden border border-[#E2E8ED]">
                <motion.div
                  style={
                    isReduced
                      ? { scaleX: (activeIndex + 1) / 3, transformOrigin: '0% 50%' }
                      : { scaleX: progressBarScaleX, transformOrigin: '0% 50%' }
                  }
                  className="h-full w-full bg-[#287C73]"
                />
              </div>
            </div>
          </div>

          {/* Two-Column Sticky Storytelling Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT COLUMN: Crisp Active Narrative with Masked Word Reveal */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeChapter.id}
                  initial={isReduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={isReduced ? undefined : { opacity: 0, y: -14 }}
                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  {/* Chapter Marker */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] border border-[#D5E8DF] text-[#287C73] flex items-center justify-center shrink-0">
                      <ActiveIcon className="w-5 h-5" />
                    </div>
                    <div className="text-xs">
                      <span className="font-mono font-bold text-[#287C73]">
                        Chapter {activeChapter.index} of 03
                      </span>
                      <span className="mx-2 text-[#E2E8ED]">·</span>
                      <span className="font-semibold text-[#1D1D1F]">{activeChapter.label}</span>
                    </div>
                  </div>

                  {/* Masked Word-by-Word Reveal Headline (100% readable active ink) */}
                  <h3 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-[-0.028em] leading-[1.12] [text-wrap:balance]">
                    {activeChapter.headlineWords.map((word, idx) => (
                      <span key={`${activeChapter.id}-w-${idx}`} className="inline-block overflow-hidden mr-[0.25em] align-bottom">
                        <motion.span
                          initial={isReduced ? false : { y: '105%', opacity: 0 }}
                          animate={{ y: '0%', opacity: 1 }}
                          transition={{
                            duration: 0.42,
                            delay: isReduced ? 0 : idx * 0.045,
                            ease: [0.16, 1, 0.3, 1]
                          }}
                          className={`inline-block ${
                            word.accent
                              ? 'text-[#287C73] bg-[#E7F2EE] border border-[#D5E8DF] px-2.5 py-0.5 rounded-xl'
                              : 'text-[#1D1D1F]'
                          }`}
                        >
                          {word.text}
                        </motion.span>
                      </span>
                    ))}
                  </h3>

                  {/* Full-Contrast Active Narrative Body */}
                  <p className="text-sm sm:text-base text-[#1D1D1F]/80 leading-relaxed">
                    {activeChapter.description}
                  </p>

                  {/* Grounded Platform Points */}
                  <ul className="space-y-2.5 pt-1">
                    {activeChapter.keyPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#626B73]">
                        <CheckCircle2 className="w-4 h-4 text-[#287C73] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              {/* Subtle Scroll-Linked ECG Rhythm Line */}
              <div className="pt-2 hidden lg:block">
                <svg viewBox="0 0 420 34" fill="none" className="w-full h-8" aria-hidden="true">
                  <path
                    d="M0 20 H110 L122 20 L129 12 L136 20 L152 20 L159 26 L168 4 L177 32 L185 16 L194 20 H420"
                    stroke="#E2E8ED"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <motion.path
                    d="M0 20 H110 L122 20 L129 12 L136 20 L152 20 L159 26 L168 4 L177 32 L185 16 L194 20 H420"
                    stroke="#287C73"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    style={isReduced ? undefined : { pathLength: ecgPathLength }}
                  />
                </svg>
              </div>
            </div>

            {/* RIGHT COLUMN: Large Morphing 3D-Style Interactive Visual Stage */}
            <motion.div
              style={isReduced ? undefined : { y: parallaxStageY }}
              className="lg:col-span-7 relative rounded-[2rem] border border-[#E2E8ED] bg-gradient-to-br from-[#FFFFFF] via-[#F5F5F7]/80 to-[#E7F2EE]/65 shadow-[0_32px_72px_-24px_rgba(29,29,31,0.12)] overflow-hidden"
            >
              {/* Soft subtle stage coordinate pattern */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.35] pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(40, 124, 115, 0.16) 1px, transparent 1px)',
                  backgroundSize: '28px 28px'
                }}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeChapter.id}
                  initial={isReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={isReduced ? undefined : { opacity: 0, scale: 1.02, y: -12 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10"
                >
                  {activeChapter.id === 'connected' && (
                    <ConnectedCareScene progress={smoothProgress} isReduced={isReduced} />
                  )}
                  {activeChapter.id === 'accountability' && (
                    <EcosystemScene progress={smoothProgress} isReduced={isReduced} />
                  )}
                  {activeChapter.id === 'architecture' && (
                    <SecurityArchitectureScene progress={smoothProgress} isReduced={isReduced} />
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
