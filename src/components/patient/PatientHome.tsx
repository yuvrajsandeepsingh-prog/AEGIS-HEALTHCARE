import React, { useState } from 'react';
import {
  Pill,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Package,
  FileCheck2,
  Activity,
  PlusCircle,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Check,
  RefreshCw,
  Search,
  Filter,
  Info,
  ChevronRight,
  Sparkles,
  PhoneCall,
  ExternalLink,
  Dna
} from 'lucide-react';
import { healthStore, calculateMedicationStock } from '../../services/healthStore';
import { PrescriptionMedication, CareTask, Patient } from '../../types';
import { getCareEventLabel, getShortEventLabel } from '../../utils/careFormatters';
import { StockUpdateModal } from './StockUpdateModal';
import { PrescriptionModal } from './PrescriptionModal';
import { MedicationDetailModal } from './MedicationDetailModal';
import { PatientConfirmationModal } from './PatientConfirmationModal';
import { MedicationThumbnail } from '../common/MedicationThumbnail';
import { ThoughtOfTheDay } from './ThoughtOfTheDay';

interface PatientHomeProps {
  onNavigateToTab: (tab: any) => void;
  onOpenAiAssistant: () => void;
}

export const PatientHome: React.FC<PatientHomeProps> = ({
  onNavigateToTab,
  onOpenAiAssistant
}) => {
  const patient = healthStore.getSelectedPatient();
  const medications = healthStore.getMedications();
  const activeMeds = medications.filter((m) => m.status === 'active');
  const careTasks = healthStore.getCareTasks(patient.id);
  const simulatedTime = healthStore.getSimulatedTime();

  // Modals state
  const [selectedMedForStock, setSelectedMedForStock] = useState<PrescriptionMedication | null>(null);
  const [selectedMedForRx, setSelectedMedForRx] = useState<PrescriptionMedication | null>(null);
  const [selectedMedForDetail, setSelectedMedForDetail] = useState<PrescriptionMedication | null>(null);
  const [showFullPrescription, setShowFullPrescription] = useState(false);
  const [taskToConfirm, setTaskToConfirm] = useState<CareTask | null>(null);

  // Duplicate dose recording prevention & feedback state
  const [doseRecordedRecently, setDoseRecordedRecently] = useState<{ [medId: string]: string }>({});
  const [doseFeedbackToast, setDoseFeedbackToast] = useState<string | null>(null);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'needs_attention' | 'morning' | 'evening'>('all');

  // Pending care confirmations for David Vance
  const pendingConfirmTasks = careTasks.filter((t) => t.status === 'staff_recorded_pending_patient');
  const overdueConfirmTasks = careTasks.filter((t) => t.status === 'confirmation_overdue');

  // Adherence calculation for today
  const marItems = healthStore.getMARItems().filter((m) => m.patientId === patient.id);
  const completedTodayCount = marItems.filter((m) => m.status === 'administered').length;
  const totalScheduledToday = 4; // Pantoprazole (07:30), Cipro (08:00), Co-Codamol (14:00), Cipro & Enoxaparin (20:00)
  const adherencePercent = Math.min(100, Math.round((completedTodayCount / totalScheduledToday) * 100));

  const handleTakeDose = (med: PrescriptionMedication) => {
    // Check if recorded in the last 8 seconds
    if (doseRecordedRecently[med.id]) {
      setDoseFeedbackToast(`Dose for ${med.name} was already logged at ${doseRecordedRecently[med.id]} to prevent duplicate counts.`);
      setTimeout(() => setDoseFeedbackToast(null), 3500);
      return;
    }

    const result = healthStore.recordDoseTaken(med.id, 'Self-administered dose logged via patient homepage');
    if (result) {
      const nowTime = simulatedTime;
      setDoseRecordedRecently((prev) => ({ ...prev, [med.id]: nowTime }));
      setDoseFeedbackToast(`Dose logged for ${result.medName} at ${nowTime}. Remaining stock: ${result.remainingStock} ${result.unitLabel} (~${result.daysRemaining} days).`);
      
      // Auto clear cooldown after 10 seconds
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

  // Find next upcoming dose
  const nextDoseItem = {
    time: '14:00',
    medName: 'Co-Codamol 30/500 mg',
    dosage: '1 tablet with food',
    status: completedTodayCount >= 3 ? 'Completed' : 'Due Next'
  };

  // Filtered meds
  const filteredMeds = activeMeds.filter((med) => {
    const stockCalc = calculateMedicationStock(med);
    const matchesSearch =
      med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.genericName.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterType === 'needs_attention') {
      return stockCalc.isLowStock;
    }
    if (filterType === 'morning') {
      return med.scheduleTimes.some((t) => parseInt(t.split(':')[0]) < 12);
    }
    if (filterType === 'evening') {
      return med.scheduleTimes.some((t) => parseInt(t.split(':')[0]) >= 18);
    }
    return true;
  });

  // Calculate low stock alert count
  const lowStockCount = activeMeds.filter((m) => calculateMedicationStock(m).isLowStock).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* FEATURE 2: Thought of the Day — Prominently placed at the VERY TOP of the Patient Dashboard */}
      <ThoughtOfTheDay patientName={patient.name} />

      {/* Dose Feedback Toast Banner (Temporary notification) */}
      {doseFeedbackToast && (
        <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-950 text-xs font-semibold flex items-center justify-between shadow-2xs animate-in slide-in-from-top-1">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            <span>{doseFeedbackToast}</span>
          </div>
          <button
            onClick={() => setDoseFeedbackToast(null)}
            className="text-teal-700 hover:text-teal-900 text-xs px-2 py-0.5 rounded hover:bg-teal-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Overdue Care Confirmation Banner if timeout occurred */}
      {overdueConfirmTasks.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-amber-950">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{getShortEventLabel(overdueConfirmTasks[0])}: Confirmation Window Expired · Item Marked "Confirmation Overdue"</span>
          </div>
          <p className="text-amber-900 leading-relaxed">
            The 4-hour window for "{overdueConfirmTasks[0].title}" expired without patient response. Per clinical policy, this item was flagged as <strong>Confirmation Overdue</strong> for staff reconciliation and is NOT automatically treated as confirmed.
          </p>
        </div>
      )}

      {/* 1. Pending Patient Care Confirmation Highlight Banner (if 3-4 hr window active) */}
      {pendingConfirmTasks.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-50 via-teal-50/70 to-indigo-50 border border-indigo-200 shadow-xs animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Clock className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900 text-sm">
                    Action Required: Please Confirm {getCareEventLabel(pendingConfirmTasks[0])}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                    4-Hour Window Active
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                  <strong>{pendingConfirmTasks[0].completedByStaffName}</strong> recorded completion of{' '}
                  <span className="font-semibold text-slate-900">"{pendingConfirmTasks[0].title}"</span>. Did this care task occur as documented?
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                onClick={() => setTaskToConfirm(pendingConfirmTasks[0])}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Review & Confirm Care</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Welcome & Summary Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Welcome Card */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                <span>St. Jude Metropolitan Medical Center</span>
                <span>·</span>
                <span className="font-medium text-teal-700">Outpatient Post-Discharge</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Good morning, {patient.name}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                MRN: <span className="font-mono font-semibold text-slate-800">{patient.mrn}</span> · Day 4 Post-Laparoscopic Cholecystectomy Recovery
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFullPrescription(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs"
              >
                <FileCheck2 className="w-4 h-4 text-teal-600" />
                <span>View Full Digital Rx</span>
              </button>
            </div>
          </div>

          {/* Adherence & Key Status Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
            {/* Adherence */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-600">Today's Adherence</span>
                <span className="font-bold text-teal-700">{adherencePercent}%</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-teal-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${adherencePercent}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {completedTodayCount} of {totalScheduledToday} doses logged today
              </p>
            </div>

            {/* Next Dose */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-600">Next Scheduled Dose</span>
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                  {nextDoseItem.time}
                </span>
              </div>
              <p className="font-bold text-slate-900 text-xs truncate">{nextDoseItem.medName}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{nextDoseItem.dosage}</p>
            </div>

            {/* Upcoming Appointment */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-600">Next Follow-Up</span>
                <span className="text-[11px] text-teal-700 font-medium">In 6 days</span>
              </div>
              <p className="font-bold text-slate-900 text-xs truncate">Oct 16 · Dr. Alistair Chen</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Post-op wound check & pathology</p>
            </div>
          </div>
        </div>

        {/* Right Quick Action & Alert Card */}
        <div className="lg:col-span-4 bg-gradient-to-br from-teal-50/60 via-white to-indigo-50/40 p-5 rounded-2xl border border-teal-100 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                  Care Plan Snapshot
                </h3>
                <p className="text-[11px] text-slate-500">Post-Cholecystectomy Protocol</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/90 border border-teal-200/60 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Active Prescriptions:</span>
                <span className="font-bold text-slate-900">{activeMeds.length} medicines</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Low-Stock Warnings:</span>
                <span className={`font-bold ${lowStockCount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {lowStockCount > 0 ? `${lowStockCount} needs refill` : 'Stock healthy'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Bile Duct Ultrasound:</span>
                <span className="font-semibold text-emerald-700">Clear · Normal</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-teal-100 flex items-center gap-2">
            <button
              onClick={onOpenAiAssistant}
              className="flex-1 py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-indigo-200"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI About Medicines</span>
            </button>
            <button
              onClick={() => onNavigateToTab('doctor_contact')}
              className="py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
            >
              Message Doctor
            </button>
          </div>
        </div>
      </div>

      {/* FEATURE 1: Health Progress & Recovery Highlights Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-teal-900 via-slate-900 to-indigo-950 text-white shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/30 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">Health Progress & Recovery Trajectory</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30">
                  Day 4 Post-Op
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Vitals improving steadily. Incisional soreness declined to 2/10. Bilirubin normalized to 1.1 mg/dL.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              onClick={() => onNavigateToTab('body_map')}
              className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 active:bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5"
            >
              <Dna className="w-3.5 h-3.5" />
              <span>Explore 3D Body Map</span>
            </button>
            <button
              onClick={() => onNavigateToTab('health_progress')}
              className="px-4 py-2 bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5"
            >
              <span>View Full Progress & Charts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Vital Snapshot Quick Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="p-3 rounded-xl bg-white/10 border border-white/10">
            <span className="text-[10px] text-slate-400 block uppercase font-medium">Pain Rating</span>
            <span className="text-lg font-bold text-white">2 <span className="text-xs text-slate-300">/ 10</span></span>
            <span className="text-[10px] text-emerald-400 block font-medium">↓ -4 from Post-Op Day 1</span>
          </div>

          <div className="p-3 rounded-xl bg-white/10 border border-white/10">
            <span className="text-[10px] text-slate-400 block uppercase font-medium">Oxygen (SpO2)</span>
            <span className="text-lg font-bold text-white">99%</span>
            <span className="text-[10px] text-emerald-400 block font-medium">Optimal room air</span>
          </div>

          <div className="p-3 rounded-xl bg-white/10 border border-white/10">
            <span className="text-[10px] text-slate-400 block uppercase font-medium">Blood Pressure</span>
            <span className="text-lg font-bold text-white">118/76</span>
            <span className="text-[10px] text-teal-300 block font-medium">Normotensive</span>
          </div>

          <div className="p-3 rounded-xl bg-white/10 border border-white/10">
            <span className="text-[10px] text-slate-400 block uppercase font-medium">Mobility & Wound</span>
            <span className="text-sm font-bold text-white">Independent</span>
            <span className="text-[10px] text-emerald-400 block font-medium">Dressings clean & dry</span>
          </div>
        </div>
      </div>

      {/* 3. Main Medication Dashboard — PRIMARY FEATURE & VISUAL FOCUS */}
      <div className="space-y-4">
        {/* Header & Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-950 tracking-tight">
                Active Medication Dashboard
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
                {activeMeds.length} Active
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time stock forecasts, administration schedules, and safety instructions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search medication..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 outline-none w-44 sm:w-52"
              />
            </div>

            {/* Filter segmented buttons */}
            <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                  filterType === 'all' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({activeMeds.length})
              </button>
              <button
                onClick={() => setFilterType('needs_attention')}
                className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                  filterType === 'needs_attention'
                    ? 'bg-amber-500 text-white shadow-2xs font-bold'
                    : 'text-amber-800 hover:text-amber-950'
                }`}
              >
                Needs Refill ({lowStockCount})
              </button>
              <button
                onClick={() => setFilterType('morning')}
                className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                  filterType === 'morning' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Morning
              </button>
              <button
                onClick={() => setFilterType('evening')}
                className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                  filterType === 'evening' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Evening
              </button>
            </div>
          </div>
        </div>

        {/* Low-stock Warning Alert Banner (if any) */}
        {lowStockCount > 0 && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs text-amber-950">
                  Medication Stock Running Low (Threshold: &le; 3 Days Supply)
                </p>
                <p className="text-xs text-amber-900 mt-0.5 leading-relaxed">
                  Your medicine supply may run low soon. Check the remaining quantity, count your physical tablets, and arrange a prescription refill if needed.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                const lowMed = activeMeds.find((m) => calculateMedicationStock(m).isLowStock);
                if (lowMed) setSelectedMedForStock(lowMed);
              }}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg shrink-0 shadow-2xs"
            >
              Verify Stock Now
            </button>
          </div>
        )}

        {/* Medication Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredMeds.map((med) => {
            const stockCalc = calculateMedicationStock(med);
            const isRefillSoon = stockCalc.statusLabel === 'Refill Soon';
            const isLow = stockCalc.isLowStock;
            const isDepleted = stockCalc.statusLabel === 'Depleted';
            const isRecentlyRecorded = Boolean(doseRecordedRecently[med.id]);

            return (
              <div
                key={med.id}
                className={`bg-white rounded-2xl border transition-all duration-200 p-5 space-y-4 shadow-xs hover:shadow-md ${
                  isRefillSoon
                    ? 'border-amber-300 ring-1 ring-amber-300/80 bg-gradient-to-b from-amber-50/20 to-white'
                    : isLow
                    ? 'border-amber-200'
                    : 'border-slate-200'
                }`}
              >
                {/* Top Row: Medication Illustrative Thumbnail, Name, Strength, Form */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Clear Illustrative Medicine Thumbnail */}
                    <MedicationThumbnail medication={med} size="md" />

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base text-slate-950 tracking-tight truncate">
                          {med.name}
                        </h3>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200/80 shrink-0">
                          {med.dosage}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {med.genericName} {med.brandName ? `· ${med.brandName}` : ''}
                      </p>
                      <p className="text-[10px] text-slate-400 italic mt-0.5">
                        Generic illustrative rendering · Not actual product photo
                      </p>
                    </div>
                  </div>

                  {/* Stock Status Badge (Non-Clinical Semantics: Refill Soon / Low Stock, NOT Critical) */}
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 ${
                      isDepleted
                        ? 'bg-rose-50 text-rose-800 border border-rose-200'
                        : isRefillSoon
                        ? 'bg-amber-100 text-amber-950 border border-amber-300 font-extrabold'
                        : isLow
                        ? 'bg-amber-50 text-amber-900 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {stockCalc.statusLabel}
                  </span>
                </div>

                {/* Dosage & Schedule Row */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Schedule:</span>
                    <span className="font-semibold text-slate-900">
                      {med.scheduleTimes.join(', ')} ({med.timesPerDay}x daily)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Administration Rule:</span>
                    <span className="font-semibold text-teal-800">
                      {med.foodInteraction}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Prescribed By:</span>
                    <span className="text-slate-800">
                      {med.prescribingDoctor.name} ({med.prescribingDoctor.specialty.split('&')[0]})
                    </span>
                  </div>
                </div>

                {/* STOCK & RUN-OUT FORECAST BOX (CALCULATOR RESULT) */}
                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                    isRefillSoon
                      ? 'bg-amber-50/90 border-amber-300 text-amber-950'
                      : isLow
                      ? 'bg-amber-50/60 border-amber-200 text-amber-950'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Package className="w-3.5 h-3.5 text-teal-700" />
                      <span>Estimated Stock Remaining:</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-black text-slate-950">
                        {stockCalc.currentStock} {med.unitLabel}
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        (Starting: {med.startingQuantity})
                      </span>
                    </div>
                  </div>

                  {/* Stock Progress Bar */}
                  <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isDepleted
                          ? 'bg-rose-500'
                          : isRefillSoon
                          ? 'bg-amber-600'
                          : isLow
                          ? 'bg-amber-500'
                          : 'bg-teal-600'
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(5, (stockCalc.currentStock / med.startingQuantity) * 100)
                        )}%`
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="font-medium">
                      Projected Run-Out:{' '}
                      <strong className="underline">{stockCalc.estimatedRunOutDate}</strong>
                    </span>
                    <span className="font-semibold text-teal-800 bg-white/90 px-2 py-0.5 rounded border border-current">
                      ~{stockCalc.daysRemaining} days left
                    </span>
                  </div>

                  {isLow && (
                    <div className="pt-1 flex items-center gap-1 text-[11px] text-amber-900 font-medium">
                      <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                      <span>{isRefillSoon ? 'Supply very low — Request refill immediately' : 'Refill suggested before supply runs out'}</span>
                    </div>
                  )}
                </div>

                {/* Instructions snippet */}
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  <strong>Instructions: </strong> {med.instructions}
                </p>

                {/* Action Buttons Row */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {/* Record Dose Action with Duplicate Protection */}
                    <button
                      onClick={() => handleTakeDose(med)}
                      disabled={isRecentlyRecorded}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-all ${
                        isRecentlyRecorded
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 cursor-not-allowed'
                          : 'bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white'
                      }`}
                      title={isRecentlyRecorded ? `Dose was just recorded at ${doseRecordedRecently[med.id]}` : 'Record taking this scheduled dose now'}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isRecentlyRecorded ? 'Logged Just Now ✓' : 'Take Dose'}</span>
                    </button>

                    {/* Update / Verify Physical Stock */}
                    <button
                      onClick={() => setSelectedMedForStock(med)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
                      title="Confirm remaining physical count or add refill"
                    >
                      <Package className="w-3.5 h-3.5 text-teal-600" />
                      <span>Update Stock</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* View Details */}
                    <button
                      onClick={() => setSelectedMedForDetail(med)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline px-2 py-1"
                    >
                      Details & History
                    </button>

                    {/* View Digital Rx */}
                    <button
                      onClick={() => setSelectedMedForRx(med)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-teal-50"
                      title="View Prescriber's Digital Rx"
                    >
                      <FileCheck2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Today's Medication Timeline & Schedule */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Today's Administration Schedule
            </h3>
            <p className="text-xs text-slate-500">
              Simulated time: <span className="font-bold text-slate-800">{simulatedTime}</span> · Track completed and upcoming doses
            </p>
          </div>
          <span className="text-xs text-slate-500">Date: 2026-10-10</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Dose 1: 07:30 Pantoprazole */}
          <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-slate-700">07:30 Morning</span>
              <span className="font-semibold text-[10px] text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                Administered ✓
              </span>
            </div>
            <div className="font-bold text-slate-900">Pantoprazole 40 mg</div>
            <p className="text-[11px] text-slate-600">1 tablet before breakfast</p>
            <p className="text-[10px] text-emerald-700 pt-1">Logged at 07:35 by David</p>
          </div>

          {/* Dose 2: 08:00 Ciprofloxacin */}
          <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-slate-700">08:00 Morning</span>
              <span className="font-semibold text-[10px] text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                Administered ✓
              </span>
            </div>
            <div className="font-bold text-slate-900">Ciprofloxacin 500 mg</div>
            <p className="text-[11px] text-slate-600">1 tablet with water</p>
            <p className="text-[10px] text-emerald-700 pt-1">Logged at 08:05 by David</p>
          </div>

          {/* Dose 3: 14:00 Co-Codamol */}
          <div className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/40 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-indigo-900">14:00 Afternoon</span>
              <span className="font-semibold text-[10px] text-indigo-800 bg-indigo-100 px-1.5 py-0.5 rounded animate-pulse">
                Due Next ⏰
              </span>
            </div>
            <div className="font-bold text-slate-900">Co-Codamol 30/500 mg</div>
            <p className="text-[11px] text-slate-600">1 tablet with food</p>
            {(() => {
              const coCodamol = activeMeds.find((m) => m.id === 'med_cocodamol_30_500');
              const isRecentlyLogged = Boolean(doseRecordedRecently['med_cocodamol_30_500']);
              return (
                <button
                  onClick={() => coCodamol && handleTakeDose(coCodamol)}
                  disabled={isRecentlyLogged}
                  className={`mt-1 w-full py-1 text-[11px] font-semibold rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1 ${
                    isRecentlyLogged
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  <Check className="w-3 h-3" />
                  <span>{isRecentlyLogged ? 'Logged Just Now ✓' : 'Take Scheduled Dose'}</span>
                </button>
              );
            })()}
          </div>

          {/* Dose 4: 20:00 Evening Enoxaparin + Cipro */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-slate-500">20:00 Evening</span>
              <span className="font-semibold text-[10px] text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded">
                Scheduled
              </span>
            </div>
            <div className="font-bold text-slate-900">Cipro & Enoxaparin 40mg</div>
            <p className="text-[11px] text-slate-600">1 tablet PO + 1 SC injection</p>
            <p className="text-[10px] text-slate-400 pt-1">Scheduled for bedtime</p>
          </div>
        </div>
      </div>

      {/* 5. Navigation Shortcuts Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => onNavigateToTab('reports')}
          className="p-4 rounded-xl bg-white border border-slate-200 hover:border-teal-500/50 hover:bg-slate-50/50 text-left transition-all shadow-2xs group"
        >
          <div className="text-slate-400 group-hover:text-teal-600 transition-colors mb-2">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div className="font-bold text-xs text-slate-900">Lab & Imaging Reports</div>
          <p className="text-[11px] text-slate-500">View normal LFTs & ultrasound</p>
        </button>

        <button
          onClick={() => onNavigateToTab('journey')}
          className="p-4 rounded-xl bg-white border border-slate-200 hover:border-teal-500/50 hover:bg-slate-50/50 text-left transition-all shadow-2xs group"
        >
          <div className="text-slate-400 group-hover:text-teal-600 transition-colors mb-2">
            <Activity className="w-5 h-5" />
          </div>
          <div className="font-bold text-xs text-slate-900">Hospital Journey</div>
          <p className="text-[11px] text-slate-500">Admission to discharge timeline</p>
        </button>

        <button
          onClick={() => onNavigateToTab('consent')}
          className="p-4 rounded-xl bg-white border border-slate-200 hover:border-teal-500/50 hover:bg-slate-50/50 text-left transition-all shadow-2xs group"
        >
          <div className="text-slate-400 group-hover:text-amber-600 transition-colors mb-2">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="font-bold text-xs text-slate-900">Digital Consent (1 Pending)</div>
          <p className="text-[11px] text-slate-500">AI explainer for follow-up scan</p>
        </button>

        <button
          onClick={() => onNavigateToTab('profile')}
          className="p-4 rounded-xl bg-white border border-slate-200 hover:border-rose-500/50 hover:bg-slate-50/50 text-left transition-all shadow-2xs group"
        >
          <div className="text-slate-400 group-hover:text-rose-600 transition-colors mb-2">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div className="font-bold text-xs text-slate-900">Emergency SOS & Contacts</div>
          <p className="text-[11px] text-slate-500">Fictional simulated emergency bus</p>
        </button>
      </div>

      {/* Modals */}
      <StockUpdateModal
        medication={selectedMedForStock}
        isOpen={Boolean(selectedMedForStock)}
        onClose={() => setSelectedMedForStock(null)}
      />

      <PrescriptionModal
        medication={selectedMedForRx}
        allMedications={medications}
        patient={patient}
        isOpen={Boolean(selectedMedForRx) || showFullPrescription}
        onClose={() => {
          setSelectedMedForRx(null);
          setShowFullPrescription(false);
        }}
      />

      <MedicationDetailModal
        medication={selectedMedForDetail}
        isOpen={Boolean(selectedMedForDetail)}
        onClose={() => setSelectedMedForDetail(null)}
        onOpenStockModal={() => {
          setSelectedMedForStock(selectedMedForDetail);
        }}
        onOpenPrescriptionModal={() => {
          setSelectedMedForRx(selectedMedForDetail);
        }}
      />

      <PatientConfirmationModal
        task={taskToConfirm}
        isOpen={Boolean(taskToConfirm)}
        onClose={() => setTaskToConfirm(null)}
      />
    </div>
  );
};
