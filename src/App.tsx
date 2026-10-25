import React, { useState, useEffect } from 'react';
import { Header } from './components/common/Header';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { AiMedicalDrawer } from './components/ai/AiMedicalDrawer';
import { DemoQaPanel } from './components/common/DemoQaPanel';
import { PatientSidebar, PatientTab } from './components/layout/PatientSidebar';
import { PatientHome } from './components/patient/PatientHome';
import { PatientCareNav } from './components/patient/PatientCareNav';
import { HealthProgressSection } from './components/patient/HealthProgressSection';
import { PatientBodyMap } from './components/anatomy/PatientBodyMap';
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
import { AppNotification, UserRole } from './types';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { LanguageProvider } from './context/LanguageContext';

const PatientWorkspace: React.FC<{
  patientTab: PatientTab;
  setPatientTab: (tab: PatientTab) => void;
  pendingConfirmations: number;
  setShowNotificationDrawer: (show: boolean) => void;
  setShowAiDrawer: (show: boolean) => void;
  isCareTab: boolean;
}> = ({
  patientTab,
  setPatientTab,
  pendingConfirmations,
  setShowNotificationDrawer,
  setShowAiDrawer,
  isCareTab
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
      {/* Patient Left Sidebar */}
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
      />

      {/* Patient Main Content Area */}
      <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {/* Care sub-navigation bar when navigating within Care hub */}
        {isCareTab && (
          <PatientCareNav
            activeTab={patientTab === 'care' ? 'medications' : patientTab}
            onTabChange={(tab) => setPatientTab(tab)}
          />
        )}

        {patientTab === 'home' && (
          <PatientHome
            onNavigateToTab={(tab) => setPatientTab(tab)}
            onOpenAiAssistant={() => setShowAiDrawer(true)}
          />
        )}
        {patientTab === 'body_map' && (
          <PatientBodyMap
            onNavigateToTab={(tab) => setPatientTab(tab)}
          />
        )}
        {patientTab === 'health_progress' && (
          <HealthProgressSection
            onNavigateToTab={(tab) => setPatientTab(tab)}
            onOpenDoctorContact={() => setPatientTab('doctor_contact')}
          />
        )}
        {(patientTab === 'medications' || patientTab === 'care') && <PatientMedicationsTab />}
        {(patientTab === 'records' || patientTab === 'reports') && <PatientRecords />}
        {patientTab === 'journey' && <PatientJourney />}
        {patientTab === 'appointments' && <PatientAppointments />}
        {patientTab === 'doctor_contact' && <PatientDoctorContact />}
        {patientTab === 'consent' && <PatientConsent />}
        {patientTab === 'access_history' && <PatientAuditHistory />}
        {patientTab === 'profile' && <PatientAccessibilitySettings />}
      </div>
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

  // Patient view tab state
  const [patientTab, setPatientTab] = useState<PatientTab>('home');

  // Drawers
  const [showAiDrawer, setShowAiDrawer] = useState(false);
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

  // Pending care confirmations count for badge
  const pendingConfirmations = healthStore
    .getCareTasks('pat_david_vance')
    .filter((t) => t.status === 'staff_recorded_pending_patient').length;

  const handleNotificationAction = (item: AppNotification) => {
    setShowNotificationDrawer(false);
    if (item.type === 'care_confirmation_required') {
      setPatientTab('home');
    } else if (item.type === 'low_stock' || item.type === 'medication_due') {
      setPatientTab('medications');
    } else if (item.type === 'lab_ready') {
      setPatientTab('records');
    }
  };

  const isCareTab = ['care', 'medications', 'appointments', 'health_progress', 'journey', 'consent'].includes(patientTab);

  return (
    <LanguageProvider>
      <AccessibilityProvider>
        <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
          {/* 1. Global Navigation Bar with Authenticated User Profile & Sign Out */}
          <Header
            onToggleAi={() => setShowAiDrawer(true)}
            onToggleNotifications={() => setShowNotificationDrawer(true)}
            onToggleQaPanel={() => setShowQaPanel(true)}
            onLogout={() => setTick((t) => t + 1)}
            unreadCount={unreadCount}
          />

          {/* 2. Main Role-Specific Workspace (Role is strictly enforced from user's authenticated record) */}
          <main className="flex-1">
            {currentUser.role === 'patient' && (
              <PatientWorkspace
                patientTab={patientTab}
                setPatientTab={setPatientTab}
                pendingConfirmations={pendingConfirmations}
                setShowNotificationDrawer={setShowNotificationDrawer}
                setShowAiDrawer={setShowAiDrawer}
                isCareTab={isCareTab}
              />
            )}

            {currentUser.role === 'doctor' && (
              <div className="p-4 sm:p-6 lg:p-8">
                <DoctorDashboard />
              </div>
            )}

            {currentUser.role === 'nurse' && (
              <div className="p-4 sm:p-6 lg:p-8">
                <NurseDashboard />
              </div>
            )}

            {currentUser.role === 'management' && (
              <div className="p-4 sm:p-6 lg:p-8">
                <HospitalManagementDashboard />
              </div>
            )}
          </main>

          {/* 3. Drawers & Overlays */}
          <NotificationDrawer
            isOpen={showNotificationDrawer}
            onClose={() => setShowNotificationDrawer(false)}
            onSelectAction={handleNotificationAction}
          />

          <AiMedicalDrawer
            isOpen={showAiDrawer}
            onClose={() => setShowAiDrawer(false)}
          />

          <DemoQaPanel
            isOpen={showQaPanel}
            onClose={() => setShowQaPanel(false)}
          />
        </div>
      </AccessibilityProvider>
    </LanguageProvider>
  );
}
