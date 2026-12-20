import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Building2,
  Users,
  Stethoscope,
  HeartPulse,
  Bed,
  ShieldCheck,
  Activity,
  Layers,
  FileCheck2,
  DollarSign,
  FileText,
  CreditCard,
  TrendingDown,
  RotateCcw,
  BarChart3,
  Settings,
  Bell,
  Clock,
  ChevronDown,
  ChevronRight,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Menu,
  X,
  Lock,
  Calendar,
  Briefcase,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowRight
} from 'lucide-react';

export interface AdminNavBadgeCounts {
  totalPatients: number;
  admittedPatients: number;
  totalDoctors: number;
  totalNurses: number;
  departments: number;
  pendingCredentials: number;
  pendingReceipts: number;
  pendingClaims: number;
  unreadNotifications: number;
}

interface AdminSidebarProps {
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onOpenNewAdmission: () => void;
  badgeCounts: AdminNavBadgeCounts;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.FC<any>;
  badge?: number | string;
  badgeColor?: string;
  isAction?: boolean;
}

interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenNewAdmission,
  badgeCounts,
  isMobileOpen,
  onCloseMobile
}) => {
  // Desktop collapse-to-icons state
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState<boolean>(false);

  // Collapsible groups state
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    overview: true,
    patients: true,
    staff: true,
    finance: true,
    security: true
  });

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const navGroups: NavGroup[] = [
    {
      id: 'overview',
      title: 'Overview',
      items: [
        { id: 'overview', label: 'Admin Overview', icon: Building2 },
        {
          id: 'notifications',
          label: 'Notifications',
          icon: Bell,
          badge: badgeCounts.unreadNotifications > 0 ? badgeCounts.unreadNotifications : undefined,
          badgeColor: 'bg-rose-50 text-rose-700 border border-rose-200'
        },
        { id: 'activity', label: 'Administrative Activity', icon: Activity }
      ]
    },
    {
      id: 'patients',
      title: 'Patient Operations',
      items: [
        { id: 'patients', label: 'Patient Directory', icon: Users, badge: badgeCounts.totalPatients },
        {
          id: 'admissions_current',
          label: 'Current Admissions',
          icon: Bed,
          badge: badgeCounts.admittedPatients,
          badgeColor: 'bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC]'
        },
        {
          id: 'new_admission',
          label: 'New Admission',
          icon: Plus,
          isAction: true
        },
        { id: 'admissions_discharges', label: 'Discharges', icon: CheckCircle2 },
        { id: 'patient_encounters', label: 'Patient Encounters & History', icon: Calendar },
        { id: 'rooms_beds', label: 'Rooms & Beds / Bed Map', icon: Layers }
      ]
    },
    {
      id: 'staff',
      title: 'Staff & Departments',
      items: [
        { id: 'doctors', label: 'Doctor Directory', icon: Stethoscope, badge: badgeCounts.totalDoctors },
        { id: 'nurses', label: 'Nurse & Care Staff', icon: HeartPulse, badge: badgeCounts.totalNurses },
        { id: 'departments', label: 'Departments', icon: Layers, badge: badgeCounts.departments },
        { id: 'staff_workload', label: 'Staff Assignments & Workload', icon: Briefcase },
        { id: 'affiliations', label: 'Hospital / Clinic Affiliations', icon: Building2 },
        {
          id: 'credentials',
          label: 'Credential Verification',
          icon: FileCheck2,
          badge: badgeCounts.pendingCredentials > 0 ? badgeCounts.pendingCredentials : undefined,
          badgeColor: 'bg-amber-50 text-amber-800 border border-amber-200'
        }
      ]
    },
    {
      id: 'finance',
      title: 'Finance & Accounting',
      items: [
        { id: 'finance_overview', label: 'Financial Overview', icon: DollarSign },
        { id: 'finance_patient_payments', label: 'All Patient Payments', icon: Users, badge: badgeCounts.totalPatients },
        { id: 'finance_invoices', label: 'Patient Billing & Invoices', icon: FileText },
        { id: 'finance_transactions', label: 'Transactions', icon: CreditCard },
        { id: 'finance_expenses', label: 'Hospital Expenses', icon: TrendingDown },
        { id: 'finance_insurance', label: 'Insurance & Claims', icon: ShieldCheck, badge: badgeCounts.pendingClaims > 0 ? badgeCounts.pendingClaims : undefined },
        {
          id: 'finance_receipts',
          label: 'Receipts & Refunds',
          icon: FileCheck2,
          badge: badgeCounts.pendingReceipts > 0 ? badgeCounts.pendingReceipts : undefined,
          badgeColor: 'bg-amber-50 text-amber-800 border border-amber-200'
        },
        { id: 'finance_reports', label: 'Financial Reports', icon: BarChart3 },
        { id: 'finance_reconciliation', label: 'Financial Reconciliation', icon: CheckCircle2 }
      ]
    },
    {
      id: 'security',
      title: 'Security & Administration',
      items: [
        { id: 'security_audits', label: 'Access Audit Trail', icon: Lock },
        { id: 'security_records', label: 'Medical Record Change History', icon: FileText },
        { id: 'security_staff_reviews', label: 'Staff Review History', icon: FileCheck2 },
        { id: 'admin_settings', label: 'Administrative Settings', icon: Settings }
      ]
    }
  ];

  const handleItemClick = (item: NavItem) => {
    if (item.isAction && item.id === 'new_admission') {
      onOpenNewAdmission();
      onCloseMobile();
      return;
    }
    onSelectTab(item.id);
    onCloseMobile();
  };

  const isTabActive = (itemId: string) => {
    if (activeTab === itemId) return true;
    if (itemId === 'patients' && activeTab === 'patients') return true;
    if (itemId === 'doctors' && (activeTab === 'doctors' || activeTab === 'doctor_detail')) return true;
    if (itemId === 'nurses' && (activeTab === 'nurses' || activeTab === 'nurse_detail')) return true;
    if (itemId === 'finance_overview' && activeTab === 'finance') return true;
    return false;
  };

  const sidebarContent = (
    <div
      className={`flex flex-col h-full bg-[#FFFFFF]/95 backdrop-blur-xl text-[#1D1D1F] border-r border-[#E2E8ED] select-none transition-all duration-300 ${
        isDesktopCollapsed ? 'w-20' : 'w-72'
      }`}
    >
      {/* Brand & Hospital Header */}
      <div className="p-4 border-b border-[#E2E8ED] flex items-center justify-between h-16 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <button
            onClick={() => {
              onSelectTab('overview');
              onCloseMobile();
            }}
            className="w-9 h-9 rounded-xl bg-[#287C73] hover:bg-[#1F655D] flex items-center justify-center text-white shadow-xs shrink-0 transition-colors cursor-pointer"
            title="Return to Overview"
          >
            <Building2 className="w-5 h-5" />
          </button>
          {!isDesktopCollapsed && (
            <div className="min-w-0">
              <h2
                onClick={() => {
                  onSelectTab('overview');
                  onCloseMobile();
                }}
                className="text-xs font-extrabold text-[#1D1D1F] tracking-tight leading-tight truncate cursor-pointer hover:text-[#287C73] transition-colors"
              >
                AegisHealth Admin
              </h2>
              <p className="text-[10px] text-[#287C73] font-medium truncate">St. Jude Metropolitan</p>
            </div>
          )}
        </div>

        {/* Desktop Collapse / Expand Button */}
        <button
          onClick={() => setIsDesktopCollapsed(!isDesktopCollapsed)}
          className="hidden lg:flex p-1.5 text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-lg transition-colors shrink-0 cursor-pointer"
          title={isDesktopCollapsed ? 'Expand sidebar' : 'Collapse to icons'}
        >
          {isDesktopCollapsed ? (
            <PanelLeftOpen className="w-4 h-4 text-[#287C73]" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>

        {/* Mobile close button */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-[#626B73] hover:text-[#1D1D1F] rounded-lg hover:bg-[#F5F5F7]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick New Admission Button in Sidebar */}
      {!isDesktopCollapsed ? (
        <div className="p-3 border-b border-[#E2E8ED] shrink-0">
          <button
            onClick={() => {
              onOpenNewAdmission();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-[#287C73] hover:bg-[#1F655D] text-white font-bold rounded-xl text-xs transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Patient Admission</span>
          </button>
        </div>
      ) : (
        <div className="p-2 border-b border-[#E2E8ED] flex justify-center shrink-0">
          <button
            onClick={() => {
              onOpenNewAdmission();
              onCloseMobile();
            }}
            className="w-10 h-10 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white flex items-center justify-center shadow-xs cursor-pointer"
            title="New Patient Admission"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Nav Groups Container */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-3 text-xs no-scrollbar">
        {navGroups.map((group) => {
          const isExpanded = expandedGroups[group.id] !== false;

          return (
            <div key={group.id} className="space-y-1">
              {/* Collapsible Group Header */}
              {!isDesktopCollapsed ? (
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[10px] font-bold text-[#626B73] uppercase tracking-wider hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  <span className="truncate">{group.title}</span>
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>
              ) : (
                <div className="w-full h-px bg-[#E2E8ED] my-2" />
              )}

              {/* Group Items */}
              {(!isDesktopCollapsed ? isExpanded : true) && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isTabActive(item.id);

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        title={isDesktopCollapsed ? item.label : undefined}
                        className={`w-full flex items-center ${
                          isDesktopCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'
                        } rounded-xl font-semibold transition-colors relative cursor-pointer ${
                          active
                            ? 'text-[#1D1D1F] font-bold'
                            : 'text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7]'
                        }`}
                      >
                        {active && (
                          <motion.div
                            layoutId="adminActiveNav"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#E7F2EE] to-[#E4EDF8] border border-[#287C73]/25 shadow-2xs"
                          />
                        )}
                        <div className="relative z-10 flex items-center gap-2.5 truncate">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-[#287C73]' : 'text-[#626B73]'
                            }`}
                          />
                          {!isDesktopCollapsed && (
                            <span className="truncate text-xs">{item.label}</span>
                          )}
                        </div>

                        {!isDesktopCollapsed && item.badge !== undefined && (
                          <span
                            className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-bold shrink-0 ml-1.5 tabular-nums ${
                              active
                                ? 'bg-[#287C73] text-white'
                                : item.badgeColor || 'bg-[#F5F5F7] text-[#626B73] border border-[#E2E8ED]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}

                        {/* Collapsed active dot */}
                        {isDesktopCollapsed && active && (
                          <span className="absolute right-1.5 top-1.5 w-1.5 h-1.5 rounded-full bg-[#287C73] z-10" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-[#E2E8ED] bg-[#F5F5F7]/80 text-[11px] text-[#626B73] shrink-0 flex items-center justify-between">
        {!isDesktopCollapsed ? (
          <>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#287C73] text-xs">Admin Console Active</span>
            </div>
            <button
              onClick={() => {
                onSelectTab('overview');
                onCloseMobile();
              }}
              className="text-[10px] font-bold text-[#287C73] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Overview <ArrowRight className="w-3 h-3" />
            </button>
          </>
        ) : (
          <div className="flex justify-center w-full text-[10px] font-bold text-[#287C73]" title="Admin Active">
            ADM
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Vertical Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-16 h-[calc(100vh-4rem)] z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
