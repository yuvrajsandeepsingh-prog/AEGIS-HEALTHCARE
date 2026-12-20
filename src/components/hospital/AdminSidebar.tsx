import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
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
  BarChart3,
  Settings,
  Bell,
  ChevronDown,
  ChevronRight,
  Plus,
  CheckCircle2,
  X,
  Lock,
  Calendar,
  Briefcase,
  PanelLeftClose,
  PanelLeftOpen,
  Building2,
  UserCog,
  GitCompareArrows,
  PieChart
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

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
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | string;
  badgeTone?: 'neutral' | 'amber';
  isAction?: boolean;
}

interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

function getGroupIdForTab(tab: string): string {
  if (['overview', 'notifications', 'activity'].includes(tab)) return 'overview';
  if (
    [
      'patients',
      'admissions_current',
      'new_admission',
      'admissions_discharges',
      'patient_encounters'
    ].includes(tab)
  ) {
    return 'patient_ops';
  }
  if (
    [
      'doctors',
      'doctor_detail',
      'nurses',
      'nurse_detail',
      'departments',
      'staff_workload',
      'affiliations',
      'credentials'
    ].includes(tab)
  ) {
    return 'staff';
  }
  if (['rooms_beds', 'ward_occupancy', 'bed_allocation'].includes(tab)) {
    return 'resources';
  }
  if (
    [
      'finance',
      'finance_overview',
      'finance_invoices',
      'finance_patient_payments',
      'finance_transactions',
      'finance_expenses',
      'finance_receipts',
      'finance_reports',
      'finance_reconciliation'
    ].includes(tab)
  ) {
    return 'finance';
  }
  if (tab === 'finance_insurance') return 'insurance';
  if (['security_audits', 'security_records', 'security_staff_reviews'].includes(tab)) {
    return 'security';
  }
  if (['admin_settings', 'admin_profile'].includes(tab)) return 'settings';
  return 'overview';
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenNewAdmission,
  badgeCounts,
  isMobileOpen,
  onCloseMobile
}) => {
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);

  // Groups collapsed by default except the active group
  const activeGroupId = getGroupIdForTab(activeTab);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    [activeGroupId]: true
  });

  useEffect(() => {
    setExpandedGroups((prev) => ({ ...prev, [activeGroupId]: true }));
  }, [activeGroupId]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const hospitalName = healthStore.getHospitalName();

  const navGroups: NavGroup[] = [
    {
      id: 'overview',
      title: 'Overview',
      items: [
        { id: 'overview', label: 'Admin Dashboard', icon: LayoutDashboard },
        {
          id: 'notifications',
          label: 'Notifications',
          icon: Bell,
          badge: badgeCounts.unreadNotifications > 0 ? badgeCounts.unreadNotifications : undefined,
          badgeTone: 'amber'
        },
        { id: 'activity', label: 'Administrative Activity', icon: Activity }
      ]
    },
    {
      id: 'patient_ops',
      title: 'Patient Operations',
      items: [
        { id: 'patients', label: 'Patient Directory', icon: Users, badge: badgeCounts.totalPatients },
        {
          id: 'admissions_current',
          label: 'Current Admissions',
          icon: Bed,
          badge: badgeCounts.admittedPatients
        },
        { id: 'new_admission', label: 'New Admission', icon: Plus, isAction: true },
        { id: 'admissions_discharges', label: 'Discharges', icon: CheckCircle2 },
        { id: 'patient_encounters', label: 'Patient Encounters & History', icon: Calendar }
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
        { id: 'affiliations', label: 'Hospital & Clinic Affiliations', icon: Building2 },
        {
          id: 'credentials',
          label: 'Credential Verification',
          icon: FileCheck2,
          badge: badgeCounts.pendingCredentials > 0 ? badgeCounts.pendingCredentials : undefined,
          badgeTone: 'amber'
        }
      ]
    },
    {
      id: 'resources',
      title: 'Resource Management',
      items: [
        { id: 'rooms_beds', label: 'Rooms & Beds', icon: Layers },
        { id: 'ward_occupancy', label: 'Ward Occupancy', icon: PieChart },
        { id: 'bed_allocation', label: 'Bed Allocation', icon: Bed }
      ]
    },
    {
      id: 'finance',
      title: 'Finance & Accounting',
      items: [
        { id: 'finance_overview', label: 'Financial Overview', icon: DollarSign },
        { id: 'finance_invoices', label: 'Patient Billing & Invoices', icon: FileText },
        { id: 'finance_patient_payments', label: 'All Patient Payments', icon: Users },
        { id: 'finance_transactions', label: 'Transactions', icon: CreditCard },
        { id: 'finance_expenses', label: 'Hospital Expenses', icon: TrendingDown },
        {
          id: 'finance_receipts',
          label: 'Receipts & Refunds',
          icon: FileCheck2,
          badge: badgeCounts.pendingReceipts > 0 ? badgeCounts.pendingReceipts : undefined,
          badgeTone: 'amber'
        },
        { id: 'finance_reports', label: 'Financial Reports', icon: BarChart3 },
        { id: 'finance_reconciliation', label: 'Financial Reconciliation', icon: GitCompareArrows }
      ]
    },
    {
      id: 'insurance',
      title: 'Insurance',
      items: [
        {
          id: 'finance_insurance',
          label: 'Insurance & Claims',
          icon: ShieldCheck,
          badge: badgeCounts.pendingClaims > 0 ? badgeCounts.pendingClaims : undefined,
          badgeTone: 'amber'
        }
      ]
    },
    {
      id: 'security',
      title: 'Security & Governance',
      items: [
        { id: 'security_audits', label: 'Access Audit Trail', icon: Lock },
        { id: 'security_records', label: 'Medical Record Change History', icon: FileText },
        { id: 'security_staff_reviews', label: 'Staff Review History', icon: FileCheck2 }
      ]
    },
    {
      id: 'settings',
      title: 'Settings',
      items: [
        { id: 'admin_settings', label: 'Hospital Settings', icon: Settings },
        { id: 'admin_profile', label: 'Administrator Profile', icon: UserCog }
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
    if (itemId === 'doctors' && activeTab === 'doctor_detail') return true;
    if (itemId === 'nurses' && activeTab === 'nurse_detail') return true;
    if (itemId === 'finance_overview' && activeTab === 'finance') return true;
    return false;
  };

  const renderContent = (collapsed: boolean, isMobile: boolean) => (
    <div className="flex flex-col h-full bg-white text-[#1D1D1F] border-r border-[#E2E8ED]">
      {/* Compact Workspace Identity */}
      <div className="px-4 py-3.5 border-b border-[#E2E8ED] flex items-center justify-between gap-2 shrink-0">
        {!collapsed ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#287C73] text-white flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[#1D1D1F] truncate leading-tight">
                Admin Console
              </p>
              <p className="text-[11px] text-[#626B73] truncate leading-tight">{hospitalName}</p>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-[#287C73] text-white flex items-center justify-center mx-auto shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close administration menu"
            className="p-1.5 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsDesktopCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Collapsible Navigation Groups */}
      <nav
        aria-label="Administration Portal navigation"
        className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5"
      >
        {navGroups.map((group) => {
          const isExpanded = Boolean(expandedGroups[group.id]);
          const hasActiveItem = group.items.some((item) => isTabActive(item.id));

          return (
            <div key={group.id} className="space-y-1">
              {!collapsed ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isExpanded}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] ${
                    hasActiveItem ? 'text-[#287C73]' : 'text-[#626B73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <span className="truncate">{group.title}</span>
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>
              ) : (
                <div className="h-px bg-[#E2E8ED] my-1.5" />
              )}

              {(collapsed || isExpanded) && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isTabActive(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleItemClick(item)}
                        title={collapsed ? item.label : undefined}
                        aria-current={active ? 'page' : undefined}
                        className={`relative w-full flex items-center ${
                          collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'
                        } py-2 rounded-xl text-[13px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] ${
                          active
                            ? 'text-[#1D1D1F] font-semibold'
                            : 'text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] font-medium'
                        }`}
                      >
                        {active && (
                          <motion.div
                            layoutId={isMobile ? 'adminActiveNavMobile' : 'adminActiveNav'}
                            transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                            className="absolute inset-0 rounded-xl bg-[#E7F2EE] border border-[#CFE3DC]"
                          />
                        )}
                        <Icon
                          className={`relative z-10 w-4 h-4 shrink-0 ${
                            active ? 'text-[#287C73]' : 'text-[#626B73]'
                          }`}
                        />
                        {!collapsed && (
                          <span className="relative z-10 flex-1 text-left truncate">
                            {item.label}
                          </span>
                        )}
                        {!collapsed && item.badge !== undefined && (
                          <span
                            className={`relative z-10 px-1.5 min-w-[20px] h-5 inline-flex items-center justify-center rounded-md text-[11px] font-semibold tabular-nums ${
                              active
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
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-16 h-[calc(100vh-4rem)] transition-all duration-200 ${
          isDesktopCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderContent(isDesktopCollapsed, false)}
      </aside>

      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#1D1D1F]/35 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl flex flex-col">
            {renderContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
};
