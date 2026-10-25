import React from 'react';
import { Pill, Calendar, Activity, Compass, ShieldCheck, Stethoscope } from 'lucide-react';
import { PatientTab } from '../layout/PatientSidebar';
import { useLanguage } from '../../context/LanguageContext';

interface PatientCareNavProps {
  activeTab: PatientTab;
  onTabChange: (tab: PatientTab) => void;
}

export const PatientCareNav: React.FC<PatientCareNavProps> = ({ activeTab, onTabChange }) => {
  const { t } = useLanguage();

  const tabs: Array<{ id: PatientTab; label: string; icon: React.ElementType }> = [
    { id: 'medications', label: t('nav.medications', 'Medications'), icon: Pill },
    { id: 'appointments', label: t('nav.appointments', 'Appointments'), icon: Calendar },
    { id: 'health_progress', label: t('nav.recovery', 'Recovery Progress'), icon: Activity },
    { id: 'doctor_contact', label: t('nav.doctor_contact', 'Contact Care Team'), icon: Stethoscope },
    { id: 'journey', label: t('nav.journey', 'Hospital Journey'), icon: Compass },
    { id: 'consent', label: t('nav.consent', 'Consent & Procedures'), icon: ShieldCheck }
  ];

  return (
    <div className="mb-6 bg-white p-1.5 rounded-2xl border border-stone-200/80 shadow-2xs">
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-stone-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
