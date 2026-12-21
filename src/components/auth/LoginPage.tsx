import React, { useState } from 'react';
import { Activity } from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { BiometricModal } from './BiometricModal';
import { RegisterModal } from './RegisterModal';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { useReducedMotionPreference } from '../common/MotionPrimitives';
import { LandingNavbar } from '../landing/LandingNavbar';
import { HeroSection, type LandingRoleKey } from '../landing/HeroSection';
import { OurStorySection } from '../landing/OurStorySection';
import { PatientJourneySection } from '../landing/PatientJourneySection';
import { ConnectedPortalsSection } from '../landing/ConnectedPortalsSection';
import { CoreFeaturesSection } from '../landing/CoreFeaturesSection';
import { VerificationWorkflowSection } from '../landing/VerificationWorkflowSection';
import { AnatomyShowcaseSection } from '../landing/AnatomyShowcaseSection';
import { OperationsShowcaseSection } from '../landing/OperationsShowcaseSection';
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

  const handleQuickRoleLogin = (role: LandingRoleKey) => {
    const targetRole = role === 'admin' ? 'management' : role;
    const match = demoAccounts.find(
      (acc) => acc.role === targetRole && acc.id !== 'usr_doc_pending'
    );
    if (match) {
      handleQuickDemoLogin(match.id);
    } else {
      scrollToSection('enter-aegishealth');
    }
  };

  const fillCredentialsOnly = (email: string, pass: string) => {
    setIdentifier(email);
    setPassword(pass);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1D1D1F] flex flex-col relative overflow-x-clip font-sans selection:bg-[#E7F2EE] selection:text-[#1D1D1F]">
      {/* Sticky Navbar + Continuous Scroll Progress */}
      <LandingNavbar onNavigateSection={scrollToSection} />

      <main className="flex-1">
        {/* 01 — Cinematic Hero with Interactive Ecosystem */}
        <HeroSection
          onExploreDemo={() => scrollToSection('enter-aegishealth')}
          onDiscoverPlatform={() => scrollToSection('our-story')}
          onQuickRoleLogin={handleQuickRoleLogin}
        />

        {/* 02 — Connected Healthcare Story */}
        <OurStorySection />

        {/* 03 — Signature Interactive Patient Journey */}
        <PatientJourneySection />

        {/* 04 — Interactive Four-Portal Showcase */}
        <ConnectedPortalsSection onQuickRoleLogin={handleQuickRoleLogin} />

        {/* 05 — Core Platform Features */}
        <CoreFeaturesSection />

        {/* 06 — Four-Hour Care Verification Workflow */}
        <VerificationWorkflowSection />

        {/* 07 — Interactive 3D Body Map Showcase (Lazy-Loaded WebGL Toggle) */}
        <AnatomyShowcaseSection onExploreBodyMap={() => handleQuickRoleLogin('patient')} />

        {/* 08 — Hospital Operations & Data Intelligence Snapshot */}
        <OperationsShowcaseSection onExploreAdmin={() => handleQuickRoleLogin('admin')} />

        {/* 09 — Experience AegisHealth + Preserved Auth Gateway */}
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
          onQuickRoleLogin={handleQuickRoleLogin}
          onFillCredentials={fillCredentialsOnly}
          onOpenBiometrics={() => setShowBiometrics(true)}
          onOpenForgotPassword={() => setShowForgotPassword(true)}
          onOpenRegister={() => setShowRegister(true)}
        />
      </main>

      {/* Honest Prototype Footer */}
      <footer className="border-t border-[#E2E8ED] bg-[#FFFFFF] py-12 px-4 sm:px-6 lg:px-8 text-[#586169]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-3 text-left">
              <button
                type="button"
                onClick={() => scrollToSection('hero-experience')}
                className="inline-flex items-center gap-2.5 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-xl bg-[#287C73] flex items-center justify-center text-white">
                  <Activity className="w-4 h-4 stroke-[2.5]" />
                </div>
                <span className="text-base font-extrabold text-[#1D1D1F] tracking-tight">
                  AegisHealth
                </span>
              </button>
              <p className="text-[13px] leading-relaxed max-w-md">
                AegisHealth is an interactive healthcare management prototype developed for
                educational and portfolio demonstration purposes. All clinical records and patient
                identities used within the demo are fictional. It is not intended for real clinical
                use.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-left">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#1D1D1F]">
                Platform
              </p>
              <ul className="space-y-2 text-[13px]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('our-story')}
                    className="hover:text-[#287C73] transition-colors cursor-pointer"
                  >
                    Our Story
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('patient-journey')}
                    className="hover:text-[#287C73] transition-colors cursor-pointer"
                  >
                    Patient Journey
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('core-features')}
                    className="hover:text-[#287C73] transition-colors cursor-pointer"
                  >
                    Core Features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('verification-workflow')}
                    className="hover:text-[#287C73] transition-colors cursor-pointer"
                  >
                    Care Verification
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-left">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#1D1D1F]">
                Explore Demo Portals
              </p>
              <ul className="grid grid-cols-2 gap-2 text-[13px]">
                <li>
                  <button
                    type="button"
                    onClick={() => handleQuickRoleLogin('patient')}
                    className="hover:text-[#287C73] transition-colors cursor-pointer"
                  >
                    Patient Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleQuickRoleLogin('doctor')}
                    className="hover:text-[#287C73] transition-colors cursor-pointer"
                  >
                    Doctor Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleQuickRoleLogin('nurse')}
                    className="hover:text-[#287C73] transition-colors cursor-pointer"
                  >
                    Nurse Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleQuickRoleLogin('admin')}
                    className="hover:text-[#287C73] transition-colors cursor-pointer"
                  >
                    Admin Portal
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E2E8ED] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#586169]">
            <p>© 2026 AegisHealth · Interactive Portfolio Prototype</p>
            <p>Fictional data only · Educational demonstration</p>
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
