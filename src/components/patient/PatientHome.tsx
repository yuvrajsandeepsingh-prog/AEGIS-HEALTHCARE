import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Dna,
  Eye,
  FileCheck2,
  FileText,
  MapPin,
  MessageSquare,
  Package,
  Pill,
  ShieldCheck,
  Stethoscope,
  ClipboardCheck
} from 'lucide-react';
import { healthStore, calculateMedicationStock } from '../../services/healthStore';
import { getPatientPostOpRecovery } from '../../data/postOpRecoveryData';
import { CareTask, PrescriptionMedication } from '../../types';
import { getShortEventLabel } from '../../utils/careFormatters';
import { StockUpdateModal } from './StockUpdateModal';
import { PrescriptionModal } from './PrescriptionModal';
import { MedicationDetailModal } from './MedicationDetailModal';
import { PatientConfirmationModal } from './PatientConfirmationModal';
import { PatientRecoveryGuidelines } from './PatientRecoveryGuidelines';
import { ThoughtOfTheDay } from './ThoughtOfTheDay';
import { formatRemainingWindow } from './PatientCareConfirmationsTab';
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
  administeredTime?: string;
}

function parseTimeToMinutes(timeStr: string): number {
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

function getGreetingForTime(simulatedTime: string): string {
  const mins = parseTimeToMinutes(simulatedTime);
  const hour = Math.floor(mins / 60);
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

function computeRecoveryDay(surgeryDate?: string, admissionDate?: string): number | null {
  const source = surgeryDate || admissionDate;
  if (!source) return null;
  const datePart = source.split(' ')[0];
  const parsed = new Date(datePart);
  if (Number.isNaN(parsed.getTime())) return null;
  const diffDays = Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return null;
  return Math.min(diffDays, 365);
}

/** Minimal SVG circular progress ring for medication adherence */
const AdherenceRing: React.FC<{ percent: number }> = ({ percent }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <svg width="50" height="50" viewBox="0 0 50 50" className="shrink-0" aria-hidden="true">
      <circle
        cx="25"
        cy="25"
        r={radius}
        fill="none"
        stroke="#E7F2EE"
        strokeWidth="5"
      />
      <circle
        cx="25"
        cy="25"
        r={radius}
        fill="none"
        stroke="#287C73"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 25 25)"
        className="transition-all duration-500"
      />
    </svg>
  );
};

/** Minimal SVG sparkline rendered only when 2+ historical points exist */
const MiniTrendChart: React.FC<{
  values: number[];
  color?: string;
  label: string;
}> = ({ values, color = '#287C73', label }) => {
  if (values.length < 2) return null;
  const width = 120;
  const height = 28;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((val, idx) => {
    const x = pad + (idx / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - ((val - min) / range) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const last = points[points.length - 1].split(',');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="w-24 h-7 shrink-0"
      role="img"
      aria-label={`${label} trend`}
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points.join(' ')}
      />
      <circle cx={last[0]} cy={last[1]} r="2.8" fill={color} />
    </svg>
  );
};

/** Lightweight anatomical torso SVG preview — avoids loading heavy 3D WebGL on homepage */
const BodyMapPreviewSvg: React.FC<{ highlightLabel?: string }> = ({ highlightLabel }) => (
  <svg
    viewBox="0 0 140 160"
    className="w-28 h-32 shrink-0"
    role="img"
    aria-label={highlightLabel ? `Body outline highlighting ${highlightLabel}` : 'Body outline preview'}
  >
    <g fill="#E7F2EE" stroke="#287C73" strokeWidth="1.6" strokeOpacity="0.45">
      {/* Head */}
      <circle cx="70" cy="22" r="13" />
      {/* Neck & Shoulders & Torso */}
      <path d="M62 35 L62 42 C47 45 36 53 33 66 L28 100 C27 104 33 106 36 101 L43 74 L46 112 L46 146 C46 151 54 152 57 146 L68 114 L72 114 L83 146 C86 152 94 151 94 146 L94 112 L97 74 L104 101 C107 106 113 104 112 100 L107 66 C104 53 93 45 78 42 L78 35 Z" />
    </g>
    {/* Subtle treatment site marker (Right Upper Quadrant — Gallbladder Fossa) */}
    <circle cx="60" cy="82" r="11" fill="#287C73" fillOpacity="0.16" />
    <circle cx="60" cy="82" r="5" fill="#287C73" />
    <line x1="65" y1="82" x2="112" y2="82" stroke="#287C73" strokeWidth="1.2" strokeDasharray="3 2" strokeOpacity="0.7" />
    <circle cx="114" cy="82" r="2.2" fill="#287C73" />
  </svg>
);

export const PatientHome: React.FC<PatientHomeProps> = ({ onNavigateToTab }) => {
  const patient = healthStore.getSelectedPatient();
  const medications = healthStore.getMedications(patient.id);
  const activeMeds = medications.filter((m) => m.status === 'active');
  const appointments = healthStore.getAppointments(patient.id);
  const careTasks = healthStore.getCareTasks(patient.id);
  const simulatedTime = healthStore.getSimulatedTime();
  const marItems = healthStore.getMARItems().filter((m) => m.patientId === patient.id);
  const allVitals = healthStore.getClinicalVitals(patient.id);
  const postOpRecord = getPatientPostOpRecovery(patient.id);
  const primaryDoctor = healthStore.getDoctorById(patient.primaryDoctorId);
  const assignedNurse = healthStore.getNurseById(patient.assignedNurseId);

  const [showCareDetails, setShowCareDetails] = useState(false);
  const [showAllDoses, setShowAllDoses] = useState(false);
  const [guidelinesExpanded, setGuidelinesExpanded] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Modals (preserving all existing medication & verification workflows)
  const [selectedMedForStock, setSelectedMedForStock] = useState<PrescriptionMedication | null>(null);
  const [selectedMedForRx, setSelectedMedForRx] = useState<PrescriptionMedication | null>(null);
  const [selectedMedForDetail, setSelectedMedForDetail] = useState<PrescriptionMedication | null>(null);
  const [taskToConfirm, setTaskToConfirm] = useState<CareTask | null>(null);
  const [doseRecordedRecently, setDoseRecordedRecently] = useState<Record<string, string>>({});
  const [doseFeedbackToast, setDoseFeedbackToast] = useState<string | null>(null);

  // Tick every 30s so 4h confirmation countdown remains accurate
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const firstName = patient.name.split(' ')[0] || patient.name;
  const greeting = getGreetingForTime(simulatedTime);
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  const recoveryDay = computeRecoveryDay(postOpRecord?.surgeryDate, patient.admissionDate);
  const sortedVitals = useMemo(
    () =>
      [...allVitals].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      ),
    [allVitals]
  );
  const latestVital = sortedVitals.length > 0 ? sortedVitals[sortedVitals.length - 1] : undefined;

  // Build chronological medication timeline strictly from activeMeds scheduleTimes + real MAR records
  const nowMinutes = parseTimeToMinutes(simulatedTime);
  const timelineDoses: TimelineDose[] = useMemo(() => {
    const entries: TimelineDose[] = [];
    for (const med of activeMeds) {
      const times = med.scheduleTimes && med.scheduleTimes.length > 0 ? med.scheduleTimes : [];
      for (const time of times) {
        const mins = parseTimeToMinutes(time);
        const matchedMar = marItems.find(
          (item) =>
            item.medicationId === med.id &&
            item.scheduledTime.slice(0, 5) === time.slice(0, 5) &&
            item.status === 'administered'
        );
        const isLoggedRecently = Boolean(doseRecordedRecently[med.id]) && Math.abs(mins - nowMinutes) <= 90;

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

        entries.push({
          key: `${med.id}_${time}`,
          time,
          minutes: mins,
          med,
          status,
          administeredTime: matchedMar?.administeredTime || (isLoggedRecently ? doseRecordedRecently[med.id] : undefined)
        });
      }
    }
    return entries.sort((a, b) => a.minutes - b.minutes || a.med.name.localeCompare(b.med.name));
  }, [activeMeds, marItems, nowMinutes, doseRecordedRecently]);

  const totalScheduledToday = timelineDoses.length;
  const completedTodayCount = timelineDoses.filter((d) => d.status === 'taken').length;
  const adherencePercent =
    totalScheduledToday > 0 ? Math.round((completedTodayCount / totalScheduledToday) * 100) : 0;

  const missedDoses = timelineDoses.filter((d) => d.status === 'missed');
  const dueNowDose = timelineDoses.find((d) => d.status === 'due_now');
  const upcomingDose = timelineDoses.find((d) => d.status === 'upcoming');
  const nextDose = dueNowDose || upcomingDose || null;

  // Alerts for Prioritized Action Center (renders ONLY when real alerts exist)
  const pendingConfirmTasks = careTasks.filter((t) => t.status === 'staff_recorded_pending_patient');
  const disputedTasks = careTasks.filter((t) => t.status === 'disputed');
  const overdueConfirmTasks = careTasks.filter((t) => t.status === 'confirmation_overdue');
  const lowStockMeds = activeMeds.filter((m) => calculateMedicationStock(m).isLowStock);

  // Upcoming appointment (exclude cancelled/declined/completed)
  const upcomingAppointments = appointments.filter(
    (a) => a.status !== 'cancelled' && a.status !== 'declined' && a.status !== 'completed'
  );
  const nextAppointment = upcomingAppointments[0] || null;

  const hasAlerts =
    pendingConfirmTasks.length > 0 ||
    disputedTasks.length > 0 ||
    overdueConfirmTasks.length > 0 ||
    missedDoses.length > 0 ||
    lowStockMeds.length > 0 ||
    Boolean(nextAppointment);

  // Dose logging preserving duplicate prevention & stock update
  const handleTakeDose = (med: PrescriptionMedication) => {
    if (doseRecordedRecently[med.id]) {
      setDoseFeedbackToast(
        `Dose for ${med.name} was already recorded at ${doseRecordedRecently[med.id]} to prevent duplicates.`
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
        `Recorded ${result.medName} at ${simulatedTime}. ${result.remainingStock} ${result.unitLabel} remaining (~${result.daysRemaining} days).`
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
    recoveryDay !== null
      ? `Day ${recoveryDay} Post-Op`
      : patient.admissionStatus === 'post_discharge'
      ? 'Post-Discharge'
      : patient.admissionStatus === 'admitted'
      ? 'Inpatient Care'
      : 'Active Care';

  const statusText =
    latestVital?.woundHealingStatus === 'clean_dry' || latestVital?.woundHealingStatus === 'healing_well'
      ? 'Healing Well'
      : patient.admissionStatus === 'post_discharge'
      ? 'Recovering at Home'
      : 'Monitored Care';

  // Treatment site derived strictly from real post-op recovery record
  const treatmentSite = postOpRecord?.associatedStructureId === 'gallbladder'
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
    <div className="max-w-6xl mx-auto space-y-6 pb-8">
      {/* Feedback Toast */}
      {doseFeedbackToast && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-[#E7F2EE] border border-[#D5E8DF] text-[#1D1D1F] text-sm font-medium flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#287C73] shrink-0" />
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

      {/* 1. Personalized Welcome Section */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-[#626B73]">
              {formattedToday} · <span className="text-[#287C73] font-semibold">{recoveryLabel}</span>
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
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Activity className="w-4 h-4" />
              <span>Log Daily Progress</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateToTab('doctor_contact')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#E7F2EE] border border-[#E2E8ED] text-[#1D1D1F] text-sm font-semibold transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#287C73]" />
              <span>Contact Care Team</span>
            </button>
          </div>
        </div>

        {/* Expandable Care Details (Hospital, MRN, Procedure, Surgeon, Dates) */}
        {showCareDetails && (
          <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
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
              <span className="font-medium text-[#1D1D1F] tabular-nums">{patient.admissionDate || 'Not recorded'}</span>
            </div>
            <div>
              <span className="block text-xs text-[#626B73]">Discharge Date</span>
              <span className="font-medium text-[#1D1D1F] tabular-nums">{patient.dischargeDate || 'Not discharged'}</span>
            </div>
          </div>
        )}
      </section>

      {/* 2. Prioritized Action Center (Conditional — only shown when real alerts exist) */}
      {hasAlerts && (
        <section aria-label="Action needed" className="space-y-2.5">
          {disputedTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-rose-950">
                    Disputed Care Task: {task.title}
                  </p>
                  <p className="text-sm text-rose-800">
                    Flagged for clinical review by your doctor and nursing team.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('care_confirmations')}
                className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium shrink-0 cursor-pointer"
              >
                View Status
              </button>
            </div>
          ))}

          {pendingConfirmTasks.map((task) => {
            const countdown = formatRemainingWindow(task.confirmationDeadline, nowMs);
            return (
              <div
                key={task.id}
                className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#1D1D1F]">
                        Confirm Care Activity: {task.title}
                      </p>
                      <span className="text-xs font-semibold text-amber-900 bg-white/80 border border-amber-200 px-2 py-0.5 rounded-md tabular-nums">
                        {countdown.label}
                      </span>
                    </div>
                    <p className="text-sm text-[#626B73]">
                      Recorded by {task.completedByStaffName || task.assignedToStaffName}. Please verify if this occurred.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTaskToConfirm(task)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Review & Confirm</span>
                </button>
              </div>
            );
          })}

          {overdueConfirmTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl bg-amber-50/70 border border-amber-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#1D1D1F]">
                    {getShortEventLabel(task)}: 4-Hour Confirmation Window Expired
                  </p>
                  <p className="text-sm text-[#626B73]">
                    “{task.title}” was flagged for nurse follow-up review.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('care_confirmations')}
                className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl bg-white border border-amber-200 hover:bg-amber-100 text-amber-900 text-sm font-medium shrink-0 cursor-pointer"
              >
                Open Confirmations
              </button>
            </div>
          ))}

          {(missedDoses.length > 0 || lowStockMeds.length > 0 || nextAppointment) && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {missedDoses.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('medications')}
                  className="text-left rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-center justify-between gap-3 hover:bg-rose-100/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AlertCircle className="w-4.5 h-4.5 text-rose-700 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-rose-950 truncate">
                        {missedDoses.length} missed dose{missedDoses.length > 1 ? 's' : ''} today
                      </p>
                      <p className="text-xs text-rose-800 truncate">
                        {missedDoses[0].med.name} ({missedDoses[0].time})
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-rose-700 shrink-0" />
                </button>
              )}

              {lowStockMeds.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('medications')}
                  className="text-left rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-center justify-between gap-3 hover:bg-amber-100/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Package className="w-4.5 h-4.5 text-amber-700 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                        Low stock: {lowStockMeds[0].name}
                      </p>
                      <p className="text-xs text-amber-900 tabular-nums truncate">
                        ~{calculateMedicationStock(lowStockMeds[0]).daysRemaining} days remaining
                        {lowStockMeds.length > 1 ? ` · +${lowStockMeds.length - 1} more` : ''}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-amber-700 shrink-0" />
                </button>
              )}

              {nextAppointment && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('appointments')}
                  className="text-left rounded-2xl bg-[#E7F2EE]/75 border border-[#D5E8DF] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#E7F2EE] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Calendar className="w-4.5 h-4.5 text-[#287C73] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                        Upcoming visit: {nextAppointment.date}
                      </p>
                      <p className="text-xs text-[#626B73] tabular-nums truncate">
                        {nextAppointment.time} · {nextAppointment.doctorName}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#287C73] shrink-0" />
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {/* 3. Four Compact Health Summary Cards */}
      <section aria-label="Health summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Recovery Status */}
        <button
          type="button"
          onClick={() => onNavigateToTab('health_progress')}
          className="text-left bg-white rounded-[20px] border border-[#E2E8ED] p-5 hover:border-[#287C73]/50 transition-colors flex flex-col justify-between gap-3 min-h-[140px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-[#626B73]">Recovery Status</span>
            <Activity className="w-4 h-4 text-[#287C73]" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xl font-bold text-[#1D1D1F] tabular-nums">{recoveryLabel}</p>
            <p className="text-xs text-[#626B73]">{statusText}</p>
            {recoveryDay !== null && (
              <div className="w-full h-1.5 rounded-full bg-[#E7F2EE] overflow-hidden pt-0">
                <div
                  className="h-full rounded-full bg-[#287C73]"
                  style={{ width: `${Math.min(100, Math.round((recoveryDay / 14) * 100))}%` }}
                />
              </div>
            )}
          </div>
        </button>

        {/* Medication Adherence */}
        <button
          type="button"
          onClick={() => onNavigateToTab('medications')}
          className="text-left bg-white rounded-[20px] border border-[#E2E8ED] p-5 hover:border-[#287C73]/50 transition-colors flex flex-col justify-between gap-3 min-h-[140px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-[#626B73]">Medication Adherence</span>
            <Pill className="w-4 h-4 text-[#287C73]" />
          </div>
          <div className="flex items-center justify-between gap-3 w-full">
            <div className="space-y-0.5">
              <p className="text-xl font-bold text-[#1D1D1F] tabular-nums">
                {totalScheduledToday > 0 ? `${adherencePercent}%` : '—'}
              </p>
              <p className="text-xs text-[#626B73] tabular-nums">
                {totalScheduledToday > 0
                  ? `${completedTodayCount} of ${totalScheduledToday} doses today`
                  : 'No doses scheduled'}
              </p>
            </div>
            {totalScheduledToday > 0 && <AdherenceRing percent={adherencePercent} />}
          </div>
        </button>

        {/* Next Medication */}
        <button
          type="button"
          onClick={() => onNavigateToTab('medications')}
          className="text-left bg-white rounded-[20px] border border-[#E2E8ED] p-5 hover:border-[#287C73]/50 transition-colors flex flex-col justify-between gap-3 min-h-[140px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-[#626B73]">Next Medication</span>
            <Clock className="w-4 h-4 text-[#287C73]" />
          </div>
          <div className="space-y-0.5">
            {nextDose ? (
              <>
                <p className="text-lg font-bold text-[#1D1D1F] line-clamp-1">
                  {nextDose.med.name}
                </p>
                <p className="text-xs text-[#626B73] tabular-nums">
                  {nextDose.time} · {nextDose.med.dosage}
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-[#1D1D1F]">All caught up</p>
                <p className="text-xs text-[#626B73]">
                  {totalScheduledToday > 0 ? 'No more doses left today' : 'No active prescriptions'}
                </p>
              </>
            )}
          </div>
        </button>

        {/* Next Appointment */}
        <button
          type="button"
          onClick={() => onNavigateToTab('appointments')}
          className="text-left bg-white rounded-[20px] border border-[#E2E8ED] p-5 hover:border-[#287C73]/50 transition-colors flex flex-col justify-between gap-3 min-h-[140px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-[#626B73]">Next Appointment</span>
            <Calendar className="w-4 h-4 text-[#287C73]" />
          </div>
          <div className="space-y-0.5">
            {nextAppointment ? (
              <>
                <p className="text-lg font-bold text-[#1D1D1F] line-clamp-1">
                  {nextAppointment.doctorName}
                </p>
                <p className="text-xs text-[#626B73] tabular-nums line-clamp-1">
                  {nextAppointment.date} · {nextAppointment.time}
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-[#1D1D1F]">None scheduled</p>
                <p className="text-xs text-[#626B73]">Book a follow-up visit</p>
              </>
            )}
          </div>
        </button>
      </section>

      {/* 4. Today's Care Section (60% Medication Timeline / 40% Appointments + Care Team) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left (~60%): Today's Medication Schedule */}
        <div className="lg:col-span-7 bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#1D1D1F]">Today’s Medication Schedule</h2>
              <p className="text-sm text-[#626B73] tabular-nums">
                Clock: {simulatedTime} · {completedTodayCount} of {totalScheduledToday} doses logged
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToTab('medications')}
              className="text-sm font-medium text-[#287C73] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>View Complete Schedule</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {timelineDoses.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#626B73] border-t border-[#E2E8ED]">
              No active medication doses scheduled today.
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
                    className={`py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isNextHighlight ? 'bg-[#E7F2EE]/35 -mx-3 px-3 rounded-xl' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-14 shrink-0 pt-0.5">
                        <span className="text-sm font-semibold text-[#1D1D1F] tabular-nums">
                          {dose.time}
                        </span>
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedMedForDetail(dose.med)}
                            className="text-[15px] font-semibold text-[#1D1D1F] hover:text-[#287C73] text-left cursor-pointer"
                          >
                            {dose.med.name}
                          </button>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium ${statusMeta.badgeClass}`}
                          >
                            <StatusIcon className="w-3.5 h-3.5" />
                            <span>{statusMeta.label}</span>
                          </span>
                        </div>
                        <p className="text-sm text-[#626B73]">
                          {dose.med.dosage} · {dose.med.foodInteraction}
                        </p>
                        {stock.isLowStock && (
                          <p className="text-xs font-medium text-amber-800 tabular-nums">
                            Low stock: {stock.currentStock} {dose.med.unitLabel} left (~{stock.daysRemaining} days)
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-[70px] sm:pl-0 shrink-0">
                      {dose.status !== 'taken' ? (
                        <button
                          type="button"
                          onClick={() => handleTakeDose(dose.med)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Log Dose</span>
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-[#287C73] tabular-nums pr-1">
                          {dose.administeredTime ? `Logged ${dose.administeredTime}` : 'Completed'}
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
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAllDoses((prev) => !prev)}
                className="text-sm font-medium text-[#287C73] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>
                  {showAllDoses
                    ? 'Show fewer doses'
                    : `Show all ${timelineDoses.length} scheduled doses`}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showAllDoses ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          )}
        </div>

        {/* Right (~40%): Upcoming Appointment + Compact Care Team */}
        <div className="lg:col-span-5 space-y-5">
          {/* Upcoming Appointment */}
          <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#1D1D1F]">Upcoming Appointment</h2>
              {nextAppointment && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#E7F2EE] text-[#287C73] text-xs font-medium capitalize">
                  {nextAppointment.status.replace('_', ' ')}
                </span>
              )}
            </div>

            {nextAppointment ? (
              <div className="space-y-3">
                <div>
                  <p className="text-base font-semibold text-[#1D1D1F]">
                    {nextAppointment.doctorName}
                  </p>
                  <p className="text-sm text-[#626B73]">{nextAppointment.doctorSpecialty}</p>
                </div>

                <div className="space-y-2 text-sm text-[#1D1D1F]">
                  <div className="flex items-center gap-2.5 tabular-nums">
                    <Calendar className="w-4 h-4 text-[#287C73] shrink-0" />
                    <span>
                      {nextAppointment.date} · {nextAppointment.time}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#626B73] shrink-0 mt-0.5" />
                    <span className="text-[#626B73]">{nextAppointment.hospital}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateToTab('appointments')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] w-full px-4 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] hover:text-[#287C73] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-3 py-2">
                <p className="text-sm text-[#626B73]">
                  No upcoming appointments scheduled right now.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateToTab('appointments')}
                  className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Schedule Follow-up
                </button>
              </div>
            )}
          </div>

          {/* Compact Care Team */}
          <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Your Care Team</h2>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#287C73] text-white text-xs font-semibold flex items-center justify-center shrink-0">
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
                  <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] text-[#287C73] text-xs font-semibold flex items-center justify-center shrink-0">
                    {getInitials(assignedNurse?.name || patient.assignedNurseName)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                      {assignedNurse?.name || patient.assignedNurseName}
                    </p>
                    <p className="text-xs text-[#626B73] truncate">
                      {assignedNurse?.designation || 'Assigned Care Nurse'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigateToTab('doctor_contact')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] w-full px-4 py-2 rounded-xl border border-[#E2E8ED] hover:bg-[#E7F2EE] text-[#287C73] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Stethoscope className="w-4 h-4" />
              <span>Contact Care Team</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. Recovery & Health Insights (2-Column Desktop) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recovery Progress */}
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-[#1D1D1F]">Recovery Progress</h2>
                <p className="text-sm text-[#626B73]">
                  {latestVital
                    ? `Latest reading · ${latestVital.dayLabel}`
                    : 'No clinical vitals recorded yet'}
                </p>
              </div>
              <Activity className="w-5 h-5 text-[#287C73] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="space-y-1">
                <span className="text-xs text-[#626B73]">Pain Score</span>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xl font-bold text-[#1D1D1F] tabular-nums">
                    {latestVital ? `${latestVital.painLevel}/10` : 'Not recorded'}
                  </span>
                  {painHistory.length >= 2 && (
                    <MiniTrendChart values={painHistory} label="Pain score" />
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-[#626B73]">Oxygen (SpO2)</span>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xl font-bold text-[#1D1D1F] tabular-nums">
                    {latestVital ? `${latestVital.oxygenSaturation}%` : 'Not recorded'}
                  </span>
                  {spo2History.length >= 2 && (
                    <MiniTrendChart values={spo2History} label="Oxygen saturation" />
                  )}
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-[#E2E8ED]">
                <span className="text-xs text-[#626B73]">Temperature</span>
                <p className="text-base font-semibold text-[#1D1D1F] tabular-nums">
                  {latestVital ? `${latestVital.temperature} °C` : 'Not recorded'}
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-[#E2E8ED]">
                <span className="text-xs text-[#626B73]">Heart Rate / BP</span>
                <p className="text-base font-semibold text-[#1D1D1F] tabular-nums">
                  {latestVital
                    ? `${latestVital.heartRate} bpm · ${latestVital.systolicBP}/${latestVital.diastolicBP}`
                    : 'Not recorded'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#E2E8ED]">
            <button
              type="button"
              onClick={() => onNavigateToTab('health_progress')}
              className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Log Daily Progress
            </button>
            <button
              type="button"
              onClick={() => onNavigateToTab('records')}
              className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] hover:text-[#287C73] text-sm font-medium transition-colors cursor-pointer"
            >
              View Full Recovery Report
            </button>
          </div>
        </div>

        {/* My Body Map — Lightweight SVG Preview (no heavy WebGL on homepage) */}
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-[#1D1D1F]">My Body Map</h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#E7F2EE] text-[#287C73]">
                  3D
                </span>
              </div>

              <div className="space-y-1">
                <span className="block text-xs text-[#626B73]">Relevant Treatment Site</span>
                <p className="text-base font-semibold text-[#1D1D1F]">
                  {treatmentSite || 'General Recovery'}
                </p>
              </div>

              <p className="text-sm text-[#626B73] leading-relaxed">
                {postOpRecord
                  ? `Explore the interactive 3D anatomy view for your ${postOpRecord.procedureName.toLowerCase()} recovery.`
                  : 'Open the interactive 3D body map to explore organs, surgical context, and recovery notes.'}
              </p>
            </div>

            <BodyMapPreviewSvg highlightLabel={treatmentSite || undefined} />
          </div>

          <div className="pt-3 border-t border-[#E2E8ED]">
            <button
              type="button"
              onClick={() => onNavigateToTab('body_map')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] hover:text-[#287C73] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Dna className="w-4 h-4 text-[#287C73]" />
              <span>Explore 3D Body Map</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. Compact Quick Access Section */}
      <section aria-label="Quick access" className="space-y-3">
        <h2 className="text-sm font-semibold text-[#626B73] px-1">Quick Access</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="bg-white rounded-2xl border border-[#E2E8ED] hover:border-[#287C73]/50 hover:bg-[#E7F2EE]/30 p-3.5 text-left flex flex-col gap-2.5 transition-colors cursor-pointer min-h-[84px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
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

      {/* 8. Collapsible Thought of the Day (placed last below essential healthcare content) */}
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
