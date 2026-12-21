import React from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Fingerprint,
  HeartPulse,
  Info,
  Lock,
  Mail,
  Stethoscope,
  UserCheck,
  UserRound
} from 'lucide-react';
import { UserAccount } from '../../types';
import { useReducedMotionPreference } from '../common/MotionPrimitives';
import type { LandingRoleKey } from './HeroSection';

interface EnterAegisSectionProps {
  identifier: string;
  setIdentifier: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: (val: boolean) => void;
  rememberMe: boolean;
  setRememberMe: (val: boolean) => void;
  errorMsg: string | null;
  isLoading: boolean;
  demoAccounts: UserAccount[];
  onSignIn: (e: React.FormEvent) => void;
  onQuickDemoLogin: (accountId: string) => void;
  onQuickRoleLogin: (role: LandingRoleKey) => void;
  onFillCredentials: (email: string, pass: string) => void;
  onOpenBiometrics: () => void;
  onOpenForgotPassword: () => void;
  onOpenRegister: () => void;
}

const ROLE_CARDS: {
  role: LandingRoleKey;
  title: string;
  cta: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  matchRole: UserAccount['role'];
}[] = [
  {
    role: 'patient',
    title: 'Patient Portal',
    cta: 'Explore Patient Portal',
    description: 'Action Center, active medications, 3D body map, and care verification.',
    icon: UserRound,
    matchRole: 'patient'
  },
  {
    role: 'doctor',
    title: 'Doctor Portal',
    cta: 'Explore Doctor Portal',
    description: 'Patient charts, prescription sync, schedules, and dispute review.',
    icon: Stethoscope,
    matchRole: 'doctor'
  },
  {
    role: 'nurse',
    title: 'Nurse Portal',
    cta: 'Explore Nurse Portal',
    description: 'Ward-filtered bedside queues, vitals charting, and care outcomes.',
    icon: HeartPulse,
    matchRole: 'nurse'
  },
  {
    role: 'admin',
    title: 'Admin Portal',
    cta: 'Explore Admin Portal',
    description: 'Bed inventory, staff credentials, admissions, and financial ledger.',
    icon: Building2,
    matchRole: 'management'
  }
];

export const EnterAegisSection: React.FC<EnterAegisSectionProps> = ({
  identifier,
  setIdentifier,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  rememberMe,
  setRememberMe,
  errorMsg,
  isLoading,
  demoAccounts,
  onSignIn,
  onQuickDemoLogin,
  onQuickRoleLogin,
  onFillCredentials,
  onOpenBiometrics,
  onOpenForgotPassword,
  onOpenRegister
}) => {
  const isReduced = useReducedMotionPreference();

  const findAccountByRole = (matchRole: UserAccount['role']) =>
    demoAccounts.find((a) => a.role === matchRole && a.id !== 'usr_doc_pending');

  return (
    <section
      id="enter-aegishealth"
      className="relative bg-[#F5F5F7] py-20 sm:py-28 overflow-hidden"
    >
      {/* Subtle mint ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[820px] h-[420px] rounded-full bg-radial from-[#E7F2EE]/85 via-[#D5E8DF]/30 to-transparent blur-3xl"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Heading */}
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]">
            Experience AegisHealth
          </p>
          <h2 className="text-3xl sm:text-[46px] font-extrabold tracking-[-0.028em] text-[#1D1D1F] leading-[1.06] [text-wrap:balance]">
            Step inside any of the four portals.
          </h2>
          <p className="text-[15.5px] sm:text-base text-[#586169] leading-relaxed">
            Choose a fictional demo account for instant 1-click access, or sign in with demo
            credentials below.
          </p>
        </div>

        {/* 4 Prominent Role Demo Entry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROLE_CARDS.map((card) => {
            const Icon = card.icon;
            const account = findAccountByRole(card.matchRole);
            return (
              <motion.button
                key={card.role}
                type="button"
                onClick={() => onQuickRoleLogin(card.role)}
                whileHover={isReduced ? undefined : { y: -3 }}
                whileTap={isReduced ? undefined : { scale: 0.99 }}
                className="group rounded-[24px] bg-[#FFFFFF] hover:bg-[#287C73] border border-[#E2E8ED] hover:border-[#287C73] p-6 text-left transition-colors shadow-[0_14px_34px_-22px_rgba(29,29,31,0.14)] flex flex-col justify-between gap-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73]/40"
              >
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#E7F2EE] group-hover:bg-white/18 text-[#287C73] group-hover:text-white flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#1D1D1F] group-hover:text-white transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-[#586169] group-hover:text-white/85 leading-relaxed transition-colors">
                      {card.description}
                    </p>
                    {account && (
                      <p className="pt-1 text-[11.5px] font-medium text-[#287C73] group-hover:text-white/90 transition-colors">
                        Demo user: {account.name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-[13px] font-semibold text-[#287C73] group-hover:text-white transition-colors pt-3 border-t border-[#E2E8ED] group-hover:border-white/20">
                  <span>{card.cta}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Lower Split: Prototype Info + Pending Doctor Flow | Sign-In Form */}
        <div
          id="auth-gateway"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start scroll-mt-24"
        >
          {/* Left Column: Credential Flow Test + Honest Prototype Notice */}
          <div className="lg:col-span-5 space-y-5 text-left">
            <div className="rounded-[24px] bg-[#FFFFFF] border border-[#E2E8ED] p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0">
                  <UserCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#1D1D1F]">
                    Credential verification flow
                  </h3>
                  <p className="text-xs text-[#586169]">Pending physician demo account</p>
                </div>
              </div>
              <p className="text-[13.5px] text-[#586169] leading-relaxed">
                Want to preview how AegisHealth routes an unverified clinician before admin
                approval? Launch the pending doctor account directly.
              </p>
              <button
                type="button"
                onClick={() => onQuickDemoLogin('usr_doc_pending')}
                className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#287C73] hover:text-[#1F655D] hover:underline cursor-pointer"
              >
                <span>Test Pending Doctor (Dr. Jenkins)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-[24px] bg-[#E7F2EE] border border-[#D5E8DF] p-6 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#FFFFFF] border border-[#D5E8DF] text-[#287C73] flex items-center justify-center shrink-0">
                <Info className="w-4.5 h-4.5" />
              </div>
              <div className="space-y-1.5 text-[13px]">
                <p className="font-bold text-[#1D1D1F]">
                  Interactive portfolio prototype · Fictional data
                </p>
                <p className="text-[#586169] leading-relaxed">
                  All patient names, clinical notes, medications, and financial entries in this
                  application are fictional and stored locally for educational demonstration. Do not
                  enter real personal or medical information.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Preserved Sign-In Form */}
          <div className="lg:col-span-7">
            <div className="rounded-[28px] bg-[#FFFFFF] border border-[#E2E8ED] p-6 sm:p-8 shadow-[0_24px_60px_-28px_rgba(29,29,31,0.12)] text-left">
              <div className="mb-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#287C73] mb-1.5">
                  Demo Account Access
                </p>
                <h3 className="text-2xl font-bold text-[#1D1D1F] tracking-tight">
                  Sign in with credentials
                </h3>
                <p className="text-xs text-[#586169] mt-1">
                  Use a fictional demo email, username, or MRN—or fill one below.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-rose-900">Authentication Error</p>
                    <p className="mt-0.5 text-rose-700 leading-relaxed">{errorMsg}</p>
                  </div>
                </div>
              )}

              <form onSubmit={onSignIn} className="space-y-4">
                <div>
                  <label
                    htmlFor="aegis-identifier"
                    className="block text-xs font-semibold text-[#1D1D1F] mb-1.5"
                  >
                    Email, Username, or MRN
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#586169]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="aegis-identifier"
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. patient@aegishealth.demo or #PT-84291"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8ED] rounded-xl text-xs sm:text-sm text-[#1D1D1F] placeholder:text-[#586169]/65 focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="aegis-password"
                      className="block text-xs font-semibold text-[#1D1D1F]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={onOpenForgotPassword}
                      className="text-[11px] font-medium text-[#287C73] hover:text-[#1F655D] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#586169]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="aegis-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter demo account password"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#FFFFFF] border border-[#E2E8ED] rounded-xl text-xs sm:text-sm text-[#1D1D1F] placeholder:text-[#586169]/65 focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#586169] hover:text-[#287C73] transition-colors cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer text-[#586169]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#E2E8ED] bg-white text-[#287C73] focus:ring-[#287C73] h-4 w-4"
                    />
                    <span>Remember demo session on this device</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-[#287C73] hover:bg-[#1F655D] text-white rounded-xl font-bold text-sm shadow-[0_12px_28px_-8px_rgba(40,124,115,0.42)] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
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

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E2E8ED]" />
                </div>
                <div className="relative flex justify-center text-[11px]">
                  <span className="px-3 bg-[#FFFFFF] text-[#586169] uppercase font-medium tracking-wider">
                    Or Try Passkey Demo
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenBiometrics}
                className="w-full py-2.5 px-4 bg-[#F5F5F7] hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#287C73]/40 text-[#1D1D1F] rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Fingerprint className="w-4 h-4 text-[#287C73]" />
                <span>Simulated Biometric Passkey (Touch ID / Face ID)</span>
              </button>

              <div className="mt-5 pt-4 border-t border-[#E2E8ED]">
                <p className="text-[11px] text-[#586169] font-medium mb-2 text-center">
                  Fill fictional demo credentials into form:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => onFillCredentials('patient@aegishealth.demo', 'Patient@123')}
                    className="px-2 py-1.5 rounded-lg bg-[#F5F5F7] hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#287C73]/40 text-[#1D1D1F] hover:text-[#287C73] font-medium transition-colors cursor-pointer"
                  >
                    Patient
                  </button>
                  <button
                    type="button"
                    onClick={() => onFillCredentials('doctor@aegishealth.demo', 'Doctor@123')}
                    className="px-2 py-1.5 rounded-lg bg-[#F5F5F7] hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#287C73]/40 text-[#1D1D1F] hover:text-[#287C73] font-medium transition-colors cursor-pointer"
                  >
                    Doctor
                  </button>
                  <button
                    type="button"
                    onClick={() => onFillCredentials('nurse@aegishealth.demo', 'Nurse@123')}
                    className="px-2 py-1.5 rounded-lg bg-[#F5F5F7] hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#287C73]/40 text-[#1D1D1F] hover:text-[#287C73] font-medium transition-colors cursor-pointer"
                  >
                    Nurse
                  </button>
                  <button
                    type="button"
                    onClick={() => onFillCredentials('admin@aegishealth.demo', 'Admin@123')}
                    className="px-2 py-1.5 rounded-lg bg-[#F5F5F7] hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#287C73]/40 text-[#1D1D1F] hover:text-[#287C73] font-medium transition-colors cursor-pointer"
                  >
                    Admin
                  </button>
                </div>
              </div>

              <div className="mt-5 text-center text-xs text-[#586169]">
                <span>Need a new demo profile? </span>
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="font-bold text-[#287C73] hover:text-[#1F655D] hover:underline cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
