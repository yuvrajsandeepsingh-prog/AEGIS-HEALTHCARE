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
  FilePlus2,
  FileText,
  ClipboardCheck,
  ShieldAlert,
  MessageSquare,
  Sparkles,
  History,
  UserCog,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

export type DoctorNavRoute =
  | 'dashboard'
  | 'my_patients'
  | 'appointments'
  | 'followups'
  | 'care_team'
  | 'meds'
  | 'prescriptions'
  | 'reports'
  | 'care_tasks'
  | 'clinical_reviews'
  | 'messages'
  | 'ai_handoff'
  | 'history'
  | 'profile';

interface DoctorSidebarProps {
  currentRoute: DoctorNavRoute;
  onNavigate: (route: DoctorNavRoute) => void;
  doctorName: string;
  doctorDepartment: string;
  assignedPatientsCount: number;
  pendingReviewsCount: number;
  openTasksCount?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  id: DoctorNavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | null;
  badgeTone?: 'neutral' | 'amber';
}

export const DoctorSidebar: React.FC<DoctorSidebarProps> = ({
  currentRoute,
  onNavigate,
  doctorName,
  doctorDepartment,
  assignedPatientsCount,
  pendingReviewsCount,
  openTasksCount = 0,
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const unreadMessages = healthStore.getUnreadMessageCount();

  const sections: { title: string; items: NavItem[] }[] = [
    {
      title: 'Main Workspace',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        {
          id: 'my_patients',
          label: 'My Patients',
          icon: Users,
          badge: assignedPatientsCount > 0 ? `${assignedPatientsCount}` : null,
          badgeTone: 'neutral'
        },
        { id: 'appointments', label: 'Appointments', icon: Calendar },
        { id: 'followups', label: 'Follow-ups', icon: Clock },
        { id: 'care_team', label: 'Care Team', icon: UserCheck }
      ]
    },
    {
      title: 'Clinical Workspace',
      items: [
        { id: 'meds', label: 'Medications', icon: Pill },
        { id: 'prescriptions', label: 'Digital Prescriptions', icon: FilePlus2 },
        { id: 'reports', label: 'Diagnostic Reports', icon: FileText },
        {
          id: 'care_tasks',
          label: 'Care Tasks',
          icon: ClipboardCheck,
          badge: openTasksCount > 0 ? `${openTasksCount}` : null,
          badgeTone: 'neutral'
        },
        {
          id: 'clinical_reviews',
          label: 'Clinical Reviews',
          icon: ShieldAlert,
          badge: pendingReviewsCount > 0 ? `${pendingReviewsCount}` : null,
          badgeTone: 'amber'
        }
      ]
    },
    {
      title: 'Communication & AI',
      items: [
        {
          id: 'messages',
          label: 'Patient Conversations',
          icon: MessageSquare,
          badge: unreadMessages > 0 ? `${unreadMessages}` : null,
          badgeTone: 'amber'
        },
        { id: 'ai_handoff', label: 'AI SBAR Handoff', icon: Sparkles }
      ]
    },
    {
      title: 'Administration',
      items: [
        { id: 'history', label: 'Audit Log', icon: History },
        { id: 'profile', label: 'Profile & Settings', icon: UserCog }
      ]
    }
  ];

  const handleSelect = (route: DoctorNavRoute) => {
    onNavigate(route);
    onCloseMobile?.();
  };

  const renderContent = (collapsed: boolean, isMobile: boolean) => (
    <div className="flex flex-col h-full">
      {/* Compact Workspace Header */}
      <div className="px-4 py-3.5 border-b border-[#E2E8ED] flex items-center justify-between gap-2">
        {!collapsed ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#287C73] text-white flex items-center justify-center shrink-0">
              <Stethoscope className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[#1D1D1F] truncate leading-tight">{doctorName}</p>
              <p className="text-[11px] text-[#626B73] truncate leading-tight">{doctorDepartment}</p>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-[#287C73] text-white flex items-center justify-center mx-auto shrink-0">
            <Stethoscope className="w-4 h-4" />
          </div>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-2 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto" aria-label="Physician Portal navigation">
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            {!collapsed && (
              <span className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#626B73] block mb-1.5">
                {section.title}
              </span>
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentRoute === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative w-full flex items-center ${
                    collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'
                  } py-2 rounded-xl text-[13px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] ${
                    isActive
                      ? 'text-[#1D1D1F] font-semibold'
                      : 'text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] font-medium'
                  }`}
                  title={collapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {isActive && (
                    <motion.div
                      layoutId={isMobile ? 'doctorActiveNavMobile' : 'doctorActiveNav'}
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#E7F2EE] border border-[#CFE3DC]"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#287C73]' : 'text-[#626B73]'
                    }`}
                  />
                  {!collapsed && (
                    <span className="relative z-10 flex-1 text-left truncate">{item.label}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span
                      className={`relative z-10 px-1.5 min-w-[20px] h-5 inline-flex items-center justify-center rounded-md text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-[#287C73] text-white'
                          : item.badgeTone === 'amber'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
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
        ))}
      </nav>

      {/* Subtle Footer Indicator */}
      {!collapsed && pendingReviewsCount > 0 && (
        <div className="p-3 border-t border-[#E2E8ED]">
          <button
            type="button"
            onClick={() => handleSelect('clinical_reviews')}
            className="w-full px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span className="truncate">
              {pendingReviewsCount} pending review{pendingReviewsCount > 1 ? 's' : ''}
            </span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-[#E2E8ED] shrink-0 sticky top-16 h-[calc(100vh-4rem)] transition-all duration-200 ${
          isCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderContent(isCollapsed, false)}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#1D1D1F]/35 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white border-r border-[#E2E8ED] h-full shadow-xl flex flex-col">
            {renderContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
};
