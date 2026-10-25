import React, { useState } from 'react';
import {
  Home,
  Activity,
  FileText,
  MessageSquare,
  Dna,
  ShieldAlert,
  ChevronDown,
  ChevronRight,
  Pill,
  Calendar,
  Compass,
  ShieldCheck,
  Eye,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export type PatientTab =
  | 'home'
  | 'care'
  | 'body_map'
  | 'health_progress'
  | 'medications'
  | 'records'
  | 'reports'
  | 'journey'
  | 'appointments'
  | 'doctor_contact'
  | 'consent'
  | 'notifications'
  | 'access_history'
  | 'profile';

interface PatientSidebarProps {
  activeTab: PatientTab;
  onTabChange: (tab: PatientTab) => void;
  pendingConfirmationsCount: number;
}

export const PatientSidebar: React.FC<PatientSidebarProps> = ({
  activeTab,
  onTabChange,
  pendingConfirmationsCount
}) => {
  const { t } = useLanguage();

  // Determine if Care group or Records group is active
  const isCareGroupActive = [
    'care',
    'medications',
    'appointments',
    'health_progress',
    'journey',
    'consent'
  ].includes(activeTab);

  const isRecordsGroupActive = ['records', 'reports', 'access_history'].includes(activeTab);

  // Allow expanding/collapsing sub-menus
  const [careExpanded, setCareExpanded] = useState(true);
  const [recordsExpanded, setRecordsExpanded] = useState(true);

  const careSubItems: Array<{ id: PatientTab; label: string; icon: React.ElementType }> = [
    { id: 'medications', label: t('nav.medications', 'Medications & Stock'), icon: Pill },
    { id: 'appointments', label: t('nav.appointments', 'Appointments & Follow-ups'), icon: Calendar },
    { id: 'health_progress', label: t('nav.recovery', 'Recovery Progress'), icon: Activity },
    { id: 'journey', label: t('nav.journey', 'Hospital Journey'), icon: Compass },
    { id: 'consent', label: t('nav.consent', 'Consent & Procedures'), icon: ShieldCheck }
  ];

  const recordsSubItems: Array<{ id: PatientTab; label: string; icon: React.ElementType }> = [
    { id: 'records', label: t('nav.records', 'Medical Records & Reports'), icon: FileText },
    { id: 'access_history', label: t('nav.access_history', 'Data Access History'), icon: Eye }
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white border-r border-stone-200/80 lg:min-h-[calc(100vh-4rem)] p-3.5 flex flex-col justify-between">
      <div className="space-y-4">
        {/* Patient Recovery Identity Card */}
        <div className="p-3 bg-stone-50/80 rounded-2xl border border-stone-200/70 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              DV
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-stone-900 text-xs truncate">David Vance</div>
              <div className="text-[11px] text-stone-500 flex items-center gap-1.5">
                <span>MRN #PT-84291</span>
                <span>·</span>
                <span className="text-teal-700 font-medium">Post-Op Day 4</span>
              </div>
            </div>
          </div>

          {pendingConfirmationsCount > 0 && (
            <button
              onClick={() => onTabChange('home')}
              className="mt-2.5 pt-2 w-full border-t border-stone-200/60 flex items-center justify-between text-[11px] text-teal-800 font-medium hover:text-teal-900 text-left"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="truncate">Care confirmation waiting</span>
              </div>
              <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold shrink-0">
                Action
              </span>
            </button>
          )}
        </div>

        {/* Primary Navigation — 4 Simplified Core Items */}
        <nav className="space-y-1">
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
            Navigation
          </div>

          {/* 1. Home */}
          <button
            onClick={() => onTabChange('home')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'home'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Home className={`w-4 h-4 ${activeTab === 'home' ? 'text-white' : 'text-stone-400'}`} />
              <span>{t('nav.home', 'Home')}</span>
            </div>
          </button>

          {/* 2. Care (with collapsible sub-items) */}
          <div>
            <div
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isCareGroupActive
                  ? 'bg-teal-50 text-teal-900 border border-teal-200/60'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
              }`}
              onClick={() => {
                if (!isCareGroupActive) {
                  onTabChange('medications');
                }
                setCareExpanded(!careExpanded);
              }}
            >
              <div className="flex items-center gap-2.5">
                <Activity className={`w-4 h-4 ${isCareGroupActive ? 'text-teal-700' : 'text-stone-400'}`} />
                <span>{t('nav.care', 'Care')}</span>
              </div>
              <div className="flex items-center gap-1">
                {pendingConfirmationsCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                )}
                {careExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
                )}
              </div>
            </div>

            {/* Care Sub-navigation */}
            {careExpanded && (
              <div className="ml-3 pl-3 border-l border-stone-200/80 my-1 space-y-0.5">
                {careSubItems.map((sub) => {
                  const SubIcon = sub.icon;
                  const isSubActive = activeTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => onTabChange(sub.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
                        isSubActive
                          ? 'bg-teal-700 text-white font-semibold shadow-2xs'
                          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/60'
                      }`}
                    >
                      <SubIcon className={`w-3.5 h-3.5 ${isSubActive ? 'text-white' : 'text-stone-400'}`} />
                      <span className="truncate">{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Records (consolidated single source for reports & records) */}
          <div>
            <div
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isRecordsGroupActive
                  ? 'bg-teal-50 text-teal-900 border border-teal-200/60'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
              }`}
              onClick={() => {
                if (!isRecordsGroupActive) {
                  onTabChange('records');
                }
                setRecordsExpanded(!recordsExpanded);
              }}
            >
              <div className="flex items-center gap-2.5">
                <FileText className={`w-4 h-4 ${isRecordsGroupActive ? 'text-teal-700' : 'text-stone-400'}`} />
                <span>{t('nav.records', 'Records')}</span>
              </div>
              {recordsExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
              )}
            </div>

            {/* Records Sub-navigation */}
            {recordsExpanded && (
              <div className="ml-3 pl-3 border-l border-stone-200/80 my-1 space-y-0.5">
                {recordsSubItems.map((sub) => {
                  const SubIcon = sub.icon;
                  const isSubActive = activeTab === sub.id || (sub.id === 'records' && activeTab === 'reports');
                  return (
                    <button
                      key={sub.id}
                      onClick={() => onTabChange(sub.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
                        isSubActive
                          ? 'bg-teal-700 text-white font-semibold shadow-2xs'
                          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/60'
                      }`}
                    >
                      <SubIcon className={`w-3.5 h-3.5 ${isSubActive ? 'text-white' : 'text-stone-400'}`} />
                      <span className="truncate">{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Care Team */}
          <button
            onClick={() => onTabChange('doctor_contact')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'doctor_contact'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className={`w-4 h-4 ${activeTab === 'doctor_contact' ? 'text-white' : 'text-stone-400'}`} />
              <span>{t('nav.doctor_contact', 'Care Team')}</span>
            </div>
          </button>
        </nav>

        {/* Secondary Quick Access */}
        <div className="pt-2 border-t border-stone-100 space-y-1">
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
            Visual Anatomy & Tools
          </div>

          <button
            onClick={() => onTabChange('body_map')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'body_map'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Dna className={`w-4 h-4 ${activeTab === 'body_map' ? 'text-white' : 'text-teal-600'}`} />
              <span>{t('nav.body_map', 'My Body Map')}</span>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              activeTab === 'body_map' ? 'bg-white/20 text-white' : 'bg-teal-50 text-teal-800'
            }`}>
              3D
            </span>
          </button>

          <button
            onClick={() => onTabChange('profile')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'profile'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className={`w-4 h-4 ${activeTab === 'profile' ? 'text-white' : 'text-stone-400'}`} />
              <span>{t('nav.profile', 'Profile & Emergency SOS')}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Hospital Identity Footer */}
      <div className="pt-4 border-t border-stone-100 px-2 text-[11px] text-stone-400 space-y-0.5">
        <p className="font-semibold text-stone-600">St. Jude Medical Center</p>
        <p className="text-[10px]">Continuous Care & Recovery Portal</p>
      </div>
    </aside>
  );
};
