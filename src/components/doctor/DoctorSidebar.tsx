import React from 'react';
import { motion } from 'motion/react';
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
  ShieldAlert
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
      className={`bg-[#FFFFFF]/95 backdrop-blur-xl text-[#1D1D1F] flex flex-col transition-all duration-300 border-r border-[#E2E8ED] relative overflow-hidden ${
        isCollapsed ? 'w-20' : 'w-64'
      } shrink-0 min-h-screen`}
    >
      {/* Subtle top ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 w-56 h-56 rounded-full bg-[#E4EDF8]/70 blur-3xl"
      />

      {/* Brand Header */}
      <div className="relative z-10 p-4 border-b border-[#E2E8ED] flex items-center justify-between">
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#287C73] text-white flex items-center justify-center font-bold shadow-xs shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-sm text-[#1D1D1F] truncate tracking-tight">AegisHealth</h2>
              <p className="text-[10px] text-[#287C73] font-semibold uppercase tracking-wider truncate">Physician Workspace</p>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-[#287C73] text-white flex items-center justify-center font-bold shadow-xs mx-auto">
            <Stethoscope className="w-5 h-5" />
          </div>
        )}

        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors hidden lg:block cursor-pointer"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Doctor Identity Snapshot */}
      {!isCollapsed && (
        <div className="relative z-10 p-4 bg-[#F5F5F7]/85 border-b border-[#E2E8ED] text-xs space-y-1">
          <p className="font-bold text-[#1D1D1F] truncate">{doctorName}</p>
          <p className="text-[11px] text-[#626B73] truncate">{doctorDepartment}</p>
          {pendingReviewsCount > 0 && (
            <div className="pt-1.5 flex items-center gap-1.5 text-[11px] text-amber-700 font-medium">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{pendingReviewsCount} review{pendingReviewsCount > 1 ? 's' : ''} require attention</span>
            </div>
          )}
        </div>
      )}

      {/* Main Navigation Menu */}
      <div className="relative z-10 flex-1 p-3 space-y-6 overflow-y-auto">
        {/* Primary Destinations */}
        <div className="space-y-1">
          {!isCollapsed && (
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#626B73] block mb-1">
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
                className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1D1D1F] font-bold'
                    : 'text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7]'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                {isActive && (
                  <motion.div
                    layoutId="doctorActiveNav"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#E7F2EE] to-[#E4EDF8] border border-[#287C73]/25 shadow-2xs"
                  />
                )}
                <Icon className={`relative z-10 w-4 h-4 shrink-0 ${isActive ? 'text-[#287C73]' : 'text-[#626B73]'}`} />
                {!isCollapsed && <span className="relative z-10 flex-1 text-left truncate">{item.label}</span>}
                {!isCollapsed && item.badge && (
                  <span
                    className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                      isActive
                        ? 'bg-[#287C73] text-white'
                        : 'bg-[#F5F5F7] text-[#626B73] border border-[#E2E8ED]'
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
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#626B73] block mb-1">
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
                className={`relative w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1D1D1F] font-bold'
                    : 'text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7]'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                {isActive && (
                  <motion.div
                    layoutId="doctorActiveNav"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#E7F2EE] to-[#E4EDF8] border border-[#287C73]/25 shadow-2xs"
                  />
                )}
                <Icon className={`relative z-10 w-4 h-4 shrink-0 ${isActive ? 'text-[#287C73]' : 'text-[#626B73]'}`} />
                {!isCollapsed && <span className="relative z-10 flex-1 text-left truncate">{item.label}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation Action */}
      {!isCollapsed && (
        <div className="relative z-10 p-3 border-t border-[#E2E8ED] text-[11px] text-[#626B73] text-center">
          <span>St. Jude Medical Center</span>
        </div>
      )}
    </aside>
  );
};
