import React from 'react';
import {
  Home,
  Pill,
  FileText,
  FlaskConical,
  Compass,
  Calendar,
  MessageSquare,
  ShieldCheck,
  Bell,
  Eye,
  User,
  AlertCircle,
  Activity,
  Dna
} from 'lucide-react';

export type PatientTab =
  | 'home'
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
  const navItems: Array<{
    id: PatientTab;
    label: string;
    icon: React.ElementType;
    badge?: number | string;
    badgeColor?: string;
  }> = [
    { id: 'home', label: 'Home (Medications)', icon: Home },
    {
      id: 'body_map',
      label: 'My Body Map (3D)',
      icon: Dna,
      badge: '3D',
      badgeColor: 'text-indigo-700 bg-indigo-50'
    },
    {
      id: 'health_progress',
      label: 'Health Progress',
      icon: Activity,
      badge: 'Active',
      badgeColor: 'text-teal-700 bg-teal-50'
    },
    { id: 'medications', label: 'My Medications', icon: Pill },
    { id: 'records', label: 'Medical Records', icon: FileText },
    { id: 'reports', label: 'Reports & Tests', icon: FlaskConical },
    { id: 'journey', label: 'My Hospital Journey', icon: Compass },
    { id: 'appointments', label: 'Appointments & Follow-ups', icon: Calendar },
    { id: 'doctor_contact', label: 'Doctor Contact', icon: MessageSquare },
    {
      id: 'consent',
      label: 'Consent & Procedures',
      icon: ShieldCheck,
      badge: '1 Pending',
      badgeColor: 'text-amber-700 bg-amber-50'
    },
    {
      id: 'notifications',
      label: 'Notifications & Alerts',
      icon: Bell,
      badge: pendingConfirmationsCount > 0 ? `${pendingConfirmationsCount} Action` : undefined,
      badgeColor: 'text-rose-700 bg-rose-50'
    },
    { id: 'access_history', label: 'Data Access History', icon: Eye },
    { id: 'profile', label: 'Profile & Emergency SOS', icon: User }
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white border-r border-slate-200 lg:min-h-[calc(100vh-4rem)] p-3">
      {/* Patient Mini Card */}
      <div className="p-3 mb-3 bg-gradient-to-br from-teal-50/70 via-slate-50 to-indigo-50/50 rounded-xl border border-teal-100/60 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm shadow-2xs">
            DV
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-slate-900 text-xs truncate">David Vance</div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <span>MRN #PT-84291</span>
              <span>·</span>
              <span className="text-teal-700 font-medium">Post-Op Day 4</span>
            </div>
          </div>
        </div>

        {pendingConfirmationsCount > 0 && (
          <div className="mt-2.5 pt-2 border-t border-teal-100/60 flex items-center gap-1.5 text-[11px] text-indigo-700 font-medium">
            <AlertCircle className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>Care confirmation waiting</span>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-teal-600 text-white shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && !isActive && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${item.badgeColor || 'bg-slate-100 text-slate-600'}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Hospital Identity Footer */}
      <div className="mt-6 pt-4 border-t border-slate-100 px-2 text-[11px] text-slate-400 space-y-1">
        <p className="font-medium text-slate-600">St. Jude Medical Center</p>
        <p>Ward 4B · Attending: Dr. A. Chen</p>
        <p className="text-[10px] text-slate-400">Enc: #10492 · Fictional Demonstration Record</p>
      </div>
    </aside>
  );
};
