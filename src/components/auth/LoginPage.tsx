import React, { useState } from 'react';
import {
  Activity,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Fingerprint,
  ShieldCheck,
  UserPlus,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Stethoscope,
  HeartPulse,
  Building2,
  ArrowRight,
  ShieldAlert,
  Info
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { BiometricModal } from './BiometricModal';
import { RegisterModal } from './RegisterModal';
import { ForgotPasswordModal } from './ForgotPasswordModal';

interface LoginPageProps {
  onLoginSuccess?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Modals
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // Quick Demo Accounts
  const demoAccounts = healthStore.getAccounts();

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    setTimeout(() => {
      const result = healthStore.loginWithCredentials(identifier, password, rememberMe);
      setIsLoading(false);
      if (!result.success) {
        setErrorMsg(result.error || 'Authentication failed. Please verify your credentials.');
      } else {
        onLoginSuccess?.();
      }
    }, 350);
  };

  const handleQuickDemoLogin = (accountId: string) => {
    setErrorMsg(null);
    setIsLoading(true);
    setTimeout(() => {
      const result = healthStore.loginAsDemoAccount(accountId);
      setIsLoading(false);
      if (!result.success) {
        setErrorMsg(result.error || 'Demo login failed');
      } else {
        onLoginSuccess?.();
      }
    }, 200);
  };

  const fillCredentialsOnly = (email: string, pass: string) => {
    setIdentifier(email);
    setPassword(pass);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Background Subtle Gradient Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Banner Notice */}
      <div className="bg-slate-950/80 border-b border-slate-800 text-slate-300 text-xs py-2 px-4 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-slate-200">AegisHealth Clinical Security Gateway</span>
            <span className="text-slate-500 hidden sm:inline">|</span>
            <span className="text-slate-400 hidden sm:inline">Demo Environment · Fictional Care Records</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-teal-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Role-Based Access Enforcement Enabled</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center items-center">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Hero & Platform Value */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/20">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-white tracking-tight">AegisHealth</span>
                <span className="ml-2 text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-sm bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  Medication-First
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Your Health. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-teal-200 to-indigo-300">
                  Connected. Protected.
                </span>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                A unified, patient-centric healthcare platform connecting patients, attending surgeons, ward nurses, and hospital administration with real-time medication tracking, verified 4-hour care confirmations, and cryptographic audit records.
              </p>
            </div>

            {/* Core Architectural Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center mb-2">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-100">Patient Centered</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Active medication schedule, stock countdown, and digital RX.</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center mb-2">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-100">Care Verification</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">4-hour window for home and bedside care confirmations.</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center mb-2">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-100">Role Isolation</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Strict credential boundaries between patients and clinicians.</p>
              </div>
            </div>

            {/* Quick Demo Persona Sign-In Card for Testers */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-800/90 via-slate-800/70 to-slate-800/90 border border-slate-700/90 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-teal-400" />
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wide">
                    Instant Demo Login (Evaluator Fast-Track)
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">1-click authenticated session</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {demoAccounts.slice(0, 4).map((acc) => (
                  <button
                    key={acc.id}
                    onClick={() => handleQuickDemoLogin(acc.id)}
                    className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-750 border border-slate-700 hover:border-teal-500/60 text-left transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          acc.role === 'patient'
                            ? 'bg-teal-500/20 text-teal-300'
                            : acc.role === 'doctor'
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : acc.role === 'nurse'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {acc.role}
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-teal-400 transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <p className="text-xs font-bold text-white group-hover:text-teal-300 transition-colors line-clamp-1">
                        {acc.name}
                      </p>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-1 mt-1 font-mono">
                      {acc.email.split('@')[0]}
                    </p>
                  </button>
                ))}
              </div>

              {/* Extra button to test pending credentialing */}
              <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-700/60">
                <span>Want to test the credential verification flow?</span>
                <button
                  onClick={() => handleQuickDemoLogin('usr_doc_pending')}
                  className="text-teal-400 hover:text-teal-300 font-semibold inline-flex items-center gap-1 hover:underline"
                >
                  <span>Test Pending Doctor (Dr. Jenkins)</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Secure Login Card */}
          <div className="lg:col-span-5">
            <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 relative">
              <div className="mb-6 text-left">
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                  Protected Health Portal
                </span>
                <h2 className="text-2xl font-bold text-slate-900 mt-2">Sign in to your account</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Access patient charts, active prescriptions, and clinical orders.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold">Authentication Error</p>
                    <p className="mt-0.5 text-red-600 leading-relaxed">{errorMsg}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSignIn} className="space-y-4 text-left">
                {/* Username / Email / MRN */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email, Username, or MRN
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. patient@aegishealth.demo or #PT-84291"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-[11px] font-medium text-teal-700 hover:text-teal-800 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter account password"
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Session */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 h-4 w-4"
                    />
                    <span>Remember session on this device</span>
                  </label>
                </div>

                {/* Sign In Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white text-slate-400 uppercase font-medium tracking-wider">
                    Or Authenticate With
                  </span>
                </div>
              </div>

              {/* Biometric Button */}
              <button
                type="button"
                onClick={() => setShowBiometrics(true)}
                className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-800 rounded-xl font-medium text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 shadow-2xs cursor-pointer"
              >
                <Fingerprint className="w-4 h-4 text-teal-600" />
                <span>Biometric Passkey (Touch ID / Face ID)</span>
              </button>

              {/* Quick credential pre-fill helper pills */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <p className="text-[11px] text-slate-400 font-medium mb-1.5 text-center">
                  Fill credentials into form:
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => fillCredentialsOnly('patient@aegishealth.demo', 'Patient@123')}
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    Patient
                  </button>
                  <button
                    type="button"
                    onClick={() => fillCredentialsOnly('doctor@aegishealth.demo', 'Doctor@123')}
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    Doctor
                  </button>
                  <button
                    type="button"
                    onClick={() => fillCredentialsOnly('nurse@aegishealth.demo', 'Nurse@123')}
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    Nurse
                  </button>
                  <button
                    type="button"
                    onClick={() => fillCredentialsOnly('admin@aegishealth.demo', 'Admin@123')}
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    Admin
                  </button>
                </div>
              </div>

              {/* Register Footer */}
              <div className="mt-5 text-center text-xs text-slate-600">
                <span>Don't have an AegisHealth account? </span>
                <button
                  type="button"
                  onClick={() => setShowRegister(true)}
                  className="font-bold text-teal-700 hover:text-teal-800 hover:underline cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-3 px-4 text-xs text-slate-400 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p>© 2026 AegisHealth Clinical Systems. Protected by role-based clinical security policies.</p>
          <div className="flex items-center gap-4 text-slate-400 text-[11px]">
            <span>Privacy & HIPAA Notice</span>
            <span>·</span>
            <span>Security Auditing Active</span>
            <span>·</span>
            <span className="text-teal-400">SOC2 Type II & HITRUST Simulated</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <BiometricModal
        isOpen={showBiometrics}
        onClose={() => setShowBiometrics(false)}
        onSuccess={() => {
          setShowBiometrics(false);
          onLoginSuccess?.();
        }}
      />

      <RegisterModal
        isOpen={showRegister}
        onClose={() => setShowRegister(false)}
        onSuccess={(account) => {
          setShowRegister(false);
          fillCredentialsOnly(account.email, account.password);
        }}
      />

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        onSuccess={(email, newPass) => {
          setShowForgotPassword(false);
          fillCredentialsOnly(email, newPass);
        }}
      />
    </div>
  );
};
