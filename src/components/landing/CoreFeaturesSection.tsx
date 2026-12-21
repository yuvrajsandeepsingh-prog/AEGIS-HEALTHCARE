import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Box,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Lock,
  Pill,
  Sparkles
} from 'lucide-react';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

interface CoreFeatureItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CORE_FEATURES: CoreFeatureItem[] = [
  {
    id: 'anatomy',
    title: 'Interactive 3D Anatomy Map',
    category: 'Patient Experience',
    summary: 'Explore linked medications, notes, and recovery sites visually on an anatomical model.',
    detail:
      'Designed inside the Patient Portal to make medical history easier to scan than dense tables. The landing page keeps initial load light and loads 3D only when requested.',
    icon: Box
  },
  {
    id: 'verification',
    title: 'Four-Hour Care Verification',
    category: 'Transparency',
    summary: 'Patients confirm or dispute logged bedside tasks during an illustrative four-hour window.',
    detail:
      'Encourages transparent communication between nursing teams, patients, and supervising physicians without interrupting active clinical care.',
    icon: ClipboardCheck
  },
  {
    id: 'prescriptions',
    title: 'Digital Prescription Synchronization',
    category: 'Clinical Flow',
    summary: 'Physician prescriptions flow cleanly into nursing administration queues and patient schedules.',
    detail:
      'Reduces duplicate data entry by using one shared source of truth across demo portals with dosing timing and status preserved.',
    icon: FileText
  },
  {
    id: 'inventory',
    title: 'Medication and Inventory Management',
    category: 'Operations',
    summary: 'Track active medications, administration history, refills, and ward-level availability.',
    detail:
      'Helps teams spot refill reminders and reconcile doses given against the physician-authored schedule.',
    icon: Pill
  },
  {
    id: 'timeline',
    title: 'Connected Clinical Timeline',
    category: 'Shared Record',
    summary: 'A chronological feed uniting admissions, doses, vitals, verifications, and follow-up notes.',
    detail:
      'Every role inspects the same sequence of events formatted clearly for their workflow, eliminating conflicting status views.',
    icon: Activity
  },
  {
    id: 'ai-info',
    title: 'AI-Assisted Clinical Information',
    category: 'Reference Aid',
    summary: 'Contextual plain-language explanations and workflow assistance integrated inside portals.',
    detail:
      'Provided strictly as an educational prototype helper inside demo dashboards—not a substitute for licensed medical judgment or diagnosis.',
    icon: Sparkles
  },
  {
    id: 'analytics',
    title: 'Hospital Operations and Financial Analytics',
    category: 'Administration',
    summary: 'Aligned ward occupancy, unallocated bed queues, billing, refunds, and insurance settlements.',
    detail:
      'Dashboard totals reconcile directly against underlying demo transactions and bed records so figures remain consistent across tabs.',
    icon: BarChart3
  },
  {
    id: 'rbac',
    title: 'Role-Based Demo Workspaces',
    category: 'Access Model',
    summary: 'Distinct views for Patient, Doctor, Nurse, Admin, and pending credential review accounts.',
    detail:
      'Demonstrates clear UI separation and workflow routing between roles using fictional in-browser prototype accounts.',
    icon: Lock
  }
];

export const CoreFeaturesSection: React.FC = () => {
  const isReduced = useReducedMotionPreference();
  const [expandedId, setExpandedId] = useState<string>('anatomy');

  return (
    <section
      id="core-features"
      className="relative bg-[#FFFFFF] border-b border-[#E2E8ED] py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Sticky Header */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4 text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]">
              Core Platform Capabilities
            </p>
            <h2 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.025em] text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
              Eight workflows, one shared foundation.
            </h2>
            <p className="text-[15px] text-[#586169] leading-[1.65]">
              Select any capability to inspect how it connects across the Patient, Doctor, Nurse,
              and Admin prototype workspaces.
            </p>
          </div>

          {/* Right Asymmetric Interactive Feature List */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CORE_FEATURES.map((feature) => {
              const Icon = feature.icon;
              const isExpanded = expandedId === feature.id;
              return (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? '' : feature.id)}
                  aria-expanded={isExpanded}
                  className={`group rounded-[24px] p-6 text-left border transition-all cursor-pointer flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73]/40 ${
                    isExpanded
                      ? 'bg-[#E7F2EE]/65 border-[#287C73]/40 shadow-[0_18px_40px_-26px_rgba(40,124,115,0.38)]'
                      : 'bg-[#F5F5F7] border-[#E2E8ED] hover:bg-[#FFFFFF] hover:border-[#287C73]/30'
                  }`}
                >
                  <div className="space-y-4 w-full">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isExpanded
                            ? 'bg-[#287C73] text-white'
                            : 'bg-[#FFFFFF] border border-[#E2E8ED] text-[#287C73]'
                        }`}
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#586169] transition-transform duration-200 mt-1 shrink-0 ${
                          isExpanded ? 'rotate-180 text-[#287C73]' : ''
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#287C73]">
                        {feature.category}
                      </p>
                      <h3 className="text-[16.5px] font-bold text-[#1D1D1F] leading-snug">
                        {feature.title}
                      </h3>
                      <p className="text-[13.5px] text-[#586169] leading-relaxed">
                        {feature.summary}
                      </p>
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={isReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
                          animate={isReduced ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                          exit={isReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3 border-t border-[#D5E8DF] text-[13px] text-[#1D1D1F]/85 leading-relaxed">
                            {feature.detail}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
