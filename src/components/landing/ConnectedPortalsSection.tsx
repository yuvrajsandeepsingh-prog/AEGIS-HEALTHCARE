import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  HeartPulse,
  Stethoscope,
  UserRound
} from 'lucide-react';
import type { LandingRoleKey } from './HeroSection';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

interface ConnectedPortalsSectionProps {
  onQuickRoleLogin: (role: LandingRoleKey) => void;
}

interface PortalShowcaseItem {
  role: LandingRoleKey;
  tabLabel: string;
  title: string;
  tagline: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  highlights: string[];
  previewHeader: string;
  previewSub: string;
  previewNav: string[];
  previewCards: { label: string; value: string; note: string }[];
  previewRows: { title: string; meta: string; status: string }[];
}

const PORTALS: PortalShowcaseItem[] = [
  {
    role: 'patient',
    tabLabel: 'Patient',
    title: 'Patient Portal',
    tagline:
      'A calm personal health workspace designed so patients can follow care without medical clutter.',
    ctaLabel: 'Explore Patient Portal',
    icon: UserRound,
    highlights: [
      'Compact Action Center grouping critical attention items and reminders',
      'Active prescriptions, dosing schedules, and medication history',
      'Four-hour care verification prompts with confirm or dispute actions',
      'Interactive 3D body map linked to observations and recovery notes',
      'Smart Care Timeline, notifications, and multilingual support'
    ],
    previewHeader: 'Good morning, Elena',
    previewSub: 'Cardiology Follow-up · Illustrative preview',
    previewNav: ['Overview', 'Medications', 'Body Map', 'Care Timeline'],
    previewCards: [
      { label: 'Active Meds', value: '3', note: 'Next dose at 8:00 PM' },
      { label: 'Verify Window', value: '1', note: 'Needs review · 3h left' }
    ],
    previewRows: [
      { title: 'Afternoon vitals & dose check', meta: 'Logged by RN Maya Patel', status: 'Verify' },
      { title: 'Sample Beta-Blocker refill', meta: '7 days remaining', status: 'Reminder' },
      { title: 'Cardiology follow-up summary', meta: 'Dr. Marcus Chen', status: 'Updated' }
    ]
  },
  {
    role: 'doctor',
    tabLabel: 'Doctor',
    title: 'Doctor Portal',
    tagline:
      'A focused physician workstation built to reduce scrolling across charts, orders, and escalations.',
    ctaLabel: 'Explore Doctor Portal',
    icon: Stethoscope,
    highlights: [
      'Daily patient roster with AM/PM schedule sorting and acuity filters',
      'Structured prescription drafting synced directly to patient and nurse views',
      'Complete patient charts with diagnostic reports and clinical history',
      'Disputed care verification review queue with audit trail context',
      'AI-assisted clinical information panels for quick reference'
    ],
    previewHeader: 'Dr. Chen · Physician Workspace',
    previewSub: 'Morning Rounds · Fictional demo schedule',
    previewNav: ['Action Center', 'Patients', 'Orders', 'Disputes'],
    previewCards: [
      { label: 'Active Roster', value: '12', note: '3 priority reviews' },
      { label: 'Open Disputes', value: '2', note: 'From 4-hr care loop' }
    ],
    previewRows: [
      { title: 'Order signed · Bed 204', meta: 'Synced to Nursing Queue', status: 'Active' },
      { title: 'Care discrepancy flagged', meta: 'Awaiting physician note', status: 'Review' },
      { title: 'Diagnostic report attached', meta: 'Shared with Patient Chart', status: 'Ready' }
    ]
  },
  {
    role: 'nurse',
    tabLabel: 'Nurse',
    title: 'Nurse Portal',
    tagline:
      'A reliable bedside nursing workstation with strict patient context isolation and rapid charting.',
    ctaLabel: 'Explore Nurse Portal',
    icon: HeartPulse,
    highlights: [
      'Strict patient-scoped task queues eliminating cross-patient mix-ups',
      'Ward filtering separating active inpatient beds from home care follow-ups',
      'Fast outcome recording for medications, injections, and vital signs',
      'Automatic dispatch of four-hour patient care verification requests',
      'Synchronized shift handoff notes and Smart Care Timeline entries'
    ],
    previewHeader: 'RN Patel · Ward Workstation',
    previewSub: 'Current Ward Filter · Fictional demo patients',
    previewNav: ['Ward List', 'Due Tasks', 'Vitals', 'Timeline'],
    previewCards: [
      { label: 'Current Ward', value: '6', note: 'Active assigned beds' },
      { label: 'Due Next Hour', value: '4', note: 'Scoped to selected patient' }
    ],
    previewRows: [
      { title: 'Bed 204 · Medication round', meta: 'Patient context locked', status: 'Due' },
      { title: 'Vitals snapshot logged', meta: 'Verification prompt sent', status: 'Done' },
      { title: 'Home care follow-up call', meta: 'Separate filter queue', status: 'Scheduled' }
    ]
  },
  {
    role: 'admin',
    tabLabel: 'Admin',
    title: 'Hospital Admin Portal',
    tagline:
      'A data-driven command center aligning admissions, ward capacity, staffing, and billing reconciliation.',
    ctaLabel: 'Explore Admin Portal',
    icon: Building2,
    highlights: [
      'Reconciled bed inventory across wards with unallocated inpatient allocation',
      'Doctor and nurse credential verification workflow (including pending test)',
      'Admission and discharge coordination synchronized with clinical rosters',
      'Billing, deposits, partial refunds, expenses, and insurance claim tracking',
      'Centralized financial overview and administrative audit logging'
    ],
    previewHeader: 'Hospital Command Center',
    previewSub: 'Operations & Finance · Fictional demo data',
    previewNav: ['Overview', 'Beds & Wards', 'Staff', 'Finance'],
    previewCards: [
      { label: 'Ward Capacity', value: '105', note: 'Reconciled bed inventory' },
      { label: 'Ledger State', value: 'Synced', note: 'Refunds & deposits aligned' }
    ],
    previewRows: [
      { title: 'Bed allocation queue', meta: 'Assign awaiting inpatients', status: 'Open' },
      { title: 'Pending doctor credential', meta: 'Dr. Jenkins review demo', status: 'Pending' },
      { title: 'Insurance settlement batch', meta: 'Reflected in monthly totals', status: 'Matched' }
    ]
  }
];

export const ConnectedPortalsSection: React.FC<ConnectedPortalsSectionProps> = ({
  onQuickRoleLogin
}) => {
  const isReduced = useReducedMotionPreference();
  const [selectedRole, setSelectedRole] = useState<LandingRoleKey>('patient');

  const activePortal = PORTALS.find((p) => p.role === selectedRole) ?? PORTALS[0];
  const PortalIcon = activePortal.icon;

  return (
    <section
      id="connected-healthcare"
      className="relative bg-[#F5F5F7] border-b border-[#E2E8ED] py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Heading + Role Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]">
              Four Connected Workspaces
            </p>
            <h2 className="text-3xl sm:text-[42px] font-extrabold tracking-[-0.025em] text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
              Built for every role around the patient.
            </h2>
            <p className="text-[15.5px] text-[#586169] leading-[1.6]">
              Each portal shows only what that role needs—while staying synchronized with the same
              underlying demo records.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Explore role portals"
            className="inline-flex flex-wrap items-center gap-1.5 bg-[#FFFFFF] border border-[#E2E8ED] p-1.5 rounded-2xl self-start lg:self-end shadow-xs"
          >
            {PORTALS.map((portal) => {
              const Icon = portal.icon;
              const isActive = portal.role === selectedRole;
              return (
                <button
                  key={portal.role}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedRole(portal.role)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#287C73] text-white shadow-[0_8px_18px_-8px_rgba(40,124,115,0.5)]'
                      : 'text-[#586169] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{portal.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Portal Showcase */}
        <div className="rounded-[30px] bg-[#FFFFFF] border border-[#E2E8ED] p-6 sm:p-8 lg:p-10 shadow-[0_26px_68px_-34px_rgba(29,29,31,0.14)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePortal.role}
              initial={isReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
            >
              {/* Left Role Features */}
              <div className="lg:col-span-5 space-y-6 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0">
                    <PortalIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl sm:text-[28px] font-extrabold text-[#1D1D1F] tracking-tight">
                    {activePortal.title}
                  </h3>
                </div>

                <p className="text-[15px] text-[#586169] leading-[1.62]">{activePortal.tagline}</p>

                <ul className="space-y-3">
                  {activePortal.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[14px] text-[#1D1D1F] leading-snug"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#287C73] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onQuickRoleLogin(activePortal.role)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold shadow-[0_12px_26px_-10px_rgba(40,124,115,0.45)] transition-all cursor-pointer"
                  >
                    <span>{activePortal.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Styled Portal Preview Mockup */}
              <div className="lg:col-span-7">
                <div className="rounded-[24px] bg-[#F5F5F7] border border-[#E2E8ED] p-4 sm:p-5 text-left space-y-4">
                  {/* Mock Top Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFFFF] rounded-2xl border border-[#E2E8ED] px-4 py-3.5">
                    <div>
                      <p className="text-[14.5px] font-bold text-[#1D1D1F]">
                        {activePortal.previewHeader}
                      </p>
                      <p className="text-[11.5px] text-[#586169]">{activePortal.previewSub}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#586169]">
                      {activePortal.previewNav.map((navItem, i) => (
                        <span
                          key={navItem}
                          className={
                            i === 0 ? 'text-[#287C73] underline underline-offset-4' : 'text-[#586169]'
                          }
                        >
                          {navItem}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Mock KPI Cards */}
                  <div className="grid grid-cols-2 gap-3">
                    {activePortal.previewCards.map((card) => (
                      <div
                        key={card.label}
                        className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] p-4 space-y-1"
                      >
                        <p className="text-[11.5px] font-semibold text-[#586169]">{card.label}</p>
                        <p className="text-2xl font-extrabold text-[#1D1D1F] tabular-nums tracking-tight">
                          {card.value}
                        </p>
                        <p className="text-[11.5px] text-[#287C73] font-medium">{card.note}</p>
                      </div>
                    ))}
                  </div>

                  {/* Mock Action Rows */}
                  <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8ED] divide-y divide-[#F0F3F5]">
                    {activePortal.previewRows.map((row) => (
                      <div
                        key={row.title}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1D1D1F] truncate">
                            {row.title}
                          </p>
                          <p className="text-[11.5px] text-[#586169] truncate">{row.meta}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#287C73] shrink-0">
                          {row.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
