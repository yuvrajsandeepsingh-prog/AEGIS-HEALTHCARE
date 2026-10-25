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
  FileBadge
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { UserRole } from '../../types';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  onToggleAi: () => void;
  onToggleNotifications: () => void;
  onToggleQaPanel?: () => void;
  onLogout?: () => void;
  unreadCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleAi,
  onToggleNotifications,
  onToggleQaPanel,
  onLogout,
  unreadCount
}) => {
  const currentUser = healthStore.getCurrentUser();
  const currentSession = healthStore.getCurrentSession();
  const simulatedTime = healthStore.getSimulatedTime();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showTimeMenu, setShowTimeMenu] = useState(false);

  const handleSignOut = () => {
    setShowUserMenu(false);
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
        return { label: 'Patient View', icon: HeartPulse, color: 'text-teal-700 bg-teal-50 border-teal-200' };
      case 'doctor':
        return { label: 'Attending Doctor', icon: Stethoscope, color: 'text-indigo-700 bg-indigo-50 border-indigo-200' };
      case 'nurse':
        return { label: 'Inpatient Nurse (RN)', icon: Activity, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
      case 'management':
        return { label: 'Hospital Administration', icon: Building2, color: 'text-amber-700 bg-amber-50 border-amber-200' };
    }
  };

  const currentBadge = getRoleBadge(currentUser.role);
  const RoleIcon = currentBadge.icon;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-indigo-700 flex items-center justify-center text-white shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 tracking-tight text-lg">AegisHealth</span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-sm bg-teal-100 text-teal-800">
                  Medication-First
                </span>
                <span className="text-[10px] font-medium tracking-wide uppercase px-1.5 py-0.5 rounded-sm bg-slate-100 text-slate-500 border border-slate-200 hidden md:inline">
                  Demo Environment
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Right Data · Right Person · Right Time · Fictional Care Data
              </p>
            </div>
          </div>

          {/* Center: Simulated Time Simulator */}
          <div className="hidden md:flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowTimeMenu(!showTimeMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 transition-colors"
                title="Adjust simulated test clock to trigger morning, afternoon, or evening dose schedules"
              >
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-medium">Simulated Time:</span>
                <span className="font-semibold text-slate-900">{simulatedTime}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showTimeMenu && (
                <div className="absolute top-full mt-1 left-0 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">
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
                          ? 'bg-teal-50 text-teal-800 font-medium'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{preset.label}</span>
                      {simulatedTime === preset.time && <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />}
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
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-all shadow-2xs"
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
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 text-xs font-medium transition-all shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">AI Medical Assistant</span>
              <span className="sm:hidden">AI</span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={onToggleNotifications}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              aria-label="View notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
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
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${currentBadge.color}`}
                title="View user credentials, session security, and account options"
              >
                <RoleIcon className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">{currentUser.name}</span>
                <span className="text-[11px] opacity-85">({currentBadge.label})</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in zoom-in-95 duration-150 text-left">
                  {/* User Profile Card */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 mb-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                          currentUser.role === 'patient'
                            ? 'bg-teal-100 text-teal-800'
                            : currentUser.role === 'doctor'
                            ? 'bg-indigo-100 text-indigo-800'
                            : currentUser.role === 'nurse'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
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
                          <span className="font-mono font-medium text-indigo-700">{currentUser.licenseNumber}</span>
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
