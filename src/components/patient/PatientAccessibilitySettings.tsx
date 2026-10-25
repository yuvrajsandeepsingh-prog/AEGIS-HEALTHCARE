import React, { useState } from 'react';
import {
  Eye,
  Type,
  Globe,
  Zap,
  RotateCcw,
  Check,
  CheckCircle2,
  Info,
  ShieldCheck,
  PhoneCall,
  AlertOctagon,
  Radio,
  User,
  Clock,
  Sparkles
} from 'lucide-react';
import { useAccessibility, TextSize, AppLanguage } from '../../context/AccessibilityContext';
import { healthStore } from '../../services/healthStore';

export const PatientAccessibilitySettings: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const {
    textSize,
    highContrast,
    reducedMotion,
    language,
    setTextSize,
    setHighContrast,
    setReducedMotion,
    setLanguage,
    resetToDefaults,
    t
  } = useAccessibility();

  // Emergency SOS state preserved from PatientEmergency.tsx
  const [sosMessage, setSosMessage] = useState('Acute abdominal discomfort post-discharge. Please assist.');
  const [isSimulatingSos, setIsSimulatingSos] = useState(false);
  const [lastSosDispatchedAt, setLastSosDispatchedAt] = useState<string | null>(null);

  const handleTriggerSos = () => {
    setIsSimulatingSos(true);
    setTimeout(() => {
      healthStore.triggerSimulatedEmergencyAlert(patient.id, sosMessage);
      setIsSimulatingSos(false);
      setLastSosDispatchedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
  };

  const textSizes: Array<{ id: TextSize; label: string; desc: string; sample: string }> = [
    { id: 'small', label: 'Small', desc: 'Compact font sizing (0.9x scale)', sample: 'Sample text size' },
    { id: 'default', label: 'Default (Standard)', desc: 'Standard clinical readability (1.0x scale)', sample: 'Sample text size' },
    { id: 'large', label: 'Large', desc: 'Enhanced legibility for comfortable reading (1.15x scale)', sample: 'Sample text size' },
    { id: 'extra_large', label: 'Extra Large', desc: 'Maximum contrast & extra large sizing (1.3x scale)', sample: 'Sample text size' }
  ];

  const languages: Array<{ id: AppLanguage; name: string; nativeName: string; coverage: string }> = [
    { id: 'en', name: 'English (US)', nativeName: 'English', coverage: '100% Full UI & Clinical Record Language' },
    { id: 'es', name: 'Spanish', nativeName: 'Español', coverage: 'UI Navigation & Buttons Translated (Medical Records in Source Language)' },
    { id: 'fr', name: 'French', nativeName: 'Français', coverage: 'UI Navigation & Buttons Translated (Medical Records in Source Language)' }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* 1. Header & Summary */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
              <span className="font-semibold text-teal-800">Patient Preferences & Safety</span>
              <span>·</span>
              <span>MRN #{patient.mrn}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900 flex items-center gap-2.5">
              <span>Accessibility, Language & Emergency Settings</span>
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-3xl">
              Customize text sizing, display contrast, animation preferences, language options, and emergency contacts for a comfortable, accessible healthcare experience.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={resetToDefaults}
              className="px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5 focus:ring-2 focus:ring-teal-700 focus:outline-none"
              aria-label="Reset all accessibility settings to default"
            >
              <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
              <span>Reset to Defaults</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Text Size & Typography Sizing */}
      <section className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
          <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-800 border border-teal-200/70 flex items-center justify-center font-bold">
            <Type className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">Text Size & Typography Scale</h2>
            <p className="text-xs text-stone-500">
              Adjust typography scale across dashboard headings, medication instructions, timeline cards, and reports.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {textSizes.map((item) => {
            const isSelected = textSize === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTextSize(item.id)}
                className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 focus:ring-2 focus:ring-teal-700 focus:outline-none ${
                  isSelected
                    ? 'bg-teal-50/70 border-teal-500 shadow-2xs text-teal-950 font-bold'
                    : 'bg-white border-stone-200 hover:bg-stone-50 text-stone-800'
                }`}
                aria-pressed={isSelected}
                aria-label={`Select text size ${item.label}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold text-stone-900">{item.label}</span>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-stone-500 font-normal">{item.desc}</p>
                <div className="pt-2 border-t border-stone-100 text-stone-900">
                  <span
                    className={
                      item.id === 'small'
                        ? 'text-xs'
                        : item.id === 'default'
                        ? 'text-sm'
                        : item.id === 'large'
                        ? 'text-base font-semibold'
                        : 'text-lg font-bold'
                    }
                  >
                    Co-Codamol 30/500mg: Take 1 tablet with food
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Display, Contrast & Readability Options */}
      <section className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/70 flex items-center justify-center font-bold">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">Display, Contrast & Readability</h2>
            <p className="text-xs text-stone-500">
              Enhance visual contrast and manage animation preferences for comfortable screen viewing.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* High Contrast Mode Switch */}
          <div className="p-4 rounded-2xl bg-stone-50/80 border border-stone-200/80 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="font-bold text-xs sm:text-sm text-stone-900">High Contrast Mode</div>
              <p className="text-xs text-stone-600 max-w-xl">
                Increases contrast between text and background colors, thickens borders, and adds prominent focus rings for optimal visibility.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={highContrast}
              onClick={() => setHighContrast(!highContrast)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-teal-700 ${
                highContrast ? 'bg-teal-700' : 'bg-stone-300'
              }`}
              aria-label="Toggle High Contrast Mode"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  highContrast ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Reduced Motion Switch */}
          <div className="p-4 rounded-2xl bg-stone-50/80 border border-stone-200/80 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="font-bold text-xs sm:text-sm text-stone-900">Reduced Motion & Animations</div>
              <p className="text-xs text-stone-600 max-w-xl">
                Disables sliding drawer transitions, pulsing alerts, and chart animations for users sensitive to motion.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              onClick={() => setReducedMotion(!reducedMotion)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-teal-700 ${
                reducedMotion ? 'bg-teal-700' : 'bg-stone-300'
              }`}
              aria-label="Toggle Reduced Motion"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  reducedMotion ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Non-Color Status Explanation */}
          <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200/70 text-xs text-teal-950 space-y-1.5">
            <div className="font-bold text-teal-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>Multi-Modal Status Indicators</span>
            </div>
            <p className="leading-relaxed">
              All clinical status indicators in AegisHealth combine explicit text badges and distinct icons (e.g. checkmarks, alert symbols, shields) so that information is never communicated by color alone.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Language Preference */}
      <section className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-200/70 flex items-center justify-center font-bold">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">Language Preferences</h2>
            <p className="text-xs text-stone-500">
              Select your preferred language for dashboard navigation labels and button controls.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {languages.map((lang) => {
              const isSelected = language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setLanguage(lang.id)}
                  className={`p-4 rounded-2xl border text-left transition-all space-y-1 focus:ring-2 focus:ring-teal-700 focus:outline-none ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-500 shadow-2xs text-indigo-950 font-bold'
                      : 'bg-white border-stone-200 hover:bg-stone-50 text-stone-800'
                  }`}
                  aria-pressed={isSelected}
                  aria-label={`Select language ${lang.name}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-stone-900">{lang.nativeName}</span>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-stone-600 font-medium">{lang.name}</div>
                  <div className="text-[10px] text-stone-500 pt-1 border-t border-stone-100 mt-2">
                    {lang.coverage}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Clinical Integrity Disclaimer */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-1">
            <div className="font-bold text-amber-900 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Prescription & Clinical Data Integrity Rules</span>
            </div>
            <p className="leading-relaxed">
              To protect patient safety and prevent dosage misinterpretation, recorded clinical data—including prescription drug names, milligram dosages, laboratory results, and physician notes—are displayed in their original recorded language (English). UI navigation buttons and headings adapt to your selected language.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Preserved Emergency Contacts & SOS Section */}
      <section className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-800 border border-rose-200/70 flex items-center justify-center font-bold">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">Emergency Contacts & SOS Dispatch</h2>
              <p className="text-xs text-stone-500">
                Configured next-of-kin contacts and simulated emergency dispatch escalation.
              </p>
            </div>
          </div>
        </div>

        {/* SOS Panel */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-50/80 via-white to-amber-50/50 border border-rose-200 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900">Simulated Emergency SOS Dispatch</h3>
              <p className="text-xs text-stone-600">
                Broadcasts simulated emergency alerts to Sarah Vance (Primary Next-of-Kin) and St. Jude Surgical Triage.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-stone-800">
              Simulated SOS Payload Note:
            </label>
            <input
              type="text"
              value={sosMessage}
              onChange={(e) => setSosMessage(e.target.value)}
              className="w-full text-xs text-stone-900 p-2.5 bg-white border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <button
              onClick={handleTriggerSos}
              disabled={isSimulatingSos}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-2xs transition-colors disabled:opacity-50 focus:ring-2 focus:ring-rose-700 focus:outline-none"
            >
              <Radio className="w-4 h-4" />
              <span>{isSimulatingSos ? 'Transmitting Packets...' : 'Trigger Simulated SOS Alert'}</span>
            </button>

            {lastSosDispatchedAt && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-semibold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Simulated alert dispatched at {lastSosDispatchedAt}</span>
              </div>
            )}
          </div>
        </div>

        {/* Registered Emergency Contacts List */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Registered Emergency Contacts
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {patient.emergencyContacts.map((contact) => (
              <div key={contact.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-900">{contact.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100/80 text-teal-900 border border-teal-200">
                    {contact.relationship}
                  </span>
                </div>
                <div className="text-stone-600 text-[11px]">Phone: <strong className="text-stone-800 font-mono">{contact.phone}</strong></div>
                <div className="text-stone-600 text-[11px]">Email: {contact.email}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
