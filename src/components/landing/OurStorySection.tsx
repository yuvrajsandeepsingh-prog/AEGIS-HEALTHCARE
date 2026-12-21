import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, FileStack, GitMerge, Pill, Users } from 'lucide-react';
import storyTeamImg from '../../assets/images/story_clinical_team_1797838400889.jpg';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

const STORY_PILLARS = [
  {
    icon: FileStack,
    title: 'From fragmented records to one timeline',
    description:
      'Instead of scattering lab notes, medications, and bedside updates across disconnected tools, every role references one shared chronological chart.'
  },
  {
    icon: GitMerge,
    title: 'Coordinated clinical handoffs',
    description:
      'Physicians author orders and prescriptions that flow directly into nursing task queues and update the patient schedule automatically.'
  },
  {
    icon: Pill,
    title: 'Clear medication adherence tracking',
    description:
      'Patients and care teams see active dosages, administration history, and refill reminders from the same synchronized medication list.'
  },
  {
    icon: CheckCircle2,
    title: 'Patients participate in care verification',
    description:
      'When care is logged, patients can confirm what happened or flag a discrepancy within four hours so authorized clinicians can review it.'
  },
  {
    icon: Users,
    title: 'Transparent administrative operations',
    description:
      'Bed capacity, staff credentials, and billing records stay aligned with admissions and discharges without disconnected spreadsheet updates.'
  }
];

export const OurStorySection: React.FC = () => {
  const isReduced = useReducedMotionPreference();
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="our-story"
      className="relative bg-[#F5F5F7] border-b border-[#E2E8ED] py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Sticky Editorial Visual */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-3 text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]">
                Why AegisHealth Exists
              </p>
              <h2 className="text-3xl sm:text-[42px] font-extrabold tracking-[-0.025em] text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
                Healthcare fails when teams work from different stories.
              </h2>
              <p className="text-[15.5px] text-[#586169] leading-[1.65]">
                In a busy hospital, a single missed handoff between prescribing, bedside nursing,
                patient awareness, and administration can break trust. AegisHealth models what
                happens when every portal stays synchronized around the patient.
              </p>
            </div>

            <div className="rounded-[24px] overflow-hidden border border-[#E2E8ED] bg-[#E7F2EE] shadow-[0_24px_60px_-28px_rgba(29,29,31,0.18)] aspect-[4/3]">
              {!imageFailed ? (
                <img
                  src={storyTeamImg}
                  alt="Doctor, nurse, and patient collaborating with a tablet around a shared digital healthcare record"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#E7F2EE] to-[#D5E8DF]">
                  <Users className="w-10 h-10 text-[#287C73] mb-3" />
                  <p className="text-sm font-bold text-[#1D1D1F]">
                    Connected Care Collaboration
                  </p>
                  <p className="text-xs text-[#586169] mt-1 max-w-xs">
                    Physicians, nurses, patients, and hospital administrators working from one
                    shared prototype record.
                  </p>
                </div>
              )}
            </div>

            <p className="text-xs text-[#586169] leading-relaxed">
              Concept illustration · AegisHealth is an interactive prototype using fictional
              clinical records to demonstrate role-based coordination.
            </p>
          </div>

          {/* Right Narrative Chapters */}
          <div className="lg:col-span-7 divide-y divide-[#E2E8ED] border-t border-b border-[#E2E8ED] bg-[#FFFFFF] rounded-[28px] border shadow-[0_18px_50px_-30px_rgba(29,29,31,0.12)] px-6 sm:px-9">
            {STORY_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.article
                  key={pillar.title}
                  initial={isReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.04 }}
                  className="py-7 sm:py-8 flex items-start gap-5 text-left"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#586169] tabular-nums">
                      0{idx + 1}
                    </p>
                    <h3 className="text-lg sm:text-[19px] font-bold text-[#1D1D1F] tracking-tight">
                      {pillar.title}
                    </h3>
                    <p className="text-[14.5px] text-[#586169] leading-[1.62] max-w-[60ch]">
                      {pillar.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
