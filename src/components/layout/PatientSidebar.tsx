import React, { useEffect, useState } from 'react';
import {
  Home,
  Activity,
  FileText,
  FileCheck2,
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
  PanelLeftClose,
  PanelLeftOpen,
  X
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { healthStore } from '../../services/healthStore';

export type PatientTab =
  | 'home'
  | 'care'
  | 'body_map'
  | 'health_progress'
  | 'medications'
  | 'prescriptions'
  | 'care_confirmations'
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
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

type GroupKey = 'my_health' | 'my_care' | 'medical_records' | 'privacy_settings';

interface NavItem {
  id: PatientTab;
  label: string;
  icon: React.ElementType;
  badge?: number;
  tag?: string;
}

interface NavGroup {
  key: GroupKey;
  title: string;
  items: NavItem[];
}

function getGroupForTab(tab: PatientTab): GroupKey | null {
  if (['health_progress', 'body_map', 'journey'].includes(tab)) return 'my_health';
  if (['medications', 'care', 'appointments', 'care_confirmations', 'doctor_contact'].includes(tab)) return 'my_care';
  if (['records', 'reports', 'prescriptions', 'consent'].includes(tab)) return 'medical_records';
  if (['access_history', 'profile'].includes(tab)) return 'privacy_settings';
  return null;
}

export const PatientSidebar: React.FC<PatientSidebarProps> = ({
  activeTab,
  onTabChange,
  pendingConfirmationsCount,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const { t } = useLanguage();
  const patient = healthStore.getSelectedPatient();

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Only expand the group that contains the active tab by default; keep Home clean
  const [expandedGroups, setExpandedGroups] = useState<Record<GroupKey, boolean>>(() => {
    const activeGroup = getGroupForTab(activeTab);
    return {
      my_health: activeGroup === 'my_health',
      my_care: activeGroup === 'my_care',
      medical_records: activeGroup === 'medical_records',
      privacy_settings: activeGroup === 'privacy_settings'
    };
  });

  // Automatically expand the group when user navigates into a route via homepage cards/quick actions
  useEffect(() => {
    const activeGroup = getGroupForTab(activeTab);
    if (activeGroup) {
      setExpandedGroups((prev) =>
        prev[activeGroup] ? prev : { ...prev, [activeGroup]: true }
      );
    }
  }, [activeTab]);

  // Escape closes mobile drawer
  useEffect(() => {
    if (!isMobileOpen || !onCloseMobile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const toggleGroup = (key: GroupKey) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectTab = (tab: PatientTab) => {
    onTabChange(tab);
    onCloseMobile?.();
  };

  const groups: NavGroup[] = [
    {
      key: 'my_health',
      title: 'MY HEALTH',
      items: [
        { id: 'health_progress', label: t('nav.recovery', 'Recovery Progress'), icon: Activity },
        { id: 'body_map', label: t('nav.body_map', '3D Body Map'), icon: Dna, tag: '3D' },
        { id: 'journey', label: t('nav.journey', 'Hospital Journey'), icon: Compass }
      ]
    },
    {
      key: 'my_care',
      title: 'MY CARE',
      items: [
        { id: 'medications', label: t('nav.medications', 'Medications & Stock'), icon: Pill },
        { id: 'appointments', label: t('nav.appointments', 'Appointments & Follow-ups'), icon: Calendar },
        {
          id: 'care_confirmations',
          label: 'Care Confirmations',
          icon: ShieldCheck,
          badge: pendingConfirmationsCount > 0 ? pendingConfirmationsCount : undefined
        },
        { id: 'doctor_contact', label: t('nav.doctor_contact', 'Contact Care Team'), icon: MessageSquare }
      ]
    },
    {
      key: 'medical_records',
      title: 'MEDICAL RECORDS',
      items: [
        { id: 'records', label: t('nav.records', 'Medical Records & Reports'), icon: FileText },
        { id: 'prescriptions', label: 'Digital Prescriptions', icon: FileCheck2 },
        { id: 'consent', label: t('nav.consent', 'Consent & Procedures'), icon: ShieldCheck }
      ]
    },
    {
      key: 'privacy_settings',
      title: 'PRIVACY & SETTINGS',
      items: [
        { id: 'access_history', label: t('nav.access_history', 'Data Access History'), icon: Eye },
        { id: 'profile', label: t('nav.profile', 'Accessibility & Safety'), icon: ShieldAlert }
      ]
    }
  ];

  const isItemActive = (id: PatientTab) => {
    if (id === 'records' && activeTab === 'reports') return true;
    if (id === 'medications' && activeTab === 'care') return true;
    return activeTab === id;
  };

  const renderSidebarContent = (mobileMode: boolean) => {
    const compact = isCollapsed && !mobileMode;

    return (
      <div className="flex flex-col h-full justify-between">
        <div className="space-y-4">
          {/* Top Bar: Mobile Close OR Desktop Collapse Toggle */}
          <div className={`flex items-center ${compact ? 'justify-center' : 'justify-between'} px-1`}>
            {!compact && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1D1D1F] truncate">{patient.name}</p>
                <p className="text-[11px] font-mono text-[#626B73] truncate">{patient.mrn}</p>
              </div>
            )}

            {mobileMode ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsCollapsed((prev) => !prev)}
                aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
                title={compact ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition-colors cursor-pointer"
              >
                {compact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
              </button>
            )}
          </div>

          <nav aria-label="Patient portal navigation" className="space-y-4">
            {/* HOME */}
            <div className="space-y-1">
              {!compact && (
                <div className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#626B73]">
                  HOME
                </div>
              )}
              <button
                type="button"
                onClick={() => handleSelectTab('home')}
                title={compact ? 'Dashboard' : undefined}
                aria-current={activeTab === 'home' ? 'page' : undefined}
                className={`w-full flex items-center ${
                  compact ? 'justify-center px-0' : 'px-3'
                } gap-2.5 min-h-[42px] rounded-xl text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] ${
                  activeTab === 'home'
                    ? 'bg-[#287C73] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                }`}
              >
                <Home className={`w-4 h-4 shrink-0 ${activeTab === 'home' ? 'text-white' : 'text-[#626B73]'}`} />
                {!compact && <span className="truncate">Dashboard</span>}
              </button>
            </div>

            {/* Collapsible Groups */}
            {groups.map((group) => {
              const isExpanded = expandedGroups[group.key];
              const groupHasActive = group.items.some((i) => isItemActive(i.id));
              const groupBadgeCount = group.items.reduce((sum, i) => sum + (i.badge || 0), 0);

              if (compact) {
                return (
                  <div key={group.key} className="space-y-1 pt-2 border-t border-[#E2E8ED]">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isItemActive(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectTab(item.id)}
                          title={item.label}
                          aria-label={item.label}
                          aria-current={active ? 'page' : undefined}
                          className={`relative w-full flex items-center justify-center min-h-[40px] rounded-xl transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] ${
                            active
                              ? 'bg-[#287C73] text-white'
                              : 'text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {item.badge && item.badge > 0 && (
                            <span className="absolute top-1 right-1.5 w-2 h-2 rounded-full bg-amber-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              }

              return (
                <div key={group.key} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    aria-expanded={isExpanded}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                      groupHasActive ? 'text-[#287C73]' : 'text-[#626B73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span>{group.title}</span>
                      {groupBadgeCount > 0 && !isExpanded && (
                        <span className="inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded-full bg-amber-600 text-[10px] font-bold text-white tabular-nums">
                          {groupBadgeCount}
                        </span>
                      )}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="space-y-0.5 pl-1">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = isItemActive(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectTab(item.id)}
                            aria-current={active ? 'page' : undefined}
                            className={`w-full flex items-center justify-between gap-2 px-3 min-h-[40px] rounded-xl text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] ${
                              active
                                ? 'bg-[#E7F2EE] text-[#287C73] font-semibold'
                                : 'text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] font-medium'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  active ? 'text-[#287C73]' : 'text-[#626B73]'
                                }`}
                              />
                              <span className="truncate">{item.label}</span>
                            </span>

                            {item.badge && item.badge > 0 ? (
                              <span className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-semibold tabular-nums shrink-0">
                                {item.badge}
                              </span>
                            ) : item.tag ? (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F5F5F7] text-[#626B73] shrink-0">
                                {item.tag}
                              </span>
                            ) : null}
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

        {/* Minimal Footer */}
        {!compact && (
          <div className="pt-4 mt-6 border-t border-[#E2E8ED] px-2.5 text-xs text-[#626B73] space-y-0.5">
            <p className="font-medium text-[#1D1D1F] truncate">{patient.hospital}</p>
            <p className="text-[11px]">Patient Recovery Portal</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-[#E2E8ED] min-h-[calc(100vh-4rem)] p-3.5 transition-[width] duration-200 ${
          isCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile & Tablet Slide-over Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Patient navigation menu">
          <div
            className="fixed inset-0 bg-[#1D1D1F]/35 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[82vw] max-w-[300px] bg-white h-full border-r border-[#E2E8ED] p-4 overflow-y-auto shadow-xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
