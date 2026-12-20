import React, { useState } from 'react';
import {
  Activity,
  Bell,
  Clock,
  Shield,
  UserCheck,
  Stethoscope,
  HeartPulse,
  Building2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  FlaskConical,
  LogOut,
  User,
  ShieldCheck,
  Lock,
  FileBadge,
  Menu,
  SlidersHorizontal,
  Search,
  X
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { UserRole } from '../../types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { AdminGlobalSearch, AdminSearchActionPayload } from '../hospital/AdminGlobalSearch';

interface HeaderProps {
  onToggleAi: () => void;
  onToggleNotifications: () => void;
  onToggleQaPanel?: () => void;
  onLogout?: () => void;
  onToggleMobileMenu?: () => void;
  onDoctorSelectPatient?: (patientId: string) => void;
  onNurseSelectPatient?: (patientId: string) => void;
  onAdminSelectResult?: (payload: AdminSearchActionPayload) => void;
  onAdminOpenTab?: (tabId: string) => void;
  unreadCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleAi,
  onToggleNotifications,
  onToggleQaPanel,
  onLogout,
  onToggleMobileMenu,
  onDoctorSelectPatient,
  onNurseSelectPatient,
  onAdminSelectResult,
  onAdminOpenTab,
  unreadCount
}) => {
  const currentUser = healthStore.getCurrentUser();
  const currentSession = healthStore.getCurrentSession();
  const simulatedTime = healthStore.getSimulatedTime();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showTimeMenu, setShowTimeMenu] = useState(false);
  const [showDemoTools, setShowDemoTools] = useState(false);
  const [doctorSearchQuery, setDoctorSearchQuery] = useState('');
  const [showDoctorSearchResults, setShowDoctorSearchResults] = useState(false);

  const handleSignOut = () => {
    setShowUserMenu(false);
    setShowDemoTools(false);
    healthStore.logout();
    onLogout?.();
  };

  const timePresets = [
    { label: '07:30 Morning (Before Breakfast)', time: '07:30' },
    { label: '09:30 Morning Ward Rounds', time: '09:30' },
    { label: '14:00 Afternoon (Post-Lunch Dose)', time: '14:00' },
    { label: '20:00 Evening (Dinner & Injection)', time: '20:00' },
    { label: '22:30 Bedtime Review', time: '22:30' }
  ];

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'patient':
        return { label: 'Patient View', icon: HeartPulse, color: 'text-[#287C73] bg-[#E7F2EE] border-[#CFE3DC] hover:bg-[#DCECE6]' };
      case 'doctor':
        return { label: 'Attending Doctor', icon: Stethoscope, color: 'text-[#2B5B84] bg-[#E4EDF8] border-[#CBDCEE] hover:bg-[#D8E5F5]' };
      case 'nurse':
        return { label: 'Inpatient Nurse (RN)', icon: Activity, color: 'text-[#246A52] bg-[#E7F2EE] border-[#C9E2D8] hover:bg-[#DCECE5]' };
      case 'management':
        return { label: 'Hospital Administration', icon: Building2, color: 'text-[#7A5218] bg-[#FAF3E6] border-[#EAD7B7] hover:bg-[#F5E9D4]' };
    }
  };

  const currentBadge = getRoleBadge(currentUser.role);
  const RoleIcon = currentBadge.icon;

  // Simplified, calming header strictly for Patient role (staff headers remain untouched below)
  if (currentUser.role === 'patient') {
    const patient = healthStore.getSelectedPatient();
    const simulatedDate = healthStore.getSimulatedDate();
    const initials = currentUser.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');

    return (
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2E8ED] text-[#1D1D1F]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Left: Mobile Drawer Toggle + Brand + Patient Portal Identifier */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              {onToggleMobileMenu && (
                <button
                  type="button"
                  onClick={onToggleMobileMenu}
                  className="lg:hidden inline-flex items-center justify-center w-11 h-11 -ml-1.5 rounded-xl text-[#1D1D1F] hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}

              <div className="w-9 h-9 rounded-xl bg-[#287C73] flex items-center justify-center text-white shrink-0">
                <Activity className="w-5 h-5 stroke-[2.2]" />
              </div>

              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold text-[#1D1D1F] tracking-tight text-lg leading-none">
                  AegisHealth
                </span>
                <span className="hidden sm:inline text-[#E2E8ED] select-none">|</span>
                <span className="hidden sm:inline text-sm font-medium text-[#626B73] truncate">
                  Patient Portal
                </span>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F5F7] border border-[#E2E8ED] text-[11px] font-medium text-[#626B73]">
                  Demo Environment
                </span>
              </div>
            </div>

            {/* Right: Demo Tools + Language + Notifications + Profile */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Collapsible Demo Tools Popover (Simulated Clinical Clock + QA Tools) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowDemoTools((prev) => !prev);
                    setShowUserMenu(false);
                  }}
                  className="inline-flex items-center gap-1.5 h-10 px-2.5 sm:px-3 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE]/70 text-xs font-medium text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-expanded={showDemoTools}
                  aria-label="Open Demo Tools"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#287C73]" />
                  <span className="hidden md:inline">Demo Tools</span>
                  <span className="hidden sm:inline font-mono tabular-nums text-[11px] text-[#626B73]">
                    {simulatedTime}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#626B73]" />
                </button>

                {showDemoTools && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowDemoTools(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] p-3 z-50 space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <div>
                          <p className="text-xs font-semibold text-[#1D1D1F]">Demo Environment Controls</p>
                          <p className="text-[11px] text-[#626B73] tabular-nums">
                            Clinical date: {simulatedDate}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#287C73] bg-[#E7F2EE] px-2 py-0.5 rounded-md">
                          {simulatedTime}
                        </span>
                      </div>

                      <div className="border-t border-[#E2E8ED] pt-2.5 space-y-1">
                        <div className="px-1 pb-1 text-[11px] font-medium text-[#626B73] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#287C73]" />
                          <span>Simulated Clinical Clock</span>
                        </div>
                        {timePresets.map((preset) => {
                          const isActive = simulatedTime === preset.time;
                          return (
                            <button
                              key={preset.time}
                              type="button"
                              onClick={() => {
                                healthStore.setSimulatedTime(preset.time);
                                setShowDemoTools(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#E7F2EE] text-[#287C73] font-semibold'
                                  : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                              }`}
                            >
                              <span>{preset.label}</span>
                              {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-[#287C73] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {onToggleQaPanel && (
                        <div className="border-t border-[#E2E8ED] pt-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setShowDemoTools(false);
                              onToggleQaPanel();
                            }}
                            className="w-full py-2.5 px-3 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <FlaskConical className="w-4 h-4 text-[#287C73]" />
                            <span>Open Demo QA Tools</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Language Switcher */}
              <div className="hidden sm:block">
                <LanguageSwitcher variant="header" />
              </div>

              {/* Notifications Bell */}
              <button
                type="button"
                onClick={onToggleNotifications}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Patient Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu((prev) => !prev);
                    setShowDemoTools(false);
                  }}
                  className="inline-flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded-xl border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-expanded={showUserMenu}
                  aria-label="Patient profile menu"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#287C73] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                  <span className="hidden md:inline text-sm font-medium text-[#1D1D1F] max-w-[120px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#626B73]" />
                </button>

                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowUserMenu(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] p-3.5 z-50 text-left space-y-3">
                      <div className="flex items-center gap-3 pb-3 border-b border-[#E2E8ED]">
                        <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1D1D1F] truncate">{currentUser.name}</p>
                          <p className="text-xs text-[#626B73] truncate">{currentUser.email}</p>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Medical Record #</span>
                          <span className="font-mono font-semibold text-[#1D1D1F] tabular-nums">{patient.mrn}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Hospital</span>
                          <span className="font-medium text-[#1D1D1F] text-right truncate max-w-[170px]">{patient.hospital}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Primary Doctor</span>
                          <span className="font-medium text-[#1D1D1F] text-right truncate max-w-[170px]">{patient.primaryDoctorName}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Auth Method</span>
                          <span className="font-medium text-[#1D1D1F]">
                            {currentSession?.authMethod === 'biometric' ? 'Biometric Passkey' : 'Password'}
                          </span>
                        </div>
                      </div>

                      <div className="sm:hidden pt-2 border-t border-[#E2E8ED]">
                        <LanguageSwitcher variant="dashboard" />
                      </div>

                      <div className="px-3 py-2 text-[11px] text-[#626B73] flex items-center gap-2 bg-[#F5F5F7] rounded-xl">
                        <Lock className="w-3.5 h-3.5 text-[#626B73] shrink-0" />
                        <span>Sign out to switch accounts safely.</span>
                      </div>

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Refined compact Physician Portal header strictly for Doctor role (nurse/management untouched below)
  if (currentUser.role === 'doctor') {
    const authorizedPatients = healthStore.getPatients(currentUser.id);
    const simulatedDate = healthStore.getSimulatedDate();
    const doctorProfile = healthStore.getDoctorById(currentUser.id);
    const query = doctorSearchQuery.trim().toLowerCase();
    const searchMatches = query
      ? authorizedPatients.filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.mrn.toLowerCase().includes(query) ||
            (p.diagnosis || '').toLowerCase().includes(query)
        )
      : authorizedPatients.slice(0, 5);
    const initials = currentUser.name
      .replace(/^Dr\.?\s+/i, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');

    return (
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8ED] text-[#1D1D1F]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Left: Mobile Menu + Brand + Physician Portal */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {onToggleMobileMenu && (
                <button
                  type="button"
                  onClick={onToggleMobileMenu}
                  className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-1.5 rounded-xl text-[#1D1D1F] hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-label="Open physician navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}

              <div className="w-9 h-9 rounded-xl bg-[#287C73] flex items-center justify-center text-white shrink-0">
                <Activity className="w-5 h-5 stroke-[2.2]" />
              </div>

              <div className="flex items-center gap-2">
                <span className="font-bold text-[#1D1D1F] tracking-tight text-lg leading-none">
                  AegisHealth
                </span>
                <span className="hidden sm:inline text-[#E2E8ED] select-none">|</span>
                <span className="hidden sm:inline text-sm font-medium text-[#626B73]">
                  Physician Portal
                </span>
              </div>
            </div>

            {/* Center: Authorized Patient Search (Name or MRN) */}
            <div className="hidden md:block relative flex-1 max-w-md mx-2">
              <Search className="w-4 h-4 text-[#626B73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={doctorSearchQuery}
                onFocus={() => setShowDoctorSearchResults(true)}
                onChange={(e) => {
                  setDoctorSearchQuery(e.target.value);
                  setShowDoctorSearchResults(true);
                }}
                placeholder="Search authorized patients by name or MRN..."
                aria-label="Search authorized patients by name or MRN"
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-sm text-[#1D1D1F] placeholder:text-[#626B73] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73] transition-all"
              />
              {doctorSearchQuery && (
                <button
                  type="button"
                  onClick={() => setDoctorSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#626B73] hover:text-[#1D1D1F] cursor-pointer"
                  aria-label="Clear patient search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {showDoctorSearchResults && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDoctorSearchResults(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#E2E8ED] shadow-lg p-2 z-50 space-y-1">
                    <div className="px-2.5 py-1 flex items-center justify-between text-[11px] text-[#626B73] font-medium">
                      <span>{query ? 'Matching Authorized Patients' : 'Your Authorized Patients'}</span>
                      <span className="tabular-nums">{searchMatches.length}</span>
                    </div>
                    {searchMatches.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-[#626B73]">
                        No authorized patient matches "{doctorSearchQuery}".
                      </div>
                    ) : (
                      searchMatches.map((patient) => (
                        <button
                          key={patient.id}
                          type="button"
                          onClick={() => {
                            setShowDoctorSearchResults(false);
                            setDoctorSearchQuery('');
                            onDoctorSelectPatient?.(patient.id);
                          }}
                          className="w-full px-2.5 py-2 rounded-xl hover:bg-[#E7F2EE]/70 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1D1D1F] truncate">{patient.name}</p>
                            <p className="text-[11px] text-[#626B73] font-mono truncate">
                              {patient.mrn} · {patient.admissionStatus === 'admitted' ? 'Inpatient' : patient.admissionStatus === 'post_discharge' ? 'Post-Discharge' : 'Outpatient'}
                            </p>
                          </div>
                          <span className="text-[11px] font-medium text-[#287C73] shrink-0">Open chart</span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Right: Demo Tools + Language + Notifications + Doctor Profile */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Collapsible Demo Tools Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowDemoTools((prev) => !prev);
                    setShowUserMenu(false);
                    setShowDoctorSearchResults(false);
                  }}
                  className="inline-flex items-center gap-1.5 h-10 px-2.5 sm:px-3 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE]/70 text-xs font-medium text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-expanded={showDemoTools}
                  aria-label="Open Demo Tools"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#287C73]" />
                  <span className="hidden xl:inline">Demo Tools</span>
                  <span className="hidden sm:inline font-mono tabular-nums text-[11px] text-[#626B73]">
                    {simulatedTime}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#626B73]" />
                </button>

                {showDemoTools && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowDemoTools(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] p-3 z-50 space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <div>
                          <p className="text-xs font-semibold text-[#1D1D1F]">Demo Environment</p>
                          <p className="text-[11px] text-[#626B73] tabular-nums">
                            Clinical date: {simulatedDate}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#287C73] bg-[#E7F2EE] px-2 py-0.5 rounded-md">
                          {simulatedTime}
                        </span>
                      </div>

                      <div className="border-t border-[#E2E8ED] pt-2.5 space-y-1">
                        <div className="px-1 pb-1 text-[11px] font-medium text-[#626B73] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#287C73]" />
                          <span>Simulated Clinical Clock</span>
                        </div>
                        {timePresets.map((preset) => {
                          const isActive = simulatedTime === preset.time;
                          return (
                            <button
                              key={preset.time}
                              type="button"
                              onClick={() => {
                                healthStore.setSimulatedTime(preset.time);
                                setShowDemoTools(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#E7F2EE] text-[#287C73] font-semibold'
                                  : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                              }`}
                            >
                              <span>{preset.label}</span>
                              {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-[#287C73] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {onToggleQaPanel && (
                        <div className="border-t border-[#E2E8ED] pt-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setShowDemoTools(false);
                              onToggleQaPanel();
                            }}
                            className="w-full py-2.5 px-3 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <FlaskConical className="w-4 h-4 text-[#287C73]" />
                            <span>Open Demo QA Tools</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Language Switcher */}
              <div className="hidden sm:block">
                <LanguageSwitcher variant="header" />
              </div>

              {/* Notifications Bell */}
              <button
                type="button"
                onClick={onToggleNotifications}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Doctor Profile Dropdown (credentials live here, not on main dashboard) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu((prev) => !prev);
                    setShowDemoTools(false);
                    setShowDoctorSearchResults(false);
                  }}
                  className="inline-flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded-xl border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-expanded={showUserMenu}
                  aria-label="Physician profile menu"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#287C73] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                  <span className="hidden lg:inline text-sm font-medium text-[#1D1D1F] max-w-[130px] truncate">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#626B73]" />
                </button>

                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowUserMenu(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] p-3.5 z-50 text-left space-y-3">
                      <div className="flex items-center gap-3 pb-3 border-b border-[#E2E8ED]">
                        <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1D1D1F] truncate">{currentUser.name}</p>
                          <p className="text-xs text-[#626B73] truncate">
                            {doctorProfile?.specialty || currentUser.department || 'Attending Physician'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Department</span>
                          <span className="font-medium text-[#1D1D1F] text-right truncate max-w-[170px]">
                            {currentUser.department || 'General Surgery'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Facility</span>
                          <span className="font-medium text-[#1D1D1F] text-right truncate max-w-[170px]">
                            {currentUser.hospitalName}
                          </span>
                        </div>
                        {currentUser.licenseNumber && (
                          <div className="flex justify-between gap-3">
                            <span className="text-[#626B73]">License / Board</span>
                            <span className="font-mono font-semibold text-[#287C73]">{currentUser.licenseNumber}</span>
                          </div>
                        )}
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Auth Method</span>
                          <span className="font-medium text-[#1D1D1F]">
                            {currentSession?.authMethod === 'biometric' ? 'Biometric Passkey' : 'Password'}
                          </span>
                        </div>
                      </div>

                      <div className="sm:hidden pt-2 border-t border-[#E2E8ED]">
                        <LanguageSwitcher variant="dashboard" />
                      </div>

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Refined compact Nursing Portal header strictly for Nurse role (matches Physician Portal identically)
  if (currentUser.role === 'nurse') {
    const authorizedPatients = healthStore.getPatientsForNurse(currentUser.id);
    const simulatedDate = healthStore.getSimulatedDate();
    const nurseProfile = healthStore.getNurseById(currentUser.id);
    const query = doctorSearchQuery.trim().toLowerCase();
    const searchMatches = query
      ? authorizedPatients.filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.mrn.toLowerCase().includes(query) ||
            (p.roomNumber || '').toLowerCase().includes(query) ||
            (p.bedNumber || '').toLowerCase().includes(query)
        )
      : authorizedPatients.slice(0, 6);
    const initials = currentUser.name
      .replace(/,?\s*RN$/i, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');

    return (
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8ED] text-[#1D1D1F]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Left: Mobile Menu + Brand + Nursing Portal */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {onToggleMobileMenu && (
                <button
                  type="button"
                  onClick={onToggleMobileMenu}
                  className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-1.5 rounded-xl text-[#1D1D1F] hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-label="Open nursing navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}

              <div className="w-9 h-9 rounded-xl bg-[#287C73] flex items-center justify-center text-white shrink-0">
                <Activity className="w-5 h-5 stroke-[2.2]" />
              </div>

              <div className="flex items-center gap-2">
                <span className="font-bold text-[#1D1D1F] tracking-tight text-lg leading-none">
                  AegisHealth
                </span>
                <span className="hidden sm:inline text-[#E2E8ED] select-none">|</span>
                <span className="hidden sm:inline text-sm font-medium text-[#626B73]">
                  Nursing Portal
                </span>
              </div>
            </div>

            {/* Center: Authorized Patient Search (Name, MRN, or Bed Number) */}
            <div className="hidden md:block relative flex-1 max-w-md mx-2">
              <Search className="w-4 h-4 text-[#626B73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={doctorSearchQuery}
                onFocus={() => setShowDoctorSearchResults(true)}
                onChange={(e) => {
                  setDoctorSearchQuery(e.target.value);
                  setShowDoctorSearchResults(true);
                }}
                placeholder="Search assigned patients by name, MRN, or bed..."
                aria-label="Search assigned patients by name, MRN, or bed number"
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-sm text-[#1D1D1F] placeholder:text-[#626B73] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73] transition-all"
              />
              {doctorSearchQuery && (
                <button
                  type="button"
                  onClick={() => setDoctorSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#626B73] hover:text-[#1D1D1F] cursor-pointer"
                  aria-label="Clear patient search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {showDoctorSearchResults && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDoctorSearchResults(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#E2E8ED] shadow-lg p-2 z-50 space-y-1">
                    <div className="px-2.5 py-1 flex items-center justify-between text-[11px] text-[#626B73] font-medium">
                      <span>{query ? 'Matching Assigned Patients' : 'Your Assigned Patients'}</span>
                      <span className="tabular-nums">{searchMatches.length}</span>
                    </div>
                    {searchMatches.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-[#626B73]">
                        No assigned patient matches "{doctorSearchQuery}".
                      </div>
                    ) : (
                      searchMatches.map((patient) => (
                        <button
                          key={patient.id}
                          type="button"
                          onClick={() => {
                            setShowDoctorSearchResults(false);
                            setDoctorSearchQuery('');
                            onNurseSelectPatient?.(patient.id);
                          }}
                          className="w-full px-2.5 py-2 rounded-xl hover:bg-[#E7F2EE]/70 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1D1D1F] truncate">{patient.name}</p>
                            <p className="text-[11px] text-[#626B73] font-mono truncate">
                              {patient.mrn.replace(/^#+/, '')} ·{' '}
                              {patient.admissionStatus === 'admitted'
                                ? patient.bedNumber || patient.roomNumber || 'Inpatient'
                                : 'Home Care'}
                            </p>
                          </div>
                          <span className="text-[11px] font-medium text-[#287C73] shrink-0">Open</span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Right: Demo Tools + Language + Notifications + Nurse Profile */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Collapsible Demo Tools Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowDemoTools((prev) => !prev);
                    setShowUserMenu(false);
                    setShowDoctorSearchResults(false);
                  }}
                  className="inline-flex items-center gap-1.5 h-10 px-2.5 sm:px-3 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE]/70 text-xs font-medium text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-expanded={showDemoTools}
                  aria-label="Open Demo Tools"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#287C73]" />
                  <span className="hidden xl:inline">Demo Tools</span>
                  <span className="hidden sm:inline font-mono tabular-nums text-[11px] text-[#626B73]">
                    {simulatedTime}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#626B73]" />
                </button>

                {showDemoTools && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowDemoTools(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] p-3 z-50 space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <div>
                          <p className="text-xs font-semibold text-[#1D1D1F]">Demo Environment</p>
                          <p className="text-[11px] text-[#626B73] tabular-nums">
                            Clinical date: {simulatedDate}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#287C73] bg-[#E7F2EE] px-2 py-0.5 rounded-md">
                          {simulatedTime}
                        </span>
                      </div>

                      <div className="border-t border-[#E2E8ED] pt-2.5 space-y-1">
                        <div className="px-1 pb-1 text-[11px] font-medium text-[#626B73] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#287C73]" />
                          <span>Simulated Clinical Clock</span>
                        </div>
                        {timePresets.map((preset) => {
                          const isActive = simulatedTime === preset.time;
                          return (
                            <button
                              key={preset.time}
                              type="button"
                              onClick={() => {
                                healthStore.setSimulatedTime(preset.time);
                                setShowDemoTools(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#E7F2EE] text-[#287C73] font-semibold'
                                  : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                              }`}
                            >
                              <span>{preset.label}</span>
                              {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-[#287C73] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {onToggleQaPanel && (
                        <div className="border-t border-[#E2E8ED] pt-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setShowDemoTools(false);
                              onToggleQaPanel();
                            }}
                            className="w-full py-2.5 px-3 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <FlaskConical className="w-4 h-4 text-[#287C73]" />
                            <span>Open Demo QA Tools</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Language Switcher */}
              <div className="hidden sm:block">
                <LanguageSwitcher variant="header" />
              </div>

              {/* Notifications Bell */}
              <button
                type="button"
                onClick={onToggleNotifications}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Nurse Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu((prev) => !prev);
                    setShowDemoTools(false);
                    setShowDoctorSearchResults(false);
                  }}
                  className="inline-flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded-xl border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-expanded={showUserMenu}
                  aria-label="Nurse profile menu"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#287C73] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                  <span className="hidden lg:inline text-sm font-medium text-[#1D1D1F] max-w-[140px] truncate">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#626B73]" />
                </button>

                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowUserMenu(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] p-3.5 z-50 text-left space-y-3">
                      <div className="flex items-center gap-3 pb-3 border-b border-[#E2E8ED]">
                        <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1D1D1F] truncate">{currentUser.name}</p>
                          <p className="text-xs text-[#626B73] truncate">
                            {nurseProfile?.designation || 'Registered Nurse (RN)'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Ward</span>
                          <span className="font-medium text-[#1D1D1F] text-right truncate max-w-[180px]">
                            {nurseProfile?.ward || currentUser.department || 'Ward 4B'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Station</span>
                          <span className="font-medium text-[#1D1D1F] text-right">
                            {nurseProfile?.nursingStation || 'Central Station'}
                          </span>
                        </div>
                        {(currentUser.licenseNumber || nurseProfile?.licenseNumber) && (
                          <div className="flex justify-between gap-3">
                            <span className="text-[#626B73]">License</span>
                            <span className="font-mono font-semibold text-[#287C73]">
                              {currentUser.licenseNumber || nurseProfile?.licenseNumber}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Auth Method</span>
                          <span className="font-medium text-[#1D1D1F]">
                            {currentSession?.authMethod === 'biometric' ? 'Biometric Passkey' : 'Password'}
                          </span>
                        </div>
                      </div>

                      <div className="sm:hidden pt-2 border-t border-[#E2E8ED]">
                        <LanguageSwitcher variant="dashboard" />
                      </div>

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Refined compact Administration Portal header strictly for management role
  if (currentUser.role === 'management') {
    const simulatedDate = healthStore.getSimulatedDate();
    const hospitalName = healthStore.getHospitalName();
    const initials = currentUser.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');

    return (
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8ED] text-[#1D1D1F]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Left: Mobile Menu + Brand + Administration Portal */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {onToggleMobileMenu && (
                <button
                  type="button"
                  onClick={onToggleMobileMenu}
                  className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-1.5 rounded-xl text-[#1D1D1F] hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-label="Open administration navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}

              <div className="w-9 h-9 rounded-xl bg-[#287C73] flex items-center justify-center text-white shrink-0">
                <Activity className="w-5 h-5 stroke-[2.2]" />
              </div>

              <div className="flex items-center gap-2">
                <span className="font-bold text-[#1D1D1F] tracking-tight text-lg leading-none">
                  AegisHealth
                </span>
                <span className="hidden sm:inline text-[#E2E8ED] select-none">|</span>
                <span className="hidden sm:inline text-sm font-medium text-[#626B73]">
                  Administration Portal
                </span>
              </div>
            </div>

            {/* Center: Categorized Global Administrative Search */}
            <div className="hidden md:flex flex-1 justify-center max-w-lg mx-2">
              <AdminGlobalSearch
                onSelectResult={(payload) => onAdminSelectResult?.(payload)}
              />
            </div>

            {/* Right: Demo Tools + Simulated Clock + Language + Notifications + Admin Profile */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowDemoTools((prev) => !prev);
                    setShowUserMenu(false);
                  }}
                  className="inline-flex items-center gap-1.5 h-10 px-2.5 sm:px-3 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE]/70 text-xs font-medium text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-expanded={showDemoTools}
                  aria-label="Open Demo Tools and simulated clinical clock"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#287C73]" />
                  <span className="hidden xl:inline">Demo Tools</span>
                  <span className="hidden sm:inline font-mono tabular-nums text-[11px] text-[#626B73]">
                    {simulatedTime}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#626B73]" />
                </button>

                {showDemoTools && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowDemoTools(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] p-3 z-50 space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <div>
                          <p className="text-xs font-semibold text-[#1D1D1F]">Demo Environment</p>
                          <p className="text-[11px] text-[#626B73] tabular-nums">
                            Clinical date: {simulatedDate}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#287C73] bg-[#E7F2EE] px-2 py-0.5 rounded-md">
                          {simulatedTime}
                        </span>
                      </div>

                      <div className="border-t border-[#E2E8ED] pt-2.5 space-y-1">
                        <div className="px-1 pb-1 text-[11px] font-medium text-[#626B73] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#287C73]" />
                          <span>Simulated Clinical Clock</span>
                        </div>
                        {timePresets.map((preset) => {
                          const isActive = simulatedTime === preset.time;
                          return (
                            <button
                              key={preset.time}
                              type="button"
                              onClick={() => {
                                healthStore.setSimulatedTime(preset.time);
                                setShowDemoTools(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#E7F2EE] text-[#287C73] font-semibold'
                                  : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                              }`}
                            >
                              <span>{preset.label}</span>
                              {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-[#287C73] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {onToggleQaPanel && (
                        <div className="border-t border-[#E2E8ED] pt-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setShowDemoTools(false);
                              onToggleQaPanel();
                            }}
                            className="w-full py-2.5 px-3 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <FlaskConical className="w-4 h-4 text-[#287C73]" />
                            <span>Open Demo QA Tools</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="hidden sm:block">
                <LanguageSwitcher variant="header" />
              </div>

              <button
                type="button"
                onClick={onToggleNotifications}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu((prev) => !prev);
                    setShowDemoTools(false);
                  }}
                  className="inline-flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded-xl border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] transition-colors cursor-pointer"
                  aria-expanded={showUserMenu}
                  aria-label="Administrator profile menu"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#287C73] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                  <span className="hidden lg:inline text-sm font-medium text-[#1D1D1F] max-w-[140px] truncate">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#626B73]" />
                </button>

                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowUserMenu(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] p-3.5 z-50 text-left space-y-3">
                      <div className="flex items-center gap-3 pb-3 border-b border-[#E2E8ED]">
                        <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1D1D1F] truncate">{currentUser.name}</p>
                          <p className="text-xs text-[#626B73] truncate">
                            {currentUser.title || 'Hospital Operations Administrator'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Facility</span>
                          <span className="font-medium text-[#1D1D1F] text-right truncate max-w-[180px]">
                            {hospitalName}
                          </span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Access Scope</span>
                          <span className="font-medium text-[#1E5E57]">Administration</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-[#626B73]">Auth Method</span>
                          <span className="font-medium text-[#1D1D1F]">
                            {currentSession?.authMethod === 'biometric' ? 'Biometric Passkey' : 'Password'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserMenu(false);
                            onAdminOpenTab?.('admin_profile');
                          }}
                          className="py-2 px-2.5 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE]/70 text-xs font-medium text-[#1D1D1F] cursor-pointer"
                        >
                          Admin Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserMenu(false);
                            onAdminOpenTab?.('admin_settings');
                          }}
                          className="py-2 px-2.5 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E7F2EE]/70 text-xs font-medium text-[#1D1D1F] cursor-pointer"
                        >
                          Settings
                        </button>
                      </div>

                      <div className="sm:hidden pt-2 border-t border-[#E2E8ED]">
                        <LanguageSwitcher variant="dashboard" />
                      </div>

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/88 backdrop-blur-xl border-b border-[#E2E8ED] text-[#1D1D1F] shadow-[0_4px_20px_-8px_rgba(29,29,31,0.08)] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#287C73] flex items-center justify-center text-white shadow-[0_6px_16px_-4px_rgba(40,124,115,0.28)] shrink-0">
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[#1D1D1F] tracking-tight text-lg">AegisHealth</span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-sm bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC]">
                  Medication-First
                </span>
                <span className="text-[10px] font-medium tracking-wide uppercase px-1.5 py-0.5 rounded-sm bg-[#F5F5F7] text-[#626B73] border border-[#E2E8ED] hidden md:inline">
                  Demo Environment
                </span>
              </div>
              <p className="text-[11px] text-[#626B73] hidden sm:block">
                Right Data · Right Person · Right Time · Fictional Care Data
              </p>
            </div>
          </div>

          {/* Center: Simulated Time Simulator */}
          <div className="hidden md:flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowTimeMenu(!showTimeMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7] hover:bg-[#E4EDF8]/70 text-xs text-[#1D1D1F] transition-colors cursor-pointer"
                title="Adjust simulated test clock to trigger morning, afternoon, or evening dose schedules"
              >
                <Clock className="w-3.5 h-3.5 text-[#287C73]" />
                <span className="font-medium text-[#626B73]">Simulated Time:</span>
                <span className="font-semibold text-[#1D1D1F] font-mono tabular-nums">{simulatedTime}</span>
                <ChevronDown className="w-3 h-3 text-[#626B73]" />
              </button>

              {showTimeMenu && (
                <div className="absolute top-full mt-1.5 left-0 w-64 bg-white text-[#1D1D1F] rounded-xl shadow-2xl border border-[#E2E8ED] p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="text-[11px] font-semibold text-[#626B73] uppercase tracking-wider px-2 py-1">
                    Select Test Scenario Time
                  </div>
                  {timePresets.map((preset) => (
                    <button
                      key={preset.time}
                      onClick={() => {
                        healthStore.setSimulatedTime(preset.time);
                        setShowTimeMenu(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors ${
                        simulatedTime === preset.time
                          ? 'bg-[#E7F2EE] text-[#287C73] font-medium'
                          : 'text-[#626B73] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      <span>{preset.label}</span>
                      {simulatedTime === preset.time && <CheckCircle2 className="w-3.5 h-3.5 text-[#287C73]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls: QA Panel, AI Assistant, Notifications & Demo Role Switcher */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Demo QA Testing Controls Button */}
            {onToggleQaPanel && (
              <button
                onClick={onToggleQaPanel}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100/80 text-amber-900 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
                title="Open Demo QA & Clinical Verification Sandbox"
              >
                <FlaskConical className="w-3.5 h-3.5 text-amber-700" />
                <span className="hidden sm:inline">Demo QA Tools</span>
                <span className="sm:hidden">QA</span>
              </button>
            )}

            {/* AI Medical Assistant Button */}
            <button
              onClick={onToggleAi}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#E7F2EE] to-[#E4EDF8] border border-[#CFE3DC] hover:border-[#287C73]/50 hover:from-[#DCECE6] hover:to-[#D8E5F5] text-[#1D1D1F] text-xs font-semibold transition-all shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#287C73]" />
              <span className="hidden sm:inline">AI Medical Assistant</span>
              <span className="sm:hidden">AI</span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={onToggleNotifications}
              className="relative p-2 rounded-xl text-[#626B73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition-colors cursor-pointer"
              aria-label="View notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Language Switcher */}
            <LanguageSwitcher variant="header" />

            {/* Authenticated User Profile & Sign Out Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${currentBadge.color}`}
                title="View user credentials, session security, and account options"
              >
                <RoleIcon className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">{currentUser.name}</span>
                <span className="text-[11px] opacity-85 hidden xl:inline">({currentBadge.label})</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in zoom-in-95 duration-150 text-left">
                  {/* User Profile Card */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 mb-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs bg-amber-100 text-amber-800">
                          {currentUser.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900">{currentUser.name}</p>
                          <p className="text-[11px] text-slate-500 line-clamp-1">{currentUser.email}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Verified</span>
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-600 space-y-1 pt-1.5 border-t border-slate-200/70 font-sans">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Department:</span>
                        <span className="font-medium text-slate-800">{currentUser.department || 'Clinical Service'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Facility:</span>
                        <span className="font-medium text-slate-800 line-clamp-1">{currentUser.hospitalName}</span>
                      </div>
                      {currentUser.licenseNumber && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">License / Board:</span>
                          <span className="font-mono font-medium text-[#287C73]">{currentUser.licenseNumber}</span>
                        </div>
                      )}
                      {currentUser.mrn && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Medical Record #:</span>
                          <span className="font-mono font-medium text-teal-800">{currentUser.mrn}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-400">Auth Method:</span>
                        <span className="font-medium text-slate-700 capitalize">
                          {currentSession?.authMethod === 'biometric' ? 'Biometric Passkey' : 'Password Credential'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Security Notice */}
                  <div className="px-2.5 py-1.5 mb-2 text-[10px] text-slate-500 flex items-center gap-1.5 bg-slate-50/80 rounded-lg">
                    <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>Role switching is protected. Sign out to change accounts.</span>
                  </div>

                  {/* Sign Out Button */}
                  <button
                    onClick={handleSignOut}
                    className="w-full py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out & Lock Terminal</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
