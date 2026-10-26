import React from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Clock,
  UserCheck,
  Stethoscope,
  Pill,
  FileText,
  History,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Building2
} from 'lucide-react';

import { healthStore } from '../../services/healthStore';

export type DoctorNavRoute =
  | 'dashboard'
  | 'my_patients'
  | 'appointments'
  | 'followups'
  | 'care_team'
  | 'meds'
  | 'reports'
  | 'history'
  | 'ai_handoff';

interface DoctorSidebarProps {
  currentRoute: DoctorNavRoute;
  onNavigate: (route: DoctorNavRoute) => void;
  doctorName: string;
  doctorDepartment: string;
  assignedPatientsCount: number;
  pendingReviewsCount: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const DoctorSidebar: React.FC<DoctorSidebarProps> = ({
  currentRoute,
  onNavigate,
  doctorName,
  doctorDepartment,
  assignedPatientsCount,
  pendingReviewsCount,
  isCollapsed = false,
  onToggleCollapse
}) => {
  const unreadFollowups = healthStore.getUnreadMessageCount();

  const primaryNavItems = [
    {
      id: 'dashboard' as DoctorNavRoute,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'my_patients' as DoctorNavRoute,
      label: 'My Patients',
      icon: Users,
      badge: assignedPatientsCount > 0 ? `${assignedPatientsCount}` : null
    },
    {
      id: 'appointments' as DoctorNavRoute,
      label: 'Appointments',
      icon: Calendar,
      badge: null
    },
    {
      id: 'followups' as DoctorNavRoute,
      label: 'Follow-ups',
      icon: Clock,
      badge: unreadFollowups > 0 ? `${unreadFollowups}` : null
    },

    {
      id: 'care_team' as DoctorNavRoute,
      label: 'Care Team',
      icon: UserCheck,
      badge: null
    }
  ];

  const clinicalToolItems = [
    {
      id: 'meds' as DoctorNavRoute,
      label: 'Medications',
      icon: Pill
    },
    {
      id: 'reports' as DoctorNavRoute,
      label: 'Diagnostic Reports',
      icon: FileText
    },
    {
      id: 'history' as DoctorNavRoute,
      label: 'Audit Log',
      icon: History
    },
    {
      id: 'ai_handoff' as DoctorNavRoute,
      label: 'AI SBAR Handoff',
      icon: Sparkles
    }
  ];

  return (
    <aside
      className={`bg-slate-900 text-slate-100 flex flex-col transition-all duration-200 border-r border-slate-800 ${
        isCollapsed ? 'w-20' : 'w-64'
      } shrink-0 min-h-screen`}
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-sm text-white truncate tracking-tight">AegisHealth</h2>
              <p className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider truncate">Physician Workspace</p>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs mx-auto">
            <Stethoscope className="w-5 h-5" />
          </div>
        )}

        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors hidden lg:block"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Doctor Identity Snapshot */}
      {!isCollapsed && (
        <div className="p-4 bg-slate-800/50 border-b border-slate-800/80 text-xs space-y-1">
          <p className="font-bold text-slate-100 truncate">{doctorName}</p>
          <p className="text-[11px] text-slate-400 truncate">{doctorDepartment}</p>
          {pendingReviewsCount > 0 && (
            <div className="pt-1.5 flex items-center gap-1.5 text-[11px] text-amber-300 font-medium">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{pendingReviewsCount} review{pendingReviewsCount > 1 ? 's' : ''} require attention</span>
            </div>
          )}
        </div>
      )}

      {/* Main Navigation Menu */}
      <div className="flex-1 p-3 space-y-6 overflow-y-auto">
        {/* Primary Destinations */}
        <div className="space-y-1">
          {!isCollapsed && (
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Main Workspace
            </span>
          )}
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {!isCollapsed && <span className="flex-1 text-left truncate">{item.label}</span>}
                {!isCollapsed && item.badge && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Clinical Workspace & Tools */}
        <div className="space-y-1">
          {!isCollapsed && (
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Clinical Workspace
            </span>
          )}
          {clinicalToolItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {!isCollapsed && <span className="flex-1 text-left truncate">{item.label}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation Action */}
      {!isCollapsed && (
        <div className="p-3 border-t border-slate-800/80 text-[11px] text-slate-400 text-center">
          <span>St. Jude Medical Center</span>
        </div>
      )}
    </aside>
  );
};
