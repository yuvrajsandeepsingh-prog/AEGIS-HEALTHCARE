import React, { useEffect, useState } from 'react';
import { healthStore } from '../../services/healthStore';
import { BiometricModal } from './BiometricModal';
import { RegisterModal } from './RegisterModal';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { useReducedMotionPreference } from '../common/MotionPrimitives';
import { LandingNavbar } from '../landing/LandingNavbar';
import { HeroSection } from '../landing/HeroSection';
import { OurStorySection } from '../landing/OurStorySection';
import { CoreFeaturesSection } from '../landing/CoreFeaturesSection';
import { ConnectedPortalsSection } from '../landing/ConnectedPortalsSection';
import { EnterAegisSection } from '../landing/EnterAegisSection';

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

  const isReduced = useReducedMotionPreference();
  const [cursorPx, setCursorPx] = useState<{ x: number; y: number }>({ x: 640, y: 360 });

  useEffect(() => {
    if (isReduced) return;
    const onMove = (e: PointerEvent) => {
      setCursorPx({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isReduced]);

  const demoAccounts = healthStore.getAccounts();

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth', block: 'start' });
  };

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
    <div className="min-h-screen bg-[#FFFFFF] text-[#1D1D1F] flex flex-col relative overflow-x-clip font-sans selection:bg-[#E7F2EE] selection:text-[#1D1D1F]">
      {/* Minimal Top Navigation + Continuous Scroll Progress */}
      <LandingNavbar onNavigateSection={scrollToSection} />

      {/* 5-Section Scroll-Driven Storytelling & Authentication Journey */}
      <main className="flex-1">
        {/* SECTION 01 — HERO EXPERIENCE */}
        <HeroSection
          onExplore={() => scrollToSection('our-story')}
          onDirectSignIn={() => scrollToSection('enter-aegishealth')}
          cursorPx={cursorPx}
        />

        {/* SECTION 02 — OUR STORY */}
        <OurStorySection />

        {/* SECTION 03 — CORE FEATURES */}
        <CoreFeaturesSection />

        {/* SECTION 04 — CONNECTED HEALTHCARE */}
        <ConnectedPortalsSection />

        {/* SECTION 05 — ENTER AEGISHEALTH */}
        <EnterAegisSection
          identifier={identifier}
          setIdentifier={setIdentifier}
          password={password}
          setPassword={setPassword}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          rememberMe={rememberMe}
          setRememberMe={setRememberMe}
          errorMsg={errorMsg}
          isLoading={isLoading}
          demoAccounts={demoAccounts}
          onSignIn={handleSignIn}
          onQuickDemoLogin={handleQuickDemoLogin}
          onFillCredentials={fillCredentialsOnly}
          onOpenBiometrics={() => setShowBiometrics(true)}
          onOpenForgotPassword={() => setShowForgotPassword(true)}
          onOpenRegister={() => setShowRegister(true)}
        />
      </main>

      {/* Quiet Clinical Footer */}
      <footer className="border-t border-[#E2E8ED] bg-[#FFFFFF] py-5 px-4 text-xs text-[#626B73]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p>© 2026 AegisHealth Clinical Systems. Protected by role-based clinical security policies.</p>
          <div className="flex items-center gap-3 text-[#626B73] text-[11px]">
            <span>Privacy & HIPAA Notice</span>
            <span>·</span>
            <span>Security Auditing Active</span>
            <span>·</span>
            <span className="text-[#287C73] font-medium">Demo Clinical Environment</span>
          </div>
        </div>
      </footer>

      {/* Existing Modals Preserved */}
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
