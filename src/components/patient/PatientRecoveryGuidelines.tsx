import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Footprints,
  Bandage,
  Utensils,
  ClipboardList,
  AlertTriangle
} from 'lucide-react';

interface PatientRecoveryGuidelinesProps {
  procedureName?: string;
  hospitalName?: string;
  onViewJourney: () => void;
  defaultExpanded?: boolean;
}

interface GuidelineSection {
  id: string;
  title: string;
  summary: string;
  points: string[];
  icon: React.ElementType;
  tone?: 'default' | 'warning';
}

const DEFAULT_SECTIONS: GuidelineSection[] = [
  {
    id: 'activity',
    title: 'Activity & Mobility',
    summary: 'Light walking permitted; avoid heavy lifting.',
    points: [
      'Take short, gentle walks indoors or outside to support circulation and recovery.',
      'Avoid lifting more than 10 lbs (4.5 kg) until your 2-week follow-up clearance.',
      'Rest when you feel tired and avoid driving while taking prescription pain medicine.'
    ],
    icon: Footprints
  },
  {
    id: 'incision',
    title: 'Incision Care',
    summary: 'Keep dressings clean and dry.',
    points: [
      'Gentle showering is permitted; pat the incision sites dry with a clean towel.',
      'Do not soak in baths, swimming pools, or hot tubs until your doctor clears the incisions.',
      'Avoid applying lotions, ointments, or tight clothing directly over the wound sites.'
    ],
    icon: Bandage
  },
  {
    id: 'diet',
    title: 'Dietary Guidance',
    summary: 'Start with a low-fat, balanced diet.',
    points: [
      'Eat smaller, frequent meals and avoid greasy, fried, or very spicy foods during week 1.',
      'Stay well hydrated with water, clear broths, or herbal teas throughout the day.',
      'Gradually reintroduce lean proteins, fruits, vegetables, and whole-grain fiber as tolerated.'
    ],
    icon: Utensils
  },
  {
    id: 'instructions',
    title: 'Recovery Instructions',
    summary: 'Follow your medication schedule and track symptoms.',
    points: [
      'Take prescribed medications at their scheduled times and record each dose in your dashboard.',
      'Log your daily pain level, mobility, and wellbeing so your care team can spot trends early.',
      'Bring your current medication boxes to your post-discharge follow-up appointment.'
    ],
    icon: ClipboardList
  },
  {
    id: 'warnings',
    title: 'Warning Signs',
    summary: 'Contact your care team promptly if symptoms worsen.',
    points: [
      'Fever above 38.0 °C (100.4 °F) or chills that do not improve with rest.',
      'Increasing redness, swelling, warmth, or unusual drainage around an incision site.',
      'Severe or worsening abdominal pain, persistent nausea, vomiting, or yellowing of skin/eyes.'
    ],
    icon: AlertTriangle,
    tone: 'warning'
  }
];

export const PatientRecoveryGuidelines: React.FC<PatientRecoveryGuidelinesProps> = ({
  procedureName,
  hospitalName,
  onViewJourney,
  defaultExpanded = false
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [openSectionId, setOpenSectionId] = useState<string>('activity');

  useEffect(() => {
    if (defaultExpanded) {
      setIsExpanded(true);
    }
  }, [defaultExpanded]);

  return (
    <section
      id="post-discharge-guidelines"
      className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">
              Post-Discharge Recovery Companion
            </h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#E7F2EE] text-[#287C73] text-xs font-medium">
              Active Plan
            </span>
          </div>
          <p className="text-[15px] text-[#626B73]">
            {procedureName
              ? `Guidance for ${procedureName}${hospitalName ? ` · ${hospitalName}` : ''}.`
              : 'Essential self-care guidance for your recovery at home.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#E7F2EE] hover:bg-[#D5E8DF] text-[#287C73] text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>{isExpanded ? 'Hide Recovery Guidelines' : 'View Recovery Guidelines'}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onViewJourney}
            className="inline-flex items-center gap-1 text-sm font-medium text-[#626B73] hover:text-[#287C73] transition-colors cursor-pointer"
          >
            <span>Hospital Journey</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Compact Key Takeaways Strip when Collapsed */}
      {!isExpanded && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E2E8ED] text-sm">
          <div>
            <span className="block text-xs font-medium text-[#626B73]">Activity & Mobility</span>
            <span className="font-medium text-[#1D1D1F]">Light walking; no heavy lifting</span>
          </div>
          <div>
            <span className="block text-xs font-medium text-[#626B73]">Incision Care</span>
            <span className="font-medium text-[#1D1D1F]">Keep dressings clean & dry</span>
          </div>
          <div>
            <span className="block text-xs font-medium text-[#626B73]">Dietary Guidance</span>
            <span className="font-medium text-[#1D1D1F]">Low-fat diet & steady hydration</span>
          </div>
        </div>
      )}

      {/* Expandable Structured Accordion */}
      {isExpanded && (
        <div className="pt-3 border-t border-[#E2E8ED] divide-y divide-[#E2E8ED]">
          {DEFAULT_SECTIONS.map((section) => {
            const Icon = section.icon;
            const isOpen = openSectionId === section.id;
            const isWarning = section.tone === 'warning';

            return (
              <div key={section.id} className="py-1">
                <button
                  type="button"
                  onClick={() => setOpenSectionId(isOpen ? '' : section.id)}
                  aria-expanded={isOpen}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isWarning
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-[#F5F5F7] text-[#287C73]'
                      }`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`block text-[15px] font-semibold ${
                          isWarning ? 'text-rose-900' : 'text-[#1D1D1F]'
                        } group-hover:text-[#287C73] transition-colors`}
                      >
                        {section.title}
                      </span>
                      <span className="block text-xs text-[#626B73] truncate">
                        {section.summary}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#626B73] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <ul className="pb-3.5 pl-12 pr-4 space-y-2 text-[15px] text-[#626B73] leading-relaxed list-disc">
                    {section.points.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
