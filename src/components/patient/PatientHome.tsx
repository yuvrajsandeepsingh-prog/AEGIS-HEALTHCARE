import React, { useState } from 'react';
import {
  Pill,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  FileText,
  FileCheck2,
  Activity,
  ArrowRight,
  ShieldCheck,
  Check,
  Search,
  Sparkles,
  ExternalLink,
  Dna,
  Heart,
  ChevronRight,
  MapPin,
  Stethoscope,
  Info,
  PhoneCall,
  Package
} from 'lucide-react';
import { healthStore, calculateMedicationStock } from '../../services/healthStore';
import { PrescriptionMedication, CareTask } from '../../types';
import { getCareEventLabel, getShortEventLabel } from '../../utils/careFormatters';
import { StockUpdateModal } from './StockUpdateModal';
import { PrescriptionModal } from './PrescriptionModal';
import { MedicationDetailModal } from './MedicationDetailModal';
import { PatientConfirmationModal } from './PatientConfirmationModal';
import { ThoughtOfTheDay } from './ThoughtOfTheDay';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

interface PatientHomeProps {
  onNavigateToTab: (tab: any) => void;
  onOpenAiAssistant: () => void;
}

export const PatientHome: React.FC<PatientHomeProps> = ({
  onNavigateToTab,
  onOpenAiAssistant
}) => {
  const { t, language } = useLanguage();
  const patient = healthStore.getSelectedPatient();
  const medications = healthStore.getMedications(patient.id);
  const activeMeds = medications.filter((m) => m.status === 'active');
  const appointments = healthStore.getAppointments(patient.id);
  const careTasks = healthStore.getCareTasks(patient.id);
  const simulatedTime = healthStore.getSimulatedTime();
  const allVitals = healthStore.getClinicalVitals(patient.id);
  const sortedVitals = [...allVitals].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  const latestVital = sortedVitals.length > 0 ? sortedVitals[sortedVitals.length - 1] : undefined;

  // Modals state (preserving all existing modal workflows)
  const [selectedMedForStock, setSelectedMedForStock] = useState<PrescriptionMedication | null>(null);
  const [selectedMedForRx, setSelectedMedForRx] = useState<PrescriptionMedication | null>(null);
  const [selectedMedForDetail, setSelectedMedForDetail] = useState<PrescriptionMedication | null>(null);
  const [showFullPrescription, setShowFullPrescription] = useState(false);
  const [taskToConfirm, setTaskToConfirm] = useState<CareTask | null>(null);

  // Duplicate dose recording prevention & feedback toast
  const [doseRecordedRecently, setDoseRecordedRecently] = useState<{ [medId: string]: string }>({});
  const [doseFeedbackToast, setDoseFeedbackToast] = useState<string | null>(null);

  // Pending care confirmations
  const pendingConfirmTasks = careTasks.filter((t) => t.status === 'staff_recorded_pending_patient');
  const overdueConfirmTasks = careTasks.filter((t) => t.status === 'confirmation_overdue');

  // Adherence calculation
  const marItems = healthStore.getMARItems().filter((m) => m.patientId === patient.id);
  const completedTodayCount = marItems.filter((m) => m.status === 'administered').length;
  const totalScheduledToday = 4;
  const adherencePercent = Math.min(100, Math.round((completedTodayCount / totalScheduledToday) * 100));

  // Find next upcoming dose (from active meds)
  const coCodamol = activeMeds.find((m) => m.name.toLowerCase().includes('co-codamol')) || activeMeds[0];
  const nextDoseItem = {
    med: coCodamol,
    time: '14:00',
    name: 'Co-Codamol 30/500 mg',
    instructions: '1 tablet with food or light snack',
    timingCategory: 'Afternoon Dose',
    isDueSoon: completedTodayCount < 3
  };

  // Next scheduled appointment
  const nextAppointment = appointments[0] || {
    doctorName: 'Dr. Alistair Chen, MD, FRCS',
    doctorSpecialty: 'General & Hepatobiliary Surgery',
    hospital: 'St. Jude Outpatient Surgical Pavilion, Suite 3B',
    date: 'Wednesday, Oct 16, 2026',
    time: '10:30 AM',
    notes: 'Post-op wound check, incisional inspection, and surgical pathology review.'
  };

  // Handle self-administered dose logging
  const handleTakeDose = (med: PrescriptionMedication) => {
    if (doseRecordedRecently[med.id]) {
      setDoseFeedbackToast(`Dose for ${med.name} was already logged at ${doseRecordedRecently[med.id]} to prevent duplicate entries.`);
      setTimeout(() => setDoseFeedbackToast(null), 3500);
      return;
    }

    const result = healthStore.recordDoseTaken(med.id, 'Self-administered dose logged via patient dashboard');
    if (result) {
      const nowTime = simulatedTime;
      setDoseRecordedRecently((prev) => ({ ...prev, [med.id]: nowTime }));
      setDoseFeedbackToast(
        `Dose logged for ${result.medName} at ${nowTime}. Remaining stock: ${result.remainingStock} ${result.unitLabel} (~${result.daysRemaining} days).`
      );

      setTimeout(() => {
        setDoseRecordedRecently((prev) => {
          const updated = { ...prev };
          delete updated[med.id];
          return updated;
        });
      }, 10000);

      setTimeout(() => setDoseFeedbackToast(null), 4000);
    }
  };

  // Check low stock count
  const lowStockCount = activeMeds.filter((m) => calculateMedicationStock(m).isLowStock).length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Toast Feedback for Dose Recording */}
      {doseFeedbackToast && (
        <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200/80 text-teal-950 text-xs font-semibold flex items-center justify-between shadow-2xs animate-in slide-in-from-top-1">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            <span>{doseFeedbackToast}</span>
          </div>
          <button
            onClick={() => setDoseFeedbackToast(null)}
            className="text-teal-700 hover:text-teal-900 text-xs px-2.5 py-1 rounded-lg hover:bg-teal-100 transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Pending Care Confirmation Alert (Reassuring & Actionable) */}
      {pendingConfirmTasks.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-stone-900 text-xs sm:text-sm">
                    Care Confirmation: {getCareEventLabel(pendingConfirmTasks[0])}
                  </span>
                  <span className="text-[10px] font-semibold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
                    Action Needed
                  </span>
                </div>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  <strong>{pendingConfirmTasks[0].completedByStaffName}</strong> recorded "{pendingConfirmTasks[0].title}". Please confirm this care activity occurred as noted.
                </p>
              </div>
            </div>

            <button
              onClick={() => setTaskToConfirm(pendingConfirmTasks[0])}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition-colors flex items-center justify-center gap-1.5 shrink-0"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Review & Confirm</span>
            </button>
          </div>
        </div>
      )}

      {/* Overdue Care Confirmation Warning if window passed */}
      {overdueConfirmTasks.length > 0 && (
        <div className="p-4 rounded-2xl bg-stone-100/90 border border-stone-200 text-xs text-stone-700 space-y-1">
          <div className="flex items-center gap-2 font-bold text-stone-900">
            <AlertCircle className="w-4 h-4 text-stone-500" />
            <span>{getShortEventLabel(overdueConfirmTasks[0])}: Confirmation Window Expired</span>
          </div>
          <p className="leading-relaxed">
            The 4-hour window for "{overdueConfirmTasks[0].title}" expired without patient confirmation. It has been flagged for nurse review.
          </p>
        </div>
      )}

      {/* 1. Welcome Section */}
      <section className="bg-white p-6 sm:p-7 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span className="font-medium text-teal-800">
                {t('welcome.hospital_tag', 'St. Jude Medical Center · Post-Discharge Care')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
              {t('welcome.good_morning', 'Good morning')}, {patient.name}
            </h1>
            <p className="text-stone-600 text-sm font-medium">
              {t('welcome.subtitle', 'Your health, one step at a time.')}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Direct visible language switcher on Patient Dashboard Header */}
            <LanguageSwitcher variant="dashboard" />

            <button
              onClick={() => onNavigateToTab('health_progress')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-2xs transition-colors"
            >
              <Activity className="w-4 h-4" />
              <span>{t('welcome.btn_progress', 'Log Daily Progress')}</span>
            </button>
            <button
              onClick={() => setShowFullPrescription(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200/80 hover:bg-stone-50 text-stone-700 text-xs font-semibold shadow-2xs transition-colors"
            >
              <FileCheck2 className="w-4 h-4 text-teal-700" />
              <span>{t('welcome.btn_prescription', 'Digital Prescription')}</span>
            </button>
            <button
              onClick={() => onNavigateToTab('doctor_contact')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 border border-teal-200/70 hover:bg-teal-100/70 text-teal-800 text-xs font-semibold shadow-2xs transition-colors"
            >
              <Stethoscope className="w-4 h-4 text-teal-700" />
              <span>{t('welcome.btn_care_team', 'Contact Care Team')}</span>
            </button>
          </div>
        </div>

        {/* Subtle patient clinical context bar */}
        <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-stone-500">
          <div>
            MRN: <span className="font-mono font-medium text-stone-800">{patient.mrn}</span>
          </div>
          <div>
            Procedure: <span className="text-stone-800 font-medium">Laparoscopic Cholecystectomy</span>
          </div>
          <div>
            Recovery: <span className="text-teal-800 font-medium">Day 4 Post-Op (On Track)</span>
          </div>
          <div>
            Lead Surgeon: <span className="text-stone-800 font-medium">{patient.primaryDoctorName}</span>
          </div>
        </div>
      </section>

      {/* 2. Thought of the Day */}
      <section>
        <ThoughtOfTheDay patientName={patient.name} />
      </section>

      {/* 3. Your Care Today — Two Easily Accessible Cards */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 px-1">
          {t('welcome.care_today', 'Your care today')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card A: Medications */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/70 flex items-center justify-center font-bold">
                    <Pill className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-stone-900">{t('meds.title', 'Medications')}</h3>
                    <p className="text-[11px] text-stone-500">{t('meds.subtitle', 'Next prescribed dose and daily schedule')}</p>
                  </div>
                </div>

                <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200/70">
                  {completedTodayCount} of {totalScheduledToday} {t('meds.doses_taken', 'Doses Taken')}
                </span>
              </div>

              {/* Next prescribed dose highlight */}
              <div className="p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-stone-500">{t('meds.next_dose', 'Next Scheduled Dose')}</span>
                  <span className="text-xs font-bold text-teal-800 bg-white px-2 py-0.5 rounded-md border border-stone-200/60 shadow-2xs">
                    {nextDoseItem.time} · {nextDoseItem.timingCategory}
                  </span>
                </div>
                <div>
                  <div className="font-bold text-stone-900 text-sm">{nextDoseItem.name}</div>
                  <div className="text-xs text-stone-600 mt-0.5">{nextDoseItem.instructions}</div>
                </div>
              </div>

              {/* Relevant medication reminder */}
              <div className="p-3 rounded-xl bg-teal-50/40 border border-teal-100 text-xs text-stone-700 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Take with a light meal or snack to minimize stomach irritation. Keep hydrated with plenty of water throughout the afternoon.
                  {lowStockCount > 0 && (
                    <span className="block mt-1 font-semibold text-amber-800">
                      Note: Refill requested for Enoxaparin (2 days remaining).
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Quick Actions & Navigation Link */}
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3 flex-wrap">
              {nextDoseItem.med && (
                <button
                  onClick={() => handleTakeDose(nextDoseItem.med)}
                  className="px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t('meds.log_dose', 'Log Dose Taken')}</span>
                </button>
              )}

              <button
                onClick={() => onNavigateToTab('medications')}
                className="text-xs font-semibold text-teal-800 hover:text-teal-900 flex items-center gap-1 hover:underline transition-all ml-auto"
              >
                <span>{t('meds.view_schedule', 'Complete medication schedule')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card B: Appointments */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-stone-100 text-stone-700 border border-stone-200 flex items-center justify-center font-bold">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-stone-900">{t('appt.title', 'Appointments')}</h3>
                    <p className="text-[11px] text-stone-500">{t('appt.subtitle', 'Next clinical visit and reminders')}</p>
                  </div>
                </div>

                <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200/70">
                  {t('appt.confirmed', 'Confirmed')}
                </span>
              </div>

              {/* Next appointment highlight */}
              <div className="p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-stone-500">{t('appt.next', 'Next Appointment')}</span>
                  <span className="text-xs font-bold text-stone-800 bg-white px-2 py-0.5 rounded-md border border-stone-200/60 shadow-2xs">
                    {nextAppointment.date} · {nextAppointment.time}
                  </span>
                </div>
                <div>
                  <div className="font-bold text-stone-900 text-sm">{nextAppointment.doctorName}</div>
                  <div className="text-xs text-stone-600 mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>{nextAppointment.hospital}</span>
                  </div>
                </div>
              </div>

              {/* Relevant appointment reminder */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 text-xs text-stone-700 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Post-op incision inspection & surgical pathology review. Please arrive 10 minutes early and bring your current medication box.
                </p>
              </div>
            </div>

            {/* Quick Access to Appointment Details */}
            <div className="pt-3 border-t border-stone-100 flex items-center justify-end">
              <button
                onClick={() => onNavigateToTab('appointments')}
                className="text-xs font-semibold text-teal-800 hover:text-teal-900 flex items-center gap-1 hover:underline transition-all"
              >
                <span>{t('appt.view_details', 'View appointment details')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Explore Your Health — Three Clear, Compact Cards */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 px-1">
          {t('welcome.explore_health', 'Explore your health')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Progress & Reports */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between space-y-4 hover:border-teal-200 transition-colors">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/70 flex items-center justify-center font-bold shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-stone-900">{t('progress.title', 'Progress & Reports')}</h3>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed font-medium">
                {t('progress.desc', 'Recovery trends, medical records and report comparisons.')}
              </p>

              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200/60 text-[11px] space-y-1 text-stone-600">
                <div className="flex justify-between">
                  <span>Recovery Status:</span>
                  <span className="font-semibold text-teal-800">Day 4 On Track</span>
                </div>
                <div className="flex justify-between">
                  <span>Pain Score:</span>
                  <span className="font-semibold text-stone-800">
                    {latestVital ? `${latestVital.painLevel} / 10 (${latestVital.painLevel <= 3 ? 'Mild' : latestVital.painLevel <= 6 ? 'Moderate' : 'Elevated'})` : '2 / 10 (Mild)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Oxygen (SpO2):</span>
                  <span className="font-semibold text-stone-800">99% Room Air</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-100 flex items-center gap-2">
              <button
                onClick={() => onNavigateToTab('health_progress')}
                className="flex-1 py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200/70 text-stone-800 text-xs font-semibold text-center transition-colors"
              >
                {t('progress.btn_progress', 'Progress Tracker')}
              </button>
              <button
                onClick={() => onNavigateToTab('records')}
                className="flex-1 py-2 px-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold text-center shadow-2xs transition-colors"
              >
                {t('progress.btn_records', 'Medical Records')}
              </button>
            </div>
          </div>

          {/* Card 2: My Body Map */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between space-y-4 hover:border-teal-200 transition-colors">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-stone-100 text-stone-700 border border-stone-200 flex items-center justify-center font-bold shrink-0">
                  <Dna className="w-4 h-4 text-teal-700" />
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-stone-900">{t('body_map.title', 'My Body Map')}</h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-stone-100 text-stone-700">
                    3D
                  </span>
                </div>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed font-medium">
                {t('body_map.desc', 'Interactive 3D anatomical viewer with surgical sites and internal organs.')}
              </p>

              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200/60 text-[11px] space-y-1 text-stone-600">
                <div className="flex justify-between">
                  <span>Surgical Site:</span>
                  <span className="font-semibold text-stone-800">Gallbladder Fossa</span>
                </div>
                <div className="flex justify-between">
                  <span>Incision Status:</span>
                  <span className="font-semibold text-teal-800">Clean & Healing</span>
                </div>
                <div className="flex justify-between">
                  <span>Anatomy Layers:</span>
                  <span className="font-semibold text-stone-800">Bones · Organs · Vessels</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-100">
              <button
                onClick={() => onNavigateToTab('body_map')}
                className="w-full py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200/70 text-stone-800 text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1.5"
              >
                <span>{t('body_map.view_btn', 'View 3D Body Map')}</span>
                <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
              </button>
            </div>
          </div>

          {/* Card 3: AI Health Assistant */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between space-y-4 hover:border-teal-200 transition-colors">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/70 flex items-center justify-center font-bold shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-stone-900">{t('ai.title', 'AI Medical Assistant')}</h3>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed font-medium">
                {t('ai.subtitle', 'Ask questions about your records and care.')}
              </p>

              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200/60 text-[11px] text-stone-600 space-y-1">
                <div className="font-medium text-stone-700">Sample patient questions:</div>
                <div className="text-stone-500 italic">"Is mild soreness expected on day 4?"</div>
                <div className="text-stone-500 italic">"Can I shower with my wound dressing?"</div>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-100">
              <button
                onClick={onOpenAiAssistant}
                className="w-full py-2 px-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold text-center shadow-2xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('ai.tab_ask', 'Ask Clinical AI')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Discharge Care Companion Summary (Preserving post-discharge recovery guidelines) */}
      <section className="bg-stone-50/80 p-5 sm:p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-stone-900">
                Post-Discharge Recovery Companion
              </h3>
              <span className="text-[10px] font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200/70">
                Active Protocol
              </span>
            </div>
            <p className="text-xs text-stone-600">
              St. Jude Metropolitan post-cholecystectomy care plan and self-management guidelines.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateToTab('journey')}
              className="text-xs font-semibold text-teal-800 hover:text-teal-900 flex items-center gap-1 hover:underline"
            >
              <span>View full hospital journey</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="p-3 bg-white rounded-xl border border-stone-200/60 space-y-1">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Activity & Mobility</span>
            <span className="font-bold text-stone-800">Light walking permitted</span>
            <p className="text-[11px] text-stone-500">Avoid lifting objects over 10 lbs until 2-week clearance.</p>
          </div>

          <div className="p-3 bg-white rounded-xl border border-stone-200/60 space-y-1">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Incision Care</span>
            <span className="font-bold text-stone-800">Clean & dry dressings</span>
            <p className="text-[11px] text-stone-500">Showers allowed; gently pat dry. No soaking in baths.</p>
          </div>

          <div className="p-3 bg-white rounded-xl border border-stone-200/60 space-y-1">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Dietary Transition</span>
            <span className="font-bold text-stone-800">Low-fat bland diet</span>
            <p className="text-[11px] text-stone-500">Gradually reintroduce lean proteins and complex fiber.</p>
          </div>
        </div>
      </section>

      {/* Preserve All Existing Modals */}
      {selectedMedForStock && (
        <StockUpdateModal
          medication={selectedMedForStock}
          isOpen={true}
          onClose={() => {
            setSelectedMedForStock(null);
            setDoseFeedbackToast('Physical medication stock updated successfully.');
            setTimeout(() => setDoseFeedbackToast(null), 3000);
          }}
        />
      )}

      {selectedMedForRx && (
        <PrescriptionModal
          medication={selectedMedForRx}
          allMedications={activeMeds}
          patient={patient}
          isOpen={true}
          onClose={() => setSelectedMedForRx(null)}
        />
      )}

      {showFullPrescription && activeMeds.length > 0 && (
        <PrescriptionModal
          medication={activeMeds[0]}
          allMedications={activeMeds}
          patient={patient}
          isOpen={true}
          onClose={() => setShowFullPrescription(false)}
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
            setTimeout(() => setDoseFeedbackToast(null), 4000);
          }}
        />
      )}
    </div>
  );
};
