import {
  UserProfile,
  UserAccount,
  AuthSession,
  AccountVerificationStatus,
  Patient,
  PrescriptionMedication,
  CareTask,
  MedicalReport,
  PatientJourneyEvent,
  ConsentRecord,
  AccessAuditEvent,
  MedicalRecordChangeEvent,
  AppNotification,
  Appointment,
  MARItem,
  StockCalculationResult,
  UserRole,
  DoctorProfile,
  NurseProfile,
  DepartmentInfo,
  HospitalAffiliationInfo,
  DocumentReviewStatus,
  StaffDocument,
  PaymentMethod,
  PaymentStatus,
  InvoicePaymentStatus,
  ReceiptReviewStatus,
  HospitalReceipt,
  InvoiceBillItem,
  PatientInvoice,
  FinancialTransaction,
  HospitalExpense,
  InsuranceClaim,
  InsuranceClaimStatus,
  ExpenseCategory,
  PatientAdvanceDeposit,
  PatientRefundRecord,
  SupplierPayable,
  FinancialOverviewStats,
  HospitalBed,
  BedStatus,
  ClinicalVitalRecord,
  PatientWellbeingCheckIn,
  PatientMessage,
  OperationalStats
} from '../types';
import { getCareEventLabel, getShortEventLabel } from '../utils/careFormatters';
import {
  DEMO_USERS,
  DEMO_ACCOUNTS,
  DEMO_PATIENTS,
  DEMO_MEDICATIONS,
  DEMO_CARE_TASKS,
  DEMO_REPORTS,
  DEMO_JOURNEY_EVENTS,
  DEMO_CONSENTS,
  DEMO_ACCESS_AUDITS,
  DEMO_RECORD_CHANGES,
  DEMO_NOTIFICATIONS,
  DEMO_APPOINTMENTS,
  DEMO_MAR_ITEMS,
  DEMO_DOCTORS,
  DEMO_NURSES,
  DEMO_DEPARTMENTS,
  DEMO_AFFILIATIONS,
  DEMO_PATIENT_INVOICES,
  DEMO_RECEIPTS,
  DEMO_TRANSACTIONS,
  DEMO_EXPENSES,
  DEMO_INSURANCE_CLAIMS,
  DEMO_ADVANCE_DEPOSITS,
  DEMO_REFUNDS,
  DEMO_SUPPLIER_PAYABLES,
  DEMO_CLINICAL_VITALS,
  DEMO_WELLBEING_CHECKINS
} from '../data/mockData';

// Stock calculation algorithm
export function calculateMedicationStock(med: PrescriptionMedication): StockCalculationResult {
  const dailyConsumption = Math.max(1, med.timesPerDay * med.doseQuantity);
  
  let currentStock: number;
  let confidence: 'verified_by_patient' | 'system_calculated' | 'unverified' = 'system_calculated';

  if (typeof med.physicalStockOverride === 'number') {
    currentStock = Math.max(0, med.physicalStockOverride);
    confidence = 'verified_by_patient';
  } else if (typeof med.startingQuantity === 'number' && med.startingQuantity >= 0) {
    const consumed = med.recordedDosesTaken * med.doseQuantity;
    currentStock = Math.max(0, med.startingQuantity - consumed);
    confidence = 'system_calculated';
  } else {
    currentStock = 0;
    confidence = 'unverified';
    return {
      currentStock: 0,
      dailyConsumption,
      daysRemaining: 0,
      estimatedRunOutDate: 'Update stock to calculate',
      isLowStock: true,
      statusLabel: 'Stock Uncertain',
      confidence: 'unverified'
    };
  }

  const daysRemaining = Number((currentStock / dailyConsumption).toFixed(1));
  const isLowStock = daysRemaining <= med.lowStockThresholdDays;

  // Calculate projected run out date
  const now = new Date();
  const runOutDate = new Date(now.getTime() + daysRemaining * 24 * 60 * 60 * 1000);
  const estimatedRunOutDate = currentStock === 0 ? 'Depleted' : runOutDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Non-clinical inventory labels: Replace CRITICAL with Refill Soon
  let statusLabel: 'Adequate Stock' | 'Low Stock' | 'Refill Soon' | 'Depleted' | 'Stock Uncertain' = 'Adequate Stock';
  if (currentStock === 0) {
    statusLabel = 'Depleted';
  } else if (daysRemaining <= 1.5) {
    statusLabel = 'Refill Soon';
  } else if (isLowStock) {
    statusLabel = 'Low Stock';
  }

  return {
    currentStock,
    dailyConsumption,
    daysRemaining,
    estimatedRunOutDate,
    isLowStock,
    statusLabel,
    confidence
  };
}

class HealthDataStore {
  private accounts: UserAccount[] = [...DEMO_ACCOUNTS];
  private users: UserProfile[] = [...DEMO_ACCOUNTS];
  private currentUser: UserProfile = DEMO_ACCOUNTS[0]; // Active fallback
  private activeSession: AuthSession | null = null;
  private pendingResetCodes: Record<string, string> = {
    'patient@aegishealth.demo': '482910',
    'doctor@aegishealth.demo': '619482',
    'nurse@aegishealth.demo': '302914',
    'admin@aegishealth.demo': '750183',
    'pending.doctor@aegishealth.demo': '883921'
  };

  private patients: Patient[] = [...DEMO_PATIENTS];
  private doctors: DoctorProfile[] = [...DEMO_DOCTORS];
  private nurses: NurseProfile[] = [...DEMO_NURSES];
  private departments: DepartmentInfo[] = [...DEMO_DEPARTMENTS];
  private affiliations: HospitalAffiliationInfo[] = [...DEMO_AFFILIATIONS];
  private selectedPatientId: string = 'pat_david_vance';
  private medications: PrescriptionMedication[] = [...DEMO_MEDICATIONS];
  private careTasks: CareTask[] = [...DEMO_CARE_TASKS];
  private reports: MedicalReport[] = [...DEMO_REPORTS];
  private journeyEvents: PatientJourneyEvent[] = [...DEMO_JOURNEY_EVENTS];
  private consents: ConsentRecord[] = [...DEMO_CONSENTS];
  private accessAudits: AccessAuditEvent[] = [...DEMO_ACCESS_AUDITS];
  private recordChanges: MedicalRecordChangeEvent[] = [...DEMO_RECORD_CHANGES];
  private notifications: AppNotification[] = [...DEMO_NOTIFICATIONS];
  private appointments: Appointment[] = [...DEMO_APPOINTMENTS];
  private marItems: MARItem[] = [...DEMO_MAR_ITEMS];
  private clinicalVitals: ClinicalVitalRecord[] = [...DEMO_CLINICAL_VITALS];
  private wellbeingCheckIns: PatientWellbeingCheckIn[] = [...DEMO_WELLBEING_CHECKINS];
  private messages: PatientMessage[] = [
    {
      id: 'msg_vance_1',
      patientId: 'pat_david_vance',
      senderRole: 'patient',
      senderName: 'David Vance',
      text: 'Good afternoon Dr. Chen, I checked my morning fasting blood glucose and it was 138 mg/dL. My blood pressure reading was 128/82. Should I keep the Metformin dosage at 500mg or increase?',
      timestamp: 'Yesterday 16:30',
      isRead: true,
      relatedCategory: 'medication'
    },
    {
      id: 'msg_vance_2',
      patientId: 'pat_david_vance',
      senderRole: 'patient',
      senderName: 'David Vance',
      text: 'Also following up on my lab request for the HbA1c panel. Has the lab result come through from the central clinic?',
      timestamp: 'Today 08:15',
      isRead: false,
      relatedCategory: 'lab_results'
    },
    {
      id: 'msg_garza_1',
      patientId: 'pat_elena_garza',
      senderRole: 'patient',
      senderName: 'Elena Garza',
      text: 'Dr. Chen, the surgical incision site is looking very clean today. The nurse gave me the morning pain medication, but I wanted to ask if I can start light range-of-motion exercises with physical therapy this afternoon?',
      timestamp: 'Today 07:45',
      isRead: false,
      relatedCategory: 'general'
    },
    {
      id: 'msg_chen_1',
      patientId: 'pat_robert_chen',
      senderRole: 'patient',
      senderName: 'Robert Chen',
      text: 'Hello Dr. Chen, my cough has noticeably decreased after starting the Albuterol inhaler. Chest tightness is much better today.',
      timestamp: 'Yesterday 14:10',
      isRead: true,
      relatedCategory: 'symptoms'
    },
    {
      id: 'msg_chen_2',
      patientId: 'pat_robert_chen',
      senderRole: 'doctor',
      senderName: 'Dr. Alistair Chen, MD',
      text: 'Glad to hear Robert! Continue using the inhaler every 6 hours as prescribed. Let me know if you experience any shortness of breath.',
      timestamp: 'Yesterday 15:00',
      isRead: true,
      relatedCategory: 'symptoms'
    },
    {
      id: 'msg_chen_3',
      patientId: 'pat_robert_chen',
      senderRole: 'patient',
      senderName: 'Robert Chen',
      text: 'Thank you Doctor. I will continue the full course. Peak flow reading this morning was 410 L/min.',
      timestamp: 'Today 09:10',
      isRead: false,
      relatedCategory: 'symptoms'
    },
    {
      id: 'msg_maddox_1',
      patientId: 'pat_rachel_maddox',
      senderRole: 'patient',
      senderName: 'Rachel Maddox',
      text: 'Dr. Chen, my weight has been steady at 64.2 kg over the last 3 days. No swelling in my ankles.',
      timestamp: '2 days ago',
      isRead: true,
      relatedCategory: 'general'
    },
    {
      id: 'msg_maddox_2',
      patientId: 'pat_rachel_maddox',
      senderRole: 'doctor',
      senderName: 'Dr. Alistair Chen, MD',
      text: 'Excellent news Rachel. Your fluid balance management is right on target. Keep monitoring daily weight.',
      timestamp: '2 days ago',
      isRead: true,
      relatedCategory: 'general'
    },
    {
      id: 'msg_maddox_3',
      patientId: 'pat_rachel_maddox',
      senderRole: 'patient',
      senderName: 'Rachel Maddox',
      text: 'Doctor, should I take my Lisinopril morning dose before or after breakfast?',
      timestamp: 'Yesterday 19:20',
      isRead: false,
      relatedCategory: 'medication'
    },
    {
      id: 'msg_kravitz_1',
      patientId: 'pat_zoe_kravitz',
      senderRole: 'patient',
      senderName: 'Zoe Kravitz',
      text: 'Good morning Dr. Chen. Pain at the laparoscopic incision is down to 2/10. Is it okay for me to return to light office work tomorrow?',
      timestamp: 'Today 08:50',
      isRead: false,
      relatedCategory: 'general'
    }
  ];

  // Financial & Payments canonical data
  private invoices: PatientInvoice[] = [...DEMO_PATIENT_INVOICES];
  private receipts: HospitalReceipt[] = [...DEMO_RECEIPTS];
  private transactions: FinancialTransaction[] = [...DEMO_TRANSACTIONS];
  private expenses: HospitalExpense[] = [...DEMO_EXPENSES];
  private insuranceClaims: InsuranceClaim[] = [...DEMO_INSURANCE_CLAIMS];
  private advanceDeposits: PatientAdvanceDeposit[] = [...DEMO_ADVANCE_DEPOSITS];
  private refundRecords: PatientRefundRecord[] = [...DEMO_REFUNDS];
  private supplierPayables: SupplierPayable[] = [...DEMO_SUPPLIER_PAYABLES];
  private beds: HospitalBed[] = [];

  // Authoritative primary hospital identity (single source of truth)
  private hospitalName: string = 'St. Jude Metropolitan Medical Center';

  // Billing calculation configuration
  private billingPolicy: 'calendar_day' | 'night' | '24_hour' = 'calendar_day';

  // Simulated time for testing dose reminders
  private simulatedTime: string = '09:30'; // 24-hr format
  private simulatedDate: string = '2026-10-10';

  // State listeners for reactivity
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.restoreSession();
    this.restorePatientsState();
    this.restoreMedicationsState();
    this.restoreFinanceState();
    this.restoreWellbeingState();
    this.restoreVitalsState();
    this.restoreMessagesState();
    this.initBeds();
  }

  private restoreMedicationsState() {
    try {
      const saved = localStorage.getItem('aegishealth_demo_medications');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.medications = parsed;
        }
      }
    } catch {
      // storage fallback
    }
  }

  private persistMedicationsState() {
    try {
      localStorage.setItem('aegishealth_demo_medications', JSON.stringify(this.medications));
    } catch {
      // storage fallback
    }
  }

  private restorePatientsState() {

    try {
      const saved = localStorage.getItem('aegishealth_demo_patients');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.patients = parsed;
        }
      }
    } catch {
      // storage fallback
    }
  }

  private persistPatientsState() {
    try {
      localStorage.setItem('aegishealth_demo_patients', JSON.stringify(this.patients));
    } catch {
      // storage fallback
    }
  }

  private restoreMessagesState() {
    try {
      const saved = localStorage.getItem('aegishealth_patient_messages');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.messages = parsed;
        }
      }
    } catch {
      // storage fallback
    }
  }

  private persistMessagesState() {
    try {
      localStorage.setItem('aegishealth_patient_messages', JSON.stringify(this.messages));
    } catch {
      // storage fallback
    }
  }



  private restoreWellbeingState() {
    try {
      const saved = localStorage.getItem('aegishealth_wellbeing_checkins');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.wellbeingCheckIns = parsed;
        }
      }
    } catch {
      // storage quota fallback
    }
  }

  private restoreVitalsState() {
    try {
      const saved = localStorage.getItem('aegishealth_clinical_vitals');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.clinicalVitals = parsed;
        }
      }
    } catch {
      // storage quota fallback
    }
  }

  private persistVitalsState() {
    try {
      localStorage.setItem('aegishealth_clinical_vitals', JSON.stringify(this.clinicalVitals));
    } catch {
      // storage quota fallback
    }
  }

  private restoreFinanceState() {
    try {
      const saved = localStorage.getItem('aegishealth_demo_finance');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.receipts)) this.receipts = parsed.receipts;
        if (Array.isArray(parsed.expenses)) this.expenses = parsed.expenses;
        if (Array.isArray(parsed.insuranceClaims)) this.insuranceClaims = parsed.insuranceClaims;
        if (Array.isArray(parsed.invoices)) this.invoices = parsed.invoices;
        if (Array.isArray(parsed.transactions)) this.transactions = parsed.transactions;
        if (Array.isArray(parsed.advanceDeposits)) this.advanceDeposits = parsed.advanceDeposits;
        if (Array.isArray(parsed.refundRecords)) this.refundRecords = parsed.refundRecords;
        if (Array.isArray(parsed.supplierPayables)) this.supplierPayables = parsed.supplierPayables;
      }
    } catch {
      // storage quota fallback
    }
  }

  private persistFinanceState() {
    try {
      const payload = {
        receipts: this.receipts,
        expenses: this.expenses,
        insuranceClaims: this.insuranceClaims,
        invoices: this.invoices,
        transactions: this.transactions,
        advanceDeposits: this.advanceDeposits,
        refundRecords: this.refundRecords,
        supplierPayables: this.supplierPayables
      };
      localStorage.setItem('aegishealth_demo_finance', JSON.stringify(payload));
    } catch {
      // storage quota fallback
    }
  }

  private restoreSession() {
    try {
      const saved = localStorage.getItem('aegishealth_demo_session');
      if (saved) {
        const parsed = JSON.parse(saved) as AuthSession;
        const matched = this.accounts.find((a) => a.id === parsed.user?.id);
        if (matched) {
          this.activeSession = {
            ...parsed,
            user: matched
          };
          this.currentUser = matched;
          return;
        }
      }
    } catch {
      // Fallback on storage errors
    }
    // Default to unauthenticated session on clean launch
    this.activeSession = null;
    this.currentUser = this.accounts[0];
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  // --- Authentication & Session Methods ---
  isAuthenticated(): boolean {
    return this.activeSession !== null;
  }

  getCurrentSession(): AuthSession | null {
    return this.activeSession;
  }

  getCurrentUser(): UserAccount {
    if (this.activeSession?.user) {
      return this.activeSession.user;
    }
    return this.accounts[0];
  }

  getAccounts(): UserAccount[] {
    return this.accounts;
  }

  loginWithCredentials(
    identifier: string,
    password: string,
    rememberMe = true
  ): { success: boolean; error?: string; session?: AuthSession } {
    const query = identifier.trim().toLowerCase();
    if (!query) {
      return { success: false, error: 'Please enter your username, email, or MRN.' };
    }
    if (!password) {
      return { success: false, error: 'Please enter your password.' };
    }

    const account = this.accounts.find(
      (a) =>
        a.email.toLowerCase() === query ||
        a.name.toLowerCase() === query ||
        (a.mrn && a.mrn.toLowerCase() === query)
    );

    if (!account) {
      return {
        success: false,
        error: 'Invalid credentials. No registered account matches the provided identifier.'
      };
    }

    if (account.password !== password) {
      return {
        success: false,
        error: 'Invalid password. Please check your credentials or request a password reset.'
      };
    }

    if (account.verificationStatus === 'suspended') {
      return {
        success: false,
        error: 'Access suspended. Please contact the Medical Staff Credentialing Office.'
      };
    }

    const session: AuthSession = {
      user: account,
      token: `aegis_jwt_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`,
      loginTimestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      authMethod: 'password',
      rememberMe
    };

    this.activeSession = session;
    this.currentUser = account;

    if (rememberMe) {
      try {
        localStorage.setItem('aegishealth_demo_session', JSON.stringify(session));
      } catch {
        // storage quota fallback
      }
    }

    // Clinical audit logging
    this.logAccessAudit(
      this.selectedPatientId,
      account.name,
      account.id,
      account.role,
      account.department || 'Clinical Service',
      `Secure authentication session initiated via password (${account.role})`
    );

    this.notify();
    return { success: true, session };
  }

  loginWithBiometrics(preferredAccountId?: string): {
    success: boolean;
    error?: string;
    session?: AuthSession;
    account?: UserAccount;
  } {
    let account: UserAccount | undefined;
    if (preferredAccountId) {
      account = this.accounts.find((a) => a.id === preferredAccountId);
    } else {
      // Find default biometric enrolled account (e.g. David Vance)
      account = this.accounts.find((a) => a.hasBiometricsEnrolled) || this.accounts[0];
    }

    if (!account) {
      return {
        success: false,
        error: 'No biometric credentials registered on this terminal.'
      };
    }

    const session: AuthSession = {
      user: account,
      token: `aegis_bio_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`,
      loginTimestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      authMethod: 'biometric',
      rememberMe: true
    };

    this.activeSession = session;
    this.currentUser = account;

    try {
      localStorage.setItem('aegishealth_demo_session', JSON.stringify(session));
    } catch {
      // storage fallback
    }

    this.logAccessAudit(
      this.selectedPatientId,
      account.name,
      account.id,
      account.role,
      account.department || 'Clinical Service',
      `Simulated biometric identity verified (${account.name} · ${account.role})`
    );

    this.notify();
    return { success: true, session, account };
  }

  loginAsDemoAccount(accountId: string): { success: boolean; error?: string; session?: AuthSession } {
    const account = this.accounts.find((a) => a.id === accountId);
    if (!account) {
      return { success: false, error: 'Demo account not found.' };
    }

    return this.loginWithCredentials(account.email, account.password, true);
  }

  logout(): void {
    const previous = this.activeSession?.user;
    if (previous) {
      this.logAccessAudit(
        this.selectedPatientId,
        previous.name,
        previous.id,
        previous.role,
        previous.department || 'Clinical Service',
        'Secure session ended / logged out'
      );
    }
    this.activeSession = null;
    this.currentUser = this.accounts[0];
    try {
      localStorage.removeItem('aegishealth_demo_session');
    } catch {
      // storage fallback
    }
    this.notify();
  }

  registerAccount(params: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    department?: string;
    licenseNumber?: string;
    phone?: string;
    dob?: string;
    hospitalName?: string;
    mrn?: string;
    title?: string;
  }): { success: boolean; error?: string; account?: UserAccount } {
    const cleanEmail = params.email.trim().toLowerCase();
    if (!cleanEmail || !params.name.trim() || !params.password) {
      return { success: false, error: 'Please provide full name, email, and password.' };
    }

    const existing = this.accounts.find((a) => a.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { success: false, error: 'An account with this email address is already registered.' };
    }

    // Role verification policy: Clinical staff (doctor/nurse) require hospital credentialing
    const verificationStatus: AccountVerificationStatus =
      params.role === 'patient' ? 'verified' : 'pending_verification';

    const newAccount: UserAccount = {
      id: `usr_${params.role}_${Date.now()}`,
      name: params.name.trim(),
      email: cleanEmail,
      password: params.password,
      role: params.role,
      department: params.department || (params.role === 'patient' ? 'Outpatient' : 'General Care'),
      licenseNumber: params.licenseNumber,
      phone: params.phone || '+1 (555) 234-5678',
      hospitalName: params.hospitalName || 'St. Jude Metropolitan Medical Center',
      verificationStatus,
      registeredDate: new Date().toISOString().split('T')[0],
      hasBiometricsEnrolled: false,
      title:
        params.title ||
        (params.role === 'doctor'
          ? 'Clinical Physician'
          : params.role === 'nurse'
          ? 'Registered Nurse'
          : params.role === 'management'
          ? 'Operations Manager'
          : 'Registered Patient'),
      mrn: params.mrn || (params.role === 'patient' ? `#PT-${Math.floor(10000 + Math.random() * 90000)}` : undefined)
    };

    this.accounts.push(newAccount);
    this.users.push(newAccount);

    // If new patient, create demo patient profile record
    if (params.role === 'patient') {
      const newPatient: Patient = {
        id: `pat_${newAccount.id}`,
        mrn: newAccount.mrn || '#PT-NEW',
        name: newAccount.name,
        age: 45,
        gender: 'Other',
        dob: params.dob || '1981-05-19',
        bloodType: 'A Positive',
        allergies: ['No known drug allergies (NKDA)'],
        primaryDoctorId: 'usr_doc_chen',
        primaryDoctorName: 'Dr. Alistair Chen, MD',
        assignedNurseId: 'usr_nur_rostova',
        assignedNurseName: 'Elena Rostova, RN',
        hospital: newAccount.hospitalName,
        roomNumber: 'Ambulatory',
        bedNumber: 'Outpatient',
        admissionStatus: 'outpatient',
        admissionDate: new Date().toISOString().split('T')[0],
        diagnosis: 'Preventive Care & Ambulatory Health Management',
        emergencyContacts: [
          {
            id: `ec_${Date.now()}`,
            name: 'Primary Emergency Contact',
            relationship: 'Family Member',
            phone: params.phone || '+1 (555) 000-0000',
            email: 'contact@demo-family.org',
            isPrimary: true,
            notificationPreferences: {
              sms: true,
              voiceCall: true,
              appAlert: true
            }
          }
        ],
        currentEncounterId: `enc_${Date.now()}`
      };
      this.patients.push(newPatient);
      this.selectedPatientId = newPatient.id;
    }

    this.notify();
    return { success: true, account: newAccount };
  }

  verifyAccount(accountId: string) {
    const acc = this.accounts.find((a) => a.id === accountId);
    if (acc) {
      acc.verificationStatus = 'verified';
      acc.licenseVerificationDate = new Date().toISOString().split('T')[0];
      if (this.activeSession && this.activeSession.user.id === accountId) {
        this.activeSession.user.verificationStatus = 'verified';
        this.activeSession.user.licenseVerificationDate = acc.licenseVerificationDate;
        try {
          localStorage.setItem('aegishealth_demo_session', JSON.stringify(this.activeSession));
        } catch {
          // storage fallback
        }
      }
      this.notify();
    }
  }

  requestPasswordReset(email: string): { success: boolean; error?: string; verificationCode?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const acc = this.accounts.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!acc) {
      return { success: false, error: 'No account found matching this email address.' };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this.pendingResetCodes[cleanEmail] = code;
    return { success: true, verificationCode: code };
  }

  resetPassword(email: string, code: string, newPassword: string): { success: boolean; error?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const acc = this.accounts.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!acc) {
      return { success: false, error: 'Account not found.' };
    }

    const storedCode = this.pendingResetCodes[cleanEmail];
    if (!storedCode || storedCode !== code.trim()) {
      return { success: false, error: 'Invalid or expired 6-digit security verification code.' };
    }

    acc.password = newPassword;
    delete this.pendingResetCodes[cleanEmail];
    this.notify();
    return { success: true };
  }

  getUsers(): UserProfile[] {
    return this.users;
  }

  setCurrentRole(role: UserRole) {
    // Retained for backward compatibility: finds account matching role
    const account = this.accounts.find((u) => u.role === role) || this.accounts[0];
    this.currentUser = account;
    if (this.activeSession) {
      this.activeSession.user = account;
    }
    this.notify();
  }

  setSelectedPatientId(id: string) {
    this.selectedPatientId = id;
    this.notify();
  }

  getSelectedPatient(): Patient {
    return this.patients.find((p) => p.id === this.selectedPatientId) || this.patients[0];
  }

  getPatients(doctorId?: string): Patient[] {
    if (doctorId) {
      return this.patients.filter((p) => p.primaryDoctorId === doctorId);
    }
    return this.patients;
  }

  getPatientsForDoctor(doctorId: string): Patient[] {
    return this.patients.filter((p) => p.primaryDoctorId === doctorId);
  }

  getPatientsForNurse(nurseId: string): Patient[] {
    return this.patients.filter((p) => p.assignedNurseId === nurseId);
  }

  getDoctors(): DoctorProfile[] {
    return this.doctors;
  }

  getDoctorById(id: string): DoctorProfile | undefined {
    return this.doctors.find((d) => d.id === id);
  }

  getNurses(): NurseProfile[] {
    return this.nurses;
  }

  getNurseById(id: string): NurseProfile | undefined {
    return this.nurses.find((n) => n.id === id);
  }

  getDepartments(): DepartmentInfo[] {
    return this.departments;
  }

  getDepartmentById(id: string): DepartmentInfo | undefined {
    return this.departments.find((d) => d.id === id);
  }

  getAffiliations(): HospitalAffiliationInfo[] {
    return this.affiliations;
  }

  // --- Bed Management & Real-Time Capacity ---
  static readonly HOSPITAL_WARDS = [
    { id: 'ward_4b', name: 'Post-Surgical Inpatient Ward 4B', prefix: 'Ward 4B', type: 'Inpatient', totalBeds: 24, rate: 4500 },
    { id: 'ward_5d', name: 'Pulmonary & Internal Medicine Ward 5D', prefix: 'Ward 5D', type: 'Inpatient', totalBeds: 20, rate: 4500 },
    { id: 'ward_icu', name: 'Surgical & Medical Intensive Care Unit (ICU)', prefix: 'ICU', type: 'Critical Care', totalBeds: 12, rate: 12000 },
    { id: 'ward_ccu', name: 'Cardiac Care & Telemetry Unit (CCU)', prefix: 'Cardiac CCU', type: 'Critical Care', totalBeds: 10, rate: 8500 },
    { id: 'ward_ped', name: 'Pediatric & Neonatal Inpatient Ward', prefix: 'Pediatric', type: 'Pediatric', totalBeds: 16, rate: 4000 },
    { id: 'ward_suite', name: 'Executive Deluxe Inpatient Suites', prefix: 'Deluxe Suite', type: 'Premium', totalBeds: 8, rate: 6000 },
    { id: 'ward_amb', name: 'Day-Surgery & Ambulatory Care Observation', prefix: 'Ambulatory', type: 'Day Care', totalBeds: 15, rate: 2500 }
  ] as const;

  private initBeds() {
    const WARD_DEFS = HealthDataStore.HOSPITAL_WARDS;

    const beds: HospitalBed[] = [];
    const admittedPatients = this.patients.filter((p) => p.admissionStatus === 'admitted');
    const assignedPatientIds = new Set<string>();

    WARD_DEFS.forEach((ward) => {
      // Find admitted patients matching this ward
      const matchingPatients = admittedPatients.filter(
        (p) =>
          !assignedPatientIds.has(p.id) &&
          p.roomNumber.toLowerCase().includes(ward.prefix.toLowerCase())
      );

      for (let b = 1; b <= ward.totalBeds; b++) {
        const bedId = `BED-${ward.prefix.replace(/\s+/g, '')}-${b.toString().padStart(2, '0')}`;
        const roomNumber = `${ward.prefix} - Room ${Math.floor(100 + b)}`;
        const bedNumber = `Bed ${b}`;

        let pat = matchingPatients[b - 1];

        // If no matching patient in this ward slot, check if any unassigned admitted patient remains
        if (!pat) {
          const unassigned = admittedPatients.find((p) => !assignedPatientIds.has(p.id));
          if (unassigned && b <= 2 && ward.id !== 'ward_amb') {
            pat = unassigned;
          }
        }

        if (pat) {
          assignedPatientIds.add(pat.id);
          beds.push({
            id: bedId,
            wardId: ward.id,
            wardName: ward.name,
            roomNumber: pat.roomNumber || roomNumber,
            bedNumber: pat.bedNumber || bedNumber,
            status: 'occupied',
            ratePerDay: ward.rate,
            patientId: pat.id,
            patientName: pat.name,
            mrn: pat.mrn,
            encounterId: pat.currentEncounterId,
            admissionDate: pat.admissionDate,
            doctorName: pat.primaryDoctorName,
            nurseName: pat.assignedNurseName,
            diagnosis: pat.diagnosis,
            lastSanitizedAt: '2026-10-09T08:00:00Z'
          });
        } else if (b === ward.totalBeds - 1 && ward.totalBeds >= 10) {
          // Cleaning / turnover in progress
          beds.push({
            id: bedId,
            wardId: ward.id,
            wardName: ward.name,
            roomNumber,
            bedNumber,
            status: 'cleaning',
            ratePerDay: ward.rate,
            turnoverNotes: 'Patient discharged today. UV-C disinfection and terminal linen change in progress.',
            lastSanitizedAt: '2026-10-11T09:15:00Z'
          });
        } else if (b === ward.totalBeds && ward.totalBeds >= 8) {
          // Reserved bed
          beds.push({
            id: bedId,
            wardId: ward.id,
            wardName: ward.name,
            roomNumber,
            bedNumber,
            status: 'reserved',
            ratePerDay: ward.rate,
            reservationNotes: 'Reserved for pre-authorized surgical transfer expected at 14:00.',
            lastSanitizedAt: '2026-10-10T14:00:00Z'
          });
        } else if (b === 5 && (ward.id === 'ward_5d' || ward.id === 'ward_ccu')) {
          // Out of service bed
          beds.push({
            id: bedId,
            wardId: ward.id,
            wardName: ward.name,
            roomNumber,
            bedNumber,
            status: 'out_of_service',
            ratePerDay: ward.rate,
            maintenanceReason: 'Biomedical engineering telemetry recalibration & terminal check.',
            lastSanitizedAt: '2026-10-08T11:00:00Z'
          });
        } else {
          // Clean & available bed
          beds.push({
            id: bedId,
            wardId: ward.id,
            wardName: ward.name,
            roomNumber,
            bedNumber,
            status: 'available',
            ratePerDay: ward.rate,
            lastSanitizedAt: '2026-10-11T06:00:00Z'
          });
        }
      }
    });

    this.beds = beds;
  }

  getBeds(): HospitalBed[] {
    return this.beds;
  }

  getWards() {
    return HealthDataStore.HOSPITAL_WARDS;
  }

  getWardCapacitySummaries() {
    return HealthDataStore.HOSPITAL_WARDS.map((ward) => {
      const wardBeds = this.beds.filter((b) => b.wardId === ward.id);
      const occupied = wardBeds.filter((b) => b.status === 'occupied').length;
      const available = wardBeds.filter((b) => b.status === 'available').length;
      const reserved = wardBeds.filter((b) => b.status === 'reserved').length;
      const cleaning = wardBeds.filter((b) => b.status === 'cleaning').length;
      const outOfService = wardBeds.filter((b) => b.status === 'out_of_service').length;
      const total = wardBeds.length;
      const activeCapacity = Math.max(0, total - outOfService);
      return {
        wardId: ward.id,
        wardName: ward.name,
        wardType: ward.type,
        ratePerDay: ward.rate,
        total,
        activeCapacity,
        occupied,
        available,
        reserved,
        cleaning,
        outOfService,
        occupancyPctTotal: total > 0 ? Math.round((occupied / total) * 100) : 0,
        occupancyPctActive: activeCapacity > 0 ? Math.round((occupied / activeCapacity) * 100) : 0
      };
    });
  }

  getUnallocatedInpatients(): Patient[] {
    const occupiedPatientIds = new Set(
      this.beds
        .filter((b) => b.status === 'occupied' && b.patientId)
        .map((b) => b.patientId as string)
    );
    return this.patients.filter(
      (p) => p.admissionStatus === 'admitted' && !occupiedPatientIds.has(p.id)
    );
  }

  allocateBedToPatient(
    bedId: string,
    patientId: string
  ): { success: boolean; error?: string } {
    const bed = this.beds.find((b) => b.id === bedId);
    if (!bed) return { success: false, error: 'Selected bed record not found.' };

    const patient = this.patients.find((p) => p.id === patientId);
    if (!patient) return { success: false, error: 'Patient encounter record not found.' };

    if (patient.admissionStatus !== 'admitted' && patient.admissionStatus !== 'observation') {
      return {
        success: false,
        error: 'Only active inpatient or observation encounters can be allocated a hospital bed.'
      };
    }

    if (bed.status !== 'available' && bed.status !== 'reserved') {
      return {
        success: false,
        error: `Bed ${bed.id} is currently ${bed.status.replace('_', ' ')} and cannot be allocated.`
      };
    }

    const existingBed = this.beds.find(
      (b) => b.status === 'occupied' && b.patientId === patient.id
    );
    if (existingBed) {
      return {
        success: false,
        error: `${patient.name} is already allocated to ${existingBed.id} (${existingBed.roomNumber}).`
      };
    }

    const ward = HealthDataStore.HOSPITAL_WARDS.find((w) => w.id === bed.wardId);
    bed.status = 'occupied';
    bed.patientId = patient.id;
    bed.patientName = patient.name;
    bed.mrn = patient.mrn;
    bed.encounterId = patient.currentEncounterId;
    bed.admissionDate = patient.admissionDate;
    bed.doctorName = patient.primaryDoctorName;
    bed.nurseName = patient.assignedNurseName;
    bed.diagnosis = patient.diagnosis;
    bed.reservationNotes = undefined;
    bed.turnoverNotes = undefined;

    patient.roomNumber = bed.roomNumber;
    patient.bedNumber = bed.bedNumber;

    this.logAccessAudit(
      'bed_allocation',
      this.currentUser.name,
      this.currentUser.id,
      this.currentUser.role,
      ward?.name || bed.wardName,
      `Allocated ${bed.id} (${bed.roomNumber} · ${bed.bedNumber}) to ${patient.name} (${patient.currentEncounterId})`
    );

    this.notify();
    return { success: true };
  }

  getBedById(id: string): HospitalBed | undefined {
    return this.beds.find((b) => b.id === id);
  }

  updateBedStatus(bedId: string, newStatus: BedStatus, notes?: string): boolean {
    const bed = this.beds.find((b) => b.id === bedId);
    if (!bed) return false;

    // Do not allow setting occupied without encounter
    if (newStatus === 'occupied' && !bed.patientId) {
      return false;
    }

    bed.status = newStatus;
    if (newStatus === 'cleaning') {
      bed.turnoverNotes = notes || 'Turnover and sanitization cycle active.';
    } else if (newStatus === 'reserved') {
      bed.reservationNotes = notes || 'Reserved for scheduled admission.';
    } else if (newStatus === 'out_of_service') {
      bed.maintenanceReason = notes || 'Routine biomedical engineering inspection.';
    } else if (newStatus === 'available') {
      bed.turnoverNotes = undefined;
      bed.reservationNotes = undefined;
      bed.maintenanceReason = undefined;
      bed.lastSanitizedAt = new Date().toISOString();
      bed.patientId = undefined;
      bed.patientName = undefined;
      bed.mrn = undefined;
      bed.encounterId = undefined;
      bed.doctorName = undefined;
      bed.nurseName = undefined;
      bed.diagnosis = undefined;
    }

    this.notify();
    return true;
  }

  markBedCleaned(bedId: string): boolean {
    const bed = this.beds.find((b) => b.id === bedId);
    if (!bed) return false;
    bed.status = 'available';
    bed.turnoverNotes = undefined;
    bed.lastSanitizedAt = new Date().toISOString();
    bed.patientId = undefined;
    bed.patientName = undefined;
    bed.mrn = undefined;
    bed.encounterId = undefined;

    this.logAccessAudit(
      'bed_turnover',
      this.currentUser.name,
      this.currentUser.id,
      'management',
      'Environmental Services & Infection Control',
      `Bed ${bed.id} (${bed.roomNumber}) marked clean, sanitized & ready for admission`
    );

    this.notify();
    return true;
  }

  updateDoctorDocumentStatus(
    doctorId: string,
    documentId: string,
    status: DocumentReviewStatus,
    notes?: string
  ): boolean {
    const doc = this.doctors.find((d) => d.id === doctorId);
    if (!doc) return false;
    const document = doc.documents.find((dm) => dm.id === documentId);
    if (!document) return false;

    document.status = status;
    document.verifiedBy = `${this.currentUser.name} (Hospital Administration)`;
    document.verifiedAt = new Date().toISOString();
    if (notes) {
      document.reviewNotes = notes;
    }

    const allVerified = doc.documents.every((dm) => dm.status === 'Verified');
    const hasRejected = doc.documents.some((dm) => dm.status === 'Rejected — Changes Required');
    if (hasRejected) {
      doc.verificationStatus = 'changes_required';
    } else if (allVerified) {
      doc.verificationStatus = 'verified';
    } else {
      doc.verificationStatus = 'pending_review';
    }

    this.logAccessAudit(
      'credential_audit',
      this.currentUser.name,
      this.currentUser.id,
      this.currentUser.role,
      'Medical Staff Credentialing Office',
      `Credential "${document.title}" for ${doc.name} updated to: ${status}`
    );

    this.notify();
    return true;
  }

  updateNurseDocumentStatus(
    nurseId: string,
    documentId: string,
    status: DocumentReviewStatus,
    notes?: string
  ): boolean {
    const nurse = this.nurses.find((n) => n.id === nurseId);
    if (!nurse) return false;
    const document = nurse.documents.find((dm) => dm.id === documentId);
    if (!document) return false;

    document.status = status;
    document.verifiedBy = `${this.currentUser.name} (Hospital Administration)`;
    document.verifiedAt = new Date().toISOString();
    if (notes) {
      document.reviewNotes = notes;
    }

    const allVerified = nurse.documents.every((dm) => dm.status === 'Verified');
    const hasRejected = nurse.documents.some((dm) => dm.status === 'Rejected — Changes Required');
    if (hasRejected) {
      nurse.verificationStatus = 'changes_required';
    } else if (allVerified) {
      nurse.verificationStatus = 'verified';
    } else {
      nurse.verificationStatus = 'pending_review';
    }

    this.logAccessAudit(
      'credential_audit',
      this.currentUser.name,
      this.currentUser.id,
      this.currentUser.role,
      'Nursing Governance Office',
      `Credential "${document.title}" for ${nurse.name} updated to: ${status}`
    );

    this.notify();
    return true;
  }

  assignStaffToPatient(
    patientId: string,
    doctorId: string,
    nurseId: string,
    reason?: string
  ): boolean {
    const patient = this.patients.find((p) => p.id === patientId);
    if (!patient) return false;
    const doctor = this.doctors.find((d) => d.id === doctorId);
    const nurse = this.nurses.find((n) => n.id === nurseId);
    if (!doctor || !nurse) return false;

    const prevDoctor = patient.primaryDoctorName;
    const prevNurse = patient.assignedNurseName;

    patient.primaryDoctorId = doctor.id;
    patient.primaryDoctorName = doctor.name;
    patient.assignedNurseId = nurse.id;
    patient.assignedNurseName = nurse.name;

    this.persistPatientsState();

    // Log record change
    this.recordChanges.unshift({
      id: `chg_asgn_${Date.now()}`,
      patientId: patient.id,
      fieldName: 'Care Team Assignment',
      previousValue: `Doctor: ${prevDoctor}, Nurse: ${prevNurse}`,
      newValue: `Doctor: ${doctor.name}, Nurse: ${nurse.name}`,
      changedByUserId: this.currentUser.id,
      changedByName: this.currentUser.name,
      role: 'management',
      timestamp: new Date().toISOString(),
      clinicalReason: reason || 'Routine Clinical Roster & Care Team Rebalancing',
      encounterId: patient.currentEncounterId
    });

    // Log access audit
    this.logAccessAudit(
      patient.id,
      this.currentUser.name,
      this.currentUser.id,
      'management',
      'Clinical Governance & Staff Allocation',
      `Assigned care team for ${patient.name}: ${doctor.name} & ${nurse.name}`
    );

    this.notify();
    return true;
  }

  updateAffiliationStatus(
    affiliationId: string,
    status: 'active' | 'pending' | 'suspended',
    notes?: string
  ): boolean {
    const aff = this.affiliations.find((a) => a.id === affiliationId);
    if (!aff) return false;
    aff.status = status;
    if (notes) {
      aff.description = notes;
    }
    this.logAccessAudit(
      'affiliation_audit',
      this.currentUser.name,
      this.currentUser.id,
      'management',
      'Hospital Network Administration',
      `Affiliation status for ${aff.name} updated to: ${status}`
    );
    this.notify();
    return true;
  }

  admitPatient(params: {
    name: string;
    mrn?: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    dob: string;
    bloodType: string;
    allergies: string[];
    primaryDoctorId: string;
    assignedNurseId: string;
    departmentName: string;
    roomNumber: string;
    bedNumber: string;
    diagnosis: string;
  }): Patient {
    const doctor = this.doctors.find((d) => d.id === params.primaryDoctorId) || this.doctors[0];
    const nurse = this.nurses.find((n) => n.id === params.assignedNurseId) || this.nurses[0];
    const newMrn = params.mrn || `#PT-${Math.floor(10000 + Math.random() * 90000)}`;

    const newPatient: Patient = {
      id: `pat_${Date.now()}`,
      mrn: newMrn,
      name: params.name,
      age: params.age,
      gender: params.gender,
      dob: params.dob,
      bloodType: params.bloodType,
      allergies: params.allergies,
      primaryDoctorId: doctor.id,
      primaryDoctorName: doctor.name,
      assignedNurseId: nurse.id,
      assignedNurseName: nurse.name,
      hospital: 'St. Jude Metropolitan Medical Center',
      roomNumber: params.roomNumber,
      bedNumber: params.bedNumber,
      admissionStatus: 'admitted',
      admissionDate: new Date().toISOString(),
      diagnosis: params.diagnosis,
      currentEncounterId: `enc_stjude_${Date.now().toString().slice(-5)}`,
      emergencyContacts: [
        {
          id: `emg_${Date.now()}`,
          name: 'Primary Contact',
          relationship: 'Next of Kin',
          phone: '+1 (555) 019-2834',
          email: 'contact@demo-care.org',
          isPrimary: true,
          notificationPreferences: { sms: true, voiceCall: false, appAlert: true }
        }
      ]
    };

    this.patients.unshift(newPatient);

    // Link and update bed in interactive bed system
    const targetBed =
      this.beds.find((b) => (b.roomNumber === params.roomNumber || b.id === params.bedNumber) && b.status === 'available') ||
      this.beds.find((b) => b.status === 'available' && b.wardName.toLowerCase().includes(params.departmentName.toLowerCase().split(' ')[0])) ||
      this.beds.find((b) => b.status === 'available');

    if (targetBed) {
      targetBed.status = 'occupied';
      targetBed.patientId = newPatient.id;
      targetBed.patientName = newPatient.name;
      targetBed.mrn = newPatient.mrn;
      targetBed.encounterId = newPatient.currentEncounterId;
      targetBed.admissionDate = newPatient.admissionDate;
      targetBed.doctorName = doctor.name;
      targetBed.nurseName = nurse.name;
      targetBed.diagnosis = newPatient.diagnosis;
      newPatient.roomNumber = targetBed.roomNumber;
      newPatient.bedNumber = targetBed.id;
    }

    const dept = this.departments.find(
      (d) =>
        d.name.toLowerCase().includes(params.departmentName.toLowerCase()) ||
        params.departmentName.toLowerCase().includes(d.name.toLowerCase())
    );
    if (dept && dept.occupiedBeds < dept.totalBeds) {
      dept.occupiedBeds += 1;
      dept.activePatientsCount += 1;
    }

    this.journeyEvents.unshift({
      id: `jrn_adm_${Date.now()}`,
      patientId: newPatient.id,
      timestamp: new Date().toISOString(),
      stage: 'admission',
      title: 'Formal Inpatient Admission Completed',
      description: `Admitted to ${params.roomNumber} under care of ${doctor.name} and ${nurse.name}.`,
      clinicalNotes: `Initial admission diagnosis: ${params.diagnosis}`,
      recordedByRole: 'Hospital Management',
      recordedByName: this.currentUser.name,
      department: params.departmentName,
      status: 'completed'
    });

    this.logAccessAudit(
      newPatient.id,
      this.currentUser.name,
      this.currentUser.id,
      'management',
      'Admissions Office',
      `Registered inpatient admission: ${newPatient.name} (${newPatient.mrn})`
    );

    this.notify();
    return newPatient;
  }

  getHospitalName(): string {
    return this.hospitalName;
  }

  setHospitalName(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.hospitalName = trimmed;
    this.notify();
  }

  getOperationalStats(): OperationalStats {
    const totalPatients = this.patients.length;
    const admittedList = this.patients.filter((p) => p.admissionStatus === 'admitted');
    const admittedPatients = admittedList.length;
    const dischargedPatients = this.patients.filter((p) => p.admissionStatus === 'post_discharge').length;
    const observationPatients = this.patients.filter((p) => p.admissionStatus === 'observation').length;
    const outpatientPatients = this.patients.filter((p) => p.admissionStatus === 'outpatient').length;
    const totalDoctors = this.doctors.length;
    const verifiedDoctors = this.doctors.filter((d) => d.verificationStatus === 'verified').length;
    const totalNurses = this.nurses.length;
    const verifiedNurses = this.nurses.filter((n) => n.verificationStatus === 'verified').length;
    const totalDepartments = this.departments.length;

    const totalBeds = this.beds.length > 0 ? this.beds.length : this.departments.reduce((sum, d) => sum + d.totalBeds, 0);
    const occupiedBedRecords = this.beds.filter((b) => b.status === 'occupied');
    const occupiedBeds = this.beds.length > 0 ? occupiedBedRecords.length : 0;
    const availableBeds = this.beds.filter((b) => b.status === 'available').length;
    const reservedBeds = this.beds.filter((b) => b.status === 'reserved').length;
    const cleaningBeds = this.beds.filter((b) => b.status === 'cleaning').length;
    const outOfServiceBeds = this.beds.filter((b) => b.status === 'out_of_service').length;

    // Strictly calculate bed occupancy from valid active bed assignments
    const bedOccupancyRate = Number(((occupiedBeds / Math.max(1, totalBeds)) * 100).toFixed(1));

    // Reconcile active inpatient encounters against occupied bed assignments
    const admittedIdSet = new Set(admittedList.map((p) => p.id));
    const activeAllocatedInpatientIds = new Set<string>();
    let bedAssignmentConflicts = 0;

    occupiedBedRecords.forEach((bed) => {
      if (!bed.patientId) {
        bedAssignmentConflicts += 1;
        return;
      }
      const matched = this.patients.find((p) => p.id === bed.patientId);
      if (!matched || (matched.admissionStatus !== 'admitted' && matched.admissionStatus !== 'observation')) {
        bedAssignmentConflicts += 1;
        return;
      }
      if (admittedIdSet.has(bed.patientId)) {
        activeAllocatedInpatientIds.add(bed.patientId);
      }
    });

    const inpatientsWithAllocatedBeds = activeAllocatedInpatientIds.size;
    const inpatientsAwaitingBedAllocation = Math.max(0, admittedPatients - inpatientsWithAllocatedBeds);

    const missingAssignmentEncounters = admittedList.filter(
      (p) => !p.primaryDoctorId || !p.assignedNurseId || p.primaryDoctorId === 'usr_doc_pending'
    ).length;

    // Pending credentials
    const pendingDoctorDocs = this.doctors.flatMap((d) => d.documents).filter((doc) => doc.status === 'Pending Review' || doc.status === 'Submitted').length;
    const pendingNurseDocs = this.nurses.flatMap((n) => n.documents).filter((doc) => doc.status === 'Pending Review' || doc.status === 'Submitted').length;
    const pendingCredentialsCount = pendingDoctorDocs + pendingNurseDocs;

    return {
      totalPatients,
      admittedPatients,
      dischargedPatients,
      observationPatients,
      outpatientPatients,
      totalDoctors,
      verifiedDoctors,
      totalNurses,
      verifiedNurses,
      totalDepartments,
      totalBeds,
      occupiedBeds,
      bedOccupancyRate,
      pendingCredentialsCount,
      pendingAdmissionsCount: observationPatients,
      inpatientsWithAllocatedBeds,
      inpatientsAwaitingBedAllocation,
      bedAssignmentConflicts,
      availableBeds,
      reservedBeds,
      cleaningBeds,
      outOfServiceBeds,
      missingAssignmentEncounters
    };
  }

  getMedications(patientId?: string): PrescriptionMedication[] {
    const targetPatientId = patientId || this.selectedPatientId;
    if (targetPatientId) {
      return this.medications.filter((m) => m.patientId === targetPatientId);
    }
    return this.medications;
  }

  getActiveMedications(patientId?: string): PrescriptionMedication[] {
    return this.getMedications(patientId).filter((m) => m.status === 'active');
  }

  getMARItems(patientId?: string): MARItem[] {
    if (patientId) {
      return this.marItems.filter((m) => m.patientId === patientId);
    }
    return this.marItems;
  }

  getCareTasks(patientId?: string): CareTask[] {
    if (patientId) {
      return this.careTasks.filter((t) => t.patientId === patientId);
    }
    return this.careTasks;
  }

  getReports(patientId?: string): MedicalReport[] {
    if (patientId) {
      return this.reports.filter((r) => r.patientId === patientId);
    }
    return this.reports;
  }

  getJourneyEvents(patientId?: string): PatientJourneyEvent[] {
    if (patientId) {
      return this.journeyEvents.filter((j) => j.patientId === patientId);
    }
    return this.journeyEvents;
  }

  getConsents(patientId?: string): ConsentRecord[] {
    if (patientId) {
      return this.consents.filter((c) => c.patientId === patientId);
    }
    return this.consents;
  }

  getAccessAudits(patientId?: string): AccessAuditEvent[] {
    if (patientId) {
      return this.accessAudits.filter((a) => a.patientId === patientId);
    }
    return this.accessAudits;
  }

  getRecordChanges(patientId?: string): MedicalRecordChangeEvent[] {
    if (patientId) {
      return this.recordChanges.filter((c) => c.patientId === patientId);
    }
    return this.recordChanges;
  }

  getNotifications(role?: UserRole): AppNotification[] {
    if (role) {
      return this.notifications.filter((n) => n.recipientRole === role);
    }
    return this.notifications;
  }

  getAppointments(patientId?: string): Appointment[] {
    if (patientId) {
      return this.appointments.filter((a) => a.patientId === patientId);
    }
    return this.appointments;
  }

  getDoctorAppointments(doctorId?: string): Appointment[] {
    const docId = doctorId || (this.currentUser.role === 'doctor' ? this.currentUser.id : 'usr_doc_chen');
    const doctorPatients = this.getPatients(docId).map((p) => p.id);
    return this.appointments.filter(
      (a) => doctorPatients.includes(a.patientId) || a.doctorName.toLowerCase().includes('chen')
    );
  }

  updateAppointmentStatus(
    appointmentId: string,
    newStatus: Appointment['status'],
    declineReason?: string,
    updatedNotes?: string
  ): boolean {
    const appt = this.appointments.find((a) => a.id === appointmentId);
    if (!appt) return false;

    const prevStatus = appt.status;
    appt.status = newStatus;
    if (declineReason) appt.declineReason = declineReason;
    if (updatedNotes) appt.notes = updatedNotes;

    const patient = this.patients.find((p) => p.id === appt.patientId);

    // Notify patient
    if (patient) {
      this.notifications.unshift({
        id: `notif_appt_${Date.now()}`,
        recipientRole: 'patient',
        recipientId: patient.id,
        title: `Appointment Status: ${newStatus.toUpperCase()}`,
        message: `Your consultation with ${appt.doctorName} on ${appt.date} at ${appt.time} was updated to "${newStatus}".${declineReason ? ` Reason: "${declineReason}"` : ''}`,
        type: 'doctor_review',
        timestamp: new Date().toISOString(),
        isRead: false,
        actionPayload: { patientId: patient.id }
      });
    }

    this.notify();
    return true;
  }

  rescheduleAppointment(
    appointmentId: string,
    newDate: string,
    newTime: string,
    notes?: string
  ): boolean {
    const appt = this.appointments.find((a) => a.id === appointmentId);
    if (!appt) return false;

    const prevDate = appt.date;
    const prevTime = appt.time;
    appt.date = newDate;
    appt.time = newTime;
    appt.status = 'scheduled';
    if (notes) appt.notes = notes;

    const patient = this.patients.find((p) => p.id === appt.patientId);

    if (patient) {
      this.notifications.unshift({
        id: `notif_appt_resched_${Date.now()}`,
        recipientRole: 'patient',
        recipientId: patient.id,
        title: 'Appointment Rescheduled',
        message: `Your appointment with ${appt.doctorName} was rescheduled from ${prevDate} at ${prevTime} to ${newDate} at ${newTime}.`,
        type: 'doctor_review',
        timestamp: new Date().toISOString(),
        isRead: false,
        actionPayload: { patientId: patient.id }
      });
    }

    this.notify();
    return true;
  }

  getClinicalVitals(patientId?: string): ClinicalVitalRecord[] {
    if (patientId) {
      return this.clinicalVitals.filter((v) => v.patientId === patientId);
    }
    return this.clinicalVitals;
  }

  getWellbeingCheckIns(patientId?: string): PatientWellbeingCheckIn[] {
    if (patientId) {
      return this.wellbeingCheckIns.filter((w) => w.patientId === patientId);
    }
    return this.wellbeingCheckIns;
  }

  recordWellbeingCheckIn(
    checkIn: Omit<PatientWellbeingCheckIn, 'id' | 'timestamp' | 'date' | 'time'>
  ): PatientWellbeingCheckIn {
    const now = new Date();
    const nowIso = now.toISOString();

    // Prevent immediate duplicate submissions (e.g. double click within 3s)
    const recentDuplicate = this.wellbeingCheckIns.find(
      (w) =>
        w.patientId === checkIn.patientId &&
        w.painLevel === checkIn.painLevel &&
        w.mood === checkIn.mood &&
        Math.abs(new Date(w.timestamp).getTime() - now.getTime()) < 3000
    );
    if (recentDuplicate) {
      return recentDuplicate;
    }

    const newRecord: PatientWellbeingCheckIn = {
      ...checkIn,
      id: `wb_${Date.now()}`,
      timestamp: nowIso,
      date: nowIso.slice(0, 10),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    this.wellbeingCheckIns = [newRecord, ...this.wellbeingCheckIns];
    try {
      localStorage.setItem('aegishealth_wellbeing_checkins', JSON.stringify(this.wellbeingCheckIns));
    } catch {
      // ignore
    }

    // Automatically create a corresponding ClinicalVitalRecord for Progress tracking and graphs
    const patientVitals = this.getClinicalVitals(checkIn.patientId);
    const sorted = [...patientVitals].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    const prevVital = sorted.length > 0 ? sorted[sorted.length - 1] : undefined;

    let mappedMobility: 'independent' | 'assisted' | 'bed_rest' = 'independent';
    if (checkIn.mobilityStatus === 'resting') mappedMobility = 'bed_rest';
    else if (checkIn.mobilityStatus === 'moving_around_home') mappedMobility = 'assisted';
    else mappedMobility = 'independent';

    const patient = this.patients.find((p) => p.id === checkIn.patientId) || this.getSelectedPatient();

    const newVital: ClinicalVitalRecord = {
      id: `vit_patient_${Date.now()}`,
      patientId: checkIn.patientId,
      timestamp: nowIso,
      date: nowIso.slice(0, 10),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dayLabel: `Daily Progress Entry (${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`,
      systolicBP: prevVital?.systolicBP ?? 118,
      diastolicBP: prevVital?.diastolicBP ?? 76,
      heartRate: prevVital?.heartRate ?? 70,
      temperature: prevVital?.temperature ?? 36.6,
      oxygenSaturation: prevVital?.oxygenSaturation ?? 99,
      painLevel: checkIn.painLevel,
      mobilityStatus: mappedMobility,
      mobilityDescription: `Self-reported mobility: ${checkIn.mobilityStatus.replace(/_/g, ' ')}.`,
      recordedBy: {
        name: patient.name,
        role: 'Patient (Self-Reported Progress)'
      },
      clinicalNotes: checkIn.notes
        ? checkIn.notes
        : `Daily self-reported progress check-in: Mood ${checkIn.mood}, Energy ${checkIn.energyLevel}/5, Pain ${checkIn.painLevel}/10, Mobility ${checkIn.mobilityStatus.replace(/_/g, ' ')}.`,
      woundHealingStatus: 'healing_well',
      woundNotes: 'Patient progress report recorded.'
    };

    this.clinicalVitals = [...this.clinicalVitals, newVital];
    this.persistVitalsState();

    this.notify();
    return newRecord;
  }

  recordClinicalVital(vital: Omit<ClinicalVitalRecord, 'id' | 'timestamp'>): ClinicalVitalRecord {
    const now = new Date();
    const newVital: ClinicalVitalRecord = {
      ...vital,
      id: `vit_${Date.now()}`,
      timestamp: now.toISOString()
    };
    this.clinicalVitals = [...this.clinicalVitals, newVital];
    this.persistVitalsState();
    this.notify();
    return newVital;
  }

  getSimulatedTime(): string {
    return this.simulatedTime;
  }

  getSimulatedDate(): string {
    return this.simulatedDate;
  }

  getSimulatedNow(): Date {
    const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(this.simulatedDate)
      ? this.simulatedDate
      : '2026-10-10';
    const match = this.simulatedTime.match(/^(\d{1,2}):(\d{2})/);
    const hh = match ? match[1].padStart(2, '0') : '09';
    const mm = match ? match[2] : '30';
    return new Date(`${safeDate}T${hh}:${mm}:00Z`);
  }

  setSimulatedTime(time: string) {
    this.simulatedTime = time;
    this.notify();
  }

  // --- Actions ---

  // Update physical stock verification
  updatePhysicalStock(medId: string, physicalCount: number, updateReason: string = 'Patient physical count') {
    const med = this.medications.find((m) => m.id === medId);
    if (!med) return;

    const previousCount = med.physicalStockOverride ?? (med.startingQuantity - med.recordedDosesTaken * med.doseQuantity);
    med.physicalStockOverride = physicalCount;
    med.lastStockUpdateDate = new Date().toISOString();

    const patientId = med.patientId || this.selectedPatientId;

    // Log medical record change
    this.recordChanges.unshift({
      id: `chg_${Date.now()}`,
      patientId,
      fieldName: `Medication Physical Stock · ${med.name}`,
      previousValue: `${previousCount} ${med.unitLabel}`,
      newValue: `${physicalCount} ${med.unitLabel}`,
      changedByUserId: this.currentUser.id,
      changedByName: this.currentUser.name,
      role: this.currentUser.role,
      timestamp: new Date().toISOString(),
      clinicalReason: updateReason,
      encounterId: this.getSelectedPatient().currentEncounterId
    });

    const stockCalc = calculateMedicationStock(med);
    if (stockCalc.isLowStock) {
      this.notifications.unshift({
        id: `notif_${Date.now()}`,
        recipientRole: 'patient',
        title: stockCalc.statusLabel === 'Refill Soon' ? 'Medication Stock: Refill Soon' : 'Low Medication Stock',
        message: `Your verified count for ${med.name} is ${physicalCount} ${med.unitLabel} (~${stockCalc.daysRemaining} days remaining). Arrange a prescription refill.`,
        type: 'low_stock',
        timestamp: new Date().toISOString(),
        isRead: false,
        actionPayload: { medicationId: med.id }
      });
    } else {
      // Stock is healthy - mark previous low stock notifications as read for this med
      this.notifications.forEach((n) => {
        if (n.type === 'low_stock' && n.actionPayload?.medicationId === med.id) {
          n.isRead = true;
        }
      });
      // Add confirmed restock confirmation
      this.notifications.unshift({
        id: `notif_${Date.now()}`,
        recipientRole: 'patient',
        title: 'Medication Stock Updated',
        message: `${med.name} verified at ${physicalCount} ${med.unitLabel} (~${stockCalc.daysRemaining} days supply). Inventory status is adequate.`,
        type: 'medication_due',
        timestamp: new Date().toISOString(),
        isRead: false,
        actionPayload: { medicationId: med.id }
      });
    }

    this.notify();
    return stockCalc;
  }

  // Record a dose taken by patient or staff with duplicate protection
  recordDoseTaken(medId: string, notes: string = 'Dose self-administered as scheduled') {
    const med = this.medications.find((m) => m.id === medId);
    if (!med) return null;

    med.recordedDosesTaken += 1;
    if (typeof med.physicalStockOverride === 'number' && med.physicalStockOverride > 0) {
      med.physicalStockOverride = Math.max(0, med.physicalStockOverride - med.doseQuantity);
    }

    // Add to MAR
    this.marItems.unshift({
      id: `mar_${Date.now()}`,
      patientId: med.patientId || this.selectedPatientId,
      medicationId: med.id,
      medicationName: `${med.name} ${med.dosage}`,
      dosage: `${med.dosage} (${med.doseQuantity} ${med.unitLabel})`,
      scheduledDate: this.simulatedDate,
      scheduledTime: this.simulatedTime,
      status: 'administered',
      administeredTime: new Date().toISOString(),
      administeredByStaffId: this.currentUser.id,
      administeredByStaffName: `${this.currentUser.name} (${this.currentUser.role === 'patient' ? 'Self-Administered' : 'Staff Administered'})`,
      route: med.form === 'injection' ? 'Subcutaneous' : 'Oral',
      notes,
      patientConfirmed: true
    });

    // Check remaining stock and trigger alert if now low
    const stockCalc = calculateMedicationStock(med);
    if (stockCalc.isLowStock) {
      this.notifications.unshift({
        id: `notif_${Date.now()}`,
        recipientRole: 'patient',
        title: stockCalc.statusLabel === 'Refill Soon' ? 'Supply Refill Soon' : 'Low Medication Stock',
        message: `${med.name} supply is down to ${stockCalc.currentStock} ${med.unitLabel} (~${stockCalc.daysRemaining} days). Consider requesting a refill.`,
        type: 'low_stock',
        timestamp: new Date().toISOString(),
        isRead: false,
        actionPayload: { medicationId: med.id }
      });
    }

    this.notify();
    return {
      medName: med.name,
      doseQuantity: med.doseQuantity,
      unitLabel: med.unitLabel,
      remainingStock: stockCalc.currentStock,
      daysRemaining: stockCalc.daysRemaining,
      statusLabel: stockCalc.statusLabel
    };
  }

  // Expire confirmation window (transitions from pending to confirmation_overdue)
  expireTaskConfirmationWindow(taskId: string) {
    const task = this.careTasks.find((t) => t.id === taskId);
    if (!task || task.status !== 'staff_recorded_pending_patient') return;

    task.status = 'confirmation_overdue';
    const now = new Date().toISOString();
    const eventLabel = getCareEventLabel(task);
    const shortLabel = getShortEventLabel(task);

    // Alert doctor and nurse that patient confirmation was not received within the 4-hour window
    this.notifications.unshift({
      id: `notif_overdue_doc_${Date.now()}`,
      recipientRole: 'doctor',
      title: `${shortLabel} Confirmation Window Expired`,
      message: `4-hour confirmation window expired for ${eventLabel} "${task.title}" (${task.patientName}). Status marked "Confirmation Overdue" for clinical review. Per safety protocol, timeout does NOT count as patient confirmation.`,
      type: 'doctor_review',
      timestamp: now,
      isRead: false,
      actionPayload: { taskId: task.id }
    });

    this.notifications.unshift({
      id: `notif_overdue_nur_${Date.now()}`,
      recipientRole: 'nurse',
      title: `${shortLabel} Confirmation Overdue`,
      message: `Verification timeout on ${eventLabel} "${task.title}". Item marked "Confirmation Overdue" (not automatically confirmed). Attending surgeon alerted.`,
      type: 'care_confirmation_required',
      timestamp: now,
      isRead: false,
      actionPayload: { taskId: task.id }
    });

    this.notify();
  }

  // Demo QA helper: Reset task back to pending patient for re-testing
  resetCareTaskToPending(taskId: string) {
    const task = this.careTasks.find((t) => t.id === taskId);
    if (!task) return;

    task.status = 'staff_recorded_pending_patient';
    const now = new Date();
    task.completedAt = now.toISOString();
    task.confirmationDeadline = new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString();
    delete task.patientConfirmedAt;
    delete task.patientDisputeReason;
    delete task.doctorReviewNotes;
    delete task.doctorReviewedAt;

    this.notify();
  }

  // Doctor creates structured care task
  createCareTask(taskData: {
    patientId: string;
    taskType: CareTask['taskType'];
    title: string;
    instructions: string;
    dueTime: string;
    dueDate: string;
    priority: CareTask['priority'];
    careSetting?: CareTask['careSetting'];
    assignedToStaffId?: string;
    assignedToStaffName?: string;
  }) {
    const patient = this.patients.find((p) => p.id === taskData.patientId) || this.getSelectedPatient();
    const careSetting = taskData.careSetting || (patient.admissionStatus === 'post_discharge' ? 'home_care_visit' : 'inpatient_ward');
    const staffName = taskData.assignedToStaffName || (careSetting === 'home_care_visit' ? 'Elena Rostova, RN (Home Care Visit)' : 'Elena Rostova, RN');

    const newTask: CareTask = {
      id: `task_${Date.now()}`,
      patientId: patient.id,
      patientName: patient.name,
      roomNumber: patient.roomNumber,
      assignedByDoctorId: this.currentUser.id,
      assignedByDoctorName: this.currentUser.name,
      assignedToStaffId: taskData.assignedToStaffId || 'usr_nur_rostova',
      assignedToStaffName: staffName,
      taskType: taskData.taskType,
      careSetting,
      title: taskData.title,
      instructions: taskData.instructions,
      dueTime: taskData.dueTime,
      dueDate: taskData.dueDate,
      priority: taskData.priority,
      status: 'assigned',
      requiresPatientConfirmation: true
    };

    this.careTasks.unshift(newTask);

    // Notify assigned nurse
    const eventLabel = getCareEventLabel(newTask);
    this.notifications.unshift({
      id: `notif_${Date.now()}`,
      recipientRole: 'nurse',
      title: `New Task Assigned: ${newTask.title}`,
      message: `${this.currentUser.name} assigned a new ${eventLabel} task for ${patient.name} due at ${newTask.dueTime}.`,
      type: 'medication_due',
      timestamp: new Date().toISOString(),
      isRead: false,
      actionPayload: { taskId: newTask.id, patientId: patient.id }
    });

    this.notify();
    return newTask;
  }

  // Nurse records completion/outcome of a task -> validates authorization & uses shared simulated clock
  recordStaffCareTaskCompletion(
    taskId: string,
    outcomeNotes: string,
    options?: {
      outcomeType?: 'completed' | 'partial' | 'patient_refused' | 'deferred';
      expectedPatientId?: string;
      expectedEncounterId?: string;
    }
  ): { ok: boolean; error?: string } {
    const task = this.careTasks.find((t) => t.id === taskId);
    if (!task) {
      return { ok: false, error: 'Care task not found.' };
    }
    if (this.currentUser.role !== 'nurse' && this.currentUser.role !== 'doctor') {
      return { ok: false, error: 'Only authorized clinical staff may record care task outcomes.' };
    }
    if (options?.expectedPatientId && task.patientId !== options.expectedPatientId) {
      return { ok: false, error: 'Selected patient does not match this care task record.' };
    }
    const patient = this.patients.find((p) => p.id === task.patientId);
    if (!patient) {
      return { ok: false, error: 'Associated patient record could not be found.' };
    }
    if (
      this.currentUser.role === 'nurse' &&
      patient.assignedNurseId &&
      patient.assignedNurseId !== this.currentUser.id &&
      task.assignedToStaffId !== this.currentUser.id
    ) {
      return { ok: false, error: 'You are not authorized to document care for this unassigned patient.' };
    }
    if (options?.expectedEncounterId && patient.currentEncounterId !== options.expectedEncounterId) {
      return { ok: false, error: 'Patient encounter context changed. Please reload the chart and try again.' };
    }
    if (
      task.status === 'patient_confirmed' ||
      task.status === 'reviewed_by_doctor' ||
      task.status === 'disputed'
    ) {
      return {
        ok: false,
        error: 'This task is already confirmed, disputed, or doctor-reviewed and cannot be overwritten.'
      };
    }

    const trimmedNotes = outcomeNotes.trim();
    if (!trimmedNotes) {
      return { ok: false, error: 'Clinical outcome notes are required before submission.' };
    }

    const now = this.getSimulatedNow();
    const outcomeType = options?.outcomeType || 'completed';
    const outcomePrefix =
      outcomeType === 'completed'
        ? ''
        : outcomeType === 'partial'
        ? '[Partially Completed] '
        : outcomeType === 'patient_refused'
        ? '[Patient Refused] '
        : '[Deferred] ';

    task.status = 'staff_recorded_pending_patient';
    task.completedAt = now.toISOString();
    task.completedByStaffName = this.currentUser.name;
    task.staffOutcomeNotes = `${outcomePrefix}${trimmedNotes}`;

    // Set 4-hour confirmation window deadline from the shared simulated clinical clock
    const deadline = new Date(now.getTime() + 4 * 60 * 60 * 1000);
    task.confirmationDeadline = deadline.toISOString();

    const eventLabel = getCareEventLabel(task);
    const shortLabel = getShortEventLabel(task);

    // Log audit record change
    this.recordChanges.unshift({
      id: `chg_nur_${Date.now()}`,
      patientId: task.patientId,
      fieldName: `Care Task Outcome Recorded · ${task.title}`,
      previousValue: 'Assigned / In Progress',
      newValue: `${outcomePrefix || 'Completed — '}Awaiting Patient Confirmation`,
      changedByUserId: this.currentUser.id,
      changedByName: this.currentUser.name,
      role: this.currentUser.role,
      timestamp: now.toISOString(),
      clinicalReason: trimmedNotes,
      encounterId: patient.currentEncounterId
    });

    // Trigger Patient Confirmation Notification with dynamic label
    this.notifications.unshift({
      id: `notif_conf_${Date.now()}`,
      recipientRole: 'patient',
      title: `Action Required: Confirm ${shortLabel}`,
      message: `${this.currentUser.name} recorded outcome for your ${eventLabel} ("${task.title}"). Please verify if this care took place within the 4-hour confirmation window.`,
      type: 'care_confirmation_required',
      timestamp: now.toISOString(),
      isRead: false,
      actionPayload: { taskId: task.id }
    });

    this.notify();
    return { ok: true };
  }

  // Nurse documents MAR medication administration with duplicate & patient-context protection
  recordMARAdministration(params: {
    marId: string;
    expectedPatientId: string;
    status: MARItem['status'];
    notes: string;
  }): { ok: boolean; error?: string } {
    const mar = this.marItems.find((m) => m.id === params.marId);
    if (!mar) {
      return { ok: false, error: 'Medication administration record not found.' };
    }
    if (this.currentUser.role !== 'nurse' && this.currentUser.role !== 'doctor') {
      return { ok: false, error: 'Only authorized clinical staff may update MAR records.' };
    }
    if (mar.patientId !== params.expectedPatientId) {
      return { ok: false, error: 'Selected patient does not match this medication record.' };
    }
    const patient = this.patients.find((p) => p.id === mar.patientId);
    if (!patient) {
      return { ok: false, error: 'Associated patient record not found.' };
    }
    if (
      this.currentUser.role === 'nurse' &&
      patient.assignedNurseId &&
      patient.assignedNurseId !== this.currentUser.id
    ) {
      return { ok: false, error: 'You are not authorized to administer medication for this patient.' };
    }
    if (mar.status === 'administered') {
      return { ok: false, error: 'This scheduled dose has already been documented as administered.' };
    }

    const now = this.getSimulatedNow();
    const previousStatus = mar.status;
    mar.status = params.status;
    mar.administeredTime = now.toISOString();
    mar.administeredByStaffId = this.currentUser.id;
    mar.administeredByStaffName = this.currentUser.name;
    if (params.notes.trim()) {
      mar.notes = params.notes.trim();
    }

    this.recordChanges.unshift({
      id: `chg_mar_${Date.now()}`,
      patientId: mar.patientId,
      fieldName: `MAR Documentation · ${mar.medicationName}`,
      previousValue: previousStatus,
      newValue: `${params.status} at ${now.toISOString()}`,
      changedByUserId: this.currentUser.id,
      changedByName: this.currentUser.name,
      role: this.currentUser.role,
      timestamp: now.toISOString(),
      clinicalReason: params.notes.trim() || `MAR status updated to ${params.status}.`,
      encounterId: patient.currentEncounterId
    });

    this.notify();
    return { ok: true };
  }

  // Patient confirms or disputes the recorded care task
  patientConfirmCareTask(taskId: string, isConfirmed: boolean, disputeReason?: string) {
    const task = this.careTasks.find((t) => t.id === taskId);
    if (!task) return;

    const now = new Date();
    const eventLabel = getCareEventLabel(task);
    const shortLabel = getShortEventLabel(task);

    if (isConfirmed) {
      task.status = 'patient_confirmed';
      task.patientConfirmedAt = now.toISOString();

      // Notify Doctor
      this.notifications.unshift({
        id: `notif_doc_${Date.now()}`,
        recipientRole: 'doctor',
        title: `Patient Verified ${shortLabel}`,
        message: `${task.patientName} confirmed completion of ${eventLabel} "${task.title}" (Recorded by ${task.completedByStaffName}).`,
        type: 'doctor_review',
        timestamp: now.toISOString(),
        isRead: false,
        actionPayload: { taskId: task.id }
      });
    } else {
      task.status = 'disputed';
      task.patientDisputeReason = disputeReason || 'Patient reported the task was not performed.';

      // Urgent dispute notification to doctor and nurse
      this.notifications.unshift({
        id: `notif_disp_${Date.now()}`,
        recipientRole: 'doctor',
        title: `DISCREPANCY FLAGGED: ${shortLabel} Disputed`,
        message: `${task.patientName} reported that ${eventLabel} "${task.title}" was NOT completed as recorded: "${task.patientDisputeReason}". Clinical reconciliation required.`,
        type: 'dispute_alert',
        timestamp: now.toISOString(),
        isRead: false,
        actionPayload: { taskId: task.id }
      });

      this.notifications.unshift({
        id: `notif_disp_nur_${Date.now()}`,
        recipientRole: 'nurse',
        title: `${shortLabel} Disputed by Patient`,
        message: `${task.patientName} contested ${eventLabel} "${task.title}". Review clinical record with attending surgeon.`,
        type: 'dispute_alert',
        timestamp: now.toISOString(),
        isRead: false,
        actionPayload: { taskId: task.id }
      });
    }

    this.notify();
  }

  // Doctor reviews disputed task
  doctorReviewDisputedTask(taskId: string, reviewNotes: string) {
    const task = this.careTasks.find((t) => t.id === taskId);
    if (!task) return;

    task.status = 'reviewed_by_doctor';
    task.doctorReviewNotes = reviewNotes;
    task.doctorReviewedAt = new Date().toISOString();

    // Log record change audit
    this.recordChanges.unshift({
      id: `chg_${Date.now()}`,
      patientId: task.patientId,
      fieldName: `Clinical Discrepancy Reconciliation · ${task.title}`,
      previousValue: 'Disputed by patient',
      newValue: 'Reconciled & Reviewed by Attending Doctor',
      changedByUserId: this.currentUser.id,
      changedByName: this.currentUser.name,
      role: 'doctor',
      timestamp: new Date().toISOString(),
      clinicalReason: reviewNotes,
      encounterId: this.getSelectedPatient().currentEncounterId
    });

    this.notify();
  }

  // Hospital Management - Discharge Patient & Revoke Active Encounter Access
  dischargePatient(patientId: string, notes: string = 'Normal post-operative discharge to home care') {
    const patient = this.patients.find((p) => p.id === patientId);
    if (!patient) return;

    const previousStatus = patient.admissionStatus;
    patient.admissionStatus = 'post_discharge';
    patient.dischargeDate = new Date().toISOString();

    // Add journey event
    this.journeyEvents.push({
      id: `jrn_dis_${Date.now()}`,
      patientId: patient.id,
      timestamp: new Date().toISOString(),
      stage: 'discharged',
      title: 'Discharged from Inpatient Care',
      description: `Discharge finalized by ${this.currentUser.name}. Active hospital encounter ended. Regular inpatient bed access expired.`,
      clinicalNotes: notes,
      recordedByRole: 'Hospital Management',
      recordedByName: this.currentUser.name,
      department: 'Admissions & Patient Flow',
      status: 'completed'
    });

    // Log access revocation audit
    this.accessAudits.unshift({
      id: `aud_rev_${Date.now()}`,
      patientId: patient.id,
      accessedByUserId: this.currentUser.id,
      accessedByName: this.currentUser.name,
      role: 'management',
      department: 'Admissions & Records',
      purpose: 'Encounter Closure & Automatic Inpatient Authorization Expiry',
      accessedAt: new Date().toISOString(),
      encounterId: patient.currentEncounterId
    });

    // Log record change
    this.recordChanges.unshift({
      id: `chg_dis_${Date.now()}`,
      patientId: patient.id,
      fieldName: 'Patient Admission Status & Authorization',
      previousValue: `Active Inpatient (${previousStatus})`,
      newValue: 'Discharged (Post-Discharge Remote Follow-up Mode)',
      changedByUserId: this.currentUser.id,
      changedByName: this.currentUser.name,
      role: 'management',
      timestamp: new Date().toISOString(),
      clinicalReason: 'Clinical discharge criteria met. Access authorization transitioned to post-discharge limited scope.',
      encounterId: patient.currentEncounterId
    });

    // Release bed into turnover/cleaning status
    const bed = this.beds.find((b) => b.patientId === patient.id || (patient.roomNumber && b.roomNumber === patient.roomNumber));
    if (bed) {
      bed.status = 'cleaning';
      bed.turnoverNotes = `Discharged ${patient.name}. Terminal UV-C sanitization & fresh linen replacement in progress.`;
      bed.patientId = undefined;
      bed.patientName = undefined;
      bed.mrn = undefined;
      bed.encounterId = undefined;
      bed.doctorName = undefined;
      bed.nurseName = undefined;
      bed.diagnosis = undefined;
      bed.lastSanitizedAt = new Date().toISOString();
    }

    // Decrement department occupancy
    const dept = this.departments.find(
      (d) =>
        patient.roomNumber.toLowerCase().includes(d.name.toLowerCase().split(' ')[0]) ||
        d.name.toLowerCase().includes(patient.roomNumber.toLowerCase().split(' ')[0])
    );
    if (dept && dept.occupiedBeds > 0) {
      dept.occupiedBeds -= 1;
      dept.activePatientsCount = Math.max(0, dept.activePatientsCount - 1);
    }

    // Notifications
    this.notifications.unshift({
      id: `notif_dis_${Date.now()}`,
      recipientRole: 'patient',
      title: 'Discharge Summary Finalized',
      message: 'Your hospital stay is officially closed. Your home medication plan and follow-up consultation are ready in your portal.',
      type: 'discharge_alert',
      timestamp: new Date().toISOString(),
      isRead: false
    });

    this.notify();
  }

  // Emergency Break-Glass Access Workflow
  requestEmergencyBreakGlassAccess(patientId: string, reason: string): boolean {
    const patient = this.patients.find((p) => p.id === patientId);
    if (!patient) return false;

    // Log high-priority audited break-glass event
    this.accessAudits.unshift({
      id: `aud_emg_${Date.now()}`,
      patientId: patient.id,
      accessedByUserId: this.currentUser.id,
      accessedByName: this.currentUser.name,
      role: this.currentUser.role,
      department: this.currentUser.department || 'Emergency Clinical Access',
      purpose: 'EMERGENCY BREAK-GLASS OVERRIDE PROTOCOL',
      accessedAt: new Date().toISOString(),
      encounterId: patient.currentEncounterId,
      isEmergencyBreakGlass: true,
      justification: reason
    });

    // Notify administration of break glass event
    this.notifications.unshift({
      id: `notif_emg_${Date.now()}`,
      recipientRole: 'management',
      title: 'EMERGENCY BREAK-GLASS AUDIT ALERT',
      message: `${this.currentUser.name} invoked emergency override on records for ${patient.name} (${patient.mrn}). Justification: "${reason}".`,
      type: 'emergency_sos',
      timestamp: new Date().toISOString(),
      isRead: false
    });

    this.notify();
    return true;
  }

  // Submit digital consent
  submitConsent(consentId: string, status: 'consented' | 'declined', signatureName?: string) {
    const consent = this.consents.find((c) => c.id === consentId);
    if (!consent) return;

    consent.status = status;
    consent.consentedAt = new Date().toISOString();
    consent.signatureName = signatureName || this.currentUser.name;

    this.notifications.unshift({
      id: `notif_con_${Date.now()}`,
      recipientRole: 'doctor',
      title: `Consent ${status === 'consented' ? 'Signed' : 'Declined'}`,
      message: `Patient ${this.getSelectedPatient().name} has ${status} for "${consent.procedureName}".`,
      type: 'doctor_review',
      timestamp: new Date().toISOString(),
      isRead: false
    });

    this.notify();
  }

  // Trigger simulated emergency alert
  triggerSimulatedEmergencyAlert(patientId: string, message: string) {
    const patient = this.patients.find((p) => p.id === patientId);
    if (!patient) return;

    const timestamp = new Date().toISOString();
    patient.emergencyContacts.forEach((contact) => {
      if (!contact.simulatedAlertHistory) {
        contact.simulatedAlertHistory = [];
      }
      contact.simulatedAlertHistory.unshift({
        id: `sim_${Date.now()}_${contact.id}`,
        timestamp,
        type: 'Patient SOS Triggered (Simulated)',
        status: 'simulated_delivered',
        message: `[SIMULATED DISPATCH] SOS alert from patient ${patient.name}: "${message}". Location: ${patient.hospital} (${patient.roomNumber}).`
      });
    });

    this.notifications.unshift({
      id: `notif_sos_${Date.now()}`,
      recipientRole: 'doctor',
      title: 'SIMULATED SOS ALERT DISPATCHED',
      message: `Emergency SOS triggered by ${patient.name}: "${message}". Fictional family contacts notified via simulated dispatch.`,
      type: 'emergency_sos',
      timestamp,
      isRead: false
    });

    this.notify();
  }

  // ==========================================
  // HOSPITAL FINANCE & PAYMENTS MODULE METHODS
  // ==========================================

  getInvoices(): PatientInvoice[] {
    return this.invoices;
  }

  getInvoiceById(id: string): PatientInvoice | undefined {
    return this.invoices.find((inv) => inv.id === id || inv.invoiceNumber === id);
  }

  getInvoiceByPatientId(patientId: string): PatientInvoice | undefined {
    return this.invoices.find((inv) => inv.patientId === patientId);
  }

  getReceipts(): HospitalReceipt[] {
    return this.receipts;
  }

  getReceiptById(id: string): HospitalReceipt | undefined {
    return this.receipts.find((r) => r.id === id || r.receiptNumber === id);
  }

  getTransactions(): FinancialTransaction[] {
    return this.transactions;
  }

  getTransactionById(id: string): FinancialTransaction | undefined {
    return this.transactions.find((t) => t.id === id);
  }

  getExpenses(): HospitalExpense[] {
    return this.expenses;
  }

  getInsuranceClaims(): InsuranceClaim[] {
    return this.insuranceClaims;
  }

  getInsuranceClaimById(id: string): InsuranceClaim | undefined {
    return this.insuranceClaims.find((c) => c.id === id || c.claimNumber === id);
  }

  getAdvanceDeposits(): PatientAdvanceDeposit[] {
    return this.advanceDeposits;
  }

  getRefundRecords(): PatientRefundRecord[] {
    return this.refundRecords;
  }

  getSupplierPayables(): SupplierPayable[] {
    return this.supplierPayables;
  }

  getBillingPolicy(): 'calendar_day' | 'night' | '24_hour' {
    return this.billingPolicy;
  }

  setBillingPolicy(policy: 'calendar_day' | 'night' | '24_hour') {
    this.billingPolicy = policy;
    this.notify();
  }

  addSupplierPayable(payable: Omit<SupplierPayable, 'id'>): SupplierPayable {
    const newPayable: SupplierPayable = {
      ...payable,
      id: `sp_${Date.now()}`
    };
    this.supplierPayables.unshift(newPayable);
    this.persistFinanceState();
    this.notify();
    return newPayable;
  }

  recordSupplierPayment(payableId: string, amount: number, paymentMethod: PaymentMethod = 'Bank Transfer'): boolean {
    const sp = this.supplierPayables.find((p) => p.id === payableId);
    if (!sp) return false;
    sp.amountPaid += amount;
    sp.outstandingPayable = Math.max(0, sp.amountDue - sp.amountPaid);
    sp.status = sp.outstandingPayable === 0 ? 'Paid' : 'Partially Paid';

    // Also add to hospital expenses
    this.addHospitalExpense({
      expenseDate: new Date().toISOString().split('T')[0],
      category: sp.category,
      description: `Supplier payment against invoice ${sp.supplierInvoiceNumber} to ${sp.supplierName}`,
      supplierOrPayee: sp.supplierName,
      amount,
      paymentMethod,
      status: 'Completed',
      invoiceReference: sp.supplierInvoiceNumber,
      recordedBy: this.currentUser.name,
      notes: sp.notes
    });

    this.persistFinanceState();
    this.notify();
    return true;
  }

  applyAdvanceDeposit(depositId: string, invoiceId: string, amountToApply: number): boolean {
    const deposit = this.advanceDeposits.find((d) => d.id === depositId);
    const invoice = this.invoices.find((i) => i.id === invoiceId);
    if (!deposit || !invoice) return false;

    const available = deposit.remainingAmount;
    const applyAmount = Math.min(amountToApply, available, invoice.outstandingBalance);
    if (applyAmount <= 0) return false;

    deposit.amountApplied += applyAmount;
    deposit.remainingAmount -= applyAmount;
    deposit.status = deposit.remainingAmount === 0 ? 'Applied' : 'Partially Applied';
    deposit.invoiceIdAppliedTo = invoiceId;

    invoice.advanceDepositApplied = (invoice.advanceDepositApplied || 0) + applyAmount;
    invoice.amountPaidByPatient += applyAmount;
    invoice.outstandingBalance = Math.max(0, invoice.outstandingBalance - applyAmount);
    if (invoice.outstandingBalance === 0) {
      invoice.status = 'Paid';
    }

    this.persistFinanceState();
    this.notify();
    return true;
  }

  requestRefund(params: {
    originalPaymentId: string;
    originalReceiptNumber: string;
    patientId: string;
    patientName: string;
    invoiceId: string;
    invoiceNumber: string;
    refundAmount: number;
    reason: string;
    refundMethod: PaymentMethod;
  }): PatientRefundRecord {
    const newRefund: PatientRefundRecord = {
      id: `ref_${Date.now()}`,
      ...params,
      status: 'Completed', // processed immediately in demo
      requestedDate: new Date().toISOString(),
      completedDate: new Date().toISOString(),
      reviewedBy: this.currentUser.name,
      reviewerNotes: 'Approved and processed by Hospital Management'
    };

    this.refundRecords.unshift(newRefund);

    // Record refund transaction
    this.transactions.unshift({
      id: `txn_ref_${Date.now()}`,
      transactionType: 'Refund',
      amount: params.refundAmount,
      date: new Date().toISOString(),
      paymentMethod: params.refundMethod,
      status: 'Completed',
      patientId: params.patientId,
      patientName: params.patientName,
      invoiceId: params.invoiceId,
      invoiceNumber: params.invoiceNumber,
      paymentReference: `REF-ORIG-${params.originalReceiptNumber}`,
      payerOrPayee: params.patientName,
      recordedBy: this.currentUser.name,
      notes: params.reason
    });

    const inv = this.invoices.find((i) => i.id === params.invoiceId);
    if (inv) {
      inv.refundedAmount += params.refundAmount;
      const netPatPaid = Math.max(0, inv.amountPaidByPatient - inv.refundedAmount);
      inv.outstandingBalance = Math.max(0, inv.netAmount - netPatPaid - inv.amountPaidByInsurance);
    }

    this.persistFinanceState();
    this.notify();
    return newRefund;
  }

  // --- Financial Overview Dynamic Aggregations ---
  getFinancialOverviewStats(
    period: 'today' | 'week' | 'month' | 'last_month' | 'all_time' | 'custom' = 'month',
    customStart?: string,
    customEnd?: string
  ): FinancialOverviewStats {
    // Synchronize financial reporting periods to the shared simulated clinical clock
    const todayStr = this.getSimulatedDate();
    const todayDate = new Date(`${todayStr}T12:00:00Z`);
    const weekStartDate = new Date(todayDate.getTime() - 6 * 24 * 60 * 60 * 1000);
    const weekStartStr = weekStartDate.toISOString().slice(0, 10);
    const yearMonth = todayStr.slice(0, 7);
    const monthStartStr = `${yearMonth}-01`;
    const monthEndDate = new Date(Date.UTC(todayDate.getUTCFullYear(), todayDate.getUTCMonth() + 1, 0));
    const monthEndStr = monthEndDate.toISOString().slice(0, 10);
    const lastMonthDate = new Date(Date.UTC(todayDate.getUTCFullYear(), todayDate.getUTCMonth() - 1, 1));
    const lastMonthEndDate = new Date(Date.UTC(todayDate.getUTCFullYear(), todayDate.getUTCMonth(), 0));
    const lastMonthStartStr = lastMonthDate.toISOString().slice(0, 10);
    const lastMonthEndStr = lastMonthEndDate.toISOString().slice(0, 10);

    const isInPeriod = (dateStr: string) => {
      if (period === 'all_time') return true;
      const d = dateStr.split('T')[0];
      if (period === 'today') return d === todayStr;
      if (period === 'week') return d >= weekStartStr && d <= todayStr;
      if (period === 'month') return d >= monthStartStr && d <= monthEndStr;
      if (period === 'last_month') return d >= lastMonthStartStr && d <= lastMonthEndStr;
      if (period === 'custom' && customStart && customEnd) {
        return d >= customStart && d <= customEnd;
      }
      return true;
    };

    // Single centralized eligibility predicate so Gross Collections, Net Patient Collections,
    // Insurance Collections, Method Distribution, and Net Cash Flow ALWAYS reconcile exactly.
    // Includes 'Partially Refunded' original incoming deposits (e.g. ₹25,000 deposit with ₹5,000
    // completed refund recorded separately), preventing the previous ₹1,60,000 mismatch.
    const isEligibleIncomingTxn = (t: FinancialTransaction) =>
      (t.transactionType === 'Patient Payment' || t.transactionType === 'Insurance Settlement') &&
      (t.status === 'Completed' || t.status === 'Partially Refunded');

    // Filter transactions by period
    const periodTxns = this.transactions.filter((t) => isInPeriod(t.date));

    // Incoming eligible payments received in period (Patient Payment + Insurance Settlement)
    const incomingCompletedTxns = periodTxns.filter(isEligibleIncomingTxn);
    const grossPaymentsReceived = incomingCompletedTxns.reduce((sum, t) => sum + t.amount, 0);

    // Patient payments only in period
    const patientCompletedTxns = incomingCompletedTxns.filter(
      (t) => t.transactionType === 'Patient Payment'
    );
    const patientPaymentsInPeriod = patientCompletedTxns.reduce((sum, t) => sum + t.amount, 0);

    // Completed refunds in period (pending refunds are tracked separately)
    const refundTxns = periodTxns.filter((t) => t.transactionType === 'Refund' && t.status === 'Completed');
    const refundsIssued = refundTxns.reduce((sum, t) => sum + t.amount, 0);

    // Net patient collections = eligible patient payments - completed refunds
    const netPatientCollections = patientPaymentsInPeriod - refundsIssued;

    // Eligible Insurance Settlements received in period
    const insSettledTxns = incomingCompletedTxns.filter(
      (t) => t.transactionType === 'Insurance Settlement'
    );
    const insuranceReimbursementsReceived = insSettledTxns.reduce((sum, t) => sum + t.amount, 0);

    // Hospital Expenses completed in period
    const periodExpenses = this.expenses.filter((e) => isInPeriod(e.expenseDate));
    const completedExpenses = periodExpenses.filter((e) => e.status === 'Completed');
    const hospitalExpenses = completedExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Net Cash Flow = Gross Eligible Collections - Completed Refunds - Paid Operating Expenses
    const netCashFlow = (grossPaymentsReceived - refundsIssued) - hospitalExpenses;

    // Period-independent cumulative balance sheet numbers using the same centralized predicate
    const txnsToday = this.transactions.filter(
      (t) => t.date.split('T')[0] === todayStr && isEligibleIncomingTxn(t)
    );
    const paymentsReceivedToday = txnsToday.reduce((sum, t) => sum + t.amount, 0);

    const txnsWeek = this.transactions.filter((t) => {
      const d = t.date.split('T')[0];
      return d >= weekStartStr && d <= todayStr && isEligibleIncomingTxn(t);
    });
    const paymentsReceivedThisWeek = txnsWeek.reduce((sum, t) => sum + t.amount, 0);

    const txnsMonth = this.transactions.filter((t) => {
      const d = t.date.split('T')[0];
      return d >= monthStartStr && d <= monthEndStr && isEligibleIncomingTxn(t);
    });
    const paymentsReceivedThisMonth = txnsMonth.reduce((sum, t) => sum + t.amount, 0);

    // Total payments received overall across entire hospital history
    const allCompletedIncoming = this.transactions.filter(isEligibleIncomingTxn);
    const totalPaymentsReceivedOverall = allCompletedIncoming.reduce((sum, t) => sum + t.amount, 0);

    // Total patient billings: Gross billings generated across all hospital invoices
    const totalPatientBillings = this.invoices.reduce((sum, inv) => sum + inv.netAmount, 0);

    const expToday = this.expenses.filter((e) => e.expenseDate === todayStr && e.status === 'Completed');
    const hospitalExpensesToday = expToday.reduce((sum, e) => sum + e.amount, 0);

    const expWeek = this.expenses.filter((e) => e.expenseDate >= weekStartStr && e.expenseDate <= todayStr && e.status === 'Completed');
    const hospitalExpensesThisWeek = expWeek.reduce((sum, e) => sum + e.amount, 0);

    const expMonth = this.expenses.filter((e) => e.expenseDate >= monthStartStr && e.expenseDate <= monthEndStr && e.status === 'Completed');
    const hospitalExpensesThisMonth = expMonth.reduce((sum, e) => sum + e.amount, 0);

    const allCompletedExp = this.expenses.filter((e) => e.status === 'Completed');
    const totalExpensesPaidOverall = allCompletedExp.reduce((sum, e) => sum + e.amount, 0);

    // Total outstanding patient balances: amount owed by patients across all invoices
    const totalOutstandingPatientBalances = this.invoices.reduce((sum, inv) => {
      const netPaid = Math.max(0, inv.amountPaidByPatient - inv.refundedAmount);
      const remainingPat = Math.max(0, inv.patientResponsibility - netPaid);
      return sum + remainingPat;
    }, 0);

    // Outstanding insurance receivables: approved or submitted insurance claims not yet received
    const outstandingInsuranceReceivables = this.insuranceClaims.reduce((sum, clm) => {
      if (clm.status === 'Approved' || clm.status === 'Payment Pending' || clm.status === 'Partially Approved' || clm.status === 'Under Review' || clm.status === 'Submitted') {
        const claimUnreceived = Math.max(0, (clm.approvedAmount > 0 ? clm.approvedAmount : clm.claimAmount) - clm.amountReceived);
        return sum + claimUnreceived;
      }
      return sum;
    }, 0);

    // Insurance money actually received into bank across all claims
    const insuranceMoneyActuallyReceived = this.insuranceClaims.reduce((sum, clm) => sum + clm.amountReceived, 0);

    // Pending refunds
    const pendingRefundsList = this.refundRecords.filter((r) => r.status === 'Requested' || r.status === 'Processing');
    const pendingRefundsCount = pendingRefundsList.length;
    const pendingRefundsAmount = pendingRefundsList.reduce((sum, r) => sum + r.refundAmount, 0);

    // Discharged patients with unsettled bills
    const dischargedUnsettled = this.patients.filter((p) => {
      if (p.admissionStatus !== 'post_discharge') return false;
      const inv = this.invoices.find((i) => i.patientId === p.id);
      return inv && inv.outstandingBalance > 0;
    });
    const dischargedPatientsWithUnsettledBillsCount = dischargedUnsettled.length;
    const dischargedPatientsWithUnsettledBillsAmount = dischargedUnsettled.reduce((sum, p) => {
      const inv = this.invoices.find((i) => i.patientId === p.id);
      return sum + (inv ? inv.outstandingBalance : 0);
    }, 0);

    // Insurance claims pending review count & amount
    const pendingReviewClaims = this.insuranceClaims.filter(
      (c) => c.status === 'Submitted' || c.status === 'Under Review' || c.status === 'Documentation Required'
    );
    const insuranceClaimsPendingReviewCount = pendingReviewClaims.length;
    const insuranceClaimsPendingReviewAmount = pendingReviewClaims.reduce((sum, c) => sum + c.claimAmount, 0);

    // Payment method distribution in period
    const methodMap: Record<PaymentMethod, { amount: number; count: number }> = {
      'UPI': { amount: 0, count: 0 },
      'Credit Card': { amount: 0, count: 0 },
      'Debit Card': { amount: 0, count: 0 },
      'Cash': { amount: 0, count: 0 },
      'Cheque': { amount: 0, count: 0 },
      'Bank Transfer': { amount: 0, count: 0 },
      'IMPS': { amount: 0, count: 0 },
      'Online Payment Gateway': { amount: 0, count: 0 },
      'Insurance Settlement': { amount: 0, count: 0 },
      'Advance Deposit': { amount: 0, count: 0 },
      'Other': { amount: 0, count: 0 }
    };

    incomingCompletedTxns.forEach((t) => {
      if (methodMap[t.paymentMethod]) {
        methodMap[t.paymentMethod].amount += t.amount;
        methodMap[t.paymentMethod].count += 1;
      }
    });

    // Expenses breakdown by category in period
    const expenseCategoryMap: Record<string, number> = {};
    completedExpenses.forEach((e) => {
      expenseCategoryMap[e.category] = (expenseCategoryMap[e.category] || 0) + e.amount;
    });

    // Insurance status overview (all claims)
    const insuranceStatusMap: Record<InsuranceClaimStatus, { count: number; amount: number }> = {
      'Not Started': { count: 0, amount: 0 },
      'Documentation Required': { count: 0, amount: 0 },
      'Ready to Submit': { count: 0, amount: 0 },
      'Submitted': { count: 0, amount: 0 },
      'Under Review': { count: 0, amount: 0 },
      'Approved': { count: 0, amount: 0 },
      'Partially Approved': { count: 0, amount: 0 },
      'Rejected': { count: 0, amount: 0 },
      'Payment Pending': { count: 0, amount: 0 },
      'Settled': { count: 0, amount: 0 }
    };

    this.insuranceClaims.forEach((c) => {
      if (insuranceStatusMap[c.status]) {
        insuranceStatusMap[c.status].count += 1;
        insuranceStatusMap[c.status].amount += c.claimAmount;
      }
    });

    return {
      period,
      grossPaymentsReceived,
      netPatientCollections,
      refundsIssued,
      hospitalExpenses,
      insuranceReimbursementsReceived,
      netCashFlow,
      totalPatientBillings,
      paymentsReceivedToday,
      paymentsReceivedThisWeek,
      paymentsReceivedThisMonth,
      totalPaymentsReceivedOverall,
      hospitalExpensesToday,
      hospitalExpensesThisWeek,
      hospitalExpensesThisMonth,
      totalExpensesPaidOverall,
      totalOutstandingPatientBalances,
      outstandingInsuranceReceivables,
      insuranceMoneyActuallyReceived,
      pendingRefundsCount,
      pendingRefundsAmount,
      dischargedPatientsWithUnsettledBillsCount,
      dischargedPatientsWithUnsettledBillsAmount,
      insuranceClaimsPendingReviewCount,
      insuranceClaimsPendingReviewAmount,
      methodDistribution: methodMap,
      expenseCategoryBreakdown: expenseCategoryMap,
      insuranceStatusOverview: insuranceStatusMap,
      transactionsCount: incomingCompletedTxns.length,
      expensesCount: completedExpenses.length
    };
  }

  /**
   * Returns actual daily eligible inflows and paid expenses for the trailing N days
   * ending on the shared simulated clinical date (no fabricated trend multipliers).
   */
  getDailyFinancialSeries(days: number = 7): Array<{
    date: string;
    label: string;
    inflow: number;
    refunds: number;
    expenses: number;
  }> {
    const todayStr = this.getSimulatedDate();
    const todayDate = new Date(`${todayStr}T12:00:00Z`);
    const result: Array<{ date: string; label: string; inflow: number; refunds: number; expenses: number }> = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(todayDate.getTime() - i * 24 * 60 * 60 * 1000);
      const dateKey = d.toISOString().slice(0, 10);
      const shortLabel = new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        timeZone: 'UTC'
      }).format(d);

      const inflow = this.transactions
        .filter(
          (t) =>
            t.date.split('T')[0] === dateKey &&
            (t.transactionType === 'Patient Payment' || t.transactionType === 'Insurance Settlement') &&
            (t.status === 'Completed' || t.status === 'Partially Refunded')
        )
        .reduce((sum, t) => sum + t.amount, 0);

      const refunds = this.transactions
        .filter(
          (t) =>
            t.date.split('T')[0] === dateKey &&
            t.transactionType === 'Refund' &&
            t.status === 'Completed'
        )
        .reduce((sum, t) => sum + t.amount, 0);

      const expenses = this.expenses
        .filter((e) => e.expenseDate === dateKey && e.status === 'Completed')
        .reduce((sum, e) => sum + e.amount, 0);

      result.push({
        date: dateKey,
        label: i === 0 ? `${shortLabel} (Today)` : shortLabel,
        inflow,
        refunds,
        expenses
      });
    }

    return result;
  }

  // --- PART C: RECEIPT REVIEW WORKFLOW ---
  acceptReceipt(receiptId: string, reviewerName: string, notes?: string): { success: boolean; error?: string } {
    const receipt = this.receipts.find((r) => r.id === receiptId || r.receiptNumber === receiptId);
    if (!receipt) {
      return { success: false, error: 'Receipt record not found.' };
    }

    if (receipt.reviewStatus === 'Accepted') {
      return { success: false, error: 'Receipt is already marked as Accepted.' };
    }

    const prevStatus = receipt.reviewStatus;
    receipt.reviewStatus = 'Accepted';
    receipt.reviewedBy = reviewerName;
    receipt.reviewedAt = new Date().toISOString();
    if (notes) {
      receipt.reviewNotes = notes;
    }

    receipt.reviewHistory.unshift({
      id: `rev_hist_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      previousStatus: prevStatus,
      newStatus: 'Accepted',
      reviewer: reviewerName,
      timestamp: new Date().toISOString(),
      notes: notes || 'Receipt reviewed and approved by Hospital Administration'
    });

    // NOTE: Keep receipt review status strictly separate from payment status!
    // Payment status remains unchanged (e.g., if Completed it stays Completed; if Pending it stays Pending).

    this.persistFinanceState();

    this.logAccessAudit(
      receipt.patientId,
      reviewerName,
      this.currentUser.id,
      this.currentUser.role,
      'Hospital Finance Administration',
      `Accepted receipt review for ${receipt.receiptNumber} (${receipt.patientName}, ₹${receipt.amount.toLocaleString()})`
    );

    this.notify();
    return { success: true };
  }

  rejectReceipt(receiptId: string, reviewerName: string, reason: string): { success: boolean; error?: string } {
    const receipt = this.receipts.find((r) => r.id === receiptId || r.receiptNumber === receiptId);
    if (!receipt) {
      return { success: false, error: 'Receipt record not found.' };
    }

    if (!reason || !reason.trim()) {
      return { success: false, error: 'Please provide a valid rejection reason.' };
    }

    const prevStatus = receipt.reviewStatus;
    receipt.reviewStatus = 'Rejected';
    receipt.reviewedBy = reviewerName;
    receipt.reviewedAt = new Date().toISOString();
    receipt.reviewNotes = reason;

    receipt.reviewHistory.unshift({
      id: `rev_hist_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      previousStatus: prevStatus,
      newStatus: 'Rejected',
      reviewer: reviewerName,
      timestamp: new Date().toISOString(),
      notes: reason
    });

    this.persistFinanceState();

    this.logAccessAudit(
      receipt.patientId,
      reviewerName,
      this.currentUser.id,
      this.currentUser.role,
      'Hospital Finance Administration',
      `Rejected receipt review for ${receipt.receiptNumber} (${receipt.patientName}). Reason: "${reason}"`
    );

    this.notify();
    return { success: true };
  }

  reopenReceipt(receiptId: string, reviewerName: string, notes?: string): { success: boolean; error?: string } {
    const receipt = this.receipts.find((r) => r.id === receiptId || r.receiptNumber === receiptId);
    if (!receipt) {
      return { success: false, error: 'Receipt record not found.' };
    }

    const prevStatus = receipt.reviewStatus;
    receipt.reviewStatus = 'Pending Review';
    receipt.reviewedBy = reviewerName;
    receipt.reviewedAt = new Date().toISOString();
    receipt.reviewNotes = notes || 'Receipt reopened for re-verification';

    receipt.reviewHistory.unshift({
      id: `rev_hist_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      previousStatus: prevStatus,
      newStatus: 'Pending Review',
      reviewer: reviewerName,
      timestamp: new Date().toISOString(),
      notes: notes || 'Reopened for review'
    });

    this.persistFinanceState();
    this.notify();
    return { success: true };
  }

  // --- HOSPITAL EXPENSES ACTIONS ---
  addHospitalExpense(params: Omit<HospitalExpense, 'id'>): HospitalExpense {
    const id = `exp_${Date.now()}`;
    const newExpense: HospitalExpense = {
      ...params,
      id
    };

    this.expenses.unshift(newExpense);

    // Also record transaction if completed
    if (newExpense.status === 'Completed') {
      this.transactions.unshift({
        id: `txn_${Date.now()}`,
        transactionType: 'Hospital Expense',
        amount: newExpense.amount,
        date: newExpense.expenseDate + 'T12:00:00Z',
        paymentMethod: newExpense.paymentMethod,
        status: 'Completed',
        paymentReference: `EXP-REF-${newExpense.invoiceReference}`,
        payerOrPayee: newExpense.supplierOrPayee,
        recordedBy: newExpense.recordedBy,
        notes: newExpense.description
      });
    }

    this.persistFinanceState();

    this.logAccessAudit(
      'finance_audit',
      this.currentUser.name,
      this.currentUser.id,
      this.currentUser.role,
      'Hospital Finance & Treasury',
      `Added operating expense: ${newExpense.category} - ₹${newExpense.amount.toLocaleString()} to ${newExpense.supplierOrPayee}`
    );

    this.notify();
    return newExpense;
  }

  updateHospitalExpense(
    expenseId: string,
    updates: Partial<HospitalExpense>,
    updatedBy: string,
    reason: string
  ): boolean {
    const expense = this.expenses.find((e) => e.id === expenseId);
    if (!expense) return false;

    if (!expense.auditHistory) {
      expense.auditHistory = [];
    }

    expense.auditHistory.unshift({
      id: `exp_aud_${Date.now()}`,
      modifiedAt: new Date().toISOString(),
      modifiedBy: updatedBy,
      previousAmount: expense.amount,
      newAmount: updates.amount !== undefined ? updates.amount : expense.amount,
      previousCategory: expense.category,
      newCategory: updates.category || expense.category,
      reason
    });

    Object.assign(expense, updates);
    this.persistFinanceState();
    this.notify();
    return true;
  }

  // --- INSURANCE MANAGEMENT ACTIONS ---
  updateInsuranceClaimStatus(
    claimId: string,
    newStatus: InsuranceClaimStatus,
    updatedBy: string,
    reason?: string,
    approvedAmount?: number,
    amountReceived?: number
  ): boolean {
    const claim = this.insuranceClaims.find((c) => c.id === claimId || c.claimNumber === claimId);
    if (!claim) return false;

    const prevStatus = claim.status;
    claim.status = newStatus;
    claim.lastUpdatedDate = new Date().toISOString().split('T')[0];

    if (approvedAmount !== undefined) {
      claim.approvedAmount = approvedAmount;
    }
    if (amountReceived !== undefined) {
      claim.amountReceived = amountReceived;
    }

    if (!claim.auditHistory) {
      claim.auditHistory = [];
    }

    claim.auditHistory.unshift({
      id: `clm_aud_${Date.now()}`,
      previousStatus: prevStatus,
      newStatus,
      updatedBy,
      timestamp: new Date().toISOString(),
      reason: reason || `Claim status transitioned to ${newStatus}`
    });

    // If settled and amount received, record financial transaction and update invoice!
    if (newStatus === 'Settled' && claim.amountReceived > 0) {
      this.transactions.unshift({
        id: `txn_ins_${Date.now()}`,
        transactionType: 'Insurance Settlement',
        amount: claim.amountReceived,
        date: new Date().toISOString(),
        paymentMethod: 'Insurance Settlement',
        status: 'Completed',
        patientId: claim.patientId,
        patientName: claim.patientName,
        invoiceId: claim.invoiceId,
        invoiceNumber: claim.invoiceNumber,
        encounterId: claim.encounterId,
        paymentReference: `NEFT/SETTLE/${claim.claimNumber}`,
        payerOrPayee: claim.insurerName,
        recordedBy: updatedBy,
        notes: `Insurance claim settled for ${claim.patientName} (${claim.claimNumber})`
      });

      const inv = this.invoices.find((i) => i.id === claim.invoiceId);
      if (inv) {
        inv.amountPaidByInsurance = claim.amountReceived;
        const netPatPaid = Math.max(0, inv.amountPaidByPatient - inv.refundedAmount);
        inv.outstandingBalance = Math.max(0, inv.netAmount - netPatPaid - inv.amountPaidByInsurance);
        if (inv.outstandingBalance <= 0) {
          inv.status = 'Paid';
        } else {
          inv.status = 'Partially Paid';
        }
      }
    }

    this.persistFinanceState();

    this.logAccessAudit(
      claim.patientId,
      updatedBy,
      this.currentUser.id,
      this.currentUser.role,
      'Insurance Credentialing & Billing Desk',
      `Updated insurance claim ${claim.claimNumber} status to ${newStatus} (${claim.insurerName})`
    );

    this.notify();
    return true;
  }

  // --- RECORD PATIENT PAYMENT ACTION ---
  recordPatientPayment(
    patientId: string,
    invoiceId: string,
    amount: number,
    method: PaymentMethod,
    recordedBy: string,
    reference?: string
  ): { success: boolean; receipt?: HospitalReceipt; error?: string } {
    const inv = this.invoices.find((i) => i.id === invoiceId);
    if (!inv) {
      return { success: false, error: 'Invoice not found.' };
    }

    if (amount <= 0) {
      return { success: false, error: 'Payment amount must be greater than zero.' };
    }

    const txnId = `txn_${Date.now()}`;
    const rcptNum = `RCP-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const rcptId = `rcpt_${Date.now()}`;
    const dateStr = new Date().toISOString();

    const newTxn: FinancialTransaction = {
      id: txnId,
      transactionType: 'Patient Payment',
      amount,
      date: dateStr,
      paymentMethod: method,
      status: 'Completed',
      patientId: inv.patientId,
      patientName: inv.patientName,
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      encounterId: inv.encounterId,
      receiptNumber: rcptNum,
      paymentReference: reference || `${method}: ref_${Math.random().toString(36).substring(2, 8)}`,
      payerOrPayee: inv.patientName,
      recordedBy,
      notes: 'Patient co-payment received at cashier desk'
    };

    const newReceipt: HospitalReceipt = {
      id: rcptId,
      receiptNumber: rcptNum,
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      transactionId: txnId,
      patientId: inv.patientId,
      patientName: inv.patientName,
      encounterId: inv.encounterId,
      date: dateStr,
      amount,
      paymentMethod: method,
      paymentStatus: 'Completed',
      reviewStatus: 'Pending Review',
      reviewHistory: [
        {
          id: `rh_${Date.now()}`,
          previousStatus: 'Pending Review',
          newStatus: 'Pending Review',
          reviewer: recordedBy,
          timestamp: dateStr,
          notes: 'Receipt generated upon payment receipt'
        }
      ],
      payerName: inv.patientName,
      paymentReference: newTxn.paymentReference,
      notes: 'Cashier desk receipt'
    };

    this.transactions.unshift(newTxn);
    this.receipts.unshift(newReceipt);
    inv.receiptIds.push(rcptId);
    inv.amountPaidByPatient += amount;
    inv.lastPaymentDate = dateStr;

    // Recalculate outstanding balance
    const netPatPaid = Math.max(0, inv.amountPaidByPatient - inv.refundedAmount);
    inv.outstandingBalance = Math.max(0, inv.netAmount - netPatPaid - inv.amountPaidByInsurance);
    if (inv.outstandingBalance <= 0) {
      inv.status = 'Paid';
    } else {
      inv.status = 'Partially Paid';
    }

    this.persistFinanceState();
    this.notify();
    return { success: true, receipt: newReceipt };
  }

  // Access audit logger
  logAccessAudit(patientId: string, name: string, userId: string, role: UserRole, department: string, purpose: string) {
    this.accessAudits.unshift({
      id: `aud_${Date.now()}`,
      patientId,
      accessedByUserId: userId,
      accessedByName: name,
      role,
      department,
      purpose,
      accessedAt: new Date().toISOString(),
      encounterId: this.getSelectedPatient().currentEncounterId
    });
  }

  addNotification(notification: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>): AppNotification {
    const newNotif: AppNotification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      isRead: false
    };
    this.notifications.unshift(newNotif);
    this.notify();
    return newNotif;
  }

  markNotificationRead(id: string) {
    const n = this.notifications.find((notif) => notif.id === id);
    if (n) {
      n.isRead = true;
      this.notify();
    }
  }

  markAllNotificationsRead() {
    this.notifications.forEach((n) => {
      n.isRead = true;
    });
    this.notify();
  }

  // --- Follow-up Messaging Methods ---
  sendPatientMessage(patientId: string, text: string, category?: PatientMessage['relatedCategory']): PatientMessage {
    const patient = this.patients.find((p) => p.id === patientId) || this.getSelectedPatient();
    const timeStr = 'Today ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg: PatientMessage = {
      id: `msg_pat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      patientId: patient.id,
      senderRole: 'patient',
      senderName: patient.name,
      text: text.trim(),
      timestamp: timeStr,
      isRead: false,
      relatedCategory: category || 'general'
    };

    this.messages.push(newMsg);
    this.persistMessagesState();

    this.logAccessAudit(
      patient.id,
      patient.name,
      patient.id,
      'patient',
      'Patient Communication Portal',
      `Sent follow-up message to attending physician ${patient.primaryDoctorName}`
    );

    this.notify();
    return newMsg;
  }

  getPatientMessages(patientId: string): PatientMessage[] {
    return this.messages.filter((m) => m.patientId === patientId);
  }


  getUnreadMessageCount(patientId?: string): number {
    if (patientId) {
      return this.messages.filter(
        (m) => m.patientId === patientId && !m.isRead && m.senderRole === 'patient'
      ).length;
    }
    const doctorPatientIds = new Set(this.getPatients('usr_doc_chen').map((p) => p.id));
    return this.messages.filter(
      (m) => doctorPatientIds.has(m.patientId) && !m.isRead && m.senderRole === 'patient'
    ).length;
  }

  sendDoctorReply(patientId: string, text: string): PatientMessage {
    const timeStr = 'Today ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Automatically mark patient messages as read when doctor replies
    this.messages.forEach((m) => {
      if (m.patientId === patientId && m.senderRole === 'patient') {
        m.isRead = true;
      }
    });

    const replyMsg: PatientMessage = {
      id: `msg_doc_${Date.now()}`,
      patientId,
      senderRole: 'doctor',
      senderName: this.currentUser.name || 'Dr. Alistair Chen, MD',
      text: text.trim(),
      timestamp: timeStr,
      isRead: true,
      relatedCategory: 'general'
    };

    this.messages.push(replyMsg);
    this.persistMessagesState();

    this.logAccessAudit(
      patientId,
      this.currentUser.name,
      this.currentUser.id,
      'doctor',
      'Doctor Follow-up Inbox',
      `Sent clinical follow-up reply to patient`
    );

    this.notify();
    return replyMsg;
  }

  markMessagesAsRead(patientId: string): void {
    let updated = false;
    this.messages.forEach((m) => {
      if (m.patientId === patientId && !m.isRead && m.senderRole === 'patient') {
        m.isRead = true;
        updated = true;
      }
    });
    if (updated) {
      this.persistMessagesState();
      this.notify();
    }
  }

  sendPrescriptionCardMessage(
    patientId: string,
    prescriptionId: string,
    prescriptionSummaryText: string,
    items: Array<{
      name: string;
      dosage: string;
      frequencyDescription: string;
      durationDays: number;
      instructions: string;
      foodInteraction?: string;
    }>
  ): PatientMessage {
    const timeStr = 'Today ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const doctorName = this.currentUser.name || 'Dr. Alistair Chen, MD';

    const cardMsg: PatientMessage = {
      id: `msg_rx_card_${Date.now()}`,
      patientId,
      senderRole: 'doctor',
      senderName: doctorName,
      text: prescriptionSummaryText,
      timestamp: timeStr,
      isRead: true,
      relatedCategory: 'medication',
      isPrescriptionCard: true,
      prescriptionId,
      prescriptionItems: items,
      isAddedToMedicines: false
    };

    this.messages.push(cardMsg);
    this.persistMessagesState();
    this.notify();
    return cardMsg;
  }

  markPrescriptionAddedToMedicines(messageId: string): void {
    const msg = this.messages.find((m) => m.id === messageId);
    if (msg && msg.isPrescriptionCard) {
      msg.isAddedToMedicines = true;
      this.persistMessagesState();
      this.notify();
    }
  }


  // --- Prescription Issue & Discontinuation Methods ---
  issuePrescription(payload: {
    patientId: string;
    doctorId?: string;
    diagnosis?: string;
    clinicalNotes?: string;
    medicines: Array<{
      name: string;
      genericName?: string;
      dosage: string;
      form?: 'tablet' | 'capsule' | 'injection' | 'syrup' | 'inhaler' | 'cream' | 'drops';
      unitLabel?: string;
      frequencyDescription?: string;
      timesPerDay?: number;
      scheduleTimes?: string[];
      doseQuantity?: number;
      durationDays?: number;
      instructions: string;
      warnings?: string;
      foodInteraction?: 'Take with food' | 'Take on empty stomach' | 'Take without regard to meals';
      colorTag?: string;
      pillShape?: 'round' | 'oval' | 'capsule';
    }>;
  }): PrescriptionMedication[] {
    const patient = this.patients.find((p) => p.id === payload.patientId) || this.getSelectedPatient();
    const doctor = this.doctors.find((d) => d.id === (payload.doctorId || this.currentUser.id)) || this.doctors[0];

    const prescriptionId = `rx_${Date.now()}`;
    const rxNumber = `RX-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const startDateStr = new Date().toISOString().split('T')[0];

    const createdMeds: PrescriptionMedication[] = payload.medicines.map((medItem, index) => {
      const durationDays = medItem.durationDays || 14;
      const endDateObj = new Date();
      endDateObj.setDate(endDateObj.getDate() + durationDays);
      const endDateStr = endDateObj.toISOString().split('T')[0];

      const dailyQuantity = Math.max(1, (medItem.timesPerDay || 1) * (medItem.doseQuantity || 1));
      const startingQuantity = dailyQuantity * durationDays;

      return {
        id: `med_rx_${Date.now()}_${index}`,
        patientId: patient.id,
        prescriptionId,
        rxNumber,
        name: medItem.name.trim(),
        genericName: (medItem.genericName || medItem.name).trim(),
        dosage: medItem.dosage.trim(),
        form: medItem.form || 'tablet',
        unitLabel: medItem.unitLabel || 'tablets',
        frequencyDescription: medItem.frequencyDescription || `${medItem.timesPerDay || 1} times daily`,
        timesPerDay: medItem.timesPerDay || 1,
        scheduleTimes: medItem.scheduleTimes && medItem.scheduleTimes.length > 0 ? medItem.scheduleTimes : ['08:00', '20:00'],
        doseQuantity: medItem.doseQuantity || 1,
        startingQuantity,
        recordedDosesTaken: 0,
        lowStockThresholdDays: 3,
        prescribingDoctor: {
          id: doctor.id,
          name: doctor.name,
          specialty: doctor.specialty,
          hospital: doctor.currentHospital || 'St. Jude Medical Center',
          license: doctor.licenseNumber || 'MD-84920'
        },
        startDate: startDateStr,
        endDate: endDateStr,
        durationDays,
        instructions: medItem.instructions.trim(),
        warnings: medItem.warnings || 'Take as directed by prescribing physician.',
        foodInteraction: medItem.foodInteraction || 'Take with food',
        sideEffects: ['Mild gastrointestinal discomfort', 'Mild drowsiness'],
        status: 'active',
        colorTag: medItem.colorTag || '#4f46e5',
        pillShape: medItem.pillShape || 'round'
      };
    });

    this.medications.unshift(...createdMeds);
    this.persistMedicationsState();

    // Record change audit
    this.recordChanges.unshift({
      id: `chg_rx_${Date.now()}`,
      patientId: patient.id,
      fieldName: 'Digital Prescription Issued',
      previousValue: 'None',
      newValue: `Rx #${rxNumber}: ${createdMeds.map((m) => m.name).join(', ')}`,
      changedByUserId: doctor.id,
      changedByName: doctor.name,
      role: 'doctor',
      timestamp: new Date().toISOString(),
      clinicalReason: payload.clinicalNotes || `Issued by ${doctor.name} for ${patient.diagnosis || 'Clinical treatment'}`,
      encounterId: patient.currentEncounterId
    });

    // Patient notification
    this.addNotification({
      recipientRole: 'patient',
      recipientId: patient.id,
      title: 'New Digital Prescription Issued',
      message: `Dr. ${doctor.name} has issued a new prescription (${createdMeds.map((m) => m.name).join(', ')}). Review your updated Medicines schedule.`,
      type: 'doctor_review',
      actionPayload: { patientId: patient.id }
    });

    this.logAccessAudit(
      patient.id,
      doctor.name,
      doctor.id,
      'doctor',
      'Clinical Pharmacy & Prescribing Desk',
      `Issued digital prescription ${rxNumber} (${createdMeds.length} items) for ${patient.name}`
    );

    this.notify();
    return createdMeds;
  }

  discontinueMedication(medicationId: string, reason?: string): boolean {
    const med = this.medications.find((m) => m.id === medicationId);
    if (!med) return false;

    med.status = 'discontinued';
    this.persistMedicationsState();

    this.recordChanges.unshift({
      id: `chg_disc_${Date.now()}`,
      patientId: med.patientId || this.selectedPatientId,
      fieldName: 'Prescription Discontinued',
      previousValue: `Active (${med.name})`,
      newValue: `Discontinued (${med.name})`,
      changedByUserId: this.currentUser.id,
      changedByName: this.currentUser.name,
      role: 'doctor',
      timestamp: new Date().toISOString(),
      clinicalReason: reason || 'Therapy discontinued by attending physician',
      encounterId: this.getSelectedPatient().currentEncounterId
    });

    this.notify();
    return true;
  }
}

export const healthStore = new HealthDataStore();


