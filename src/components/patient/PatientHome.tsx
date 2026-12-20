import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Compass,
  Dna,
  Eye,
  FileCheck2,
  FileText,
  HelpCircle,
  MapPin,
  MessageSquare,
  Package,
  Pill,
  ShieldCheck,
  Stethoscope
} from 'lucide-react';
import { healthStore, calculateMedicationStock } from '../../services/healthStore';
import { getPatientPostOpRecovery } from '../../data/postOpRecoveryData';
import { CareTask, PrescriptionMedication } from '../../types';
import {
  APPOINTMENT_REMINDER_WINDOW_DAYS,
  daysBetweenDateKeys,
  extractDateKey,
  formatClinicalDate,
  formatClinicalTime,
  formatLoggedTimestamp,
  formatShortClinicalDate,
  getCareVerificationMeta,
  isAppointmentUpcoming,
  isAppointmentWithinReminderWindow,
  isPrescriptionActiveOnDate,
  parseTimeToMinutes
} from '../../utils/clinicalDate';
import { StockUpdateModal } from './StockUpdateModal';
import { PrescriptionModal } from './PrescriptionModal';
import { MedicationDetailModal } from './MedicationDetailModal';
import { PatientConfirmationModal } from './PatientConfirmationModal';
import { PatientRecoveryGuidelines } from './PatientRecoveryGuidelines';
import { ThoughtOfTheDay } from './ThoughtOfTheDay';
import { PatientTab } from '../layout/PatientSidebar';

interface PatientHomeProps {
  onNavigateToTab: (tab: PatientTab) => void;
  onOpenAiAssistant: () => void;
}

type DoseStatus = 'taken' | 'due_now' | 'upcoming' | 'missed';

interface TimelineDose {
  key: string;
  time: string;
  minutes: number;
  med: PrescriptionMedication;
  status: DoseStatus;
  loggedLabel?: string;
}

function getGreetingForTime(simulatedTime: string): string {
  const hour = Math.floor(parseTimeToMinutes(simulatedTime) / 60);
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getInitials(name: string): string {
  return name
    .replace(/^(Dr\.|Nurse|RN)\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function formatAppointmentType(type: string): string {
  switch (type) {
    case 'post_discharge_followup':
      return 'Post-Discharge Follow-up';
    case 'wound_inspection':
      return 'Wound Inspection';
    default:
      return 'Routine Check';
  }
}

/** Minimal SVG circular progress ring for medication adherence */
const AdherenceRing: React.FC<{ percent: number }> = ({ percent }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
      <circle cx="24" cy="24" r={radius} fill="none" stroke="#E7F2EE" strokeWidth="4.5" />
      <circle
        cx="24"
        cy="24"
        r={radius}
        fill="none"
        stroke="#287C73"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 24 24)"
        className="transition-all duration-500"
      />
    </svg>
  );
};

/** Readable SVG trend chart rendered only when 2+ real recorded readings exist */
const TrendSparkline: React.FC<{
  values: number[];
  unit: string;
  label: string;
  color?: string;
}> = ({ values, unit, label, color = '#287C73' }) => {
  if (values.length < 2) return null;
  const width = 136;
  const height = 38;
  const padX = 6;
  const padY = 6;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const coords = values.map((val, idx) => {
    const x = padX + (idx / (values.length - 1)) * (width - padX * 2);
    const y = height - padY - ((val - min) / range) * (height - padY * 2);
    return { x, y, val };
  });

  const pointsAttr = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaAttr = `${padX},${height - padY} ${pointsAttr} ${coords[coords.length - 1].x.toFixed(1)},${height - padY}`;
  const last = coords[coords.length - 1];

  return (
    <div className="space-y-1 shrink-0">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="w-[120px] sm:w-[136px] h-[36px]"
        role="img"
        aria-label={`${label} trend from ${values[0]}${unit} to ${last.val}${unit}`}
      >
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="#E2E8ED"
          strokeWidth="1"
        />
        <polygon points={areaAttr} fill={color} fillOpacity="0.08" />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={pointsAttr}
        />
        {coords.map((c, idx) => (
          <circle
            key={idx}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? 3 : 2}
            fill={idx === coords.length - 1 ? color : '#FFFFFF'}
            stroke={color}
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <div className="flex items-center justify-between text-[11px] text-[#626B73] tabular-nums px-0.5">
        <span>Low {min}{unit}</span>
        <span>High {max}{unit}</span>
      </div>
    </div>
  );
};

/** Lightweight anatomical torso SVG preview — zero WebGL loaded on homepage */
const BodyMapPreviewSvg: React.FC<{ highlightLabel?: string }> = ({ highlightLabel }) => (
  <svg
    viewBox="0 0 132 152"
    className="w-24 sm:w-28 h-28 sm:h-32 shrink-0"
    role="img"
    aria-label={highlightLabel ? `Body outline highlighting ${highlightLabel}` : 'Body outline preview'}
  >
    <g fill="#E7F2EE" stroke="#287C73" strokeWidth="1.5" strokeOpacity="0.45">
      <circle cx="66" cy="21" r="12.5" />
      <path d="M58 34 L58 41 C44 44 33 52 30 64 L25 96 C24 100 30 102 33 97 L40 71 L43 108 L43 140 C43 145 50 146 53 140 L64 110 L68 110 L79 140 C82 146 89 145 89 140 L89 108 L92 71 L99 97 C102 102 108 100 107 96 L102 64 C99 52 88 44 74 41 L74 34 Z" />
    </g>
    {/* Subtle treatment site marker (Right Upper Quadrant — Gallbladder Fossa) */}
    <circle cx="56" cy="79" r="10.5" fill="#287C73" fillOpacity="0.16" />
    <circle cx="56" cy="79" r="4.5" fill="#287C73" />
    <line x1="61" y1="79" x2="105" y2="79" stroke="#287C73" strokeWidth="1.2" strokeDasharray="3 2" strokeOpacity="0.7" />
    <circle cx="107" cy="79" r="2.2" fill="#287C73" />
  </svg>
);

export const PatientHome: React.FC<PatientHomeProps> = ({ onNavigateToTab }) => {
  const patient = healthStore.getSelectedPatient();
  const medications = healthStore.getMedications(patient.id);
  const appointments = healthStore.getAppointments(patient.id);
  const careTasks = healthStore.getCareTasks(patient.id);
  const notifications = healthStore.getNotifications('patient');

  // Single consistent clinical date-time source from healthStore
  const simulatedDate = healthStore.getSimulatedDate();
  const simulatedTime = healthStore.getSimulatedTime();
  const simulatedNow = healthStore.getSimulatedNow();
  const simulatedNowMs = simulatedNow.getTime();

  const marItemsToday = healthStore
    .getMARItems()
    .filter((m) => m.patientId === patient.id && m.scheduledDate === simulatedDate);

  const allVitals = healthStore.getClinicalVitals(patient.id);
  const postOpRecord = getPatientPostOpRecovery(patient.id);
  const primaryDoctor = healthStore.getDoctorById(patient.primaryDoctorId);
  const assignedNurse = healthStore.getNurseById(patient.assignedNurseId);

  const [showCareDetails, setShowCareDetails] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [showAllDoses, setShowAllDoses] = useState(false);
  const [guidelinesExpanded, setGuidelinesExpanded] = useState(false);

  // Modals (preserving every existing clinical workflow)
  const [selectedMedForStock, setSelectedMedForStock] = useState<PrescriptionMedication | null>(null);
  const [selectedMedForRx, setSelectedMedForRx] = useState<PrescriptionMedication | null>(null);
  const [selectedMedForDetail, setSelectedMedForDetail] = useState<PrescriptionMedication | null>(null);
  const [taskToConfirm, setTaskToConfirm] = useState<CareTask | null>(null);
  const [doseRecordedRecently, setDoseRecordedRecently] = useState<Record<string, string>>({});
  const [doseFeedbackToast, setDoseFeedbackToast] = useState<string | null>(null);

  const firstName = patient.name.split(' ')[0] || patient.name;
  const greeting = getGreetingForTime(simulatedTime);
  const formattedClinicalDate = formatClinicalDate(simulatedDate);

  // Only prescriptions genuinely active on simulatedDate (expired prescriptions excluded)
  const activeMeds = useMemo(
    () => medications.filter((m) => isPrescriptionActiveOnDate(m, simulatedDate)),
    [medications, simulatedDate]
  );

  // Dynamic recovery day computed strictly against simulatedDate using patient's admissionDate
  // (matches historical Admission Day / Post-Op Day 1..3 vitals cleanly without rewriting records)
  const admissionDateKey = extractDateKey(patient.admissionDate);
  const recoveryDay = admissionDateKey
    ? daysBetweenDateKeys(admissionDateKey, simulatedDate)
    : null;

  const sortedVitals = useMemo(
    () =>
      [...allVitals].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      ),
    [allVitals]
  );
  const latestVital = sortedVitals.length > 0 ? sortedVitals[sortedVitals.length - 1] : undefined;

  // Build chronological medication timeline strictly from activeMeds + TODAY's MAR records
  const nowMinutes = parseTimeToMinutes(simulatedTime);
  const timelineDoses: TimelineDose[] = useMemo(() => {
    const entries: TimelineDose[] = [];
    for (const med of activeMeds) {
      const times = med.scheduleTimes && med.scheduleTimes.length > 0 ? med.scheduleTimes : [];
      for (const time of times) {
        const mins = parseTimeToMinutes(time);
        const matchedMar = marItemsToday.find(
          (item) =>
            item.medicationId === med.id &&
            item.scheduledTime.slice(0, 5) === time.slice(0, 5) &&
            item.status === 'administered'
        );
        const isLoggedRecently =
          Boolean(doseRecordedRecently[med.id]) && Math.abs(mins - nowMinutes) <= 90;

        let status: DoseStatus;
        if (matchedMar || isLoggedRecently) {
          status = 'taken';
        } else if (nowMinutes >= mins - 30 && nowMinutes <= mins + 60) {
          status = 'due_now';
        } else if (nowMinutes > mins + 60) {
          status = 'missed';
        } else {
          status = 'upcoming';
        }

        const loggedLabel = matchedMar?.administeredTime
          ? formatLoggedTimestamp(matchedMar.administeredTime, simulatedDate)
          : isLoggedRecently
          ? formatLoggedTimestamp(doseRecordedRecently[med.id], simulatedDate)
          : undefined;

        entries.push({
          key: `${med.id}_${time}`,
          time,
          minutes: mins,
          med,
          status,
          loggedLabel
        });
      }
    }
    return entries.sort((a, b) => a.minutes - b.minutes || a.med.name.localeCompare(b.med.name));
  }, [activeMeds, marItemsToday, nowMinutes, doseRecordedRecently, simulatedDate]);

  const totalScheduledToday = timelineDoses.length;
  const completedTodayCount = timelineDoses.filter((d) => d.status === 'taken').length;
  const adherencePercent =
    totalScheduledToday > 0 ? Math.round((completedTodayCount / totalScheduledToday) * 100) : 0;

  const missedDoses = timelineDoses.filter((d) => d.status === 'missed');
  const dueNowDose = timelineDoses.find((d) => d.status === 'due_now');
  const upcomingDose = timelineDoses.find((d) => d.status === 'upcoming');
  const nextDose = dueNowDose || upcomingDose || null;

  // Upcoming appointments strictly relative to simulatedDate
  const upcomingAppointments = useMemo(
    () =>
      appointments
        .filter((a) => isAppointmentUpcoming(a, simulatedDate))
        .sort((a, b) => {
          const da = extractDateKey(a.date) || '';
          const db = extractDateKey(b.date) || '';
          return da.localeCompare(db);
        }),
    [appointments, simulatedDate]
  );
  const nextAppointment = upcomingAppointments[0] || null;
  const appointmentInReminderWindow =
    nextAppointment &&
    isAppointmentWithinReminderWindow(nextAppointment, simulatedDate, APPOINTMENT_REMINDER_WINDOW_DAYS)
      ? nextAppointment
      : null;

  // Care verification tasks evaluated against simulatedNowMs
  const verificationItems = useMemo(
    () =>
      careTasks.map((task) => ({
        task,
        meta: getCareVerificationMeta(task, simulatedNowMs)
      })),
    [careTasks, simulatedNowMs]
  );

  const criticalVerifications = verificationItems.filter(
    ({ meta }) =>
      meta.state === 'Disputed' ||
      meta.state === 'Escalated for Review' ||
      meta.state === 'Expired' ||
      meta.state === 'Confirmation Window Active' ||
      meta.state === 'Awaiting Confirmation'
  ).filter(({ task }) => task.status !== 'assigned');

  const hasClinicalWarning = Boolean(latestVital?.isConcerning);
  const lowStockMeds = activeMeds.filter((m) => calculateMedicationStock(m).isLowStock);
  const unreadRoutineNotifications = notifications.filter(
    (n) => !n.isRead && n.type !== 'dispute_alert' && n.type !== 'emergency_sos'
  );

  const criticalCount =
    criticalVerifications.length + (hasClinicalWarning ? 1 : 0) + (missedDoses.length > 0 ? 1 : 0);
  const reminderCount =
    lowStockMeds.length +
    (appointmentInReminderWindow ? 1 : 0) +
    (unreadRoutineNotifications.length > 0 ? 1 : 0);
  const showActionCenter = criticalCount > 0 || reminderCount > 0;

  // Dose logging with duplicate prevention & stock tracking
  const handleTakeDose = (med: PrescriptionMedication, scheduledTime: string) => {
    const alreadyLogged = marItemsToday.some(
      (item) =>
        item.medicationId === med.id &&
        item.scheduledTime.slice(0, 5) === scheduledTime.slice(0, 5) &&
        item.status === 'administered'
    );
    if (alreadyLogged || doseRecordedRecently[med.id]) {
      setDoseFeedbackToast(
        `Dose for ${med.name} was already logged to prevent duplicate entries.`
      );
      window.setTimeout(() => setDoseFeedbackToast(null), 3500);
      return;
    }

    const result = healthStore.recordDoseTaken(
      med.id,
      'Self-administered dose logged via patient dashboard'
    );
    if (result) {
      setDoseRecordedRecently((prev) => ({ ...prev, [med.id]: simulatedTime }));
      setDoseFeedbackToast(
        `Recorded ${result.medName} at ${formatClinicalTime(simulatedTime)}. ${result.remainingStock} ${result.unitLabel} left (~${result.daysRemaining} days).`
      );
      window.setTimeout(() => {
        setDoseRecordedRecently((prev) => {
          const updated = { ...prev };
          delete updated[med.id];
          return updated;
        });
      }, 15000);
      window.setTimeout(() => setDoseFeedbackToast(null), 4500);
    }
  };

  const getDoseStatusMeta = (status: DoseStatus) => {
    switch (status) {
      case 'taken':
        return {
          label: 'Taken',
          icon: CheckCircle2,
          badgeClass: 'bg-[#E7F2EE] text-[#287C73] border-[#D5E8DF]'
        };
      case 'due_now':
        return {
          label: 'Due Now',
          icon: Clock,
          badgeClass: 'bg-amber-50 text-amber-900 border-amber-200'
        };
      case 'missed':
        return {
          label: 'Missed',
          icon: AlertCircle,
          badgeClass: 'bg-rose-50 text-rose-800 border-rose-200'
        };
      default:
        return {
          label: 'Upcoming',
          icon: Clock,
          badgeClass: 'bg-[#F5F5F7] text-[#626B73] border-[#E2E8ED]'
        };
    }
  };

  const visibleDoses = showAllDoses ? timelineDoses : timelineDoses.slice(0, 4);

  const recoveryLabel =
    recoveryDay !== null && recoveryDay >= 0
      ? `Day ${recoveryDay} Recovery`
      : patient.admissionStatus === 'post_discharge'
      ? 'Post-Discharge'
      : patient.admissionStatus === 'admitted'
      ? 'Inpatient Care'
      : 'Active Care';

  const statusText =
    latestVital?.woundHealingStatus === 'clean_dry' ||
    latestVital?.woundHealingStatus === 'healing_well'
      ? 'Healing Well'
      : patient.admissionStatus === 'post_discharge'
      ? 'Recovering at Home'
      : 'Monitored Care';

  const treatmentSite =
    postOpRecord?.associatedStructureId === 'gallbladder'
      ? 'Gallbladder Fossa'
      : postOpRecord?.operativeSiteDescription
      ? postOpRecord.operativeSiteDescription.split('(')[0].trim()
      : null;

  const painHistory = sortedVitals.map((v) => v.painLevel);
  const spo2History = sortedVitals.map((v) => v.oxygenSaturation);

  const quickShortcuts: Array<{
    label: string;
    icon: React.ElementType;
    onClick: () => void;
  }> = [
    { label: 'Medical Reports', icon: FileText, onClick: () => onNavigateToTab('records') },
    { label: 'Digital Prescriptions', icon: FileCheck2, onClick: () => onNavigateToTab('prescriptions') },
    { label: 'Hospital Journey', icon: Compass, onClick: () => onNavigateToTab('journey') },
    { label: 'Consent & Procedures', icon: ShieldCheck, onClick: () => onNavigateToTab('consent') },
    { label: 'Data Access History', icon: Eye, onClick: () => onNavigateToTab('access_history') },
    {
      label: 'Post-Discharge Guidelines',
      icon: ClipboardCheck,
      onClick: () => {
        setGuidelinesExpanded(true);
        window.setTimeout(() => {
          document.getElementById('post-discharge-guidelines')?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-8 overflow-x-clip">
      {/* Feedback Toast */}
      {doseFeedbackToast && (
        <div
          role="status"
          className="px-4 py-3 rounded-2xl bg-[#E7F2EE] border border-[#D5E8DF] text-[#1D1D1F] text-sm font-medium flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4.5 h-4.5 text-[#287C73] shrink-0" />
            <span>{doseFeedbackToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setDoseFeedbackToast(null)}
            className="text-xs font-semibold text-[#287C73] hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 1. Compact Welcome Section (Single Clinical Date Source) */}
      <section className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#626B73] tabular-nums">
              {formattedClinicalDate} · {formatClinicalTime(simulatedTime)} ·{' '}
              <span className="text-[#287C73] font-semibold">{recoveryLabel}</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
              {greeting}, {firstName}
            </h1>
            <button
              type="button"
              onClick={() => setShowCareDetails((prev) => !prev)}
              aria-expanded={showCareDetails}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#287C73] hover:text-[#1F655D] cursor-pointer"
            >
              <span>{showCareDetails ? 'Hide Care Details' : 'View Care Details'}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showCareDetails ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateToTab('health_progress')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Activity className="w-4 h-4" />
              <span>Log Daily Progress</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateToTab('doctor_contact')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-[#E7F2EE] border border-[#E2E8ED] text-[#1D1D1F] text-sm font-semibold transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#287C73]" />
              <span>Contact Care Team</span>
            </button>
          </div>
        </div>

        {/* Expandable Care Details */}
        {showCareDetails && (
          <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="block text-xs text-[#626B73]">Hospital</span>
              <span className="font-medium text-[#1D1D1F]">{patient.hospital}</span>
            </div>
            <div>
              <span className="block text-xs text-[#626B73]">Medical Record #</span>
              <span className="font-mono font-semibold text-[#1D1D1F] tabular-nums">{patient.mrn}</span>
            </div>
            <div>
              <span className="block text-xs text-[#626B73]">Procedure / Diagnosis</span>
              <span className="font-medium text-[#1D1D1F]">
                {postOpRecord?.procedureName || patient.diagnosis}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#626B73]">Attending Doctor</span>
              <span className="font-medium text-[#1D1D1F]">{patient.primaryDoctorName}</span>
            </div>
            <div>
              <span className="block text-xs text-[#626B73]">Admission Date</span>
              <span className="font-medium text-[#1D1D1F] tabular-nums">
                {patient.admissionDate ? formatShortClinicalDate(patient.admissionDate) : 'Not recorded'}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#626B73]">Discharge Date</span>
              <span className="font-medium text-[#1D1D1F] tabular-nums">
                {patient.dischargeDate ? formatShortClinicalDate(patient.dischargeDate) : 'Not discharged'}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 2. Compact Intelligent Action Center */}
      {showActionCenter && (
        <section
          aria-label="Action Center"
          className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden"
        >
          {/* CRITICAL ATTENTION (Directly Visible, Compact Rows) */}
          {criticalCount > 0 && (
            <div className="divide-y divide-[#E2E8ED]">
              <div className="px-4 sm:px-5 py-2.5 bg-[#F5F5F7]/70 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1D1F]">
                  Critical Attention
                </span>
                <span className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md tabular-nums">
                  {criticalCount}
                </span>
              </div>

              {hasClinicalWarning && latestVital && (
                <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-rose-50/40">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1D1D1F]">
                        Clinical reading flagged for review
                      </p>
                      <p className="text-xs text-[#626B73]">
                        {latestVital.concerningReason || 'Please review your latest recovery vitals with your care team.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('health_progress')}
                    className="inline-flex items-center justify-center min-h-[36px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    View Vitals
                  </button>
                </div>
              )}

              {missedDoses.length > 0 && (
                <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-rose-50/35">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1D1D1F]">
                        {missedDoses.length} missed dose{missedDoses.length > 1 ? 's' : ''} today ({missedDoses[0].med.name})
                      </p>
                      <p className="text-xs text-[#626B73]">
                        Do not take an extra dose without checking with your care team.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('medications')}
                    className="inline-flex items-center justify-center min-h-[36px] px-3.5 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-800 text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Review Schedule
                  </button>
                </div>
              )}

              {criticalVerifications.map(({ task, meta }) => {
                const isExpired = meta.isExpired;
                const isDisputed = meta.state === 'Disputed' || meta.state === 'Escalated for Review';

                return (
                  <div
                    key={task.id}
                    className={`px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isExpired || isDisputed ? 'bg-rose-50/35' : 'bg-amber-50/40'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {isExpired ? (
                        <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                      ) : isDisputed ? (
                        <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      )}

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#1D1D1F]">{task.title}</span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border tabular-nums ${
                              isExpired || isDisputed
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-amber-50 text-amber-900 border-amber-200'
                            }`}
                          >
                            {meta.badgeText}
                          </span>
                        </div>
                        <p className="text-xs text-[#626B73]">
                          {isExpired
                            ? 'Original care record preserved. Request nursing review or submit a late note.'
                            : isDisputed
                            ? 'Flagged for clinical reconciliation. Original entry preserved in audit log.'
                            : `Recorded by ${task.completedByStaffName || task.assignedToStaffName}.`}
                        </p>
                      </div>
                    </div>

                    {meta.canConfirm ? (
                      <button
                        type="button"
                        onClick={() => setTaskToConfirm(task)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Review & Confirm</span>
                      </button>
                    ) : isExpired ? (
                      <button
                        type="button"
                        onClick={() => setTaskToConfirm(task)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-800 text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Request Review</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigateToTab('care_confirmations')}
                        className="inline-flex items-center justify-center min-h-[36px] px-3.5 rounded-xl bg-white border border-[#E2E8ED] hover:bg-[#F5F5F7] text-[#1D1D1F] text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        View Status
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* REMINDERS (Compact Expandable Section with Count) */}
          {reminderCount > 0 && (
            <div className={criticalCount > 0 ? 'border-t border-[#E2E8ED]' : ''}>
              <button
                type="button"
                onClick={() => setShowReminders((prev) => !prev)}
                aria-expanded={showReminders}
                className="w-full px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7]/70 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#626B73]">
                  <Bell className="w-3.5 h-3.5 text-[#287C73]" />
                  <span>Reminders</span>
                  <span className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-[#E7F2EE] text-[#287C73] text-[11px] font-semibold tabular-nums">
                    {reminderCount}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#287C73]">
                  <span>{showReminders ? 'Hide' : 'Show'}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${showReminders ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>

              {showReminders && (
                <div className="divide-y divide-[#E2E8ED] border-t border-[#E2E8ED]">
                  {lowStockMeds.map((med) => {
                    const stock = calculateMedicationStock(med);
                    return (
                      <button
                        key={med.id}
                        type="button"
                        onClick={() => onNavigateToTab('medications')}
                        className="w-full text-left px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-[#F5F5F7]/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Package className="w-4 h-4 text-amber-700 shrink-0" />
                          <span className="text-sm text-[#1D1D1F] truncate">
                            Refill soon: <strong>{med.name}</strong> ({stock.currentStock} {med.unitLabel}, ~{stock.daysRemaining} days left)
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#626B73] shrink-0" />
                      </button>
                    );
                  })}

                  {appointmentInReminderWindow && (
                    <button
                      type="button"
                      onClick={() => onNavigateToTab('appointments')}
                      className="w-full text-left px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-[#F5F5F7]/60 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Calendar className="w-4 h-4 text-[#287C73] shrink-0" />
                        <span className="text-sm text-[#1D1D1F] truncate">
                          Approaching visit in {daysBetweenDateKeys(simulatedDate, extractDateKey(appointmentInReminderWindow.date) || simulatedDate)} days — {formatShortClinicalDate(appointmentInReminderWindow.date)} at {appointmentInReminderWindow.time}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#626B73] shrink-0" />
                    </button>
                  )}

                  {unreadRoutineNotifications.length > 0 && (
                    <div className="px-4 sm:px-5 py-2.5 flex items-center gap-2.5 text-sm text-[#626B73]">
                      <Bell className="w-4 h-4 text-[#287C73] shrink-0" />
                      <span>
                        {unreadRoutineNotifications.length} unread notification{unreadRoutineNotifications.length > 1 ? 's' : ''} in your bell menu.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 3. Four Equal-Height Health Summary Cards (Full Names Wrap Naturally, Zero Arbitrary %) */}
      <section aria-label="Health summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {/* Recovery Status */}
        <button
          type="button"
          onClick={() => onNavigateToTab('health_progress')}
          className="h-full text-left bg-white rounded-[20px] border border-[#E2E8ED] p-5 hover:border-[#287C73]/50 transition-colors flex flex-col justify-between gap-3 min-h-[144px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-medium text-[#626B73]">Recovery Status</span>
            <Activity className="w-4 h-4 text-[#287C73] shrink-0" />
          </div>
          <div className="space-y-1">
            <p className="text-xl font-bold text-[#1D1D1F] tabular-nums leading-snug">
              {recoveryLabel}
            </p>
            <p className="text-xs text-[#626B73] leading-relaxed">
              {statusText}
              {latestVital ? ` · ${latestVital.mobilityStatus.replace('_', ' ')}` : ''}
            </p>
          </div>
        </button>

        {/* Medication Adherence */}
        <button
          type="button"
          onClick={() => onNavigateToTab('medications')}
          className="h-full text-left bg-white rounded-[20px] border border-[#E2E8ED] p-5 hover:border-[#287C73]/50 transition-colors flex flex-col justify-between gap-3 min-h-[144px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-medium text-[#626B73]">Medication Adherence</span>
            <Pill className="w-4 h-4 text-[#287C73] shrink-0" />
          </div>
          <div className="flex items-center justify-between gap-3 w-full">
            <div className="space-y-0.5">
              <p className="text-xl font-bold text-[#1D1D1F] tabular-nums">
                {totalScheduledToday > 0 ? `${adherencePercent}%` : '—'}
              </p>
              <p className="text-xs text-[#626B73] tabular-nums">
                {totalScheduledToday > 0
                  ? `${completedTodayCount} of ${totalScheduledToday} today`
                  : 'No doses today'}
              </p>
            </div>
            {totalScheduledToday > 0 && <AdherenceRing percent={adherencePercent} />}
          </div>
        </button>

        {/* Next Medication — NO truncation so complete names wrap naturally */}
        <button
          type="button"
          onClick={() => onNavigateToTab('medications')}
          className="h-full text-left bg-white rounded-[20px] border border-[#E2E8ED] p-5 hover:border-[#287C73]/50 transition-colors flex flex-col justify-between gap-3 min-h-[144px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-medium text-[#626B73]">Next Medication</span>
            <Clock className="w-4 h-4 text-[#287C73] shrink-0" />
          </div>
          <div className="space-y-1">
            {nextDose ? (
              <>
                <p className="text-base font-bold text-[#1D1D1F] leading-snug break-words">
                  {nextDose.med.name}
                </p>
                <p className="text-xs text-[#626B73] tabular-nums leading-relaxed">
                  {formatClinicalTime(nextDose.time)} · {nextDose.med.dosage}
                </p>
              </>
            ) : (
              <>
                <p className="text-base font-bold text-[#1D1D1F]">All caught up</p>
                <p className="text-xs text-[#626B73]">
                  {totalScheduledToday > 0 ? 'No remaining doses today' : 'No active prescriptions'}
                </p>
              </>
            )}
          </div>
        </button>

        {/* Next Appointment — Concise date/time + doctor name only */}
        <button
          type="button"
          onClick={() => onNavigateToTab('appointments')}
          className="h-full text-left bg-white rounded-[20px] border border-[#E2E8ED] p-5 hover:border-[#287C73]/50 transition-colors flex flex-col justify-between gap-3 min-h-[144px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-medium text-[#626B73]">Next Appointment</span>
            <Calendar className="w-4 h-4 text-[#287C73] shrink-0" />
          </div>
          <div className="space-y-1">
            {nextAppointment ? (
              <>
                <p className="text-base font-bold text-[#1D1D1F] leading-snug">
                  {formatShortClinicalDate(nextAppointment.date)}
                </p>
                <p className="text-xs text-[#626B73] tabular-nums leading-relaxed">
                  {nextAppointment.time} · {nextAppointment.doctorName}
                </p>
              </>
            ) : (
              <>
                <p className="text-base font-bold text-[#1D1D1F]">None scheduled</p>
                <p className="text-xs text-[#626B73]">No upcoming appointments scheduled.</p>
              </>
            )}
          </div>
        </button>
      </section>

      {/* 4. Today's Care Section (60% Medication Timeline / 40% Detailed Appointment + Care Team) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left (~60%): Today's Medication Schedule */}
        <div className="lg:col-span-7 bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-[#1D1D1F]">Today’s Medication Schedule</h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#626B73] tabular-nums">
                <span>{formatShortClinicalDate(simulatedDate)} · {formatClinicalTime(simulatedTime)}</span>
                <span className="text-[#287C73] font-semibold">
                  {completedTodayCount} of {totalScheduledToday} doses logged
                </span>
              </div>
              {totalScheduledToday > 0 && (
                <div className="w-48 h-1.5 rounded-full bg-[#E7F2EE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#287C73] transition-all duration-300"
                    style={{ width: `${adherencePercent}%` }}
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigateToTab('medications')}
              className="text-sm font-medium text-[#287C73] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>Complete Schedule</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {timelineDoses.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#626B73] border-t border-[#E2E8ED]">
              No active medication doses scheduled for {formatShortClinicalDate(simulatedDate)}.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8ED] border-t border-[#E2E8ED]">
              {visibleDoses.map((dose) => {
                const statusMeta = getDoseStatusMeta(dose.status);
                const StatusIcon = statusMeta.icon;
                const stock = calculateMedicationStock(dose.med);
                const isNextHighlight = nextDose?.key === dose.key;

                return (
                  <div
                    key={dose.key}
                    className={`py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isNextHighlight ? 'bg-[#E7F2EE]/35 -mx-3 px-3 rounded-xl' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-[72px] shrink-0 pt-0.5">
                        <span className="text-sm font-semibold text-[#1D1D1F] tabular-nums whitespace-nowrap">
                          {formatClinicalTime(dose.time)}
                        </span>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedMedForDetail(dose.med)}
                            className="text-[15px] font-semibold text-[#1D1D1F] hover:text-[#287C73] text-left leading-snug break-words cursor-pointer"
                          >
                            {dose.med.name}
                          </button>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap ${statusMeta.badgeClass}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusMeta.label}</span>
                          </span>
                        </div>
                        <p className="text-sm text-[#626B73]">
                          <span className="font-medium text-[#1D1D1F]/85">{dose.med.dosage}</span> ·{' '}
                          {dose.med.foodInteraction}
                        </p>
                        {dose.status === 'missed' && (
                          <p className="text-xs text-rose-800">
                            Check with your care team before taking an extra dose.
                          </p>
                        )}
                        {stock.isLowStock && (
                          <p className="text-xs font-medium text-amber-800 tabular-nums">
                            Low stock: {stock.currentStock} {dose.med.unitLabel} left (~{stock.daysRemaining}d)
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pl-[84px] sm:pl-0 shrink-0">
                      {dose.status !== 'taken' ? (
                        <button
                          type="button"
                          onClick={() => handleTakeDose(dose.med, dose.time)}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Log Dose</span>
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-[#287C73] tabular-nums pr-1 whitespace-nowrap">
                          {dose.loggedLabel || 'Taken'}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedMedForStock(dose.med)}
                        aria-label={`Update stock for ${dose.med.name}`}
                        title="Update Stock"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8ED] text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                      >
                        <Package className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedMedForRx(dose.med)}
                        aria-label={`View prescription for ${dose.med.name}`}
                        title="View Prescription"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8ED] text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                      >
                        <FileCheck2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {timelineDoses.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllDoses((prev) => !prev)}
              className="text-sm font-medium text-[#287C73] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>
                {showAllDoses
                  ? 'Show fewer doses'
                  : `Show all ${timelineDoses.length} doses today`}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showAllDoses ? 'rotate-180' : ''}`}
              />
            </button>
          )}
        </div>

        {/* Right (~40%): Detailed Upcoming Appointment + Compact Care Team */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#1D1D1F]">Appointment Details</h2>
              {nextAppointment && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#E7F2EE] text-[#287C73] text-xs font-medium capitalize">
                  {nextAppointment.status.replace('_', ' ')}
                </span>
              )}
            </div>

            {nextAppointment ? (
              <div className="space-y-3">
                <div className="space-y-0.5">
                  <p className="text-base font-semibold text-[#1D1D1F]">
                    {nextAppointment.doctorName}
                  </p>
                  <p className="text-sm text-[#626B73]">{nextAppointment.doctorSpecialty}</p>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2.5 text-[#1D1D1F]">
                    <ClipboardCheck className="w-4 h-4 text-[#287C73] shrink-0" />
                    <span>{formatAppointmentType(nextAppointment.type)}</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-[#626B73]">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{nextAppointment.hospital}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateToTab('appointments')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] w-full px-4 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] hover:text-[#287C73] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-3 py-1">
                <p className="text-sm text-[#626B73]">No upcoming appointments scheduled.</p>
                <button
                  type="button"
                  onClick={() => onNavigateToTab('appointments')}
                  className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-sm font-semibold transition-colors cursor-pointer"
                >
                  View Appointments
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 space-y-3.5">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Care Team</h2>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#287C73] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  {getInitials(primaryDoctor?.name || patient.primaryDoctorName)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                    {primaryDoctor?.name || patient.primaryDoctorName}
                  </p>
                  <p className="text-xs text-[#626B73] truncate">
                    {primaryDoctor?.specialty || 'Primary Physician'}
                  </p>
                </div>
              </div>

              {(assignedNurse || patient.assignedNurseName) && (
                <div className="flex items-center gap-3 pt-3 border-t border-[#E2E8ED]">
                  <div className="w-9 h-9 rounded-xl bg-[#E7F2EE] text-[#287C73] text-xs font-semibold flex items-center justify-center shrink-0">
                    {getInitials(assignedNurse?.name || patient.assignedNurseName)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                      {assignedNurse?.name || patient.assignedNurseName}
                    </p>
                    <p className="text-xs text-[#626B73] truncate">
                      {assignedNurse?.designation || 'Assigned Nurse'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigateToTab('doctor_contact')}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] w-full px-4 py-2 rounded-xl border border-[#E2E8ED] hover:bg-[#E7F2EE] text-[#287C73] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Stethoscope className="w-4 h-4" />
              <span>Contact Care Team</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. Recovery & Body Map Insights */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-[#1D1D1F]">Recovery Progress</h2>
                <p className="text-xs text-[#626B73] tabular-nums">
                  {latestVital
                    ? `${latestVital.dayLabel} · ${formatShortClinicalDate(latestVital.date)}`
                    : 'No clinical vitals recorded yet'}
                </p>
              </div>
              <Activity className="w-5 h-5 text-[#287C73] shrink-0" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs text-[#626B73]">Pain Score</span>
                <div className="flex items-end justify-between gap-2">
                  <span className="text-xl font-bold text-[#1D1D1F] tabular-nums">
                    {latestVital ? `${latestVital.painLevel}/10` : 'Not recorded'}
                  </span>
                  {painHistory.length >= 2 && (
                    <TrendSparkline values={painHistory} unit="/10" label="Pain score" />
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-[#626B73]">Oxygen (SpO2)</span>
                <div className="flex items-end justify-between gap-2">
                  <span className="text-xl font-bold text-[#1D1D1F] tabular-nums">
                    {latestVital ? `${latestVital.oxygenSaturation}%` : 'Not recorded'}
                  </span>
                  {spo2History.length >= 2 && (
                    <TrendSparkline values={spo2History} unit="%" label="Oxygen saturation" />
                  )}
                </div>
              </div>

              <div className="space-y-0.5 pt-2.5 border-t border-[#E2E8ED]">
                <span className="text-xs text-[#626B73]">Temperature</span>
                <p className="text-sm font-semibold text-[#1D1D1F] tabular-nums">
                  {latestVital ? `${latestVital.temperature} °C` : 'Not recorded'}
                </p>
              </div>

              <div className="space-y-0.5 pt-2.5 border-t border-[#E2E8ED]">
                <span className="text-xs text-[#626B73]">Heart Rate / Blood Pressure</span>
                <p className="text-sm font-semibold text-[#1D1D1F] tabular-nums">
                  {latestVital
                    ? `${latestVital.heartRate} bpm · ${latestVital.systolicBP}/${latestVital.diastolicBP} mmHg`
                    : 'Not recorded'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#E2E8ED]">
            <button
              type="button"
              onClick={() => onNavigateToTab('health_progress')}
              className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Log Daily Progress
            </button>
            <button
              type="button"
              onClick={() => onNavigateToTab('records')}
              className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] hover:text-[#287C73] text-sm font-medium transition-colors cursor-pointer"
            >
              View Full Recovery Report
            </button>
          </div>
        </div>

        {/* My Body Map — Lightweight SVG Preview (3D WebGL lazy-loads only on Body Map tab) */}
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2.5 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-[#1D1D1F]">My Body Map</h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#E7F2EE] text-[#287C73]">
                  3D
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="block text-xs text-[#626B73]">Relevant Treatment Site</span>
                <p className="text-base font-semibold text-[#1D1D1F]">
                  {treatmentSite || 'General Recovery'}
                </p>
              </div>
              <p className="text-sm text-[#626B73] leading-relaxed">
                {postOpRecord
                  ? `Explore interactive anatomy for your ${postOpRecord.procedureName.toLowerCase()} recovery. Includes automatic fallback if WebGL is unavailable.`
                  : 'Open the interactive 3D body map to explore organs and recovery notes.'}
              </p>
            </div>
            <BodyMapPreviewSvg highlightLabel={treatmentSite || undefined} />
          </div>

          <div className="pt-3 border-t border-[#E2E8ED]">
            <button
              type="button"
              onClick={() => onNavigateToTab('body_map')}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] hover:text-[#287C73] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Dna className="w-4 h-4 text-[#287C73]" />
              <span>Explore 3D Body Map</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. Compact Quick Access Shortcuts */}
      <section aria-label="Quick access" className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#626B73] px-1">Quick Access</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="bg-white rounded-2xl border border-[#E2E8ED] hover:border-[#287C73]/50 hover:bg-[#E7F2EE]/30 p-3.5 text-left flex flex-col gap-2 transition-colors cursor-pointer min-h-[78px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
              >
                <span className="w-8 h-8 rounded-lg bg-[#F5F5F7] text-[#287C73] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-xs font-semibold text-[#1D1D1F] leading-snug">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 7. Post-Discharge Recovery Companion */}
      <PatientRecoveryGuidelines
        procedureName={postOpRecord?.procedureName}
        hospitalName={patient.hospital}
        onViewJourney={() => onNavigateToTab('journey')}
        defaultExpanded={guidelinesExpanded}
      />

      {/* 8. Collapsible Thought of the Day */}
      <ThoughtOfTheDay patientName={firstName} />

      {/* Existing Modals Preserved */}
      {selectedMedForStock && (
        <StockUpdateModal
          medication={selectedMedForStock}
          isOpen={true}
          onClose={() => {
            setSelectedMedForStock(null);
            setDoseFeedbackToast('Physical medication stock updated successfully.');
            window.setTimeout(() => setDoseFeedbackToast(null), 3500);
          }}
        />
      )}

      {selectedMedForRx && (
        <PrescriptionModal
          medication={selectedMedForRx}
          allMedications={activeMeds.length > 0 ? activeMeds : medications}
          patient={patient}
          isOpen={true}
          onClose={() => setSelectedMedForRx(null)}
        />
      )}

      {selectedMedForDetail && (
        <MedicationDetailModal
          medication={selectedMedForDetail}
          isOpen={true}
          onClose={() => setSelectedMedForDetail(null)}
          onOpenStockModal={() => {
            const med = selectedMedForDetail;
            setSelectedMedForDetail(null);
            setSelectedMedForStock(med);
          }}
          onOpenPrescriptionModal={() => {
            const med = selectedMedForDetail;
            setSelectedMedForDetail(null);
            setSelectedMedForRx(med);
          }}
        />
      )}

      {taskToConfirm && (
        <PatientConfirmationModal
          task={taskToConfirm}
          isOpen={true}
          onClose={() => {
            setTaskToConfirm(null);
            setDoseFeedbackToast('Care task status updated and logged into your medical record.');
            window.setTimeout(() => setDoseFeedbackToast(null), 4000);
          }}
        />
      )}
    </div>
  );
};
