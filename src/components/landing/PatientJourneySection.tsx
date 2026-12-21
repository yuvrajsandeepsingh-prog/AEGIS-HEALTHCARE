import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  HeartPulse,
  Pill,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  UserRound
} from 'lucide-react';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

interface JourneyStage {
  id: number;
  title: string;
  shortLabel: string;
  role: string;
  roleIcon: React.ComponentType<{ className?: string }>;
  actorName: string;
  timestamp: string;
  headline: string;
  description: string;
  recordChanges: string[];
  previewTitle: string;
  previewMeta: string;
  previewRows: { label: string; value: string }[];
  previewCallout: string;
}

const JOURNEY_STAGES: JourneyStage[] = [
  {
    id: 1,
    title: 'Hospital Admission',
    shortLabel: 'Admission',
    role: 'Hospital Admin',
    roleIcon: Building2,
    actorName: 'Admissions Desk · Fictional Demo',
    timestamp: 'Day 1 · 08:40 AM',
    headline: 'Admission opens a single shared encounter.',
    description:
      'Administrators register the fictional patient encounter, assign a bed in the Cardiology Observation wing, and link the attending physician and charge nurse.',
    recordChanges: [
      'Bed allocated · Ward B · Room 204',
      'Shared patient chart initialized',
      'Initial billing deposit logged in demo ledger'
    ],
    previewTitle: 'Admission Summary · Demo Encounter',
    previewMeta: 'Encounter #SIM-4082 · Fictional Patient',
    previewRows: [
      { label: 'Patient', value: 'Elena Garza (Fictional)' },
      { label: 'Assigned Unit', value: 'Cardiology Obs. · Bed 204' },
      { label: 'Attending Team', value: 'Dr. Marcus Chen · RN Maya Patel' }
    ],
    previewCallout: 'All connected portals now reference Encounter #SIM-4082.'
  },
  {
    id: 2,
    title: 'Clinical Planning',
    shortLabel: 'Planning',
    role: 'Doctor',
    roleIcon: Stethoscope,
    actorName: 'Dr. Marcus Chen · Physician',
    timestamp: 'Day 1 · 10:15 AM',
    headline: 'Orders and prescriptions synchronize immediately.',
    description:
      'The physician reviews baseline observations, drafts the inpatient medication schedule, and publishes bedside monitoring tasks directly to the assigned nurse queue.',
    recordChanges: [
      'Oral medication order added to active list',
      'Scheduled vitals check assigned to ward nurse',
      'Care plan notes appended to clinical timeline'
    ],
    previewTitle: 'Physician Care Plan · Drafted',
    previewMeta: 'Signed by Dr. M. Chen · Demo Order',
    previewRows: [
      { label: 'Medication', value: 'Sample Beta-Blocker · Once Daily' },
      { label: 'Monitoring', value: 'Blood pressure & HR every 4 hrs' },
      { label: 'Assigned To', value: 'RN Maya Patel · Shift A' }
    ],
    previewCallout: 'Task automatically appears in the Nursing Workstation queue.'
  },
  {
    id: 3,
    title: 'Nursing Care',
    shortLabel: 'Nursing',
    role: 'Nurse',
    roleIcon: HeartPulse,
    actorName: 'RN Maya Patel · Nursing',
    timestamp: 'Day 1 · 02:05 PM',
    headline: 'Bedside execution logs the outcome with context.',
    description:
      'At the bedside, the nurse verifies the patient context, records completed medication administration and vital readings, and triggers a patient verification notice.',
    recordChanges: [
      'Dose recorded as administered in timeline',
      'Vitals snapshot attached to encounter',
      '4-hour patient verification window opened'
    ],
    previewTitle: 'Nursing Outcome Log',
    previewMeta: 'Recorded at 02:05 PM · Bed 204',
    previewRows: [
      { label: 'Task Completed', value: 'Scheduled dose & vitals check' },
      { label: 'Vitals Recorded', value: 'BP 122/78 · HR 68 bpm' },
      { label: 'Verification State', value: 'Sent to Patient Portal' }
    ],
    previewCallout: 'Record stays locked to Elena Garza to prevent cross-patient mix-ups.'
  },
  {
    id: 4,
    title: 'Patient Verification',
    shortLabel: 'Verification',
    role: 'Patient',
    roleIcon: UserRound,
    actorName: 'Elena Garza · Patient Portal',
    timestamp: 'Day 1 · 02:42 PM',
    headline: 'Patients review and confirm—or flag a discrepancy.',
    description:
      'Inside the Patient Portal, the patient reviews the plain-language summary of the logged task and chooses to confirm or submit a dispute within the four-hour window.',
    recordChanges: [
      'Plain-language care summary delivered',
      'Countdown displays remaining 4-hour window',
      'Disputes route directly to authorized clinical review'
    ],
    previewTitle: 'Care Verification Request',
    previewMeta: 'Illustrative window · 03:23 remaining',
    previewRows: [
      { label: 'Logged Event', value: 'Afternoon medication & vitals' },
      { label: 'Logged By', value: 'RN Maya Patel' },
      { label: 'Patient Action', value: 'Confirm received or flag issue' }
    ],
    previewCallout: 'Confirmations improve visibility; disputes alert the physician.'
  },
  {
    id: 5,
    title: 'Recovery & Follow-up',
    shortLabel: 'Follow-up',
    role: 'Connected Team',
    roleIcon: CalendarCheck,
    actorName: 'Patient · Physician · Admin',
    timestamp: 'Day 3 · Discharge Prep',
    headline: 'Discharge closes the loop across every portal.',
    description:
      'The care team shares updated home medication instructions, schedules follow-up reminders, releases the hospital bed for turnover, and finalizes the demo billing statement.',
    recordChanges: [
      'Home care schedule synced to Patient Portal',
      'Bed status moved to turnover/cleaning queue',
      'Follow-up reminder & discharge summary archived'
    ],
    previewTitle: 'Discharge & Recovery Summary',
    previewMeta: 'Follow-up planned · Day 10',
    previewRows: [
      { label: 'Home Medications', value: 'Synced with refill reminder' },
      { label: 'Bed Allocation', value: 'Released for sanitization' },
      { label: 'Billing Ledger', value: 'Demo statement reconciled' }
    ],
    previewCallout: 'Complete timeline remains accessible to authorized demo roles.'
  }
];

export const PatientJourneySection: React.FC = () => {
  const isReduced = useReducedMotionPreference();
  const [activeIndex, setActiveIndex] = useState(0);

  const stage = JOURNEY_STAGES[activeIndex];
  const RoleIcon = stage.roleIcon;
  const progressPct = ((activeIndex + 1) / JOURNEY_STAGES.length) * 100;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const section = document.getElementById('patient-journey');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3;
      if (!inView) return;

      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => Math.min(JOURNEY_STAGES.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section
      id="patient-journey"
      className="relative bg-[#FFFFFF] border-b border-[#E2E8ED] py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]">
              Interactive Workflow · Illustrative Simulation
            </p>
            <h2 className="text-3xl sm:text-[44px] font-extrabold tracking-[-0.028em] text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
              One Patient. One Connected Journey.
            </h2>
            <p className="text-[15.5px] text-[#586169] leading-[1.6]">
              Step through a fictional inpatient stay to see how a single event updates the Admin,
              Doctor, Nurse, and Patient workspaces together.
            </p>
          </div>

          <p className="text-xs text-[#586169] bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl px-3.5 py-2 self-start lg:self-end">
            Isolated local simulation · Does not modify demo records
          </p>
        </div>

        {/* Stage Selector Track */}
        <div className="space-y-3">
          <div
            role="tablist"
            aria-label="Patient journey stages"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
          >
            {JOURNEY_STAGES.map((item, idx) => {
              const Icon = item.roleIcon;
              const isActive = idx === activeIndex;
              const isCompleted = idx < activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-2xl p-3.5 text-left transition-all border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73]/40 ${
                    isActive
                      ? 'bg-[#287C73] border-[#287C73] text-white shadow-[0_14px_28px_-12px_rgba(40,124,115,0.48)]'
                      : isCompleted
                        ? 'bg-[#E7F2EE] border-[#D5E8DF] text-[#1D1D1F] hover:border-[#287C73]/40'
                        : 'bg-[#F5F5F7] border-[#E2E8ED] text-[#586169] hover:text-[#1D1D1F] hover:bg-[#FFFFFF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isActive ? 'text-white/85' : isCompleted ? 'text-[#287C73]' : 'text-[#586169]'
                      }`}
                    >
                      Stage 0{item.id}
                    </span>
                    <Icon
                      className={`w-3.5 h-3.5 ${
                        isActive ? 'text-white' : isCompleted ? 'text-[#287C73]' : 'text-[#586169]'
                      }`}
                    />
                  </div>
                  <p className="text-[13px] font-bold leading-snug">{item.shortLabel}</p>
                </button>
              );
            })}
          </div>

          {/* Continuous Stage Progress Bar */}
          <div className="h-1.5 rounded-full bg-[#E7F2EE] overflow-hidden">
            <motion.div
              className="h-full bg-[#287C73] rounded-full"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: isReduced ? 0 : 0.35, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Active Stage Content Card */}
        <div className="rounded-[28px] bg-[#F5F5F7] border border-[#E2E8ED] p-6 sm:p-8 lg:p-10 shadow-[0_24px_64px_-34px_rgba(29,29,31,0.14)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={isReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              {/* Left Narrative Column */}
              <div className="lg:col-span-6 space-y-5 text-left">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#287C73]">
                  <RoleIcon className="w-4 h-4" />
                  <span>{stage.role}</span>
                  <span aria-hidden="true" className="text-[#CBD5DB]">
                    ·
                  </span>
                  <span className="text-[#586169] font-medium">{stage.actorName}</span>
                  <span aria-hidden="true" className="text-[#CBD5DB]">
                    ·
                  </span>
                  <span className="text-[#586169] font-medium tabular-nums">{stage.timestamp}</span>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-2xl sm:text-[30px] font-extrabold text-[#1D1D1F] tracking-tight leading-[1.15]">
                    {stage.id}. {stage.title}
                  </h3>
                  <p className="text-base font-semibold text-[#287C73]">{stage.headline}</p>
                  <p className="text-[15px] text-[#586169] leading-[1.65] max-w-[56ch]">
                    {stage.description}
                  </p>
                </div>

                <ul className="space-y-2.5 pt-1">
                  {stage.recordChanges.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#1D1D1F]">
                      <CheckCircle2 className="w-4 h-4 text-[#287C73] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right Compact UI Preview */}
              <div className="lg:col-span-6">
                <div className="rounded-[24px] bg-[#FFFFFF] border border-[#E2E8ED] p-5 sm:p-6 shadow-[0_20px_50px_-24px_rgba(29,29,31,0.14)] space-y-5 text-left">
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2E8ED]">
                    <div>
                      <p className="text-[15px] font-bold text-[#1D1D1F]">{stage.previewTitle}</p>
                      <p className="text-xs text-[#586169] mt-0.5 tabular-nums">
                        {stage.previewMeta}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0">
                      {stage.id === 2 ? (
                        <Pill className="w-4 h-4" />
                      ) : stage.id === 4 ? (
                        <ClipboardCheck className="w-4 h-4" />
                      ) : (
                        <ShieldCheck className="w-4 h-4" />
                      )}
                    </div>
                  </div>

                  <dl className="divide-y divide-[#F0F3F5]">
                    {stage.previewRows.map((row) => (
                      <div
                        key={row.label}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                      >
                        <dt className="text-xs font-medium text-[#586169]">{row.label}</dt>
                        <dd className="text-[13.5px] font-semibold text-[#1D1D1F] sm:text-right">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="rounded-xl bg-[#E7F2EE] border border-[#D5E8DF] px-4 py-3 text-xs font-medium text-[#1F655D]">
                    {stage.previewCallout}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="mt-8 pt-6 border-t border-[#E2E8ED] flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#586169] tabular-nums">
              Stage {activeIndex + 1} of {JOURNEY_STAGES.length} · Use arrow keys or buttons to
              explore
            </p>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveIndex(0)}
                disabled={activeIndex === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8ED] bg-[#FFFFFF] hover:bg-[#E7F2EE] text-xs font-semibold text-[#1D1D1F] disabled:opacity-45 disabled:hover:bg-[#FFFFFF] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                disabled={activeIndex === 0}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#E2E8ED] bg-[#FFFFFF] hover:bg-[#E7F2EE] text-xs font-semibold text-[#1D1D1F] disabled:opacity-45 disabled:hover:bg-[#FFFFFF] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => Math.min(JOURNEY_STAGES.length - 1, prev + 1))
                }
                disabled={activeIndex === JOURNEY_STAGES.length - 1}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-xs font-semibold text-white disabled:opacity-45 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
