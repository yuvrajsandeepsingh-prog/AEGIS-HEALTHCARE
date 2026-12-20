import React, { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  Stethoscope,
  HeartPulse,
  Bed,
  ShieldCheck,
  Activity,
  Layers,
  FileCheck2,
  Plus,
  RefreshCw,
  DollarSign,
  Menu
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import {
  Patient,
  DoctorProfile,
  NurseProfile,
  DepartmentInfo,
  HospitalAffiliationInfo,
  OperationalStats,
  AccessAuditEvent,
  MedicalRecordChangeEvent,
  DocumentReviewStatus,
  StaffDocument
} from '../../types';

// Tab components
import { AdminSidebar, AdminNavBadgeCounts } from './AdminSidebar';
import { HospitalOverviewTab } from './HospitalOverviewTab';
import { PatientDirectoryTab } from './PatientDirectoryTab';
import { DoctorDirectoryTab } from './DoctorDirectoryTab';
import { DoctorDetailProfile } from './DoctorDetailProfile';
import { NurseDirectoryTab } from './NurseDirectoryTab';
import { NurseDetailProfile } from './NurseDetailProfile';
import { DepartmentsTab } from './DepartmentsTab';
import { AdmissionsDischargesTab } from './AdmissionsDischargesTab';
import { AffiliationsTab } from './AffiliationsTab';
import { CredentialVerificationTab } from './CredentialVerificationTab';
import { AdminActivityTab } from './AdminActivityTab';
import { RoomsAndBedsView } from './RoomsAndBedsView';
import { NotificationsCenterView } from './NotificationsCenterView';
import { PatientEncountersView } from './PatientEncountersView';
import { StaffWorkloadView } from './StaffWorkloadView';
import { AdminSettingsView } from './AdminSettingsView';
import { HospitalFinanceModule } from './finance/HospitalFinanceModule';

// Modals
import { NewAdmissionModal } from './NewAdmissionModal';
import { AssignStaffModal } from './AssignStaffModal';
import { DischargeReviewModal } from './DischargeReviewModal';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import { AnimatePresence } from 'motion/react';
import { PageTransitionWrapper } from '../common/MotionPrimitives';

export const HospitalManagementDashboard: React.FC = () => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [financeFilterPreset, setFinanceFilterPreset] = useState<string>('all');

  // Selected Detail views
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedNurseId, setSelectedNurseId] = useState<string | null>(null);

  // Modal States
  const [isNewAdmissionOpen, setIsNewAdmissionOpen] = useState(false);
  const [newAdmissionInitialRoom, setNewAdmissionInitialRoom] = useState<string | undefined>(undefined);

  const [isAssignStaffOpen, setIsAssignStaffOpen] = useState(false);
  const [assignStaffPatient, setAssignStaffPatient] = useState<Patient | null>(null);

  const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false);
  const [dischargePatientTarget, setDischargePatientTarget] = useState<Patient | null>(null);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [previewDocumentState, setPreviewDocumentState] = useState<{
    doc: StaffDocument;
    practitionerName: string;
    practitionerRole: string;
    practitionerId: string;
    isDoctor: boolean;
  } | null>(null);

  // Store Data state
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [nurses, setNurses] = useState<NurseProfile[]>([]);
  const [departments, setDepartments] = useState<DepartmentInfo[]>([]);
  const [affiliations, setAffiliations] = useState<HospitalAffiliationInfo[]>([]);
  const [operationalStats, setOperationalStats] = useState<OperationalStats>(healthStore.getOperationalStats());
  const [auditLogs, setAuditLogs] = useState<AccessAuditEvent[]>([]);
  const [medicalRecordEvents, setMedicalRecordEvents] = useState<MedicalRecordChangeEvent[]>([]);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = () => {
    setPatients(healthStore.getPatients());
    setDoctors(healthStore.getDoctors());
    setNurses(healthStore.getNurses());
    setDepartments(healthStore.getDepartments());
    setAffiliations(healthStore.getAffiliations());
    setOperationalStats(healthStore.getOperationalStats());
    setAuditLogs(healthStore.getAccessAudits());
    setMedicalRecordEvents(healthStore.getRecordChanges());
  };

  useEffect(() => {
    loadData();
    const unsubscribe = healthStore.subscribe(() => {
      loadData();
    });
    return () => unsubscribe();
  }, []);

  // Navigation dispatcher
  const handleNavigateTab = (tabId: string, filter?: string) => {
    if (filter) {
      setFinanceFilterPreset(filter);
    }
    if (tabId === 'new_admission') {
      setNewAdmissionInitialRoom(undefined);
      setIsNewAdmissionOpen(true);
      return;
    }
    setSelectedDoctorId(null);
    setSelectedNurseId(null);
    setActiveTab(tabId);
    setIsMobileSidebarOpen(false);
  };

  // Handlers
  const handleDischargePatient = (patient: Patient) => {
    setDischargePatientTarget(patient);
    setIsDischargeModalOpen(true);
  };

  const handleUpdateDoctorDocStatus = (
    doctorId: string,
    documentId: string,
    newStatus: DocumentReviewStatus,
    notes?: string
  ) => {
    const success = healthStore.updateDoctorDocumentStatus(doctorId, documentId, newStatus, notes);
    if (success) {
      showToast(`Doctor credential document updated: ${newStatus}`);
    }
  };

  const handleUpdateNurseDocStatus = (
    nurseId: string,
    documentId: string,
    newStatus: DocumentReviewStatus,
    notes?: string
  ) => {
    const success = healthStore.updateNurseDocumentStatus(nurseId, documentId, newStatus, notes);
    if (success) {
      showToast(`Nurse credential document updated: ${newStatus}`);
    }
  };

  const handleViewDoctor = (doctorId: string | null) => {
    if (doctorId) {
      setSelectedDoctorId(doctorId);
      setActiveTab('doctor_detail');
    }
  };

  const handleViewNurse = (nurseId: string | null) => {
    if (nurseId) {
      setSelectedNurseId(nurseId);
      setActiveTab('nurse_detail');
    }
  };

  const selectedDoctor = selectedDoctorId ? healthStore.getDoctorById(selectedDoctorId) : undefined;
  const selectedNurse = selectedNurseId ? healthStore.getNurseById(selectedNurseId) : undefined;

  // Badge counts for AdminSidebar
  const sidebarBadgeCounts: AdminNavBadgeCounts = {
    totalPatients: patients.length,
    admittedPatients: operationalStats.admittedPatients,
    totalDoctors: doctors.length,
    totalNurses: nurses.length,
    departments: departments.length,
    pendingCredentials: operationalStats.pendingCredentialsCount,
    pendingReceipts: healthStore.getReceipts().filter((r) => r.reviewStatus === 'Pending Review').length,
    pendingClaims: healthStore.getInsuranceClaims().filter((c) => c.status === 'Submitted' || c.status === 'Under Review').length,
    unreadNotifications: healthStore.getNotifications().filter((n) => !n.isRead).length
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col font-sans text-[#1D1D1F]">
      {/* Top Header Bar */}
      <header className="bg-[#FFFFFF]/88 backdrop-blur-xl border-b border-[#E2E8ED] sticky top-0 z-30 shadow-xs">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors"
              title="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="w-9 h-9 rounded-xl bg-[#287C73] flex items-center justify-center text-white font-bold shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-[#1D1D1F] leading-none">
                  St. Jude Memorial Hospital
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E4EDF8] text-[#2B5B84] border border-[#CDDDF0]">
                  Administration Command Center
                </span>
              </div>
              <p className="text-xs text-[#626B73] mt-0.5 hidden sm:block">
                Healthcare Operations, Inpatient Census, Billing & Regulatory Compliance Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setNewAdmissionInitialRoom(undefined);
                setIsNewAdmissionOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#287C73] hover:bg-[#1F655D] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Admission</span>
            </button>

            <button
              onClick={loadData}
              className="p-2 text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-xl transition-colors border border-[#E2E8ED]"
              title="Refresh records"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Vertical Persistent Left Sidebar + Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Persistent Left Sidebar */}
        <AdminSidebar
          activeTab={activeTab}
          onSelectTab={handleNavigateTab}
          onOpenNewAdmission={() => {
            setNewAdmissionInitialRoom(undefined);
            setIsNewAdmissionOpen(true);
          }}
          badgeCounts={sidebarBadgeCounts}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 w-full max-w-7xl">
          {/* Toast alert */}
          {toastMessage && (
            <div className="fixed bottom-6 right-6 z-50 bg-[#FFFFFF] text-[#1D1D1F] px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 border border-[#E2E8ED] animate-in fade-in slide-in-from-bottom-3">
              <span className="w-2 h-2 rounded-full bg-[#287C73]"></span>
              {toastMessage}
            </div>
          )}

          <AnimatePresence mode="wait">
            <PageTransitionWrapper
              key={`${activeTab}_${selectedDoctorId || ''}_${selectedNurseId || ''}`}
              routeKey={`${activeTab}_${selectedDoctorId || ''}_${selectedNurseId || ''}`}
            >
          {/* 1. Overview */}
          {activeTab === 'overview' && (
            <HospitalOverviewTab
              stats={operationalStats}
              patients={patients}
              doctors={doctors}
              nurses={nurses}
              onNavigateTab={handleNavigateTab}
              onOpenNewAdmission={() => {
                setNewAdmissionInitialRoom(undefined);
                setIsNewAdmissionOpen(true);
              }}
              onOpenAssignStaff={(pat) => {
                setAssignStaffPatient(pat || null);
                setIsAssignStaffOpen(true);
              }}
              onOpenDischargeModal={handleDischargePatient}
            />
          )}

          {/* 1.1 Notifications Center */}
          {activeTab === 'notifications' && (
            <NotificationsCenterView
              notifications={healthStore.getNotifications()}
              onShowToast={showToast}
            />
          )}

          {/* 1.2 Administrative Activity */}
          {activeTab === 'activity' && (
            <AdminActivityTab
              auditLogs={auditLogs}
              medicalRecordEvents={medicalRecordEvents}
              initialSubTab="access_logs"
            />
          )}

          {/* 2. Patient Operations: Patient Directory */}
          {activeTab === 'patients' && (
            <PatientDirectoryTab
              patients={patients}
              onDischargePatient={handleDischargePatient}
              onAdmitNewPatient={() => {
                setNewAdmissionInitialRoom(undefined);
                setIsNewAdmissionOpen(true);
              }}
            />
          )}

          {/* 2.1 Current Admissions */}
          {activeTab === 'admissions_current' && (
            <AdmissionsDischargesTab
              patients={patients}
              initialFilter="admitted"
              onDischarge={handleDischargePatient}
              onOpenNewAdmissionModal={() => {
                setNewAdmissionInitialRoom(undefined);
                setIsNewAdmissionOpen(true);
              }}
            />
          )}

          {/* 2.2 Discharges */}
          {activeTab === 'admissions_discharges' && (
            <AdmissionsDischargesTab
              patients={patients}
              initialFilter="all"
              onDischarge={handleDischargePatient}
              onOpenNewAdmissionModal={() => {
                setNewAdmissionInitialRoom(undefined);
                setIsNewAdmissionOpen(true);
              }}
            />
          )}

          {/* 2.3 Patient Encounters & History */}
          {activeTab === 'patient_encounters' && (
            <PatientEncountersView
              patients={patients}
              invoices={healthStore.getInvoices()}
              onSelectPatient={() => handleNavigateTab('patients')}
              onOpenDischargeModal={handleDischargePatient}
            />
          )}

          {/* 2.4 Rooms & Beds / Interactive Bed Map */}
          {activeTab === 'rooms_beds' && (
            <RoomsAndBedsView
              patients={patients}
              departments={departments}
              onAdmitToBed={(room) => {
                setNewAdmissionInitialRoom(room);
                setIsNewAdmissionOpen(true);
              }}
              onSelectPatient={() => handleNavigateTab('patients')}
              onDischargePatient={handleDischargePatient}
            />
          )}

          {/* 3. Staff & Departments: Doctor Directory */}
          {activeTab === 'doctors' && (
            <DoctorDirectoryTab
              doctors={doctors}
              onUpdateDocumentStatus={handleUpdateDoctorDocStatus}
              onSelectDoctor={handleViewDoctor}
            />
          )}

          {/* 3.1 Doctor Detailed Profile */}
          {activeTab === 'doctor_detail' && selectedDoctor && (
            <DoctorDetailProfile
              doctor={selectedDoctor}
              onBack={() => {
                setActiveTab('doctors');
                setSelectedDoctorId(null);
              }}
              onUpdateDocumentStatus={handleUpdateDoctorDocStatus}
            />
          )}

          {/* 3.2 Nurse Directory */}
          {activeTab === 'nurses' && (
            <NurseDirectoryTab
              nurses={nurses}
              onUpdateDocumentStatus={handleUpdateNurseDocStatus}
              onSelectNurse={handleViewNurse}
            />
          )}

          {/* 3.3 Nurse Detailed Profile */}
          {activeTab === 'nurse_detail' && selectedNurse && (
            <NurseDetailProfile
              nurse={selectedNurse}
              onBack={() => {
                setActiveTab('nurses');
                setSelectedNurseId(null);
              }}
              onUpdateDocumentStatus={handleUpdateNurseDocStatus}
            />
          )}

          {/* 3.4 Departments */}
          {activeTab === 'departments' && (
            <DepartmentsTab
              departments={departments}
              doctors={doctors}
              nurses={nurses}
              onSelectDoctor={handleViewDoctor}
              onSelectNurse={handleViewNurse}
            />
          )}

          {/* 3.5 Staff Assignments & Workload */}
          {activeTab === 'staff_workload' && (
            <StaffWorkloadView
              doctors={doctors}
              nurses={nurses}
              patients={patients}
              onSelectDoctor={handleViewDoctor}
              onSelectNurse={handleViewNurse}
              onOpenAssignModal={(pat) => {
                setAssignStaffPatient(pat || null);
                setIsAssignStaffOpen(true);
              }}
            />
          )}

          {/* 3.6 Affiliations */}
          {activeTab === 'affiliations' && (
            <AffiliationsTab affiliations={affiliations} />
          )}

          {/* 3.7 Professional Credential Verification */}
          {activeTab === 'credentials' && (
            <CredentialVerificationTab
              doctors={doctors}
              nurses={nurses}
              onUpdateDoctorDocument={handleUpdateDoctorDocStatus}
              onUpdateNurseDocument={handleUpdateNurseDocStatus}
              onSelectDoctor={handleViewDoctor}
              onSelectNurse={handleViewNurse}
            />
          )}

          {/* 4. Finance & Accounting Sub-tabs */}
          {(activeTab === 'finance' || activeTab === 'finance_overview') && (
            <HospitalFinanceModule initialSection="overview" />
          )}

          {activeTab === 'finance_patient_payments' && (
            <HospitalFinanceModule
              initialSection="all_patient_payments"
              initialFilter={financeFilterPreset}
            />
          )}

          {activeTab === 'finance_invoices' && (
            <HospitalFinanceModule initialSection="billing_invoices" />
          )}

          {activeTab === 'finance_transactions' && (
            <HospitalFinanceModule initialSection="transactions" />
          )}

          {activeTab === 'finance_expenses' && (
            <HospitalFinanceModule initialSection="expenses" />
          )}

          {activeTab === 'finance_insurance' && (
            <HospitalFinanceModule initialSection="insurance" />
          )}

          {activeTab === 'finance_receipts' && (
            <HospitalFinanceModule
              initialSection="receipts_refunds"
              initialFilter={financeFilterPreset}
            />
          )}

          {(activeTab === 'finance_reports' || activeTab === 'finance_reconciliation') && (
            <HospitalFinanceModule initialSection="reports" />
          )}

          {/* 5. Security & Administration Sub-tabs */}
          {activeTab === 'security_audits' && (
            <AdminActivityTab
              auditLogs={auditLogs}
              medicalRecordEvents={medicalRecordEvents}
              initialSubTab="access_logs"
            />
          )}

          {activeTab === 'security_records' && (
            <AdminActivityTab
              auditLogs={auditLogs}
              medicalRecordEvents={medicalRecordEvents}
              initialSubTab="record_changes"
            />
          )}

          {activeTab === 'security_staff_reviews' && (
            <CredentialVerificationTab
              doctors={doctors}
              nurses={nurses}
              onUpdateDoctorDocument={handleUpdateDoctorDocStatus}
              onUpdateNurseDocument={handleUpdateNurseDocStatus}
              onSelectDoctor={handleViewDoctor}
              onSelectNurse={handleViewNurse}
            />
          )}

          {activeTab === 'admin_settings' && (
            <AdminSettingsView onShowToast={showToast} />
          )}
            </PageTransitionWrapper>
          </AnimatePresence>
        </main>
      </div>

      {/* New Admission Modal */}
      <NewAdmissionModal
        isOpen={isNewAdmissionOpen}
        onClose={() => {
          setIsNewAdmissionOpen(false);
          setNewAdmissionInitialRoom(undefined);
        }}
        initialRoomNumber={newAdmissionInitialRoom}
        doctors={doctors}
        nurses={nurses}
        departments={departments}
        existingPatients={patients}
        onAdmit={(params) => {
          healthStore.admitPatient(params);
          setIsNewAdmissionOpen(false);
          setNewAdmissionInitialRoom(undefined);
          showToast(`Successfully registered inpatient admission for ${params.name}`);
        }}
      />

      {/* Assign Care Team Modal */}
      <AssignStaffModal
        isOpen={isAssignStaffOpen}
        onClose={() => {
          setIsAssignStaffOpen(false);
          setAssignStaffPatient(null);
        }}
        patient={assignStaffPatient}
        allPatients={patients}
        doctors={doctors}
        nurses={nurses}
        onConfirmAssignment={(patientId, doctorId, nurseId, reason) => {
          healthStore.assignStaffToPatient(patientId, doctorId, nurseId, reason);
          showToast('Clinical care team assigned successfully.');
        }}
      />

      {/* Discharge Review Modal */}
      {isDischargeModalOpen && dischargePatientTarget && (
        <DischargeReviewModal
          isOpen={true}
          onClose={() => {
            setIsDischargeModalOpen(false);
            setDischargePatientTarget(null);
          }}
          patient={dischargePatientTarget}
          invoice={healthStore.getInvoiceByPatientId(dischargePatientTarget.id)}
          onConfirmDischarge={(pat, notes) => {
            healthStore.dischargePatient(pat.id, notes);
            setIsDischargeModalOpen(false);
            setDischargePatientTarget(null);
            showToast(`Patient ${pat.name} discharged and bed sent for terminal sanitization.`);
          }}
        />
      )}

      {/* Document Preview Modal */}
      {previewDocumentState && (
        <DocumentPreviewModal
          isOpen={true}
          document={previewDocumentState.doc}
          practitionerName={previewDocumentState.practitionerName}
          practitionerRole={previewDocumentState.practitionerRole}
          onClose={() => setPreviewDocumentState(null)}
          onUpdateStatus={(documentId, newStatus, notes) => {
            if (previewDocumentState.isDoctor) {
              handleUpdateDoctorDocStatus(previewDocumentState.practitionerId, documentId, newStatus, notes);
            } else {
              handleUpdateNurseDocStatus(previewDocumentState.practitionerId, documentId, newStatus, notes);
            }
            setPreviewDocumentState(null);
          }}
        />
      )}
    </div>
  );
};
