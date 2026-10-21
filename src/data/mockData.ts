import {
  UserProfile,
  UserAccount,
  Patient,
  PrescriptionMedication,
  CareTask,
  MedicalReport,
  PatientJourneyEvent,
  ConsentRecord,
  EmergencyContact,
  AccessAuditEvent,
  MedicalRecordChangeEvent,
  AppNotification,
  Appointment,
  MARItem,
  ClinicalVitalRecord,
  PatientWellbeingCheckIn
} from '../types';

export const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: 'usr_pat_david',
    name: 'David Vance',
    email: 'patient@aegishealth.demo',
    password: 'Patient@123',
    role: 'patient',
    department: 'Outpatient Care',
    phone: '+1 (555) 392-8192',
    hospitalName: 'St. Jude Metropolitan Medical Center',
    verificationStatus: 'verified',
    registeredDate: '2026-01-15',
    hasBiometricsEnrolled: true,
    biometricId: 'bio_vance_face_01',
    title: 'Post-Op Patient',
    mrn: '#PT-84291'
  },
  {
    id: 'usr_doc_chen',
    name: 'Dr. Alistair Chen, MD',
    email: 'doctor@aegishealth.demo',
    password: 'Doctor@123',
    role: 'doctor',
    department: 'General & Hepato-Pancreato-Biliary Surgery',
    licenseNumber: 'MD-849204-GA',
    phone: '+1 (555) 782-9901',
    hospitalName: 'St. Jude Metropolitan Medical Center',
    verificationStatus: 'verified',
    licenseVerificationDate: '2026-03-01',
    registeredDate: '2024-08-10',
    hasBiometricsEnrolled: true,
    biometricId: 'bio_chen_touch_02',
    title: 'Attending Surgeon & Medical Director'
  },
  {
    id: 'usr_nur_rostova',
    name: 'Elena Rostova, RN',
    email: 'nurse@aegishealth.demo',
    password: 'Nurse@123',
    role: 'nurse',
    department: 'Post-Surgical Inpatient Ward 4B',
    licenseNumber: 'RN-382910-GA',
    phone: '+1 (555) 438-1194',
    hospitalName: 'St. Jude Metropolitan Medical Center',
    verificationStatus: 'verified',
    licenseVerificationDate: '2026-02-14',
    registeredDate: '2025-01-20',
    hasBiometricsEnrolled: true,
    biometricId: 'bio_rostova_touch_03',
    title: 'Ward Charge Nurse & Clinical Specialist'
  },
  {
    id: 'usr_adm_thorne',
    name: 'Marcus Thorne, MHA',
    email: 'admin@aegishealth.demo',
    password: 'Admin@123',
    role: 'management',
    department: 'Hospital Administration & Patient Flow',
    licenseNumber: 'ADM-10294',
    phone: '+1 (555) 902-3341',
    hospitalName: 'St. Jude Metropolitan Medical Center',
    verificationStatus: 'verified',
    licenseVerificationDate: '2025-11-30',
    registeredDate: '2023-05-12',
    hasBiometricsEnrolled: false,
    title: 'VP of Hospital Administration'
  },
  {
    id: 'usr_doc_pending',
    name: 'Dr. Sarah Jenkins, MD',
    email: 'pending.doctor@aegishealth.demo',
    password: 'Doctor@123',
    role: 'doctor',
    department: 'Cardiology Fellowship',
    licenseNumber: 'MD-PENDING-99',
    phone: '+1 (555) 674-8821',
    hospitalName: 'St. Jude Metropolitan Medical Center',
    verificationStatus: 'pending_verification',
    registeredDate: '2026-10-08',
    hasBiometricsEnrolled: false,
    title: 'Cardiology Fellow (Pending Credentialing Committee)'
  }
];

import {
  DEMO_DOCTORS,
  DEMO_NURSES,
  DEMO_DEPARTMENTS,
  DEMO_AFFILIATIONS,
  DEMO_PATIENTS_EXTENDED
} from './hospitalDirectoryData';

export {
  DEMO_DOCTORS,
  DEMO_NURSES,
  DEMO_DEPARTMENTS,
  DEMO_AFFILIATIONS
};

export const DEMO_USERS: UserProfile[] = DEMO_ACCOUNTS;

export const DEMO_PATIENTS: Patient[] = DEMO_PATIENTS_EXTENDED;

export const DEMO_MEDICATIONS: PrescriptionMedication[] = [
  {
    id: 'med_cipro_500',
    prescriptionId: 'rx_849201',
    rxNumber: 'RX-2026-88192',
    name: 'Ciprofloxacin',
    genericName: 'Ciprofloxacin Hydrochloride',
    brandName: 'Cipro',
    dosage: '500 mg',
    form: 'tablet',
    unitLabel: 'tablets',
    frequencyDescription: 'Twice daily with a full glass of water (08:00, 20:00)',
    timesPerDay: 2,
    scheduleTimes: ['08:00', '20:00'],
    doseQuantity: 1,
    startingQuantity: 28,
    recordedDosesTaken: 20,
    physicalStockOverride: 8,
    lastStockUpdateDate: '2026-10-10T02:00:00Z',
    lowStockThresholdDays: 3,
    prescribingDoctor: {
      id: 'usr_doc_chen',
      name: 'Dr. Alistair Chen, MD',
      specialty: 'General & Hepato-Pancreato-Biliary Surgery',
      hospital: 'St. Jude Metropolitan Medical Center',
      license: 'MD-849204-GA'
    },
    startDate: '2026-10-06',
    endDate: '2026-10-14',
    durationDays: 8,
    instructions: 'Take 1 tablet every 12 hours. Complete the entire antimicrobial course even if symptoms have cleared. Avoid dairy or antacids within 2 hours of dose.',
    warnings: 'May cause tendon discomfort or photosensitivity. Drink plenty of fluids.',
    foodInteraction: 'Take without regard to meals',
    sideEffects: ['Mild nausea', 'Headache', 'Dizziness', 'Photosensitivity'],
    status: 'active',
    colorTag: 'teal',
    pillShape: 'oval'
  },
  {
    id: 'med_cocodamol_30_500',
    prescriptionId: 'rx_849201',
    rxNumber: 'RX-2026-88193',
    name: 'Acetaminophen / Codeine',
    genericName: 'Co-Codamol (30 mg / 500 mg)',
    brandName: 'Tylenol #3',
    dosage: '30 / 500 mg',
    form: 'tablet',
    unitLabel: 'tablets',
    frequencyDescription: 'Every 8 hours as needed for surgical site pain (08:00, 14:00, 21:00)',
    timesPerDay: 3,
    scheduleTimes: ['08:00', '14:00', '21:00'],
    doseQuantity: 1,
    startingQuantity: 30,
    recordedDosesTaken: 24,
    physicalStockOverride: 4, // 4 tablets left / 3 per day = 1.3 days left! CRITICAL LOW STOCK
    lastStockUpdateDate: '2026-10-10T03:30:00Z',
    lowStockThresholdDays: 3,
    prescribingDoctor: {
      id: 'usr_doc_chen',
      name: 'Dr. Alistair Chen, MD',
      specialty: 'General & Hepato-Pancreato-Biliary Surgery',
      hospital: 'St. Jude Metropolitan Medical Center',
      license: 'MD-849204-GA'
    },
    startDate: '2026-10-06',
    endDate: '2026-10-13',
    durationDays: 7,
    instructions: 'Take 1 tablet with water. Do not exceed 4 tablets in 24 hours. Do not combine with other acetaminophen-containing medications.',
    warnings: 'May cause drowsiness. Avoid driving or operating machinery. Avoid alcohol completely.',
    foodInteraction: 'Take with food',
    sideEffects: ['Drowsiness', 'Constipation', 'Dry mouth'],
    status: 'active',
    colorTag: 'amber',
    pillShape: 'round'
  },
  {
    id: 'med_pantoprazole_40',
    prescriptionId: 'rx_849201',
    rxNumber: 'RX-2026-88194',
    name: 'Pantoprazole Sodium',
    genericName: 'Pantoprazole Delayed-Release',
    brandName: 'Protonix',
    dosage: '40 mg',
    form: 'tablet',
    unitLabel: 'tablets',
    frequencyDescription: 'Once daily in the morning 30 minutes before breakfast (07:30)',
    timesPerDay: 1,
    scheduleTimes: ['07:30'],
    doseQuantity: 1,
    startingQuantity: 30,
    recordedDosesTaken: 8,
    physicalStockOverride: 22,
    lastStockUpdateDate: '2026-10-09T08:00:00Z',
    lowStockThresholdDays: 3,
    prescribingDoctor: {
      id: 'usr_doc_chen',
      name: 'Dr. Alistair Chen, MD',
      specialty: 'General & Hepato-Pancreato-Biliary Surgery',
      hospital: 'St. Jude Metropolitan Medical Center',
      license: 'MD-849204-GA'
    },
    startDate: '2026-10-06',
    endDate: '2026-11-05',
    durationDays: 30,
    instructions: 'Swallow whole with water 30 minutes prior to morning meal. Do not crush, chew, or split the delayed-release tablet.',
    warnings: 'Long-term acid suppression monitoring.',
    foodInteraction: 'Take on empty stomach',
    sideEffects: ['Mild headache', 'Abdominal bloating'],
    status: 'active',
    colorTag: 'emerald',
    pillShape: 'oval'
  },
  {
    id: 'med_enoxaparin_40',
    prescriptionId: 'rx_849201',
    rxNumber: 'RX-2026-88195',
    name: 'Enoxaparin Sodium',
    genericName: 'Low Molecular Weight Heparin',
    brandName: 'Lovenox',
    dosage: '40 mg / 0.4 mL',
    form: 'injection',
    unitLabel: 'syringes',
    frequencyDescription: 'Once daily subcutaneous injection into abdominal wall (20:00)',
    timesPerDay: 1,
    scheduleTimes: ['20:00'],
    doseQuantity: 1,
    startingQuantity: 7,
    recordedDosesTaken: 4,
    physicalStockOverride: 3,
    lastStockUpdateDate: '2026-10-09T20:00:00Z',
    lowStockThresholdDays: 2,
    prescribingDoctor: {
      id: 'usr_doc_chen',
      name: 'Dr. Alistair Chen, MD',
      specialty: 'General & Hepato-Pancreato-Biliary Surgery',
      hospital: 'St. Jude Metropolitan Medical Center',
      license: 'MD-849204-GA'
    },
    startDate: '2026-10-06',
    endDate: '2026-10-13',
    durationDays: 7,
    instructions: 'Administer deep subcutaneous injection alternating between left and right anterolateral abdominal wall. Do not expel air bubble before injecting.',
    warnings: 'Watch for unexplained bruising or bleeding gums.',
    foodInteraction: 'Take without regard to meals',
    sideEffects: ['Mild bruising at injection site', 'Hematoma'],
    status: 'active',
    colorTag: 'indigo',
    pillShape: 'capsule'
  },
  {
    id: 'med_metronidazole_400',
    prescriptionId: 'rx_849180',
    rxNumber: 'RX-2026-88011',
    name: 'Metronidazole',
    genericName: 'Metronidazole',
    brandName: 'Flagyl',
    dosage: '400 mg',
    form: 'tablet',
    unitLabel: 'tablets',
    frequencyDescription: 'Three times daily with food (08:00, 14:00, 20:00)',
    timesPerDay: 3,
    scheduleTimes: ['08:00', '14:00', '20:00'],
    doseQuantity: 1,
    startingQuantity: 15,
    recordedDosesTaken: 15,
    physicalStockOverride: 0,
    lastStockUpdateDate: '2026-10-08T20:00:00Z',
    lowStockThresholdDays: 2,
    prescribingDoctor: {
      id: 'usr_doc_chen',
      name: 'Dr. Alistair Chen, MD',
      specialty: 'General & Hepato-Pancreato-Biliary Surgery',
      hospital: 'St. Jude Metropolitan Medical Center',
      license: 'MD-849204-GA'
    },
    startDate: '2026-10-04',
    endDate: '2026-10-08',
    durationDays: 5,
    instructions: 'Course successfully concluded post-procedure.',
    warnings: 'Completed protocol.',
    foodInteraction: 'Take with food',
    sideEffects: ['Metallic taste'],
    status: 'completed',
    colorTag: 'slate',
    pillShape: 'round'
  }
];

export const DEMO_MAR_ITEMS: MARItem[] = [
  {
    id: 'mar_101',
    patientId: 'pat_david_vance',
    medicationId: 'med_pantoprazole_40',
    medicationName: 'Pantoprazole Sodium 40 mg',
    dosage: '40 mg Delayed-Release (1 tablet)',
    scheduledDate: '2026-10-10',
    scheduledTime: '07:30',
    status: 'administered',
    administeredTime: '2026-10-10T07:35:00Z',
    administeredByStaffId: 'usr_pat_david',
    administeredByStaffName: 'David Vance (Self-Administered at Home)',
    route: 'Oral (PO)',
    notes: 'Taken 30 min before light breakfast with water.',
    patientConfirmed: true
  },
  {
    id: 'mar_102',
    patientId: 'pat_david_vance',
    medicationId: 'med_cipro_500',
    medicationName: 'Ciprofloxacin 500 mg',
    dosage: '500 mg (1 tablet)',
    scheduledDate: '2026-10-10',
    scheduledTime: '08:00',
    status: 'administered',
    administeredTime: '2026-10-10T08:05:00Z',
    administeredByStaffId: 'usr_pat_david',
    administeredByStaffName: 'David Vance (Self-Administered)',
    route: 'Oral (PO)',
    notes: 'Swallowed with full glass of water. No gastric upset.',
    patientConfirmed: true
  },
  {
    id: 'mar_103',
    patientId: 'pat_david_vance',
    medicationId: 'med_cocodamol_30_500',
    medicationName: 'Co-Codamol 30/500 mg',
    dosage: '30 / 500 mg (1 tablet)',
    scheduledDate: '2026-10-10',
    scheduledTime: '14:00',
    status: 'scheduled',
    route: 'Oral (PO)',
    notes: 'Scheduled afternoon dose for surgical incision soreness.'
  },
  {
    id: 'mar_104',
    patientId: 'pat_david_vance',
    medicationId: 'med_cipro_500',
    medicationName: 'Ciprofloxacin 500 mg',
    dosage: '500 mg (1 tablet)',
    scheduledDate: '2026-10-10',
    scheduledTime: '20:00',
    status: 'scheduled',
    route: 'Oral (PO)',
    notes: 'Evening 12-hour interval dose.'
  },
  {
    id: 'mar_105',
    patientId: 'pat_david_vance',
    medicationId: 'med_enoxaparin_40',
    medicationName: 'Enoxaparin Sodium 40 mg',
    dosage: '40 mg / 0.4 mL (1 pre-filled syringe)',
    scheduledDate: '2026-10-10',
    scheduledTime: '20:00',
    status: 'scheduled',
    route: 'Subcutaneous (SC)',
    notes: 'Right lower abdominal quadrant site.'
  }
];

export const DEMO_CARE_TASKS: CareTask[] = [
  {
    id: 'task_wound_dress_401',
    patientId: 'pat_david_vance',
    patientName: 'David Vance',
    roomNumber: 'Ward 4B - Bed 412 (Home Monitoring)',
    assignedByDoctorId: 'usr_doc_chen',
    assignedByDoctorName: 'Dr. Alistair Chen, MD',
    assignedToStaffId: 'usr_nur_rostova',
    assignedToStaffName: 'Elena Rostova, RN',
    taskType: 'wound_dressing',
    careSetting: 'home_care_visit',
    title: 'Surgical Port Dressing Inspection & Antiseptic Cleanse',
    instructions: 'Inspect umbilical and subcostal trocar puncture sites. Assess for erythema, purulent drainage, or hematoma. Apply sterile microporous island dressing.',
    dueDate: '2026-10-10',
    dueTime: '09:00',
    status: 'staff_recorded_pending_patient', // WAITING FOR DAVID VANCE TO CONFIRM!
    priority: 'routine',
    completedAt: '2026-10-10T09:20:00Z',
    completedByStaffName: 'Elena Rostova, RN (Home Care Visit)',
    staffOutcomeNotes: 'All 4 trocar incision sites clean, dry, and coapted with Dermabond intact. No erythema or tenderness. Clean dressing reapplied.',
    requiresPatientConfirmation: true,
    confirmationDeadline: '2026-10-10T13:20:00Z' // 4-hour window
  },
  {
    id: 'task_cbc_lft_402',
    patientId: 'pat_david_vance',
    patientName: 'David Vance',
    roomNumber: 'Ward 4B - Bed 412',
    assignedByDoctorId: 'usr_doc_chen',
    assignedByDoctorName: 'Dr. Alistair Chen, MD',
    assignedToStaffId: 'usr_nur_rostova',
    assignedToStaffName: 'Elena Rostova, RN',
    taskType: 'lab_test',
    title: 'Post-Op Day 3 Liver Enzymes & Full Blood Count',
    instructions: 'Draw 5 mL SST (Gold top) for Total Bilirubin, ALT, AST, Alkaline Phosphatase; 3 mL EDTA (Lavender top) for CBC.',
    dueDate: '2026-10-09',
    dueTime: '07:30',
    status: 'patient_confirmed',
    priority: 'routine',
    completedAt: '2026-10-09T07:45:00Z',
    completedByStaffName: 'Elena Rostova, RN',
    staffOutcomeNotes: 'Blood venipuncture performed left antecubital fossa on first attempt. Specimens sent to central lab.',
    requiresPatientConfirmation: true,
    confirmationDeadline: '2026-10-09T11:45:00Z',
    patientConfirmedAt: '2026-10-09T08:15:00Z'
  },
  {
    id: 'task_gentamicin_iv_403',
    patientId: 'pat_david_vance',
    patientName: 'David Vance',
    roomNumber: 'Ward 4B - Bed 412',
    assignedByDoctorId: 'usr_doc_chen',
    assignedByDoctorName: 'Dr. Alistair Chen, MD',
    assignedToStaffId: 'usr_nur_rostova',
    assignedToStaffName: 'Elena Rostova, RN',
    taskType: 'medication',
    title: 'IV Gentamicin 160 mg Secondary Infusion',
    instructions: 'Infuse over 60 minutes via secondary piggyback line. Monitor for peak level and ototoxicity.',
    dueDate: '2026-10-08',
    dueTime: '14:00',
    status: 'disputed', // DISPUTED BY PATIENT!
    priority: 'urgent',
    completedAt: '2026-10-08T14:15:00Z',
    completedByStaffName: 'Elena Rostova, RN',
    staffOutcomeNotes: 'Logged as administered via IV cannula.',
    requiresPatientConfirmation: true,
    confirmationDeadline: '2026-10-08T18:15:00Z',
    patientDisputeReason: 'Patient stated: "Nurse did not come into room at 14:00; I was awake the entire afternoon and no IV bag was hung." Care team alerted for immediate clinical reconciliation.',
    doctorReviewNotes: 'Investigated by Dr. Chen: Pharmacy log confirms dose was prepared but delayed in pneumatic tube; replaced with oral regimen subsequently.'
  },
  {
    id: 'task_ambulation_404',
    patientId: 'pat_david_vance',
    patientName: 'David Vance',
    roomNumber: 'Ward 4B - Bed 412',
    assignedByDoctorId: 'usr_doc_chen',
    assignedByDoctorName: 'Dr. Alistair Chen, MD',
    assignedToStaffId: 'usr_nur_rostova',
    assignedToStaffName: 'Elena Rostova, RN',
    taskType: 'physiotherapy',
    title: 'Post-Surgical Assisted Corridor Ambulation (150m)',
    instructions: 'Assist patient to walk hallway loop with gait belt. Monitor oxygen saturation and pulse.',
    dueDate: '2026-10-08',
    dueTime: '16:00',
    status: 'reviewed_by_doctor',
    priority: 'routine',
    completedAt: '2026-10-08T16:25:00Z',
    completedByStaffName: 'Elena Rostova, RN',
    staffOutcomeNotes: 'Patient completed 200m hallway ambulation with steady gait. HR 82 bpm, SpO2 98% on room air.',
    requiresPatientConfirmation: true,
    patientConfirmedAt: '2026-10-08T17:00:00Z',
    doctorReviewNotes: 'Excellent mobilization trajectory. Cleared for discharge planning.',
    doctorReviewedAt: '2026-10-08T18:30:00Z'
  },
  {
    id: 'task_enoxaparin_due_405',
    patientId: 'pat_david_vance',
    patientName: 'David Vance',
    roomNumber: 'Ward 4B - Bed 412 (Home)',
    assignedByDoctorId: 'usr_doc_chen',
    assignedByDoctorName: 'Dr. Alistair Chen, MD',
    assignedToStaffId: 'usr_nur_rostova',
    assignedToStaffName: 'Elena Rostova, RN',
    taskType: 'medication',
    title: 'Evening Enoxaparin 40 mg Subcutaneous Injection',
    instructions: 'Administer deep subcutaneous injection in left lower quadrant. Teach self-administration for remaining home doses.',
    dueDate: '2026-10-10',
    dueTime: '20:00',
    status: 'assigned',
    priority: 'routine',
    requiresPatientConfirmation: true
  }
];

export const DEMO_REPORTS: MedicalReport[] = [
  {
    id: 'rep_lft_2026_01',
    patientId: 'pat_david_vance',
    reportType: 'lab',
    title: 'Comprehensive Metabolic Panel & Liver Function Profile',
    date: '2026-10-09T09:40:00Z',
    hospital: 'St. Jude Metropolitan Medical Center',
    doctorName: 'Dr. Kimberly Adams, MD (Clinical Pathologist)',
    department: 'Department of Laboratory Medicine & Pathology',
    status: 'final',
    specimenOrModality: 'Serum (Venous Blood)',
    findings: 'Liver transaminases demonstrate significant downward resolution post-cholecystectomy. Total Bilirubin has normalized from 2.8 mg/dL pre-op down to 1.1 mg/dL. Alkaline Phosphatase declining at 118 U/L.',
    impression: 'Marked clinical resolution of biliary stasis following surgical removal of gallbladder calculus. Renal function normal.',
    abnormalFlags: false,
    normalRangeDetails: [
      { test: 'Total Bilirubin', result: '1.1', unit: 'mg/dL', refRange: '0.2 - 1.2', status: 'normal' },
      { test: 'Direct Bilirubin', result: '0.3', unit: 'mg/dL', refRange: '0.0 - 0.3', status: 'normal' },
      { test: 'ALT (SGPT)', result: '38', unit: 'U/L', refRange: '7 - 56', status: 'normal' },
      { test: 'AST (SGOT)', result: '32', unit: 'U/L', refRange: '10 - 40', status: 'normal' },
      { test: 'Alkaline Phosphatase', result: '118', unit: 'U/L', refRange: '44 - 147', status: 'normal' },
      { test: 'Serum Albumin', result: '4.2', unit: 'g/dL', refRange: '3.5 - 5.0', status: 'normal' },
      { test: 'Serum Creatinine', result: '0.94', unit: 'mg/dL', refRange: '0.7 - 1.3', status: 'normal' },
      { test: 'eGFR', result: '>90', unit: 'mL/min/1.73m²', refRange: '>60', status: 'normal' }
    ],
    signoffDoctor: 'Dr. Kimberly Adams, MD · Board Certified Pathologist',
    sourceDocRef: 'DOC-LAB-2026-88102.pdf'
  },
  {
    id: 'rep_us_2026_02',
    patientId: 'pat_david_vance',
    reportType: 'imaging',
    title: 'Intraoperative Cholangiography & Abdominal Sonogram',
    date: '2026-10-07T11:15:00Z',
    hospital: 'St. Jude Metropolitan Medical Center',
    doctorName: 'Dr. Henry Zhang, MD (Diagnostic Radiologist)',
    department: 'Department of Radiology & Interventional Imaging',
    status: 'final',
    specimenOrModality: 'Fluoroscopic C-Arm & High-Resolution Ultrasound',
    findings: 'Cannulation of cystic duct confirmed. Contrast injected under direct fluoroscopic guidance opacifies intrahepatic biliary radicles and common bile duct without extravasation. Free flow of contrast into the duodenum without filling defects or residual choledocholithiasis.',
    impression: '1. Successful completion of laparoscopic cholecystectomy without evidence of bile duct injury.\n2. Complete clearance of common bile duct with immediate duodenal emptying.',
    abnormalFlags: false,
    signoffDoctor: 'Dr. Henry Zhang, MD · Senior Attending Radiologist',
    sourceDocRef: 'DOC-RAD-2026-44019.dcm'
  },
  {
    id: 'rep_path_2026_03',
    patientId: 'pat_david_vance',
    reportType: 'pathology',
    title: 'Histopathology Examination: Gallbladder Specimen',
    date: '2026-10-08T15:20:00Z',
    hospital: 'St. Jude Metropolitan Medical Center',
    doctorName: 'Dr. Kimberly Adams, MD',
    department: 'Anatomic Pathology Services',
    status: 'final',
    specimenOrModality: 'Surgical Resection (Gallbladder, Total)',
    findings: 'Gross description: Gallbladder measuring 8.5 x 3.2 x 2.8 cm. Luminal contents reveal cloudy green bile and six faceted mixed cholesterol-pigment gallstones, largest measuring 1.4 cm. Mucosa shows velvety green appearance with focal Rokitansky-Aschoff sinuses.\nMicroscopic examination reveals mucosal ulceration, muscularis hypertrophy, and chronic lymphocytic inflammatory infiltrate. No dysplasia or malignancy.',
    impression: 'Chronic cholecystitis with cholelithiasis. Negative for intraepithelial neoplasia or malignancy.',
    abnormalFlags: false,
    signoffDoctor: 'Dr. Kimberly Adams, MD · Director of Surgical Pathology',
    sourceDocRef: 'DOC-PATH-2026-0918.pdf'
  },
  {
    id: 'rep_ds_2026_04',
    patientId: 'pat_david_vance',
    reportType: 'discharge_summary',
    title: 'Inpatient Hospital Discharge Summary',
    date: '2026-10-09T14:00:00Z',
    hospital: 'St. Jude Metropolitan Medical Center',
    doctorName: 'Dr. Alistair Chen, MD',
    department: 'General Surgery Service',
    status: 'final',
    specimenOrModality: 'Clinical Discharge Record',
    findings: 'Patient admitted on 2026-10-06 for acute symptomatic cholelithiasis. Underwent uncomplicated 4-port laparoscopic cholecystectomy on 2026-10-07. Tolerating regular low-fat diet. Afebrile. Surgical wound healing satisfactorily.',
    impression: 'Patient discharged in stable hemodynamic condition to home care. Instructions provided for surgical wound care, physical activity limits (<10 lbs lifting for 2 weeks), and medication schedule.',
    abnormalFlags: false,
    signoffDoctor: 'Dr. Alistair Chen, MD · Attending Surgeon',
    sourceDocRef: 'DOC-DISCH-2026-7721.pdf'
  }
];

export const DEMO_JOURNEY_EVENTS: PatientJourneyEvent[] = [
  {
    id: 'jrn_1',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-06T08:30:00Z',
    stage: 'admission',
    title: 'Hospital Admission & Triage',
    description: 'Admitted via Surgical Admissions Suite for planned laparoscopic cholecystectomy following acute biliary episode.',
    clinicalNotes: 'Vitals stable on admission: BP 128/82, HR 74, SpO2 99%. Anesthesia clearance documented.',
    recordedByRole: 'Admissions Staff',
    recordedByName: 'Marcus Thorne, MHA',
    department: 'Patient Admissions',
    status: 'completed'
  },
  {
    id: 'jrn_2',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-06T10:15:00Z',
    stage: 'initial_assessment',
    title: 'Pre-Operative Surgical & Anesthesia Workup',
    description: 'Clinical evaluation and physical exam completed by surgical team and attending anesthesiologist.',
    clinicalNotes: 'Clear lung sounds, normal cardiac rhythm. Penicillin allergy confirmed and red wristband placed.',
    recordedByRole: 'Attending Surgeon',
    recordedByName: 'Dr. Alistair Chen, MD',
    department: 'General Surgery',
    status: 'completed'
  },
  {
    id: 'jrn_3',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-07T09:00:00Z',
    stage: 'procedure_surgery',
    title: '4-Port Laparoscopic Cholecystectomy',
    description: 'Successful minimally invasive surgical excision of gallbladder and intraoperative cholangiogram.',
    clinicalNotes: 'Estimated blood loss <25 mL. No bile spillage. Calot\'s triangle anatomy identified with critical view of safety achieved.',
    recordedByRole: 'Lead Operating Surgeon',
    recordedByName: 'Dr. Alistair Chen, MD',
    department: 'Operating Theater 3',
    status: 'completed'
  },
  {
    id: 'jrn_4',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-08T08:00:00Z',
    stage: 'medication_optimization',
    title: 'Post-Operative Recovery & Pain Regimen Titration',
    description: 'Transferred to Post-Surgical Ward 4B. Oral analgesia and prophylactic antibiotics initiated.',
    clinicalNotes: 'Pain managed well with oral Co-Codamol. Bowel sounds present. Tolerating oral fluid intake.',
    recordedByRole: 'Charge Nurse',
    recordedByName: 'Elena Rostova, RN',
    department: 'Ward 4B Inpatient',
    status: 'completed'
  },
  {
    id: 'jrn_5',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-09T11:00:00Z',
    stage: 'clinical_review',
    title: 'Pre-Discharge Multidisciplinary Review',
    description: 'Attending surgeon review of morning liver enzymes and surgical port incisions.',
    clinicalNotes: 'Bilirubin normalized to 1.1 mg/dL. Ambulation independent. Wound healing without signs of infection.',
    recordedByRole: 'Attending Surgeon',
    recordedByName: 'Dr. Alistair Chen, MD',
    department: 'General Surgery Service',
    status: 'completed'
  },
  {
    id: 'jrn_6',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-09T14:00:00Z',
    stage: 'discharged',
    title: 'Discharge with Medication-First Home Protocol',
    description: 'Patient discharged with digital prescriptions, medication schedule, and care confirmation app credentials.',
    clinicalNotes: 'Follow-up consultation set for 2026-10-16 with Dr. Chen. Home monitoring instructions given.',
    recordedByRole: 'Hospital Administrator',
    recordedByName: 'Marcus Thorne, MHA',
    department: 'Patient Care Coordination',
    status: 'completed'
  },
  {
    id: 'jrn_7',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-16T10:00:00Z',
    stage: 'follow_up',
    title: 'Post-Operative Day 10 Clinical Review',
    description: 'In-person clinic appointment to review surgical site recovery and pathology report.',
    clinicalNotes: 'Scheduled outpatient visit at Surgical Specialty Suite 300.',
    recordedByRole: 'Clinic Coordinator',
    recordedByName: 'Dr. Alistair Chen, MD',
    department: 'Outpatient Surgical Clinic',
    status: 'upcoming'
  }
];

export const DEMO_CONSENTS: ConsentRecord[] = [
  {
    id: 'con_ercp_2026_01',
    patientId: 'pat_david_vance',
    procedureName: 'Post-Discharge Biliary Duct Surveillance (Optional MRI / MRCP vs ERCP)',
    clinicianName: 'Dr. Alistair Chen, MD',
    department: 'Hepato-Pancreato-Biliary Surgery',
    reason: 'Follow-up surveillance to verify absolute clearance of the common bile duct in light of historical micro-gallstones.',
    clinicianExplanation: 'Non-invasive Magnetic Resonance Cholangiopancreatography (MRCP) or specialized Endoscopic retrograde imaging to confirm smooth flow of bile into intestine.',
    risks: [
      'Contrast allergy or mild nausea (1-2%)',
      'Transient abdominal bloating from air insufflation if endoscopic (rare in MRCP)',
      'Claustrophobia in MRI scanner (managed with wide-bore scanner)'
    ],
    benefits: [
      '100% visualization of bile duct diameter',
      'Guarantees no microscopic sludge remains',
      'Prevents potential late pancreatitis recurrence'
    ],
    alternatives: [
      'Continued clinical observation with serial blood liver enzymes (CBC/LFT every 2 weeks)',
      'Standard high-resolution transabdominal ultrasound'
    ],
    preparation: 'Fast for 4 hours prior to imaging appointment. You may take essential morning cardiac or blood pressure medications with a small sip of water.',
    recovery: 'No recovery time required for MRI/MRCP. Return to normal activities immediately.',
    status: 'pending',
    aiPlainLanguageExplanation: 'Your doctor wants a safe, high-definition magnetic picture (MRCP) of your bile tubes. Since your gallbladder was recently removed, this check ensures the drainage tube is wide open and completely clear of any tiny grains or blockages. It is completely painless and uses no radiation.',
    aiKeyTakeaways: [
      'Painless MRI-based magnetic scan of bile ducts',
      'No needles, cuts, or anesthesia required for this non-invasive test',
      'Takes approximately 20-25 minutes inside a comfortable modern scanner',
      'You can resume all normal routines immediately after'
    ],
    aiFaq: [
      {
        q: 'Does this involve surgery or needles?',
        a: 'No. The recommended MRCP is a non-invasive MRI scan. You simply lie comfortably while special magnetic pictures are taken.'
      },
      {
        q: 'Will I need to stay in the hospital?',
        a: 'Not at all. This is an outpatient scan. You will go home right after the 25-minute imaging session.'
      },
      {
        q: 'What if I decide not to do this?',
        a: 'You can choose continued blood monitoring instead. Your surgeon will monitor your liver enzymes to ensure they remain healthy.'
      }
    ]
  }
];

export const DEMO_ACCESS_AUDITS: AccessAuditEvent[] = [
  {
    id: 'aud_101',
    patientId: 'pat_david_vance',
    accessedByUserId: 'usr_doc_chen',
    accessedByName: 'Dr. Alistair Chen, MD',
    role: 'doctor',
    department: 'General Surgery',
    purpose: 'Post-operative clinical follow-up & liver function laboratory review',
    accessedAt: '2026-10-10T04:12:00Z',
    encounterId: 'enc_stjude_2026_10492'
  },
  {
    id: 'aud_102',
    patientId: 'pat_david_vance',
    accessedByUserId: 'usr_nur_rostova',
    accessedByName: 'Elena Rostova, RN',
    role: 'nurse',
    department: 'Ward 4B Inpatient',
    purpose: 'Care task completion & surgical dressing verification',
    accessedAt: '2026-10-10T03:45:00Z',
    encounterId: 'enc_stjude_2026_10492'
  },
  {
    id: 'aud_103',
    patientId: 'pat_david_vance',
    accessedByUserId: 'usr_adm_thorne',
    accessedByName: 'Marcus Thorne, MHA',
    role: 'management',
    department: 'Administration',
    purpose: 'Discharge verification & post-discharge remote monitoring enrollment',
    accessedAt: '2026-10-09T14:10:00Z',
    encounterId: 'enc_stjude_2026_10492'
  },
  {
    id: 'aud_104',
    patientId: 'pat_david_vance',
    accessedByUserId: 'usr_doc_patel',
    accessedByName: 'Dr. Maya Patel, MD (On-Call Surgeon)',
    role: 'doctor',
    department: 'Acute Care & Emergency Surgery',
    purpose: 'Emergency Nighttime Triage Cross-Coverage',
    accessedAt: '2026-10-08T02:15:00Z',
    encounterId: 'enc_stjude_2026_10492',
    isEmergencyBreakGlass: true,
    justification: 'Patient reported acute midnight discomfort while primary surgeon was off-duty; emergency clinical record access authorized by hospital protocol.'
  }
];

export const DEMO_RECORD_CHANGES: MedicalRecordChangeEvent[] = [
  {
    id: 'chg_1',
    patientId: 'pat_david_vance',
    fieldName: 'Medication Dosage · Co-Codamol (Acetaminophen/Codeine)',
    previousValue: '60 / 600 mg (2 tablets every 6 hours)',
    newValue: '30 / 500 mg (1 tablet every 8 hours as needed)',
    changedByUserId: 'usr_doc_chen',
    changedByName: 'Dr. Alistair Chen, MD',
    role: 'doctor',
    timestamp: '2026-10-08T11:30:00Z',
    clinicalReason: 'Down-titrated narcotic dosage as surgical site pain has diminished to 3/10.',
    encounterId: 'enc_stjude_2026_10492'
  },
  {
    id: 'chg_2',
    patientId: 'pat_david_vance',
    fieldName: 'Drug Allergy Status · Penicillin Class',
    previousValue: 'No Known Drug Allergies (NKDA)',
    newValue: 'Penicillin (Moderate Maculopapular Rash)',
    changedByUserId: 'usr_doc_chen',
    changedByName: 'Dr. Alistair Chen, MD',
    role: 'doctor',
    timestamp: '2026-10-06T10:45:00Z',
    clinicalReason: 'Patient recalled mild trunk rash following childhood Amoxicillin course; safety allergy flag activated.',
    encounterId: 'enc_stjude_2026_10492'
  },
  {
    id: 'chg_3',
    patientId: 'pat_david_vance',
    fieldName: 'Physical Activity Authorization',
    previousValue: 'Strict Bed Rest with Assistance',
    newValue: 'Independent Ambulation with Lifting Restriction < 10 lbs',
    changedByUserId: 'usr_doc_chen',
    changedByName: 'Dr. Alistair Chen, MD',
    role: 'doctor',
    timestamp: '2026-10-09T10:00:00Z',
    clinicalReason: 'Satisfactory physical therapy corridor walk; cleared for home mobility.',
    encounterId: 'enc_stjude_2026_10492'
  }
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_1',
    recipientRole: 'patient',
    title: 'Action Required: Confirm Home Care Visit',
    message: 'Nurse Elena Rostova recorded completion of your Home Care Visit: Surgical Port Dressing Inspection. Please confirm if this took place within the 4-hour window.',
    type: 'care_confirmation_required',
    timestamp: '2026-10-10T09:22:00Z',
    isRead: false,
    actionPayload: { taskId: 'task_wound_dress_401' }
  },
  {
    id: 'notif_2',
    recipientRole: 'patient',
    title: 'Low Medicine Stock Warning',
    message: 'Your supply of Acetaminophen / Codeine has only 4 tablets remaining (~1.3 days). Check your stock and request a refill.',
    type: 'low_stock',
    timestamp: '2026-10-10T04:00:00Z',
    isRead: false,
    actionPayload: { medicationId: 'med_cocodamol_30_500' }
  },
  {
    id: 'notif_3',
    recipientRole: 'patient',
    title: 'Medication Reminder',
    message: 'Afternoon dose of Co-Codamol (30/500 mg) is due at 14:00 with food.',
    type: 'medication_due',
    timestamp: '2026-10-10T04:15:00Z',
    isRead: true,
    actionPayload: { medicationId: 'med_cocodamol_30_500' }
  },
  {
    id: 'notif_4',
    recipientRole: 'doctor',
    title: 'Care Task Discrepancy Flagged',
    message: 'Patient David Vance disputed IV Gentamicin dose recorded on 2026-10-08. Action required for reconciliation.',
    type: 'dispute_alert',
    timestamp: '2026-10-08T14:40:00Z',
    isRead: false,
    actionPayload: { taskId: 'task_gentamicin_iv_403' }
  },
  {
    id: 'notif_5',
    recipientRole: 'doctor',
    title: 'Post-Op Lab Report Ready',
    message: 'Comprehensive Metabolic Panel for David Vance is final. Total Bilirubin normalized to 1.1 mg/dL.',
    type: 'lab_ready',
    timestamp: '2026-10-09T09:45:00Z',
    isRead: false,
    actionPayload: { reportId: 'rep_lft_2026_01' }
  },
  {
    id: 'notif_6',
    recipientRole: 'nurse',
    title: 'New Care Task Assigned',
    message: 'Dr. Alistair Chen assigned Evening Enoxaparin 40mg Injection for David Vance (Due 20:00).',
    type: 'medication_due',
    timestamp: '2026-10-10T01:00:00Z',
    isRead: false,
    actionPayload: { taskId: 'task_enoxaparin_due_405' }
  }
];

export const DEMO_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt_1',
    patientId: 'pat_david_vance',
    doctorName: 'Dr. Alistair Chen, MD',
    doctorSpecialty: 'Hepato-Pancreato-Biliary & General Surgery',
    hospital: 'St. Jude Metropolitan Medical Center · Suite 300',
    date: '2026-10-16',
    time: '10:00 AM',
    type: 'post_discharge_followup',
    status: 'scheduled',
    notes: 'Post-cholecystectomy 10-day wound check, dietary advancement review, and final pathology review.'
  },
  {
    id: 'apt_2',
    patientId: 'pat_david_vance',
    doctorName: 'Dr. Kimberly Adams, MD',
    doctorSpecialty: 'Clinical Nutrition & Gastroenterology',
    hospital: 'St. Jude Digestive Health Pavilion',
    date: '2026-10-28',
    time: '02:30 PM',
    type: 'routine_check',
    status: 'scheduled',
    notes: 'Post-operative biliary diet optimization and fat digestion tolerance monitoring.'
  }
];

export const DEMO_CLINICAL_VITALS: ClinicalVitalRecord[] = [
  {
    id: 'vit_01',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-06T09:00:00Z',
    date: '2026-10-06',
    time: '09:00',
    dayLabel: 'Admission Day (Pre-Op Baseline)',
    systolicBP: 128,
    diastolicBP: 82,
    heartRate: 74,
    temperature: 36.8,
    oxygenSaturation: 99,
    painLevel: 2,
    mobilityStatus: 'independent',
    mobilityDescription: 'Independent ambulation on admission.',
    recordedBy: {
      name: 'Elena Rostova, RN',
      role: 'Surgical Admissions Staff Nurse'
    },
    clinicalNotes: 'Pre-operative vital signs within normal parameters. Anesthesia clearance documented. Penicillin allergy confirmed.',
    woundHealingStatus: 'clean_dry',
    woundNotes: 'Intact skin baseline pre-procedure.'
  },
  {
    id: 'vit_02',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-07T14:30:00Z',
    date: '2026-10-07',
    time: '14:30',
    dayLabel: 'Post-Op Day 1 (PACU / Ward 4B)',
    systolicBP: 134,
    diastolicBP: 86,
    heartRate: 84,
    temperature: 37.4,
    oxygenSaturation: 97,
    painLevel: 6,
    mobilityStatus: 'bed_rest',
    mobilityDescription: 'Bed rest with 1-person nursing assistance to sit up.',
    recordedBy: {
      name: 'Elena Rostova, RN',
      role: 'Ward 4B Charge Nurse'
    },
    clinicalNotes: 'Patient transferred from PACU following uncomplicated 4-port laparoscopic cholecystectomy. Surgical port sites clean and dry with pressure dressing intact. Incisional soreness managed with Co-Codamol.',
    woundHealingStatus: 'clean_dry',
    woundNotes: 'Subumbilical and right subcostal dressings clean, dry, and intact with no strike-through bleeding.'
  },
  {
    id: 'vit_03',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-08T16:30:00Z',
    date: '2026-10-08',
    time: '16:30',
    dayLabel: 'Post-Op Day 2 (Inpatient Mobilization)',
    systolicBP: 124,
    diastolicBP: 80,
    heartRate: 82,
    temperature: 37.1,
    oxygenSaturation: 98,
    painLevel: 4,
    mobilityStatus: 'assisted',
    mobilityDescription: 'Completed 200m assisted corridor ambulation loop with steady gait.',
    recordedBy: {
      name: 'Elena Rostova, RN',
      role: 'Ward 4B Staff Nurse'
    },
    clinicalNotes: 'Physiotherapy mobilization goal achieved. Pain decreasing to manageable level (4/10). Bowel sounds present, flatus passed. Tolerating clear liquids and light diet.',
    woundHealingStatus: 'healing_well',
    woundNotes: 'Surgical wound dressings changed. Incision edges well-approximated, minimal edema, no exudate.'
  },
  {
    id: 'vit_04',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-09T11:30:00Z',
    date: '2026-10-09',
    time: '11:30',
    dayLabel: 'Post-Op Day 3 (Hospital Discharge Review)',
    systolicBP: 120,
    diastolicBP: 78,
    heartRate: 72,
    temperature: 36.7,
    oxygenSaturation: 99,
    painLevel: 3,
    mobilityStatus: 'independent',
    mobilityDescription: 'Independent ambulation, steady gait without assistance.',
    recordedBy: {
      name: 'Dr. Alistair Chen, MD',
      role: 'Attending Surgeon'
    },
    clinicalNotes: 'Pre-discharge evaluation. Bilirubin normalized to 1.1 mg/dL. Hemodynamically stable, afebrile, wound healing satisfactorily. Approved for home discharge protocol.',
    woundHealingStatus: 'healing_well',
    woundNotes: 'Incision sites clean and dry. Waterproof post-op dressings applied. Shower precautions explained.'
  },
  {
    id: 'vit_05',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-10T09:15:00Z',
    date: '2026-10-10',
    time: '09:15',
    dayLabel: 'Post-Op Day 4 (Home Monitoring Check-In)',
    systolicBP: 118,
    diastolicBP: 76,
    heartRate: 70,
    temperature: 36.6,
    oxygenSaturation: 99,
    painLevel: 2,
    mobilityStatus: 'independent',
    mobilityDescription: 'Moving comfortably around home; taking short room-to-room walks.',
    recordedBy: {
      name: 'Elena Rostova, RN',
      role: 'Home Care Nurse Liaison'
    },
    clinicalNotes: 'Day 4 post-discharge follow-up log. Pain well controlled at 2/10. No fever or red-flag warning signs. Tolerating low-fat diet and completing oral Ciprofloxacin course.',
    woundHealingStatus: 'healing_well',
    woundNotes: 'Patient confirmed dressings dry and intact. No redness, warmth, or drainage reported.'
  }
];

export const DEMO_WELLBEING_CHECKINS: PatientWellbeingCheckIn[] = [
  {
    id: 'wb_01',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-09T19:30:00Z',
    date: '2026-10-09',
    time: '19:30',
    mood: 'calm',
    painLevel: 3,
    energyLevel: 3,
    mobilityStatus: 'moving_around_home',
    notes: 'First evening home after discharge. Felt relieved to sleep in my own bed. Incision feels slightly tight but manageable.'
  },
  {
    id: 'wb_02',
    patientId: 'pat_david_vance',
    timestamp: '2026-10-10T08:30:00Z',
    date: '2026-10-10',
    time: '08:30',
    mood: 'peaceful',
    painLevel: 2,
    energyLevel: 4,
    mobilityStatus: 'moving_around_home',
    notes: 'Rested well overnight. Took pantoprazole and cipro with light toast. Walked around the garden for 10 minutes.'
  }
];

export * from './hospitalDirectoryData';
export * from './hospitalFinanceData';
