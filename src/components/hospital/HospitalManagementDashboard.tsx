import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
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
import { AdminProfileView } from './AdminProfileView';
import { HospitalFinanceModule } from './finance/HospitalFinanceModule';

// Modals
import { NewAdmissionModal } from './NewAdmissionModal';
import { AssignStaffModal } from './AssignStaffModal';
import { DischargeReviewModal } from './DischargeReviewModal';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import { PageTransitionWrapper } from '../common/MotionPrimitives';

interface HospitalManagementDashboardProps {
  isMobileMenuOpen?: boolean;
  onCloseMobileMenu?: () => void;
  navTarget?: {
    tabId: string;
    doctorId?: string;
    nurseId?: string;
    nonce: number;
  } | null;
}

export const HospitalManagementDashboard: React.FC<HospitalManagementDashboardProps> = ({
  isMobileMenuOpen = false,
  onCloseMobileMenu,
  navTarget
}) => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [financeFilterPreset, setFinanceFilterPreset] = useState<string>('all');

  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedNurseId, setSelectedNurseId] = useState<string | null>(null);

  const [isNewAdmissionOpen, setIsNewAdmissionOpen] = useState(false);
  const [newAdmissionInitialRoom, setNewAdmissionInitialRoom] = useState<string | undefined>(undefined);

  const [isAssignStaffOpen, setIsAssignStaffOpen] = useState(false);
  const [assignStaffPatient, setAssignStaffPatient] = useState<Patient | null>(null);

  const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false);
  const [dischargePatientTarget, setDischargePatientTarget] = useState<Patient | null>(null);

  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const mobileOpen = isMobileMenuOpen || internalMobileOpen;
  const closeMobile = () => {
    setInternalMobileOpen(false);
    onCloseMobileMenu?.();
  };

  const [previewDocumentState, setPreviewDocumentState] = useState<{
    doc: StaffDocument;
    practitionerName: string;
    practitionerRole: string;
    practitionerId: string;
    isDoctor: boolean;
  } | null>(null);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [nurses, setNurses] = useState<NurseProfile[]>([]);
  const [departments, setDepartments] = useState<DepartmentInfo[]>([]);
  const [affiliations, setAffiliations] = useState<HospitalAffiliationInfo[]>([]);
  const [operationalStats, setOperationalStats] = useState<OperationalStats>(
    healthStore.getOperationalStats()
  );
  const [auditLogs, setAuditLogs] = useState<AccessAuditEvent[]>([]);
  const [medicalRecordEvents, setMedicalRecordEvents] = useState<MedicalRecordChangeEvent[]>([]);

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

  // Respond to global Administration Portal header search or profile menu navigation
  useEffect(() => {
    if (!navTarget) return;
    if (navTarget.doctorId) {
      setSelectedDoctorId(navTarget.doctorId);
      setSelectedNurseId(null);
      setActiveTab('doctor_detail');
      return;
    }
    if (navTarget.nurseId) {
      setSelectedNurseId(navTarget.nurseId);
      setSelectedDoctorId(null);
      setActiveTab('nurse_detail');
      return;
    }
    setSelectedDoctorId(null);
    setSelectedNurseId(null);
    setActiveTab(navTarget.tabId);
  }, [navTarget?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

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
    closeMobile();
  };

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

  const sidebarBadgeCounts: AdminNavBadgeCounts = {
    totalPatients: patients.length,
    admittedPatients: operationalStats.admittedPatients,
    totalDoctors: doctors.length,
    totalNurses: nurses.length,
    departments: departments.length,
    pendingCredentials: operationalStats.pendingCredentialsCount,
    pendingReceipts: healthStore.getReceipts().filter((r) => r.reviewStatus === 'Pending Review').length,
    pendingClaims: healthStore
      .getInsuranceClaims()
      .filter(
        (c) =>
          c.status === 'Submitted' ||
          c.status === 'Under Review' ||
          c.status === 'Documentation Required'
      ).length,
    unreadNotifications: healthStore.getNotifications().filter((n) => !n.isRead).length
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F5F5F7] flex w-full font-sans text-[#1D1D1F]">
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
        onOpenNewAdmission={() => {
          setNewAdmissionInitialRoom(undefined);
          setIsNewAdmissionOpen(true);
        }}
        badgeCounts={sidebarBadgeCounts}
        isMobileOpen={mobileOpen}
        onCloseMobile={closeMobile}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] mx-auto w-full">
        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-6 right-6 z-50 bg-white text-[#1D1D1F] px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 border border-[#E2E8ED]"
          >
            <span className="w-2 h-2 rounded-full bg-[#287C73]" />
            {toastMessage}
          </div>
        )}

        <AnimatePresence mode="wait">
          <PageTransitionWrapper
            key={`${activeTab}_${selectedDoctorId || ''}_${selectedNurseId || ''}`}
            routeKey={`${activeTab}_${selectedDoctorId || ''}_${selectedNurseId || ''}`}
          >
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

            {activeTab === 'notifications' && (
              <NotificationsCenterView
                notifications={healthStore.getNotifications()}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'activity' && (
              <AdminActivityTab
                auditLogs={auditLogs}
                medicalRecordEvents={medicalRecordEvents}
                initialSubTab="access_logs"
              />
            )}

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

            {activeTab === 'patient_encounters' && (
              <PatientEncountersView
                patients={patients}
                invoices={healthStore.getInvoices()}
                onSelectPatient={() => handleNavigateTab('patients')}
                onOpenDischargeModal={handleDischargePatient}
              />
            )}

            {(activeTab === 'rooms_beds' ||
              activeTab === 'ward_occupancy' ||
              activeTab === 'bed_allocation') && (
              <RoomsAndBedsView
                patients={patients}
                departments={departments}
                initialTab={activeTab === 'bed_allocation' ? 'unallocated' : 'bed_map'}
                onAdmitToBed={(room) => {
                  setNewAdmissionInitialRoom(room);
                  setIsNewAdmissionOpen(true);
                }}
                onSelectPatient={() => handleNavigateTab('patients')}
                onDischargePatient={handleDischargePatient}
              />
            )}

            {activeTab === 'doctors' && (
              <DoctorDirectoryTab
                doctors={doctors}
                onUpdateDocumentStatus={handleUpdateDoctorDocStatus}
                onSelectDoctor={handleViewDoctor}
              />
            )}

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

            {activeTab === 'nurses' && (
              <NurseDirectoryTab
                nurses={nurses}
                onUpdateDocumentStatus={handleUpdateNurseDocStatus}
                onSelectNurse={handleViewNurse}
              />
            )}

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

            {activeTab === 'departments' && (
              <DepartmentsTab
                departments={departments}
                doctors={doctors}
                nurses={nurses}
                onSelectDoctor={handleViewDoctor}
                onSelectNurse={handleViewNurse}
              />
            )}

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

            {activeTab === 'affiliations' && <AffiliationsTab affiliations={affiliations} />}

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

            {activeTab === 'admin_settings' && <AdminSettingsView onShowToast={showToast} />}

            {activeTab === 'admin_profile' && <AdminProfileView />}
          </PageTransitionWrapper>
        </AnimatePresence>
      </main>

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

      {previewDocumentState && (
        <DocumentPreviewModal
          isOpen={true}
          document={previewDocumentState.doc}
          practitionerName={previewDocumentState.practitionerName}
          practitionerRole={previewDocumentState.practitionerRole}
          onClose={() => setPreviewDocumentState(null)}
          onUpdateStatus={(documentId, newStatus, notes) => {
            if (previewDocumentState.isDoctor) {
              handleUpdateDoctorDocStatus(
                previewDocumentState.practitionerId,
                documentId,
                newStatus,
                notes
              );
            } else {
              handleUpdateNurseDocStatus(
                previewDocumentState.practitionerId,
                documentId,
                newStatus,
                notes
              );
            }
            setPreviewDocumentState(null);
          }}
        />
      )}
    </div>
  );
};
