import React from 'react';
import { PrescriptionMedication } from '../../types';
import { Pill, Syringe, Sparkles, HelpCircle } from 'lucide-react';

interface MedicationThumbnailProps {
  medication: PrescriptionMedication;
  size?: 'sm' | 'md' | 'lg';
  showDisclaimerText?: boolean;
}

export const MedicationThumbnail: React.FC<MedicationThumbnailProps> = ({
  medication,
  size = 'md',
  showDisclaimerText = false
}) => {
  const isInjection = medication.form === 'injection' || medication.name.toLowerCase().includes('enoxaparin');
  const isCipro = medication.name.toLowerCase().includes('cipro');
  const isCoCodamol = medication.name.toLowerCase().includes('codeine') || medication.name.toLowerCase().includes('acetaminophen');
  const isPantoprazole = medication.name.toLowerCase().includes('pantoprazole');

  const dimensionClasses = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-20 h-20'
  }[size];

  return (
    <div className="relative group shrink-0">
      <div
        className={`${dimensionClasses} rounded-2xl flex items-center justify-center relative overflow-hidden border shadow-xs transition-transform duration-200 group-hover:scale-102 ${
          isInjection
            ? 'bg-gradient-to-br from-indigo-50 via-slate-50 to-indigo-100 border-indigo-200 text-indigo-700'
            : isCoCodamol
            ? 'bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 border-amber-200 text-amber-800'
            : isPantoprazole
            ? 'bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100 border-emerald-200 text-emerald-800'
            : 'bg-gradient-to-br from-teal-50 via-cyan-50 to-teal-100 border-teal-200 text-teal-800'
        }`}
        title="Generic illustrative rendering · Not an actual photograph of the physical medicine"
      >
        {/* Render Specific Illustrative Vector Representation */}
        {isInjection ? (
          /* Subcutaneous Pre-filled Syringe Illustration */
          <svg
            viewBox="0 0 64 64"
            className="w-10 h-10 text-indigo-600 drop-shadow-xs"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Needle & Cap */}
            <path d="M12 52L22 42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M10 54L14 50" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            {/* Syringe Glass Barrel */}
            <rect
              x="20"
              y="20"
              width="24"
              height="14"
              rx="3"
              transform="rotate(-45 20 20)"
              fill="#E0E7FF"
              stroke="currentColor"
              strokeWidth="2"
            />
            {/* Graduated markings */}
            <line x1="28" y1="24" x2="31" y2="21" stroke="#6366F1" strokeWidth="1.5" />
            <line x1="33" y1="29" x2="36" y2="26" stroke="#6366F1" strokeWidth="1.5" />
            <line x1="38" y1="34" x2="41" y2="31" stroke="#6366F1" strokeWidth="1.5" />
            {/* Liquid level */}
            <rect
              x="22"
              y="22"
              width="14"
              height="10"
              rx="1.5"
              transform="rotate(-45 22 22)"
              fill="#818CF8"
              opacity="0.6"
            />
            {/* Plunger & Thumb Press */}
            <path d="M38 18L47 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M43 6L50 13" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        ) : isCipro ? (
          /* Ciprofloxacin Oval Scored Tablet */
          <svg
            viewBox="0 0 64 64"
            className="w-11 h-11 drop-shadow-xs"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Shadow */}
            <ellipse cx="32" cy="35" rx="22" ry="14" fill="#0D9488" opacity="0.15" />
            {/* Tablet Body */}
            <rect
              x="13"
              y="20"
              width="38"
              height="22"
              rx="11"
              fill="#FFFFFF"
              stroke="#0D9488"
              strokeWidth="2.5"
            />
            {/* Score line down middle */}
            <line x1="32" y1="21" x2="32" y2="41" stroke="#0D9488" strokeWidth="1.5" strokeDasharray="1 1" />
            {/* Imprint text */}
            <text
              x="22"
              y="34"
              fill="#0F766E"
              fontSize="7"
              fontWeight="bold"
              fontFamily="monospace"
              letterSpacing="0.5"
            >
              CIP
            </text>
            <text
              x="36"
              y="34"
              fill="#0F766E"
              fontSize="7"
              fontWeight="bold"
              fontFamily="monospace"
              letterSpacing="0.5"
            >
              500
            </text>
          </svg>
        ) : isCoCodamol ? (
          /* Co-Codamol Round Scored Tablet */
          <svg
            viewBox="0 0 64 64"
            className="w-11 h-11 drop-shadow-xs"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Shadow */}
            <circle cx="32" cy="35" r="18" fill="#D97706" opacity="0.15" />
            {/* Round Tablet */}
            <circle cx="32" cy="31" r="18" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
            {/* Center score line */}
            <line x1="16" y1="31" x2="48" y2="31" stroke="#D97706" strokeWidth="1.5" />
            {/* Imprint text */}
            <text
              x="32"
              y="26"
              fill="#B45309"
              fontSize="6.5"
              fontWeight="bold"
              fontFamily="monospace"
              textAnchor="middle"
            >
              30
            </text>
            <text
              x="32"
              y="40"
              fill="#B45309"
              fontSize="6.5"
              fontWeight="bold"
              fontFamily="monospace"
              textAnchor="middle"
            >
              500
            </text>
          </svg>
        ) : isPantoprazole ? (
          /* Pantoprazole Delayed-Release Oval Yellow Tablet */
          <svg
            viewBox="0 0 64 64"
            className="w-11 h-11 drop-shadow-xs"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <ellipse cx="32" cy="35" rx="20" ry="13" fill="#059669" opacity="0.15" />
            <rect
              x="14"
              y="21"
              width="36"
              height="20"
              rx="10"
              fill="#ECFDF5"
              stroke="#059669"
              strokeWidth="2.5"
            />
            {/* Enteric coating sheen */}
            <path
              d="M20 26C24 23 38 23 44 26"
              stroke="#A7F3D0"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <text
              x="32"
              y="33.5"
              fill="#047857"
              fontSize="8"
              fontWeight="bold"
              fontFamily="monospace"
              textAnchor="middle"
            >
              P 40
            </text>
          </svg>
        ) : (
          /* General Capsule / Blister Silhouette */
          <svg
            viewBox="0 0 64 64"
            className="w-10 h-10 text-teal-600 drop-shadow-xs"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="16"
              y="24"
              width="32"
              height="16"
              rx="8"
              transform="rotate(-30 16 24)"
              fill="#F8FAFC"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            <path
              d="M16 24L30 32"
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.4"
            />
          </svg>
        )}

        {/* Small Form Badge in Corner */}
        <span
          className="absolute bottom-1 right-1 px-1 py-0.2 rounded text-[8px] font-mono font-bold uppercase tracking-wider bg-white/90 text-slate-600 border border-slate-200/80 shadow-2xs"
          title={`Prescribed Form: ${medication.form}`}
        >
          {medication.form === 'injection' ? 'SC' : medication.form.slice(0, 3)}
        </span>
      </div>

      {showDisclaimerText && (
        <p className="text-[10px] text-slate-400 mt-1 italic leading-tight">
          Generic illustrative rendering · Not an actual product photo
        </p>
      )}
    </div>
  );
};
