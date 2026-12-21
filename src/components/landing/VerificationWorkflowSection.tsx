import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ClipboardList,
  HeartPulse,
  ShieldAlert,
  Stethoscope,
  UserCheck
} from 'lucide-react';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

type VerificationSimState = 'active' | 'confirmed' | 'disputed' | 'expired';

const WORKFLOW_STEPS = [
  {
    icon: Stethoscope,
    label: 'Doctor assigns care',
    detail: 'Order added to ward queue'
  },
  {
    icon: HeartPulse,
    label: 'Nurse records outcome',
    detail: 'Dose or task logged with time'
  },
  {
    icon: ClipboardList,
    label: 'Patient receives request',
    detail: '4-hour response window opens'
  },
  {
    icon: UserCheck,
    label: 'Confirm or dispute',
    detail: 'Patient submits observation'
  },
  {
    icon: ShieldAlert,
    label: 'Clinical review',
    detail: 'Authorized clinician follows up'
  }
];

const STATE_CONFIG: Record<
  VerificationSimState,
  {
    tabLabel: string;
    heading: string;
    summary: string;
    outcomeLabel: string;
    nextAction: string;
    displayTime: string;
    accentClass: string;
    panelClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  active: {
    tabLabel: 'Active Window',
    heading: 'Awaiting patient confirmation',
    summary:
      'The bedside task has been logged by the nurse. For the next four hours, the patient can review the plain-language summary and confirm receipt or report an issue.',
    outcomeLabel: 'Countdown running (illustrative timer)',
    nextAction: 'Patient chooses Confirm or Dispute inside the Patient Portal.',
    displayTime: '03:42:18',
    accentClass: 'text-[#287C73]',
    panelClass: 'bg-[#E7F2EE] border-[#D5E8DF] text-[#1F655D]',
    icon: Clock
  },
  confirmed: {
    tabLabel: 'Confirmed',
    heading: 'Patient confirmed logged care',
    summary:
      'The confirmation timestamp is appended to the shared encounter timeline so both the patient and care team see that the logged activity was acknowledged.',
    outcomeLabel: 'Recorded on shared timeline',
    nextAction: 'No escalation needed; record stays visible in history.',
    displayTime: 'Confirmed',
    accentClass: 'text-[#287C73]',
    panelClass: 'bg-[#E7F2EE] border-[#D5E8DF] text-[#1F655D]',
    icon: CheckCircle2
  },
  disputed: {
    tabLabel: 'Disputed',
    heading: 'Discrepancy flagged for clinical review',
    summary:
      'The patient reported a difference between what was logged and what they experienced. The item surfaces as a priority alert in the Doctor Action Center for follow-up.',
    outcomeLabel: 'Routed to authorized physician review',
    nextAction: 'Physician reviews notes, nursing log, and patient comment.',
    displayTime: 'Escalated',
    accentClass: 'text-amber-700',
    panelClass: 'bg-amber-50 border-amber-200 text-amber-900',
    icon: AlertTriangle
  },
  expired: {
    tabLabel: 'Expired',
    heading: 'Verification window elapsed',
    summary:
      'If four hours pass with no patient response, the prompt closes automatically without blocking ongoing clinical care. The record remains marked as unconfirmed.',
    outcomeLabel: 'Window closed without response',
    nextAction: 'Care continues normally; clinician can review history anytime.',
    displayTime: '00:00:00',
    accentClass: 'text-[#586169]',
    panelClass: 'bg-[#F5F5F7] border-[#E2E8ED] text-[#586169]',
    icon: Clock
  }
};

function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

export const VerificationWorkflowSection: React.FC = () => {
  const isReduced = useReducedMotionPreference();
  const [simState, setSimState] = useState<VerificationSimState>('active');
  const [secondsLeft, setSecondsLeft] = useState(3 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    if (simState !== 'active' || isReduced) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [simState, isReduced]);

  const current = STATE_CONFIG[simState];
  const StateIcon = current.icon;
  const shownTimer = simState === 'active' ? formatSeconds(secondsLeft) : current.displayTime;

  return (
    <section
      id="verification-workflow"
      className="relative bg-[#FFFFFF] border-b border-[#E2E8ED] py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Heading */}
        <div className="max-w-3xl space-y-3 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]">
            Accountability Model · How It Works
          </p>
          <h2 className="text-3xl sm:text-[42px] font-extrabold tracking-[-0.025em] text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
            Four-hour care verification.
          </h2>
          <p className="text-[15.5px] text-[#586169] leading-[1.62] max-w-[60ch]">
            A transparent feedback loop designed to bring patients into the conversation after
            bedside care is logged—without interrupting clinical delivery.
          </p>
        </div>

        {/* 5-Step Flow Diagram */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {WORKFLOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.label}
                className="relative rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED] p-5 text-left flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E2E8ED] text-[#287C73] flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#586169] tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-[14.5px] font-bold text-[#1D1D1F] leading-snug">
                    {step.label}
                  </h3>
                  <p className="text-xs text-[#586169] leading-relaxed">{step.detail}</p>
                </div>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden lg:block w-4 h-4 text-[#287C73]/60 absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 bg-[#FFFFFF] rounded-full p-0.5 border border-[#E2E8ED]"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Interactive State Simulator */}
        <div className="rounded-[28px] bg-[#F5F5F7] border border-[#E2E8ED] p-6 sm:p-8 lg:p-10 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8ED] pb-5">
            <div className="text-left">
              <h3 className="text-lg font-bold text-[#1D1D1F]">
                Simulate verification window states
              </h3>
              <p className="text-xs text-[#586169] mt-0.5">
                Interactive preview using fictional demo state only
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Verification state simulation"
              className="flex flex-wrap items-center gap-1.5 bg-[#FFFFFF] border border-[#E2E8ED] p-1 rounded-2xl self-start sm:self-center"
            >
              {(['active', 'confirmed', 'disputed', 'expired'] as VerificationSimState[]).map(
                (key) => {
                  const active = simState === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSimState(key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#287C73] text-white shadow-sm'
                          : 'text-[#586169] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {STATE_CONFIG[key].tabLabel}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={simState}
              initial={isReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left"
            >
              {/* Left Timer Readout */}
              <div className="lg:col-span-4 rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] p-6 space-y-3 shadow-[0_14px_34px_-22px_rgba(29,29,31,0.16)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#586169]">
                  <StateIcon className={`w-4 h-4 ${current.accentClass}`} />
                  <span>{current.tabLabel}</span>
                </div>
                <p
                  className={`text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums ${current.accentClass}`}
                >
                  {shownTimer}
                </p>
                <p className="text-xs text-[#586169]">{current.outcomeLabel}</p>
              </div>

              {/* Right Explanation */}
              <div className="lg:col-span-8 space-y-4">
                <h4 className="text-xl sm:text-2xl font-bold text-[#1D1D1F] tracking-tight">
                  {current.heading}
                </h4>
                <p className="text-[15px] text-[#586169] leading-[1.65] max-w-[62ch]">
                  {current.summary}
                </p>
                <div
                  className={`rounded-xl border px-4 py-3 text-xs sm:text-[13px] font-medium ${current.panelClass}`}
                >
                  Next step: {current.nextAction}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Honest Prototype Disclaimer */}
          <p className="pt-4 border-t border-[#E2E8ED] text-xs text-[#586169] leading-relaxed text-left">
            Important prototype note: Patient confirmation alone does not guarantee clinical
            correctness, medication safety, or absence of error. This four-hour verification flow is
            a conceptual demonstration and is not clinically validated for real patient care.
          </p>
        </div>
      </div>
    </section>
  );
};
