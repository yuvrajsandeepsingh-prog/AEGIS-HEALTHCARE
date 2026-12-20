export type UserRole = 'patient' | 'doctor' | 'nurse' | 'management';

export type AccountVerificationStatus = 'verified' | 'pending_verification' | 'suspended';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  department?: string;
  licenseNumber?: string;
  phone?: string;
  hospitalName: string;
  verificationStatus?: AccountVerificationStatus;
}

export interface UserAccount extends UserProfile {
  password: string;
  verificationStatus: AccountVerificationStatus;
  licenseVerificationDate?: string;
  registeredDate: string;
  hasBiometricsEnrolled?: boolean;
  biometricId?: string;
  title?: string;
  mrn?: string;
}

export interface AuthSession {
  user: UserAccount;
  token: string;
  loginTimestamp: string;
  authMethod: 'password' | 'biometric';
  rememberMe: boolean;
}

export interface Patient {
  id: string;
  mrn: string; // Medical Record Number (e.g. #PT-84291)
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  bloodType: string;
  allergies: string[];
  primaryDoctorId: string;
  primaryDoctorName: string;
  assignedNurseId: string;
  assignedNurseName: string;
  hospital: string;
  roomNumber: string;
  bedNumber: string;
  admissionStatus: 'admitted' | 'post_discharge' | 'observation' | 'outpatient';
  admissionDate: string;
  dischargeDate?: string;
  diagnosis: string;
  emergencyContacts: EmergencyContact[];
  currentEncounterId: string;
}

export type MedicationForm = 'tablet' | 'capsule' | 'injection' | 'syrup' | 'inhaler' | 'cream' | 'drops';

export interface PrescriptionMedication {
  id: string;
  patientId?: string;
  prescriptionId: string;
  rxNumber: string;
  name: string;
  genericName: string;
  brandName?: string;
  dosage: string; // e.g. "500 mg"
  form: MedicationForm;
  unitLabel: string; // 'tablets', 'capsules', 'ml', 'puffs'
  frequencyDescription: string; // e.g. "Twice daily after meals (08:00, 20:00)"
  timesPerDay: number;
  scheduleTimes: string[]; // ['08:00', '20:00']
  doseQuantity: number; // e.g. 1 tablet per dose
  startingQuantity: number; // e.g. 60
  recordedDosesTaken: number; // recorded system count
  physicalStockOverride?: number; // user confirmed physical stock
  lastStockUpdateDate?: string;
  lowStockThresholdDays: number; // default 3 days
  prescribingDoctor: {
    id: string;
    name: string;
    specialty: string;
    hospital: string;
    license: string;
  };
  startDate: string;
  endDate: string;
  durationDays: number;
  instructions: string;
  warnings: string;
  foodInteraction: 'Take with food' | 'Take on empty stomach' | 'Take without regard to meals';
  sideEffects: string[];
  status: 'active' | 'completed' | 'discontinued';
  colorTag: string;
  pillShape: 'round' | 'oval' | 'capsule';
}

export interface StockCalculationResult {
  currentStock: number;
  dailyConsumption: number;
  daysRemaining: number;
  estimatedRunOutDate: string;
  isLowStock: boolean;
  statusLabel: 'Adequate Stock' | 'Low Stock' | 'Refill Soon' | 'Depleted' | 'Stock Uncertain';
  confidence: 'verified_by_patient' | 'system_calculated' | 'unverified';
}

export interface MARItem {
  id: string;
  patientId: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  scheduledTime: string;
  scheduledDate: string;
  status: 'scheduled' | 'administered' | 'patient_refused' | 'delayed' | 'omitted';
  administeredTime?: string;
  administeredByStaffId?: string;
  administeredByStaffName?: string;
  route: string;
  notes?: string;
  patientConfirmed?: boolean;
}

export type CareTaskType = 'medication' | 'lab_test' | 'vital_signs' | 'wound_dressing' | 'physiotherapy' | 'discharge_eval';

export type CareTaskStatus =
  | 'assigned'
  | 'in_progress'
  | 'staff_recorded_pending_patient'
  | 'patient_confirmed'
  | 'disputed'
  | 'confirmation_overdue'
  | 'reviewed_by_doctor';

export interface CareTask {
  id: string;
  patientId: string;
  patientName: string;
  roomNumber: string;
  assignedByDoctorId: string;
  assignedByDoctorName: string;
  assignedToStaffId: string;
  assignedToStaffName: string;
  taskType: CareTaskType;
  title: string;
  instructions: string;
  dueTime: string;
  dueDate: string;
  status: CareTaskStatus;
  priority: 'routine' | 'urgent' | 'stat';
  careSetting?: 'home_care_visit' | 'inpatient_ward' | 'outpatient_clinic';
  completedAt?: string;
  completedByStaffName?: string;
  staffOutcomeNotes?: string;
  requiresPatientConfirmation: boolean;
  confirmationDeadline?: string; // 3-4 hours after recorded completion
  patientConfirmedAt?: string;
  patientDisputeReason?: string;
  doctorReviewNotes?: string;
  doctorReviewedAt?: string;
}

export interface MedicalReport {
  id: string;
  patientId: string;
  reportType: 'lab' | 'imaging' | 'pathology' | 'cardiology' | 'discharge_summary';
  title: string;
  date: string;
  hospital: string;
  doctorName: string;
  department: string;
  status: 'final' | 'preliminary';
  specimenOrModality: string;
  findings: string;
  impression: string;
  abnormalFlags: boolean;
  normalRangeDetails?: Array<{
    test: string;
    result: string;
    unit: string;
    refRange: string;
    status: 'normal' | 'high' | 'low';
  }>;
  signoffDoctor: string;
  sourceDocRef: string;
}

export interface PatientJourneyEvent {
  id: string;
  patientId: string;
  timestamp: string;
  stage: 'admission' | 'initial_assessment' | 'diagnostic_workup' | 'procedure_surgery' | 'medication_optimization' | 'clinical_review' | 'discharge_prep' | 'discharged' | 'follow_up';
  title: string;
  description: string;
  clinicalNotes: string;
  recordedByRole: string;
  recordedByName: string;
  department: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface ConsentRecord {
  id: string;
  patientId: string;
  procedureName: string;
  clinicianName: string;
  department: string;
  reason: string;
  clinicianExplanation: string;
  risks: string[];
  benefits: string[];
  alternatives: string[];
  preparation: string;
  recovery: string;
  status: 'pending' | 'consented' | 'declined' | 'clarification_requested';
  consentedAt?: string;
  signatureName?: string;
  clarificationQuestion?: string;
  aiPlainLanguageExplanation: string;
  aiKeyTakeaways: string[];
  aiFaq: Array<{ q: string; a: string }>;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  isPrimary: boolean;
  notificationPreferences: {
    sms: boolean;
    voiceCall: boolean;
    appAlert: boolean;
  };
  simulatedAlertHistory?: Array<{
    id: string;
    timestamp: string;
    type: string;
    status: 'simulated_dispatched' | 'simulated_delivered';
    message: string;
  }>;
}

export interface AccessAuditEvent {
  id: string;
  patientId: string;
  accessedByUserId: string;
  accessedByName: string;
  role: UserRole;
  department: string;
  purpose: string;
  accessedAt: string;
  encounterId: string;
  isEmergencyBreakGlass?: boolean;
  justification?: string;
}

export interface MedicalRecordChangeEvent {
  id: string;
  patientId: string;
  fieldName: string;
  previousValue: string;
  newValue: string;
  changedByUserId: string;
  changedByName: string;
  role: UserRole;
  timestamp: string;
  clinicalReason: string;
  encounterId: string;
}

export interface AppNotification {
  id: string;
  recipientRole: UserRole;
  recipientId?: string;
  title: string;
  message: string;
  type: 'medication_due' | 'low_stock' | 'care_confirmation_required' | 'dispute_alert' | 'lab_ready' | 'discharge_alert' | 'emergency_sos' | 'doctor_review';
  timestamp: string;
  isRead: boolean;
  actionPayload?: {
    taskId?: string;
    medicationId?: string;
    reportId?: string;
    patientId?: string;
  };
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorName: string;
  doctorSpecialty: string;
  hospital: string;
  date: string;
  time: string;
  type: 'post_discharge_followup' | 'routine_check' | 'wound_inspection';
  status: 'scheduled' | 'completed' | 'requested' | 'confirmed' | 'pending' | 'declined' | 'cancelled';
  notes: string;
  bookedAtDate?: string;
  declineReason?: string;
  consultationMode?: 'in_person' | 'telehealth' | 'ward_visit';
}

// --- Hospital Management & Professional Directory Types ---

export type DocumentReviewStatus =
  | 'Not Submitted'
  | 'Submitted'
  | 'Pending Review'
  | 'Verified'
  | 'Rejected — Changes Required';

export interface StaffDocument {
  id: string;
  title: string;
  documentType: 'medical_degree' | 'state_medical_license' | 'fellowship_cert' | 'hospital_privileges' | 'dea_registration' | 'nursing_diploma' | 'state_rn_license' | 'bls_acls_cert' | 'clinical_competency' | 'affiliation_contract';
  fileNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate?: string;
  status: DocumentReviewStatus;
  uploadedAt: string;
  verifiedBy?: string;
  verifiedAt?: string;
  reviewNotes?: string;
  fileSize: string;
  securityChecksum: string;
}

export interface DoctorEducation {
  degree: string;
  institution: string;
  location: string;
  graduationYear: number;
  specialization?: string;
  isIndependentlyVerified: boolean;
  verificationAgency?: string;
}

export interface DoctorEmployment {
  hospitalName: string;
  city: string;
  designation: string;
  department: string;
  period: string;
  startYear: number;
  endYear?: number | 'Present';
  highlights: string;
}

export interface DoctorMetrics {
  totalEncounters: number;
  uniquePatients: number;
  currentlyAssignedPatients: number;
  completedConsultations: number;
  followUpAppointments: number;
  pendingCareTasks: number;
  followUpCompletionRate: number; // e.g. 96.2%
  serviceQualityScore: number; // 9.4 (out of 10)
  serviceQualityScorePct: number; // 94 (out of 100)
  scoreExplanation: string;
  clinicalOutcomeRate: number; // e.g. 98.4%
  clinicalOutcomeDefinition: string;
  patientFeedbackScore: number; // e.g. 4.9 / 5
  patientFeedbackCount: number;
}

export interface DoctorProfile {
  id: string;
  staffId: string;
  name: string;
  avatarUrl?: string;
  specialty: string;
  department: string;
  designation: string;
  yearsOfExperience: number;
  currentHospital: string;
  secondaryAffiliation?: string;
  joiningDate: string;
  tenure: string;
  registrationStatus: 'Active & In Good Standing' | 'Pending CME Renewal' | 'Under Review';
  licenseNumber: string;
  npiNumber: string;
  verificationStatus: 'verified' | 'pending_review' | 'changes_required' | 'not_submitted';
  email: string;
  workPhone: string;
  consultationRoom: string;
  bio: string;
  education: DoctorEducation[];
  employmentHistory: DoctorEmployment[];
  metrics: DoctorMetrics;
  documents: StaffDocument[];
  confidentialHr?: {
    higherSecondarySchool: string;
    boardName: string;
    graduationYear: number;
    marksPercentage: string;
    hrClearanceLevel: string;
    backgroundCheckDate: string;
    complianceOfficer: string;
  };
}

export interface NurseEducation {
  qualification: string;
  institution: string;
  location: string;
  graduationYear: number;
  isVerified: boolean;
}

export interface NurseMetrics {
  assignedPatientsCount: number;
  tasksAssigned: number;
  tasksCompleted: number;
  pendingTasks: number;
  overdueTasks: number;
  patientConfirmationsCount: number;
  patientConfirmationRate: number;
  workflowPunctualityRate: number;
  clinicalShiftAdherence: number;
}

export interface NurseProfile {
  id: string;
  staffId: string;
  name: string;
  avatarUrl?: string;
  qualification: string;
  designation: string;
  department: string;
  ward: string;
  yearsOfExperience: number;
  hospitalAffiliation: string;
  joiningDate: string;
  tenure: string;
  licenseNumber: string;
  verificationStatus: 'verified' | 'pending_review' | 'changes_required' | 'not_submitted';
  email: string;
  workPhone: string;
  nursingStation: string;
  education: NurseEducation[];
  additionalCertifications: string[];
  employmentHistory: DoctorEmployment[];
  metrics: NurseMetrics;
  documents: StaffDocument[];
}

export interface DepartmentInfo {
  id: string;
  code: string;
  name: string;
  headOfDepartmentId: string;
  headOfDepartmentName: string;
  location: string;
  floor: string;
  totalBeds: number;
  occupiedBeds: number;
  doctorsCount: number;
  nursesCount: number;
  activePatientsCount: number;
  description: string;
  specialties: string[];
}

export interface HospitalAffiliationInfo {
  id: string;
  name: string;
  type: 'Main Hospital' | 'Outpatient Clinic';
  status?: 'active' | 'pending' | 'suspended';
  address: string;
  city: string;
  state: string;
  phone: string;
  establishedYear: number;
  accreditation: string;
  totalBeds?: number;
  activeStaffCount: number;
  activePatientsCount: number;
  chiefMedicalOfficer: string;
  administrativeDirector: string;
  description: string;
}

export interface OperationalStats {
  totalPatients: number;
  admittedPatients: number;
  dischargedPatients: number;
  observationPatients: number;
  outpatientPatients: number;
  totalDoctors: number;
  verifiedDoctors: number;
  totalNurses: number;
  verifiedNurses: number;
  totalDepartments: number;
  totalBeds: number;
  occupiedBeds: number;
  bedOccupancyRate: number;
  pendingCredentialsCount: number;
  pendingAdmissionsCount: number;
  // Reconciled bed & assignment exception breakdowns
  inpatientsWithAllocatedBeds?: number;
  inpatientsAwaitingBedAllocation?: number;
  bedAssignmentConflicts?: number;
  availableBeds?: number;
  reservedBeds?: number;
  cleaningBeds?: number;
  outOfServiceBeds?: number;
  missingAssignmentEncounters?: number;
}

export type BedStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'out_of_service';

export interface HospitalBed {
  id: string; // e.g. 'BED-ICU-01'
  wardId: string; // e.g. 'ward_icu'
  wardName: string; // e.g. 'Intensive Care Unit (ICU)'
  roomNumber: string; // e.g. 'ICU-Pod-01'
  bedNumber: string; // e.g. 'Bed 1'
  status: BedStatus;
  ratePerDay: number;
  patientId?: string;
  patientName?: string;
  mrn?: string;
  encounterId?: string;
  admissionDate?: string;
  doctorName?: string;
  nurseName?: string;
  diagnosis?: string;
  reservationNotes?: string;
  turnoverNotes?: string;
  maintenanceReason?: string;
  lastSanitizedAt?: string;
}

// --- Hospital Finance, Invoices, Receipts & Insurance Types ---

export type PaymentMethod =
  | 'UPI'
  | 'Credit Card'
  | 'Debit Card'
  | 'Cash'
  | 'Cheque'
  | 'Bank Transfer'
  | 'IMPS'
  | 'Online Payment Gateway'
  | 'Insurance Settlement'
  | 'Advance Deposit'
  | 'Other';

export type ChequeStatus =
  | 'Issued/Recorded'
  | 'Deposited'
  | 'Pending Clearance'
  | 'Cleared'
  | 'Bounced'
  | 'Cancelled';

export interface ChequeDetails {
  chequeNumber: string;
  issuingBank: string;
  chequeDate: string;
  depositedDate?: string;
  clearanceDate?: string;
  status: ChequeStatus;
  bounceReason?: string;
}

export type PaymentStatus =
  | 'Initiated'
  | 'Completed'
  | 'Pending'
  | 'Failed'
  | 'Reversed'
  | 'Partially Refunded'
  | 'Refunded';

export type InvoicePaymentStatus =
  | 'Paid'
  | 'Partially Paid'
  | 'Pending'
  | 'Overdue'
  | 'Refunded'
  | 'Insurance Pending';

export type ReceiptReviewStatus =
  | 'Pending Review'
  | 'Accepted'
  | 'Rejected';

export interface ReceiptReviewHistoryItem {
  id: string;
  previousStatus: ReceiptReviewStatus;
  newStatus: ReceiptReviewStatus;
  reviewer: string;
  timestamp: string;
  notes?: string;
}

export interface HospitalReceipt {
  id: string;
  receiptNumber: string; // e.g. RCP-2026-08421
  invoiceId: string;
  invoiceNumber: string;
  transactionId: string;
  patientId: string;
  patientName: string;
  encounterId: string;
  date: string; // ISO string or YYYY-MM-DD
  amount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  reviewStatus: ReceiptReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  reviewHistory: ReceiptReviewHistoryItem[];
  payerName?: string;
  paymentReference?: string;
  notes?: string;
  chequeDetails?: ChequeDetails;
}

export interface InvoiceBillItem {
  id: string;
  category: 'Room / Bed' | 'Consultation' | 'Laboratory' | 'Imaging & Diagnostics' | 'Surgical & Procedures' | 'Pharmacy & Supplies' | 'Nursing & Care Services' | 'Other Hospital Services';
  description: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  date: string;
}

export interface PatientInvoice {
  id: string;
  invoiceNumber: string; // e.g. INV-2026-08421
  patientId: string;
  patientName: string;
  mrn: string;
  encounterId: string;
  department: string;
  admissionDate: string;
  dischargeDate?: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceBillItem[];
  grossAmount: number;
  discountAmount: number;
  discountReason?: string;
  netAmount: number; // grossAmount - discountAmount
  insuranceResponsibility: number;
  patientResponsibility: number;
  amountPaidByPatient: number;
  amountPaidByInsurance: number;
  advanceDepositApplied?: number;
  refundedAmount: number;
  outstandingBalance: number;
  status: InvoicePaymentStatus;
  lastPaymentDate?: string;
  receiptIds: string[];
  claimId?: string;
}

export type TransactionType =
  | 'Patient Payment'
  | 'Insurance Settlement'
  | 'Hospital Expense'
  | 'Refund'
  | 'Advance Deposit'
  | 'Supplier Payment'
  | 'Adjustment';

export interface FinancialTransaction {
  id: string; // e.g. txn_1001
  transactionType: TransactionType;
  amount: number;
  date: string; // ISO date-time
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  patientId?: string;
  patientName?: string;
  invoiceId?: string;
  invoiceNumber?: string;
  encounterId?: string;
  receiptNumber?: string;
  paymentReference: string; // masked reference e.g. UPI: ref_982***
  payerOrPayee: string;
  recordedBy: string;
  notes?: string;
  chequeDetails?: ChequeDetails;
}

export interface PatientAdvanceDeposit {
  id: string;
  patientId: string;
  patientName: string;
  encounterId: string;
  date: string;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionId: string;
  receiptNumber: string;
  status: 'Active' | 'Applied' | 'Partially Applied' | 'Refunded';
  amountApplied: number;
  remainingAmount: number;
  invoiceIdAppliedTo?: string;
  notes?: string;
}

export interface PatientRefundRecord {
  id: string;
  originalPaymentId: string;
  originalReceiptNumber: string;
  patientId: string;
  patientName: string;
  invoiceId: string;
  invoiceNumber: string;
  refundAmount: number;
  reason: string;
  refundMethod: PaymentMethod;
  status: 'Requested' | 'Approved' | 'Processing' | 'Completed' | 'Rejected';
  requestedDate: string;
  completedDate?: string;
  reviewedBy?: string;
  reviewerNotes?: string;
}

export interface SupplierPayable {
  id: string;
  supplierName: string;
  supplierInvoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  amountDue: number;
  amountPaid: number;
  outstandingPayable: number;
  status: 'Paid' | 'Partially Paid' | 'Pending' | 'Overdue';
  category: ExpenseCategory;
  notes?: string;
}

export type ExpenseCategory =
  | 'Medical Supplies'
  | 'Laboratory Services'
  | 'Payroll & Clinical Staff'
  | 'Equipment & Maintenance'
  | 'Utilities & Facilities'
  | 'Pharmacy Stock'
  | 'Administration & Compliance'
  | 'Other Operating Expenses';

export interface ExpenseAuditHistory {
  id: string;
  modifiedAt: string;
  modifiedBy: string;
  previousAmount: number;
  newAmount: number;
  previousCategory: ExpenseCategory;
  newCategory: ExpenseCategory;
  reason: string;
}

export interface HospitalExpense {
  id: string; // e.g. exp_201
  expenseDate: string; // YYYY-MM-DD
  category: ExpenseCategory;
  description: string;
  supplierOrPayee: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: 'Completed' | 'Pending';
  invoiceReference: string;
  paymentDate?: string;
  department?: string;
  transactionId?: string;
  recordedBy: string;
  notes?: string;
  auditHistory?: ExpenseAuditHistory[];
}

export type InsuranceClaimStatus =
  | 'Not Started'
  | 'Documentation Required'
  | 'Ready to Submit'
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Partially Approved'
  | 'Rejected'
  | 'Payment Pending'
  | 'Settled';

export interface InsuranceDocumentChecklist {
  policyCopyVerified: boolean;
  hospitalBillsAttached: boolean;
  dischargeSummaryAttached: boolean;
  itemizedPharmacyBreakdown: boolean;
  preAuthApprovalLetter: boolean;
}

export interface InsuranceClaimAuditHistory {
  id: string;
  previousStatus: InsuranceClaimStatus;
  newStatus: InsuranceClaimStatus;
  updatedBy: string;
  timestamp: string;
  reason?: string;
}

export interface InsuranceClaim {
  id: string; // e.g. clm_301
  claimNumber: string; // e.g. CLM-2026-9041
  insurerName: string; // e.g. Star Health & Allied Insurance
  policyNumberMasked: string; // e.g. POL-***-8492
  patientId: string;
  patientName: string;
  mrn: string;
  encounterId: string;
  invoiceId: string;
  invoiceNumber: string;
  totalBillAmount: number;
  claimAmount: number;
  coverageAmount: number;
  approvedAmount: number;
  amountReceived: number; // actual money received into hospital accounts
  patientResponsibility: number;
  submissionDate: string;
  lastUpdatedDate: string;
  status: InsuranceClaimStatus;
  documentChecklist: InsuranceDocumentChecklist;
  reviewNotes?: string;
  auditHistory: InsuranceClaimAuditHistory[];
}

export interface FinancialOverviewStats {
  period: 'today' | 'week' | 'month' | 'last_month' | 'all_time' | 'custom';
  grossPaymentsReceived: number;
  netPatientCollections: number;
  refundsIssued: number;
  hospitalExpenses: number;
  insuranceReimbursementsReceived: number;
  netCashFlow: number;
  totalPatientBillings: number;
  paymentsReceivedToday: number;
  paymentsReceivedThisWeek: number;
  paymentsReceivedThisMonth: number;
  totalPaymentsReceivedOverall: number;
  hospitalExpensesToday: number;
  hospitalExpensesThisWeek: number;
  hospitalExpensesThisMonth: number;
  totalExpensesPaidOverall: number;
  totalOutstandingPatientBalances: number;
  outstandingInsuranceReceivables: number;
  insuranceMoneyActuallyReceived: number;
  pendingRefundsCount: number;
  pendingRefundsAmount: number;
  dischargedPatientsWithUnsettledBillsCount: number;
  dischargedPatientsWithUnsettledBillsAmount: number;
  insuranceClaimsPendingReviewCount: number;
  insuranceClaimsPendingReviewAmount: number;
  methodDistribution: Record<PaymentMethod, { amount: number; count: number }>;
  expenseCategoryBreakdown: Record<string, number>;
  insuranceStatusOverview: Record<InsuranceClaimStatus, { count: number; amount: number }>;
  transactionsCount: number;
  expensesCount: number;
}

export interface ClinicalVitalRecord {
  id: string;
  patientId: string;
  timestamp: string; // ISO string
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  dayLabel: string; // e.g. "Admission Day", "Post-Op Day 1", etc.
  systolicBP: number; // mmHg
  diastolicBP: number; // mmHg
  heartRate: number; // bpm
  temperature: number; // Celsius
  oxygenSaturation: number; // %
  painLevel: number; // 0-10
  mobilityStatus: 'independent' | 'assisted' | 'bed_rest';
  mobilityDescription: string;
  recordedBy: {
    name: string;
    role: string;
  };
  clinicalNotes: string;
  woundHealingStatus?: 'healing_well' | 'clean_dry' | 'mild_redness' | 'requires_attention';
  woundNotes?: string;
  isConcerning?: boolean;
  concerningReason?: string;
}

export interface PatientWellbeingCheckIn {
  id: string;
  patientId: string;
  timestamp: string;
  date: string;
  time: string;
  mood: 'peaceful' | 'calm' | 'managing' | 'fatigued' | 'sore' | 'anxious';
  painLevel: number; // 0-10
  energyLevel: number; // 1-5
  mobilityStatus: 'resting' | 'moving_around_home' | 'walking_short_distance' | 'active';
  notes?: string;
}

export interface PatientMessage {
  id: string;
  patientId: string;
  senderRole: 'patient' | 'doctor';
  senderName: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  relatedCategory?: 'medication' | 'symptoms' | 'appointment' | 'general' | 'lab_results';
  isPrescriptionCard?: boolean;
  prescriptionId?: string;
  prescriptionItems?: Array<{
    name: string;
    dosage: string;
    frequencyDescription: string;
    durationDays: number;
    instructions: string;
    foodInteraction?: string;
  }>;
  isAddedToMedicines?: boolean;
}

