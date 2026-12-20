import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { UserAccount } from '../../types';
import {
  MagneticButton,
  SpotlightCard,
  useReducedMotionPreference
} from '../common/MotionPrimitives';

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
  onFillCredentials: (email: string, pass: string) => void;
  onOpenBiometrics: () => void;
  onOpenForgotPassword: () => void;
  onOpenRegister: () => void;
}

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
  onFillCredentials,
  onOpenBiometrics,
  onOpenForgotPassword,
  onOpenRegister
}) => {
  const isReduced = useReducedMotionPreference();
  const enterRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: enterRef,
    offset: ['start end', 'center center']
  });

  const panelScale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const panelOpacity = useTransform(scrollYProgress, [0, 0.75], [0.45, 1]);
  const panelY = useTransform(scrollYProgress, [0, 1], [28, 0]);

  return (
    <section
      id="enter-aegishealth"
      ref={enterRef}
      className="relative bg-[#F5F5F7] border-t border-[#E2E8ED] py-20 sm:py-28 overflow-hidden"
    >
      {/* Subtle mint backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[820px] h-[520px] rounded-full bg-radial from-[#E7F2EE]/90 via-[#D5E8DF]/35 to-transparent blur-3xl"
      />

      <motion.div
        style={isReduced ? undefined : { scale: panelScale, opacity: panelOpacity, y: panelY }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12"
      >
        {/* Section Headline */}
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#287C73]">
            Enter AegisHealth · Clinical Access Gateway
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
            Better care begins with connection.
          </h2>
          <p className="text-base sm:text-lg text-[#626B73] leading-relaxed">
            Experience healthcare that brings everyone together.
          </p>
        </div>

        {/* Complete Preserved Login Panel + Instant Medical Green Demo Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Medical Green Demo Role Switcher & Trust Guarantees */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-3xl bg-[#FFFFFF] border border-[#E2E8ED] p-6 sm:p-7 shadow-[0_24px_56px_-22px_rgba(29,29,31,0.09)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#287C73]" />
                  <h3 className="text-sm font-bold text-[#1D1D1F]">
                    Instant Demo Login · Evaluator Fast-Track
                  </h3>
                </div>
                <span className="text-[11px] font-mono font-semibold text-[#287C73]">
                  1-click authenticated session
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {demoAccounts.slice(0, 4).map((acc) => (
                  <motion.button
                    key={acc.id}
                    type="button"
                    onClick={() => onQuickDemoLogin(acc.id)}
                    whileHover={isReduced ? undefined : { y: -2, scale: 1.015 }}
                    whileTap={isReduced ? undefined : { scale: 0.985 }}
                    className="group relative overflow-hidden p-4 rounded-2xl bg-[#287C73] hover:bg-[#1F655D] border border-[#287C73] hover:border-[#1F655D] text-white text-left transition-colors shadow-[0_12px_26px_-10px_rgba(40,124,115,0.42)] cursor-pointer flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">
                        {acc.role === 'management' ? 'Admin' : acc.role}
                      </span>
                      <ArrowRight className="w-4 h-4 text-white/80 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-sm font-bold text-white truncate">{acc.name}</p>
                    <p className="text-[11px] text-white/85 truncate mt-0.5 font-mono">
                      {acc.email.split('@')[0]}
                    </p>
                  </motion.button>
                ))}
              </div>

              <div className="pt-3.5 border-t border-[#E2E8ED] flex flex-wrap items-center justify-between gap-2 text-xs text-[#626B73]">
                <span>Want to test the credential verification flow?</span>
                <button
                  type="button"
                  onClick={() => onQuickDemoLogin('usr_doc_pending')}
                  className="text-[#287C73] hover:text-[#1F655D] font-semibold inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Test Pending Doctor (Dr. Jenkins)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Clean Clinical Security Notice */}
            <div className="rounded-3xl bg-[#E7F2EE] border border-[#D5E8DF] p-5 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#FFFFFF] border border-[#D5E8DF] text-[#287C73] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="space-y-1 text-xs">
                <p className="font-bold text-[#1D1D1F]">
                  Role-Based Access Control & Audit Logging Enabled
                </p>
                <p className="text-[#626B73] leading-relaxed">
                  Every signed-in session operates within strict patient, physician, nursing, or administrative permission boundaries inside this demo clinical environment.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Complete Preserved Login Form Panel */}
          <div className="lg:col-span-6">
            <SpotlightCard
              variant="light"
              enableTilt={false}
              spotlightColor="rgba(40, 124, 115, 0.07)"
              className="rounded-3xl bg-[#FFFFFF] border border-[#E2E8ED] p-6 sm:p-8 shadow-[0_28px_64px_-22px_rgba(29,29,31,0.11)] relative overflow-hidden"
            >
              <div className="mb-6 text-left">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#287C73] mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Protected Health Portal · Encrypted Session</span>
                </div>
                <h3 className="text-2xl font-bold text-[#1D1D1F] tracking-tight">
                  Sign in to your account
                </h3>
                <p className="text-xs text-[#626B73] mt-1">
                  Access patient charts, active prescriptions, and clinical orders.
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

              <form onSubmit={onSignIn} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                    Email, Username, or MRN
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#626B73]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. patient@aegishealth.demo or #PT-84291"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2E8ED] rounded-xl text-xs sm:text-sm text-[#1D1D1F] placeholder:text-[#626B73]/70 focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-[#1D1D1F]">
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
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#626B73]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter account password"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#FFFFFF] border border-[#E2E8ED] rounded-xl text-xs sm:text-sm text-[#1D1D1F] placeholder:text-[#626B73]/70 focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#626B73] hover:text-[#287C73] transition-colors cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-[#626B73]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#E2E8ED] bg-white text-[#287C73] focus:ring-[#287C73] h-4 w-4"
                    />
                    <span>Remember session on this device</span>
                  </label>
                </div>

                <MagneticButton
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-[#287C73] hover:bg-[#1F655D] text-white rounded-xl font-bold text-sm shadow-[0_12px_28px_-6px_rgba(40,124,115,0.38)] hover:shadow-[0_16px_32px_-6px_rgba(40,124,115,0.48)] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </MagneticButton>
              </form>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E2E8ED]" />
                </div>
                <div className="relative flex justify-center text-[11px]">
                  <span className="px-3 bg-[#FFFFFF] text-[#626B73] uppercase font-medium tracking-wider rounded-full">
                    Or Authenticate With
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenBiometrics}
                className="w-full py-2.5 px-4 bg-[#F5F5F7] hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#287C73]/40 text-[#1D1D1F] rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Fingerprint className="w-4 h-4 text-[#287C73]" />
                <span>Biometric Passkey (Touch ID / Face ID)</span>
              </button>

              <div className="mt-4 pt-3.5 border-t border-[#E2E8ED]">
                <p className="text-[11px] text-[#626B73] font-medium mb-2 text-center">
                  Fill credentials into form:
                </p>
                <div className="grid grid-cols-4 gap-1.5 text-[11px]">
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

              <div className="mt-5 text-center text-xs text-[#626B73]">
                <span>Don&apos;t have an AegisHealth account? </span>
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="font-bold text-[#287C73] hover:text-[#1F655D] hover:underline cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
