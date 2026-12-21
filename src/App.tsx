import React, { useState, useEffect, Suspense, lazy } from 'react';
import { MotionConfig, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { PageTransitionWrapper } from './components/common/MotionPrimitives';
import { Header } from './components/common/Header';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { AiMedicalDrawer } from './components/ai/AiMedicalDrawer';
import { DemoQaPanel } from './components/common/DemoQaPanel';
import { PatientSidebar, PatientTab } from './components/layout/PatientSidebar';
import { PatientHome } from './components/patient/PatientHome';
import { PatientCareConfirmationsTab } from './components/patient/PatientCareConfirmationsTab';
import { PatientPrescriptionsTab } from './components/patient/PatientPrescriptionsTab';
import { PatientMobileNav } from './components/patient/PatientMobileNav';
import { HealthProgressSection } from './components/patient/HealthProgressSection';
import { PatientMedicationsTab } from './components/patient/PatientMedicationsTab';
import { PatientRecords } from './components/patient/PatientRecords';
import { PatientJourney } from './components/patient/PatientJourney';
import { PatientConsent } from './components/patient/PatientConsent';
import { PatientAppointments } from './components/patient/PatientAppointments';
import { PatientDoctorContact } from './components/patient/PatientDoctorContact';
import { PatientAccessibilitySettings } from './components/patient/PatientAccessibilitySettings';
import { PatientAuditHistory } from './components/patient/PatientAuditHistory';
import { DoctorDashboard } from './components/doctor/DoctorDashboard';
import { NurseDashboard } from './components/nurse/NurseDashboard';
import { HospitalManagementDashboard } from './components/hospital/HospitalManagementDashboard';
import { LoginPage } from './components/auth/LoginPage';
import { PendingVerificationScreen } from './components/auth/PendingVerificationScreen';
import { healthStore } from './services/healthStore';
import { getCareVerificationMeta } from './utils/clinicalDate';
import { AppNotification } from './types';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { LanguageProvider } from './context/LanguageContext';

// Lazy-load heavy 3D WebGL anatomy viewer so it never loads on the Patient homepage
const PatientBodyMap = lazy(() =>
  import('./components/anatomy/PatientBodyMap').then((mod) => ({ default: mod.PatientBodyMap }))
);

const BodyMapLoadingFallback: React.FC = () => (
  <div className="max-w-5xl mx-auto p-10 bg-white rounded-[20px] border border-[#E2E8ED] text-center space-y-3">
    <div className="w-8 h-8 border-2 border-[#E7F2EE] border-t-[#287C73] rounded-full animate-spin mx-auto" />
    <p className="text-sm font-medium text-[#626B73]">Loading interactive 3D body map...</p>
  </div>
);

const PatientWorkspace: React.FC<{
  patientTab: PatientTab;
  setPatientTab: (tab: PatientTab) => void;
  pendingConfirmations: number;
  setShowNotificationDrawer: (show: boolean) => void;
  onOpenAiAssistant: () => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  isAiMinimized: boolean;
}> = ({
  patientTab,
  setPatientTab,
  pendingConfirmations,
  setShowNotificationDrawer,
  onOpenAiAssistant,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  isAiMinimized
}) => {
  const { textSize, highContrast, reducedMotion } = useAccessibility();

  const containerClasses = [
    'flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]',
    textSize === 'small' ? 'text-xs' : textSize === 'large' ? 'text-base' : textSize === 'extra_large' ? 'text-lg font-medium' : '',
    highContrast ? 'bg-white text-stone-950 contrast-125 border-stone-900' : '',
    reducedMotion ? 'transition-none animate-none' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses}>
      {/* Patient Collapsible Sidebar (Desktop) & Drawer (Mobile) */}
      <PatientSidebar
        activeTab={patientTab}
        onTabChange={(tab) => {
          if (tab === 'notifications') {
            setShowNotificationDrawer(true);
          } else {
            setPatientTab(tab);
          }
        }}
        pendingConfirmationsCount={pendingConfirmations}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Patient Main Content Area */}
      <div className="flex-1 px-4 pt-5 pb-28 sm:px-6 sm:pt-7 lg:px-10 lg:py-8 overflow-y-auto min-w-0">
        <AnimatePresence mode="wait">
          <PageTransitionWrapper routeKey={patientTab}>
            {patientTab === 'home' && (
              <PatientHome
                onNavigateToTab={(tab) => setPatientTab(tab)}
                onOpenAiAssistant={onOpenAiAssistant}
              />
            )}
            {patientTab === 'body_map' && (
              <Suspense fallback={<BodyMapLoadingFallback />}>
                <PatientBodyMap onNavigateToTab={(tab) => setPatientTab(tab)} />
              </Suspense>
            )}
            {patientTab === 'health_progress' && (
              <HealthProgressSection
                onNavigateToTab={(tab) => setPatientTab(tab)}
                onOpenDoctorContact={() => setPatientTab('doctor_contact')}
              />
            )}
            {(patientTab === 'medications' || patientTab === 'care') && <PatientMedicationsTab />}
            {patientTab === 'prescriptions' && <PatientPrescriptionsTab />}
            {patientTab === 'care_confirmations' && <PatientCareConfirmationsTab />}
            {(patientTab === 'records' || patientTab === 'reports') && <PatientRecords />}
            {patientTab === 'journey' && <PatientJourney />}
            {patientTab === 'appointments' && <PatientAppointments />}
            {patientTab === 'doctor_contact' && <PatientDoctorContact />}
            {patientTab === 'consent' && <PatientConsent />}
            {patientTab === 'access_history' && <PatientAuditHistory />}
            {patientTab === 'profile' && <PatientAccessibilitySettings />}
          </PageTransitionWrapper>
        </AnimatePresence>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <PatientMobileNav
        activeTab={patientTab}
        onTabChange={(tab) => setPatientTab(tab)}
        onOpenMore={() => setIsMobileMenuOpen(true)}
        pendingConfirmationsCount={pendingConfirmations}
      />

      {/* Floating Bottom-Right AI Assistant Button (Patient Portal Only) */}
      <button
        type="button"
        onClick={onOpenAiAssistant}
        aria-label={isAiMinimized ? 'Resume AI Medical Assistant' : 'Open AI Medical Assistant'}
        className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-30 inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold shadow-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
      >
        <Sparkles className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">{isAiMinimized ? 'Resume AI' : 'Ask AI'}</span>
      </button>
    </div>
  );
};

export default function App() {
  // Subscribe to healthStore changes
  const [, setTick] = useState(0);
  useEffect(() => {
    const unsubscribe = healthStore.subscribe(() => {
      setTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  const isAuthenticated = healthStore.isAuthenticated();
  const currentUser = healthStore.getCurrentUser();
  const notifications = healthStore.getNotifications(currentUser.role);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Patient view tab & mobile drawer state
  const [patientTab, setPatientTab] = useState<PatientTab>('home');
  const [isPatientMenuOpen, setIsPatientMenuOpen] = useState(false);

  // Doctor view mobile drawer & header patient search handoff
  const [isDoctorMenuOpen, setIsDoctorMenuOpen] = useState(false);
  const [doctorSearchTarget, setDoctorSearchTarget] = useState<{ patientId: string; nonce: number } | null>(null);

  // Nurse view mobile drawer & header patient search handoff
  const [isNurseMenuOpen, setIsNurseMenuOpen] = useState(false);
  const [nurseSearchTarget, setNurseSearchTarget] = useState<{ patientId: string; nonce: number } | null>(null);

  // Admin view mobile drawer & header global search / tab handoff
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
  const [adminNavTarget, setAdminNavTarget] = useState<{
    tabId: string;
    doctorId?: string;
    nurseId?: string;
    nonce: number;
  } | null>(null);

  // Drawers
  const [showAiDrawer, setShowAiDrawer] = useState(false);
  const [isAiMinimized, setIsAiMinimized] = useState(false);
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);
  const [showQaPanel, setShowQaPanel] = useState(false);

  // If not authenticated, render the dedicated Login Landing Page
  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setTick((t) => t + 1)} />;
  }

  // If user credential verification is pending, render the Clinical Credentialing Screen
  if (currentUser.verificationStatus === 'pending_verification') {
    return (
      <PendingVerificationScreen
        user={currentUser}
        onVerified={() => setTick((t) => t + 1)}
        onLogout={() => {
          healthStore.logout();
          setTick((t) => t + 1);
        }}
      />
    );
  }

  // Attention-requiring care confirmations count scoped to the selected patient & clinical clock
  const activePatientId = healthStore.getSelectedPatient().id;
  const simulatedNowMs = healthStore.getSimulatedNow().getTime();
  const pendingConfirmations = healthStore
    .getCareTasks(activePatientId)
    .filter((task) => {
      const meta = getCareVerificationMeta(task, simulatedNowMs);
      return meta.canConfirm || meta.isExpired || meta.state === 'Disputed' || meta.state === 'Escalated for Review';
    }).length;

  const handleNotificationAction = (item: AppNotification) => {
    setShowNotificationDrawer(false);
    if (item.type === 'care_confirmation_required') {
      setPatientTab('care_confirmations');
    } else if (item.type === 'low_stock' || item.type === 'medication_due') {
      setPatientTab('medications');
    } else if (item.type === 'lab_ready') {
      setPatientTab('records');
    }
  };

  const openAiDrawer = () => {
    setIsAiMinimized(false);
    setShowAiDrawer(true);
  };

  const minimizeAiDrawer = () => {
    setShowAiDrawer(false);
    setIsAiMinimized(true);
  };

  const closeAiDrawer = () => {
    setShowAiDrawer(false);
    setIsAiMinimized(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <AccessibilityProvider>
          <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] flex flex-col font-sans selection:bg-[#E7F2EE] selection:text-[#1D1D1F]">
            {/* 1. Global Navigation Bar (patient mode simplified inside Header; staff modes untouched) */}
            <Header
              onToggleAi={openAiDrawer}
              onToggleNotifications={() => setShowNotificationDrawer(true)}
              onToggleQaPanel={() => setShowQaPanel(true)}
              onLogout={() => setTick((t) => t + 1)}
              onToggleMobileMenu={
                currentUser.role === 'patient'
                  ? () => setIsPatientMenuOpen((prev) => !prev)
                  : currentUser.role === 'doctor'
                  ? () => setIsDoctorMenuOpen((prev) => !prev)
                  : currentUser.role === 'nurse'
                  ? () => setIsNurseMenuOpen((prev) => !prev)
                  : currentUser.role === 'management'
                  ? () => setIsAdminMenuOpen((prev) => !prev)
                  : undefined
              }
              onDoctorSelectPatient={
                currentUser.role === 'doctor'
                  ? (patientId) =>
                      setDoctorSearchTarget({ patientId, nonce: Date.now() })
                  : undefined
              }
              onNurseSelectPatient={
                currentUser.role === 'nurse'
                  ? (patientId) =>
                      setNurseSearchTarget({ patientId, nonce: Date.now() })
                  : undefined
              }
              onAdminSelectResult={
                currentUser.role === 'management'
                  ? (payload) =>
                      setAdminNavTarget({
                        tabId: payload.tabId,
                        doctorId: payload.doctorId,
                        nurseId: payload.nurseId,
                        nonce: Date.now()
                      })
                  : undefined
              }
              onAdminOpenTab={
                currentUser.role === 'management'
                  ? (tabId) => setAdminNavTarget({ tabId, nonce: Date.now() })
                  : undefined
              }
              unreadCount={unreadCount}
            />

            {/* 2. Main Role-Specific Workspace (Role is strictly enforced from user's authenticated record) */}
            <main className="flex-1 aegis-portal">
              <AnimatePresence mode="wait">
                {currentUser.role === 'patient' && (
                  <PageTransitionWrapper routeKey="role-patient">
                    <PatientWorkspace
                      patientTab={patientTab}
                      setPatientTab={setPatientTab}
                      pendingConfirmations={pendingConfirmations}
                      setShowNotificationDrawer={setShowNotificationDrawer}
                      onOpenAiAssistant={openAiDrawer}
                      isMobileMenuOpen={isPatientMenuOpen}
                      setIsMobileMenuOpen={setIsPatientMenuOpen}
                      isAiMinimized={isAiMinimized}
                    />
                  </PageTransitionWrapper>
                )}

                {currentUser.role === 'doctor' && (
                  <PageTransitionWrapper routeKey="role-doctor">
                    <DoctorDashboard
                      isMobileMenuOpen={isDoctorMenuOpen}
                      onCloseMobileMenu={() => setIsDoctorMenuOpen(false)}
                      searchSelectedPatient={doctorSearchTarget}
                    />
                  </PageTransitionWrapper>
                )}

                {currentUser.role === 'nurse' && (
                  <PageTransitionWrapper routeKey="role-nurse">
                    <NurseDashboard
                      isMobileMenuOpen={isNurseMenuOpen}
                      onCloseMobileMenu={() => setIsNurseMenuOpen(false)}
                      searchSelectedPatient={nurseSearchTarget}
                      onOpenNotifications={() => setShowNotificationDrawer(true)}
                    />
                  </PageTransitionWrapper>
                )}

                {currentUser.role === 'management' && (
                  <PageTransitionWrapper routeKey="role-management">
                    <HospitalManagementDashboard
                      isMobileMenuOpen={isAdminMenuOpen}
                      onCloseMobileMenu={() => setIsAdminMenuOpen(false)}
                      navTarget={adminNavTarget}
                    />
                  </PageTransitionWrapper>
                )}
              </AnimatePresence>
            </main>

            {/* 3. Drawers & Overlays */}
            <NotificationDrawer
              isOpen={showNotificationDrawer}
              onClose={() => setShowNotificationDrawer(false)}
              onSelectAction={handleNotificationAction}
            />

            <AiMedicalDrawer
              isOpen={showAiDrawer}
              onClose={closeAiDrawer}
              onMinimize={minimizeAiDrawer}
            />

            <DemoQaPanel
              isOpen={showQaPanel}
              onClose={() => setShowQaPanel(false)}
            />
          </div>
        </AccessibilityProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
