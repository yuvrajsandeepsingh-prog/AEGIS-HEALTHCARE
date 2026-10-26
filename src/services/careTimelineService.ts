import { healthStore } from './healthStore';
import { UserRole } from '../types';
import { PatientTab } from '../components/layout/PatientSidebar';

export type TimelineCategory =
  | 'appointment'
  | 'medication'
  | 'lab_report'
  | 'wellbeing_checkin'
  | 'vital_sign'
  | 'journey_milestone'
  | 'consent_procedure'
  | 'care_task'
  | 'medical_record_change';

export interface TimelineItem {
  id: string;
  category: TimelineCategory;
  categoryLabel: string;
  title: string;
  summary: string;
  timestamp: string; // Raw or ISO string
  formattedDate: string; // Human readable string e.g. "Oct 10, 2026, 02:30 PM"
  rawDate: Date; // For reliable chronological sorting
  dateUnavailable?: boolean;
  status?: string;
  statusSeverity?: 'normal' | 'info' | 'warning' | 'critical' | 'success';
  sourceRef: string; // Source record reference e.g. "Ref: #RPT-84291"
  targetTab?: PatientTab;
  targetRecordId?: string;
  conflictingInfo?: string;
  recordedBy?: string;
  isAiGeneratedExplanation?: boolean;
  aiTakeaway?: string;
  isPatientVisible: boolean;
  confidentialNotes?: string;
  details?: Record<string, string>;
}

/**
 * Safely parses string dates or returns a fallback date without throwing.
 */
function parseSafeDate(dateStr?: string): { date: Date; formatted: string; unavailable: boolean } {
  if (!dateStr || dateStr.trim() === '') {
    return {
      date: new Date(0),
      formatted: 'Date Unspecified / Pending',
      unavailable: true
    };
  }

  const parsed = Date.parse(dateStr);
  if (isNaN(parsed)) {
    return {
      date: new Date(0),
      formatted: `Date Unverified (${dateStr})`,
      unavailable: true
    };
  }

  const d = new Date(parsed);
  const formatted = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return { date: d, formatted, unavailable: false };
}

/**
 * Builds a unified, role-authorized chronological Smart Care Timeline for a patient.
 */
export function buildPatientCareTimeline(
  patientId: string,
  userRole: UserRole = 'patient',
  userId?: string
): TimelineItem[] {
  const patient = healthStore.getPatients().find((p) => p.id === patientId) || healthStore.getSelectedPatient();
  const rawItems: TimelineItem[] = [];

  // -------------------------------------------------------------------------
  // 1. HOSPITAL JOURNEY & ADMISSION MILESTONES
  // -------------------------------------------------------------------------
  const journeyEvents = healthStore.getJourneyEvents(patient.id);
  journeyEvents.forEach((evt) => {
    const { date, formatted, unavailable } = parseSafeDate(evt.timestamp);
    rawItems.push({
      id: `tl_jny_${evt.id}`,
      category: 'journey_milestone',
      categoryLabel: 'Hospital Journey',
      title: evt.title,
      summary: `${evt.description} ${evt.clinicalNotes ? `Clinical Note: ${evt.clinicalNotes}` : ''}`,
      timestamp: evt.timestamp,
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: evt.status.toUpperCase(),
      statusSeverity: evt.status === 'completed' ? 'success' : 'info',
      sourceRef: `Ref: Journey #${evt.id}`,
      targetTab: 'journey',
      targetRecordId: evt.id,
      recordedBy: `${evt.recordedByName} (${evt.recordedByRole})`,
      isPatientVisible: true
    });
  });

  // -------------------------------------------------------------------------
  // 2. APPOINTMENTS & CLINICAL FOLLOW-UPS
  // -------------------------------------------------------------------------
  const appointments = healthStore.getAppointments(patient.id);
  appointments.forEach((apt) => {
    const dateStr = apt.date && apt.time ? `${apt.date} ${apt.time}` : apt.date;
    const { date, formatted, unavailable } = parseSafeDate(dateStr);

    rawItems.push({
      id: `tl_apt_${apt.id}`,
      category: 'appointment',
      categoryLabel: 'Doctor Appointment',
      title: `Clinical Consult: ${apt.doctorName}`,
      summary: `${apt.doctorSpecialty} at ${apt.hospital}. ${apt.notes ? `Instructions: ${apt.notes}` : 'Scheduled surgical follow-up.'}`,
      timestamp: dateStr || '',
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: apt.status ? apt.status.toUpperCase() : 'CONFIRMED',
      statusSeverity: 'info',
      sourceRef: `Ref: Appt #${apt.id}`,
      targetTab: 'appointments',
      targetRecordId: apt.id,
      recordedBy: apt.doctorName,
      isPatientVisible: true
    });
  });

  // -------------------------------------------------------------------------
  // 3. PRESCRIPTIONS & MEDICATION MAR LOGS
  // -------------------------------------------------------------------------
  const medications = healthStore.getMedications(patientId);
  medications.forEach((med) => {
    const { date, formatted, unavailable } = parseSafeDate(med.startDate);
    rawItems.push({
      id: `tl_med_${med.id}`,
      category: 'medication',
      categoryLabel: 'Prescription Issued',
      title: `Prescription: ${med.name} (${med.dosage})`,
      summary: `Prescribed by ${med.prescribingDoctor.name}. ${med.instructions} (${med.frequencyDescription}). Duration: ${med.durationDays} days.`,
      timestamp: med.startDate,
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: med.status.toUpperCase(),
      statusSeverity: med.status === 'active' ? 'success' : 'normal',
      sourceRef: `Ref: Rx #${med.rxNumber || med.id}`,
      targetTab: 'medications',
      targetRecordId: med.id,
      recordedBy: med.prescribingDoctor.name,
      isPatientVisible: true
    });
  });

  const marItems = healthStore.getMARItems().filter((m) => m.patientId === patient.id);
  marItems.forEach((mar) => {
    const adminStr = mar.administeredTime || `${mar.scheduledDate} ${mar.scheduledTime}`;
    const { date, formatted, unavailable } = parseSafeDate(adminStr);

    rawItems.push({
      id: `tl_mar_${mar.id}`,
      category: 'medication',
      categoryLabel: 'Medication Administration',
      title: `Dose: ${mar.medicationName} (${mar.dosage})`,
      summary: `Status: ${mar.status.toUpperCase()}. Route: ${mar.route}. Administered by: ${mar.administeredByStaffName || 'Nursing Staff'}.${mar.notes ? ` Notes: ${mar.notes}` : ''}`,
      timestamp: adminStr,
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: mar.status.toUpperCase(),
      statusSeverity: mar.status === 'administered' ? 'success' : mar.status === 'patient_refused' ? 'warning' : 'info',
      sourceRef: `Ref: MAR #${mar.id}`,
      targetTab: 'medications',
      targetRecordId: mar.id,
      recordedBy: mar.administeredByStaffName || 'Care Team',
      isPatientVisible: true
    });
  });

  // -------------------------------------------------------------------------
  // 4. DIAGNOSTIC & LAB REPORTS
  // -------------------------------------------------------------------------
  const reports = healthStore.getReports(patient.id);
  reports.forEach((rpt) => {
    const { date, formatted, unavailable } = parseSafeDate(rpt.date);

    rawItems.push({
      id: `tl_rpt_${rpt.id}`,
      category: 'lab_report',
      categoryLabel: 'Diagnostic Report',
      title: `Lab Report: ${rpt.title}`,
      summary: `Type: ${rpt.reportType.toUpperCase()}. Status: ${rpt.status.toUpperCase()}. Sign-off Clinician: ${rpt.signoffDoctor || rpt.doctorName}. Findings: ${rpt.findings}`,
      timestamp: rpt.date,
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: rpt.status.toUpperCase(),
      statusSeverity: rpt.abnormalFlags ? 'warning' : 'success',
      sourceRef: `Ref: Doc #${rpt.sourceDocRef || rpt.id}`,
      targetTab: 'records',
      targetRecordId: rpt.id,
      recordedBy: rpt.signoffDoctor || rpt.doctorName,
      isPatientVisible: true,
      isAiGeneratedExplanation: !!rpt.normalRangeDetails && rpt.normalRangeDetails.length > 0,
      aiTakeaway: rpt.normalRangeDetails
        ? `Verified lab findings: ${rpt.normalRangeDetails.length} key biomarker ranges analyzed.`
        : undefined
    });
  });

  // -------------------------------------------------------------------------
  // 5. DAILY PROGRESS SUBMISSIONS & WELLBEING CHECK-INS
  // -------------------------------------------------------------------------
  const wellbeingCheckIns = healthStore.getWellbeingCheckIns(patient.id);
  wellbeingCheckIns.forEach((wb) => {
    const { date, formatted, unavailable } = parseSafeDate(wb.timestamp);
    rawItems.push({
      id: `tl_wb_${wb.id}`,
      category: 'wellbeing_checkin',
      categoryLabel: 'Recovery Check-In',
      title: `Daily Progress Submission (Pain: ${wb.painLevel}/10)`,
      summary: `Mood: ${wb.mood.toUpperCase()} | Energy: ${wb.energyLevel}/5 | Mobility: ${wb.mobilityStatus.replace('_', ' ')}.${wb.notes ? ` Personal Notes: "${wb.notes}"` : ''}`,
      timestamp: wb.timestamp,
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: wb.painLevel >= 7 ? 'ELEVATED PAIN' : 'RECORDED',
      statusSeverity: wb.painLevel >= 10 ? 'critical' : wb.painLevel >= 7 ? 'warning' : 'success',
      sourceRef: `Ref: Check-In #${wb.id}`,
      targetTab: 'health_progress',
      targetRecordId: wb.id,
      recordedBy: patient.name,
      isPatientVisible: true
    });
  });

  // -------------------------------------------------------------------------
  // 6. CLINICIAN-DOCUMENTED VITALS
  // -------------------------------------------------------------------------
  const clinicalVitals = healthStore.getClinicalVitals(patient.id);
  clinicalVitals.forEach((vital) => {
    // If this vital was auto-generated from a patient-reported wellbeing check-in,
    // skip it to prevent duplicate timeline entries, as it is already represented
    // under category 'wellbeing_checkin' (Section 5).
    const isPatientReported =
      vital.id.startsWith('vit_patient_') ||
      (typeof vital.recordedBy === 'object' && vital.recordedBy?.role?.toLowerCase().includes('patient'));
    if (isPatientReported) {
      return;
    }

    const { date, formatted, unavailable } = parseSafeDate(vital.timestamp);
    const clinicianName = typeof vital.recordedBy === 'object' && vital.recordedBy?.name ? vital.recordedBy.name : (vital as any).recordedByName || 'Clinical Staff';

    rawItems.push({
      id: `tl_vtl_${vital.id}`,
      category: 'vital_sign',
      categoryLabel: 'Clinician Vitals',
      title: `Vitals Recorded by ${clinicianName}`,
      summary: `Temp: ${vital.temperature}°C | Heart Rate: ${vital.heartRate} bpm | SpO2: ${vital.oxygenSaturation}% | BP: ${vital.systolicBP}/${vital.diastolicBP} mmHg | Pain: ${vital.painLevel}/10`,
      timestamp: vital.timestamp,
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: 'VERIFIED',
      statusSeverity: vital.painLevel >= 7 || vital.oxygenSaturation < 94 ? 'warning' : 'success',
      sourceRef: `Ref: Vitals #${vital.id}`,
      targetTab: 'health_progress',
      targetRecordId: vital.id,
      recordedBy: clinicianName,
      isPatientVisible: true
    });
  });

  // -------------------------------------------------------------------------
  // 7. CONSENTS & SURGICAL PROCEDURES
  // -------------------------------------------------------------------------
  const consents = healthStore.getConsents(patient.id);
  consents.forEach((cst) => {
    const { date, formatted, unavailable } = parseSafeDate(cst.consentedAt);
    rawItems.push({
      id: `tl_cst_${cst.id}`,
      category: 'consent_procedure',
      categoryLabel: 'Consent & Procedure',
      title: `Procedure Consent: ${cst.procedureName}`,
      summary: `Clinician: ${cst.clinicianName} (${cst.department}). Status: ${cst.status.toUpperCase()}. Reason: ${cst.reason}`,
      timestamp: cst.consentedAt || '',
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: cst.status.toUpperCase(),
      statusSeverity: cst.status === 'consented' ? 'success' : 'info',
      sourceRef: `Ref: Consent #${cst.id}`,
      targetTab: 'consent',
      targetRecordId: cst.id,
      recordedBy: cst.clinicianName,
      isPatientVisible: true,
      isAiGeneratedExplanation: !!cst.aiPlainLanguageExplanation,
      aiTakeaway: cst.aiPlainLanguageExplanation
    });
  });

  // -------------------------------------------------------------------------
  // 8. CARE TASKS & CLINICAL ORDERS
  // -------------------------------------------------------------------------
  const careTasks = healthStore.getCareTasks(patient.id);
  careTasks.forEach((task) => {
    const taskDateStr = task.completedAt || task.patientConfirmedAt || `${task.dueDate} ${task.dueTime}`;
    const { date, formatted, unavailable } = parseSafeDate(taskDateStr);

    rawItems.push({
      id: `tl_ct_${task.id}`,
      category: 'care_task',
      categoryLabel: 'Care Task & Plan',
      title: `Care Task: ${task.title}`,
      summary: `Assigned by ${task.assignedByDoctorName} to ${task.assignedToStaffName}. Status: ${task.status.replace(/_/g, ' ').toUpperCase()}. ${task.instructions}`,
      timestamp: taskDateStr,
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: task.status.replace(/_/g, ' ').toUpperCase(),
      statusSeverity: task.status === 'disputed' ? 'warning' : task.status === 'patient_confirmed' ? 'success' : 'info',
      sourceRef: `Ref: Task #${task.id}`,
      targetTab: 'health_progress',
      targetRecordId: task.id,
      recordedBy: task.assignedByDoctorName,
      isPatientVisible: true
    });
  });

  // -------------------------------------------------------------------------
  // 9. MEDICAL RECORD CHANGE AUDITS (For Clinicians & Management)
  // -------------------------------------------------------------------------
  const recordChanges = healthStore.getRecordChanges(patient.id);
  recordChanges.forEach((chg) => {
    const { date, formatted, unavailable } = parseSafeDate(chg.timestamp);
    rawItems.push({
      id: `tl_chg_${chg.id}`,
      category: 'medical_record_change',
      categoryLabel: 'Medical Record Audit',
      title: `Record Updated: ${chg.fieldName}`,
      summary: `Changed by ${chg.changedByName} (${chg.role}). Reason: ${chg.clinicalReason}. Previous: "${chg.previousValue}", New: "${chg.newValue}"`,
      timestamp: chg.timestamp,
      formattedDate: formatted,
      rawDate: date,
      dateUnavailable: unavailable,
      status: 'AUDITED',
      statusSeverity: 'info',
      sourceRef: `Ref: Audit #${chg.id}`,
      targetTab: 'access_history',
      targetRecordId: chg.id,
      recordedBy: chg.changedByName,
      isPatientVisible: userRole !== 'patient' // Audit details restricted to clinicians/admin unless specifically granted
    });
  });

  // -------------------------------------------------------------------------
  // 10. CONFLICT DETECTION & TRANSPARENT FLAGGING
  // -------------------------------------------------------------------------
  // Cross-reference disputed care tasks with MAR items to flag discrepancies
  const disputedTaskSet = new Set(careTasks.filter((t) => t.status === 'disputed').map((t) => t.title.toLowerCase()));
  rawItems.forEach((item) => {
    if (item.category === 'medication') {
      const match = Array.from(disputedTaskSet).some((t) => item.title.toLowerCase().includes(t) || t.includes(item.title.toLowerCase()));
      if (match) {
        item.conflictingInfo = 'Notice: System records indicate conflicting status between Nursing MAR log and Patient Confirmation.';
        item.statusSeverity = 'warning';
      }
    }
  });

  // -------------------------------------------------------------------------
  // 11. ROLE-BASED ACCESS CONTROL FILTERING
  // -------------------------------------------------------------------------
  let filteredByRole = rawItems;

  if (userRole === 'patient') {
    // Patients see only items marked isPatientVisible = true
    filteredByRole = rawItems.filter((item) => item.isPatientVisible);
  } else if (userRole === 'management') {
    // Management sees audit logs, journey events, consents, and high-level summaries.
    // Personal patient daily check-in notes are masked.
    filteredByRole = rawItems.map((item) => {
      if (item.category === 'wellbeing_checkin') {
        return {
          ...item,
          summary: `[Administrative View] Patient Wellbeing Submission recorded at ${item.formattedDate}. Raw notes restricted.`
        };
      }
      return item;
    });
  }

  // Deduplicate items with identical sourceRef & category
  const seenRefs = new Set<string>();
  const deduplicated = filteredByRole.filter((item) => {
    const key = `${item.category}_${item.sourceRef}_${item.timestamp}`;
    if (seenRefs.has(key)) return false;
    seenRefs.add(key);
    return true;
  });

  // Guarantee chronological ordering (newest first) across all aggregated categories
  deduplicated.sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());

  return deduplicated;
}
