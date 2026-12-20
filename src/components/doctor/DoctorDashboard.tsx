import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  FileText,
  AlertTriangle,
  Clock,
  PlusCircle,
  CheckCircle2,
  Sparkles,
  Pill,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  X,
  RefreshCw,
  Eye,
  ArrowLeft,
  MessageSquare,
  Send,
  History,
  FilePlus2,
  Users
} from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { healthStore, calculateMedicationStock } from '../../services/healthStore';
import { Patient, CareTask, MedicalReport, PrescriptionMedication } from '../../types';
import { MedicationThumbnail } from '../common/MedicationThumbnail';
import { SmartCareTimeline } from '../patient/SmartCareTimeline';
import { PatientConditionOverview } from './PatientConditionOverview';
import { CareTeamRosterTab } from './CareTeamRosterTab';
import { DoctorPatientList } from './DoctorPatientList';
import { DoctorSidebar, DoctorNavRoute } from './DoctorSidebar';
import { DoctorDailyWorkspace, DirectFocusTarget } from './DoctorDailyWorkspace';
import { DoctorAppointmentsView } from './DoctorAppointmentsView';
import { DoctorFollowupsInbox } from './DoctorFollowupsInbox';
import { DoctorFollowupsView } from './DoctorFollowupsView';
import { DoctorClinicalReviewsView } from './DoctorClinicalReviewsView';
import { DoctorProfileSettingsView } from './DoctorProfileSettingsView';
import { DoctorCreatePrescriptionModal } from './DoctorCreatePrescriptionModal';
import { PageTransitionWrapper } from '../common/MotionPrimitives';
import {
  formatShortClinicalDate,
  formatClinicalTime,
  formatLoggedTimestamp,
  getCareVerificationMeta
} from '../../utils/clinicalDate';

type ChartTab = 'overview' | 'timeline' | 'meds' | 'reports' | 'tasks' | 'recovery' | 'messages';

interface DoctorDashboardProps {
  isMobileMenuOpen?: boolean;
  onCloseMobileMenu?: () => void;
  searchSelectedPatient?: { patientId: string; nonce: number } | null;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
  isMobileMenuOpen = false,
  onCloseMobileMenu,
  searchSelectedPatient = null
}) => {
  const [, setTick] = useState(0);

  // Subscribe to healthStore changes for live reactivity
  useEffect(() => {
    const unsubscribe = healthStore.subscribe(() => {
      setTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  const doctor = healthStore.getCurrentUser();
  const patients = healthStore.getPatients(doctor.id);
  const nurses = healthStore.getNurses();
  const simulatedDate = healthStore.getSimulatedDate();
  const simulatedNowMs = healthStore.getSimulatedNow().getTime();

  const globalSelectedPatient = healthStore.getSelectedPatient();
  const selectedPatient = patients.some((p) => p.id === globalSelectedPatient.id)
    ? globalSelectedPatient
    : patients[0] || globalSelectedPatient;

  const careTasks = healthStore.getCareTasks(selectedPatient.id);
  const medications = healthStore.getMedications(selectedPatient.id);
  const reports = healthStore.getReports(selectedPatient.id);
  const recordChanges = healthStore.getRecordChanges(selectedPatient.id);
  const clinicalVitals = healthStore.getClinicalVitals(selectedPatient.id);
  const patientMessages = healthStore.getPatientMessages(selectedPatient.id);

  // Sidebar & Patient Chart Navigation State
  const [currentRoute, setCurrentRoute] = useState<DoctorNavRoute>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isPatientDetailMode, setIsPatientDetailMode] = useState(false);
  const [chartTab, setChartTab] = useState<ChartTab>('overview');
  const [focusedRecord, setFocusedRecord] = useState<DirectFocusTarget | null>(null);
  const [missingRecordMessage, setMissingRecordMessage] = useState<string | null>(null);
  const [highlightedTaskId, setHighlightedTaskId] = useState<string | null>(null);

  // Modals & Overlays
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [showCreateRxModal, setShowCreateRxModal] = useState(false);
  const [taskToReconcile, setTaskToReconcile] = useState<CareTask | null>(null);
  const [reconcileNotes, setReconcileNotes] = useState('');
  const [selectedReportToView, setSelectedReportToView] = useState<MedicalReport | null>(null);
  const [chartReplyText, setChartReplyText] = useState('');
  const [actionToast, setActionToast] = useState<string | null>(null);

  // Medication section grouping filter
  const [medStatusFilter, setMedStatusFilter] = useState<'all' | 'active' | 'completed' | 'discontinued'>('all');

  // Create Task form state (defaults use simulated clinical date, never hardcoded)
  const [taskPatientId, setTaskPatientId] = useState<string>(selectedPatient.id);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskType, setTaskType] = useState<CareTask['taskType']>('wound_dressing');
  const [careSetting, setCareSetting] = useState<CareTask['careSetting']>(
    selectedPatient.admissionStatus === 'post_discharge' ? 'home_care_visit' : 'inpatient_ward'
  );
  const [taskInstructions, setTaskInstructions] = useState('');
  const [taskDueDate, setTaskDueDate] = useState(simulatedDate);
  const [taskDueTime, setTaskDueTime] = useState('16:00');
  const [taskPriority, setTaskPriority] = useState<CareTask['priority']>('routine');
  const [assignedNurseId, setAssignedNurseId] = useState<string>(
    nurses[0]?.id || 'usr_nur_rostova'
  );

  // AI SBAR State
  const [sbar, setSbar] = useState<{
    situation: string;
    background: string;
    assessment: string;
    recommendation: string;
  }>({
    situation: '',
    background: '',
    assessment: '',
    recommendation: ''
  });
  const [sbarSource, setSbarSource] = useState<'baseline' | 'ai'>('baseline');
  const [openSbarSections, setOpenSbarSections] = useState<Record<'s' | 'b' | 'a' | 'r', boolean>>({
    s: true,
    b: true,
    a: true,
    r: true
  });
  const [isLoadingSbar, setIsLoadingSbar] = useState(false);
  const [sbarError, setSbarError] = useState<string | null>(null);

  // Refresh baseline SBAR when selected patient changes
  useEffect(() => {
    setSbar({
      situation: `${selectedPatient.name}, ${selectedPatient.age} yo ${selectedPatient.gender}, ${selectedPatient.diagnosis || 'Clinical evaluation in progress'}.`,
      background: `Admitted ${formatShortClinicalDate(selectedPatient.admissionDate)} at ${selectedPatient.hospital}. Setting: ${selectedPatient.roomNumber || selectedPatient.admissionStatus.replace(/_/g, ' ')}. Primary Attending: ${selectedPatient.primaryDoctorName}.`,
      assessment: `Documented allergies: ${selectedPatient.allergies.join(', ') || 'None recorded'}. Active prescriptions: ${medications.filter((m) => m.status === 'active').length}. Diagnostic reports on file: ${reports.length}.`,
      recommendation: `1. Review active medications (${medications.filter((m) => m.status === 'active').map((m) => m.name).join(', ') || 'None active'}).\n2. Verify open bedside/home-care tasks and diagnostic results.\n3. Confirm follow-up plan before handoff.`
    });
    setSbarSource('baseline');
    setSbarError(null);
  }, [selectedPatient.id]);

  // Handle patient selection coming from Header search bar
  useEffect(() => {
    if (!searchSelectedPatient) return;
    if (patients.some((p) => p.id === searchSelectedPatient.patientId)) {
      handleOpenPatientChart(searchSelectedPatient.patientId, 'overview');
    }
  }, [searchSelectedPatient?.nonce]);

  // Direct scroll & highlight for Care Tasks inside Patient Chart
  useEffect(() => {
    if (!isPatientDetailMode || chartTab !== 'tasks' || !focusedRecord || focusedRecord.type !== 'task') {
      return;
    }
    const targetExists = careTasks.some((t) => t.id === focusedRecord.id);
    if (!targetExists) {
      setMissingRecordMessage(`The requested care task (${focusedRecord.id}) could not be found in ${selectedPatient.name}'s chart.`);
      return;
    }
    setMissingRecordMessage(null);
    setHighlightedTaskId(focusedRecord.id);
    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(`chart-task-${focusedRecord.id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 180);
    const clearTimer = window.setTimeout(() => setHighlightedTaskId(null), 5000);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [isPatientDetailMode, chartTab, focusedRecord, careTasks, selectedPatient.name]);

  const showToast = (msg: string) => {
    setActionToast(msg);
    window.setTimeout(() => setActionToast(null), 4000);
  };

  // Global counts across authorized patients only
  const allCareTasks = useMemo(
    () => patients.flatMap((p) => healthStore.getCareTasks(p.id)),
    [patients]
  );
  const pendingReviewsCount = allCareTasks.filter(
    (t) =>
      t.status === 'disputed' ||
      t.status === 'staff_recorded_pending_patient' ||
      t.status === 'confirmation_overdue'
  ).length;
  const openTasksCount = allCareTasks.filter(
    (t) => t.status === 'assigned' || t.status === 'in_progress'
  ).length;

  const openAssignTaskModal = (patient?: Patient) => {
    const target = patient || selectedPatient;
    setTaskPatientId(target.id);
    setCareSetting(
      target.admissionStatus === 'post_discharge' ? 'home_care_visit' : 'inpatient_ward'
    );
    setTaskDueDate(healthStore.getSimulatedDate());
    setTaskTitle('');
    setTaskInstructions('');
    setShowCreateTaskModal(true);
  };

  const handleOpenPatientChart = (
    patientId: string,
    subTab?: string,
    focus?: DirectFocusTarget
  ) => {
    if (!patients.some((p) => p.id === patientId)) {
      showToast('Access restricted: patient is not assigned to your clinical service.');
      return;
    }

    healthStore.setSelectedPatientId(patientId);
    setIsPatientDetailMode(true);
    setMissingRecordMessage(null);
    setFocusedRecord(focus || null);

    // Map incoming subTab cleanly onto Patient Chart tabs
    const validChartTabs: ChartTab[] = [
      'overview',
      'timeline',
      'meds',
      'reports',
      'tasks',
      'recovery',
      'messages'
    ];
    if (subTab && validChartTabs.includes(subTab as ChartTab)) {
      setChartTab(subTab as ChartTab);
    } else if (focus?.type === 'task') {
      setChartTab('tasks');
    } else if (focus?.type === 'report') {
      setChartTab('reports');
    } else if (focus?.type === 'medication') {
      setChartTab('meds');
    } else {
      setChartTab('overview');
    }

    // Validate target record existence immediately for reports/meds
    if (focus?.type === 'report') {
      const exists = healthStore.getReports(patientId).some((r) => r.id === focus.id);
      if (!exists) {
        setMissingRecordMessage(`The requested diagnostic report (${focus.id}) was not found.`);
      }
    }
    if (focus?.type === 'medication') {
      const exists = healthStore.getMedications(patientId).some((m) => m.id === focus.id);
      if (!exists) {
        setMissingRecordMessage(`The requested medication record (${focus.id}) was not found.`);
      }
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const assignedNurse = nurses.find((n) => n.id === assignedNurseId);
    const staffName = assignedNurse
      ? `${assignedNurse.name}${careSetting === 'home_care_visit' ? ' (Home Care Visit)' : ''}`
      : careSetting === 'home_care_visit'
      ? 'Elena Rostova, RN (Home Care Visit)'
      : 'Elena Rostova, RN';

    healthStore.createCareTask({
      patientId: taskPatientId,
      taskType,
      careSetting,
      title: taskTitle.trim(),
      instructions: taskInstructions.trim(),
      dueTime: taskDueTime,
      dueDate: taskDueDate || simulatedDate,
      priority: taskPriority,
      assignedToStaffId: assignedNurse?.id || 'usr_nur_rostova',
      assignedToStaffName: staffName
    });

    setTaskTitle('');
    setTaskInstructions('');
    setShowCreateTaskModal(false);
    showToast('Care task assigned and sent to care team queue.');
  };

  const handleReconcileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskToReconcile) return;
    healthStore.doctorReviewDisputedTask(
      taskToReconcile.id,
      reconcileNotes.trim() || `Reconciled by attending physician ${doctor.name}.`
    );
    setTaskToReconcile(null);
    setReconcileNotes('');
    showToast('Discrepancy reconciled and logged to the clinical audit trail.');
  };

  const handleGenerateSbar = async () => {
    setIsLoadingSbar(true);
    setSbarError(null);
    try {
      const res = await fetch('/api/ai/clinical-handoff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: selectedPatient.id })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate AI SBAR handoff summary.');
      }
      if (data.sbar) {
        setSbar(data.sbar);
        setSbarSource('ai');
      }
    } catch (err: any) {
      setSbarError(err.message || 'Unable to generate AI SBAR summary at this time.');
    } finally {
      setIsLoadingSbar(false);
    }
  };

  const handleChartSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chartReplyText.trim()) return;
    healthStore.sendDoctorReply(selectedPatient.id, chartReplyText.trim());
    setChartReplyText('');
  };

  const handleDiscontinueMed = (med: PrescriptionMedication) => {
    const ok = healthStore.discontinueMedication(
      med.id,
      `Discontinued by attending physician ${doctor.name}`
    );
    if (ok) {
      showToast(`${med.name} marked discontinued and synced to patient chart.`);
    }
  };

  const hasAllergyAlert =
    selectedPatient.allergies.length > 0 &&
    !selectedPatient.allergies.some((a) => a.toLowerCase().includes('no known'));

  const filteredMedications = useMemo(() => {
    if (medStatusFilter === 'all') return medications;
    return medications.filter((m) => m.status === medStatusFilter);
  }, [medications, medStatusFilter]);

  const renderMedicationsPanel = (showRxButton: boolean = true) => (
    <div className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E8ED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#1D1D1F]">
            Medications & Digital Prescriptions
          </h3>
          <p className="text-xs text-[#626B73]">
            Patient: {selectedPatient.name} ({selectedPatient.mrn})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-xs">
            {(['all', 'active', 'completed', 'discontinued'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setMedStatusFilter(status)}
                className={`px-2.5 py-1 rounded-lg capitalize font-medium transition-colors cursor-pointer ${
                  medStatusFilter === status
                    ? 'bg-white text-[#1D1D1F] shadow-2xs font-semibold'
                    : 'text-[#626B73] hover:text-[#1D1D1F]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {showRxButton && (
            <button
              type="button"
              onClick={() => setShowCreateRxModal(true)}
              className="h-9 px-3.5 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>New Prescription</span>
            </button>
          )}
        </div>
      </div>

      {/* Allergy Safety Warning */}
      {hasAllergyAlert && (
        <div className="mx-5 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>
            <strong className="font-semibold">Allergy Warning:</strong>{' '}
            {selectedPatient.allergies.join(', ')}
          </span>
        </div>
      )}

      <div className="p-5">
        {filteredMedications.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#626B73] border border-dashed border-[#E2E8ED] rounded-2xl">
            No {medStatusFilter === 'all' ? '' : medStatusFilter} prescriptions found for {selectedPatient.name}.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMedications.map((m) => (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border text-xs space-y-3 ${
                  focusedRecord?.type === 'medication' && focusedRecord.id === m.id
                    ? 'border-[#287C73] ring-2 ring-[#287C73]/25 bg-[#E7F2EE]/30'
                    : 'border-[#E2E8ED] bg-[#F5F5F7]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <MedicationThumbnail medication={m} size="sm" />
                    <div className="min-w-0">
                      <span className="font-semibold text-[#1D1D1F] text-sm block truncate">
                        {m.name} {m.dosage}
                      </span>
                      <span className="text-[11px] text-[#626B73] truncate block">
                        {m.genericName} · {m.frequencyDescription}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold uppercase shrink-0 ${
                      m.status === 'active'
                        ? 'bg-[#E7F2EE] text-[#287C73] border-[#CFE3DC]'
                        : m.status === 'discontinued'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-[#F5F5F7] text-[#626B73] border-[#E2E8ED]'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>

                <p className="text-[#1D1D1F] bg-white p-2.5 rounded-xl border border-[#E2E8ED] text-[11px] leading-relaxed">
                  <strong>Instructions:</strong> {m.instructions}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#626B73]">
                  <span className="tabular-nums">
                    Stock:{' '}
                    <strong className="text-[#1D1D1F]">
                      {calculateMedicationStock(m).currentStock}
                    </strong>{' '}
                    {m.unitLabel || 'units'}
                  </span>
                  <span className="tabular-nums">
                    {formatShortClinicalDate(m.startDate)} – {m.endDate ? formatShortClinicalDate(m.endDate) : 'Ongoing'}
                  </span>
                </div>

                {m.status === 'active' && (
                  <div className="pt-2 border-t border-[#E2E8ED] flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleDiscontinueMed(m)}
                      className="text-[11px] font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
                    >
                      Discontinue
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderReportsPanel = () => (
    <div className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#1D1D1F]">
            Diagnostic Reports & Lab Findings
          </h3>
          <p className="text-xs text-[#626B73]">
            Patient: {selectedPatient.name} ({selectedPatient.mrn})
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-md bg-[#F5F5F7] border border-[#E2E8ED] text-xs font-semibold text-[#1D1D1F] tabular-nums">
          {reports.length} Report{reports.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="p-5 space-y-3">
        {reports.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#626B73] border border-dashed border-[#E2E8ED] rounded-2xl">
            No diagnostic reports available for {selectedPatient.name}.
          </div>
        ) : (
          reports.map((r) => (
            <div
              key={r.id}
              className={`p-4 rounded-2xl border text-xs space-y-2.5 ${
                focusedRecord?.type === 'report' && focusedRecord.id === r.id
                  ? 'border-[#287C73] ring-2 ring-[#287C73]/25 bg-[#E7F2EE]/30'
                  : 'border-[#E2E8ED] bg-[#F5F5F7]/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#1D1D1F]">{r.title}</span>
                <span className="text-[#626B73] font-mono text-[11px] tabular-nums">
                  {formatShortClinicalDate(r.date)}
                </span>
              </div>
              <p className="text-[#626B73] leading-relaxed">{r.findings}</p>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E2E8ED]">
                <span className="text-[#1D1D1F] font-medium bg-[#E7F2EE] px-3 py-2 rounded-xl border border-[#CFE3DC] flex-1">
                  <strong>Impression:</strong> {r.impression}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedReportToView(r)}
                  className="h-9 px-3.5 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Details</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderPatientChartHeader = () => (
    <div className="sticky top-16 z-20 bg-white/95 backdrop-blur-md rounded-[20px] border border-[#E2E8ED] p-4 space-y-3 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              setIsPatientDetailMode(false);
              setFocusedRecord(null);
              setMissingRecordMessage(null);
            }}
            className="h-9 px-3 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] border border-[#E2E8ED] text-[#1D1D1F] hover:text-[#287C73] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-semibold text-[#1D1D1F] truncate">
                {selectedPatient.name}
              </h2>
              <span className="font-mono text-xs text-[#626B73]">{selectedPatient.mrn}</span>
              <span className="px-2 py-0.5 rounded-md bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC] text-[11px] font-medium capitalize">
                {selectedPatient.admissionStatus === 'admitted'
                  ? `Inpatient · ${selectedPatient.roomNumber || 'Ward'}`
                  : selectedPatient.admissionStatus.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-[#626B73] mt-0.5">
              {selectedPatient.age}y {selectedPatient.gender} · Blood {selectedPatient.bloodType} ·{' '}
              {selectedPatient.hospital}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasAllergyAlert ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Allergies: {selectedPatient.allergies.join(', ')}
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1.5 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-[#626B73] text-xs font-medium">
              NKDA
            </span>
          )}
          <button
            type="button"
            onClick={() => openAssignTaskModal(selectedPatient)}
            className="h-9 px-3 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Assign Task</span>
          </button>
        </div>
      </div>

      {/* Chart Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-[#E2E8ED]">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'timeline', label: 'Medical Timeline' },
            { id: 'meds', label: `Medications (${medications.length})` },
            { id: 'reports', label: `Diagnostic Reports (${reports.length})` },
            { id: 'tasks', label: `Care Tasks (${careTasks.length})` },
            { id: 'recovery', label: 'Recovery Progress' },
            { id: 'messages', label: 'Communication' }
          ] as const
        ).map((tab) => {
          const active = chartTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setChartTab(tab.id);
                setMissingRecordMessage(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#E7F2EE] text-[#287C73] border-[#CFE3DC] font-semibold'
                  : 'bg-transparent text-[#626B73] border-transparent hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderChartBody = () => {
    if (chartTab === 'overview') {
      return (
        <div className="space-y-5">
          <PatientConditionOverview
            patient={selectedPatient}
            medications={medications}
            reports={reports}
            careTasks={careTasks}
            onNavigateToTab={(tab) => {
              if (tab === 'meds') setChartTab('meds');
              if (tab === 'reports') setChartTab('reports');
              if (tab === 'tasks') setChartTab('tasks');
              if (tab === 'history') setChartTab('timeline');
            }}
          />
          <SmartCareTimeline
            patientId={selectedPatient.id}
            userRole="doctor"
            focusedRecordId={focusedRecord?.id || null}
            onClearFocus={() => setFocusedRecord(null)}
          />
        </div>
      );
    }

    if (chartTab === 'timeline') {
      return (
        <SmartCareTimeline
          patientId={selectedPatient.id}
          userRole="doctor"
          focusedRecordId={focusedRecord?.id || null}
          onClearFocus={() => setFocusedRecord(null)}
        />
      );
    }

    if (chartTab === 'meds') return renderMedicationsPanel(true);
    if (chartTab === 'reports') return renderReportsPanel();

    if (chartTab === 'tasks') {
      return (
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#1D1D1F]">Care Tasks & Verification</h3>
              <p className="text-xs text-[#626B73]">
                Clinical orders and verification status for {selectedPatient.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAssignTaskModal(selectedPatient)}
              className="h-9 px-3.5 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Assign Care Task</span>
            </button>
          </div>

          {careTasks.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#626B73]">
              No care tasks assigned to this patient yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8ED]">
              {careTasks.map((task) => {
                const meta = getCareVerificationMeta(task, simulatedNowMs);
                const isHighlighted = highlightedTaskId === task.id;
                const isDisputed =
                  task.status === 'disputed' || meta.state === 'Disputed' || meta.state === 'Escalated for Review';
                return (
                  <div
                    key={task.id}
                    id={`chart-task-${task.id}`}
                    className={`p-5 space-y-2.5 text-xs scroll-mt-44 transition-all ${
                      isHighlighted ? 'bg-[#E7F2EE]/50 ring-2 ring-inset ring-[#287C73]/40' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                              isDisputed
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : task.status === 'patient_confirmed' || task.status === 'reviewed_by_doctor'
                                ? 'bg-[#E7F2EE] text-[#287C73] border-[#CFE3DC]'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {meta.badgeText}
                          </span>
                          <span className="text-sm font-semibold text-[#1D1D1F]">{task.title}</span>
                          {isHighlighted && (
                            <span className="text-[11px] font-semibold text-[#287C73]">
                              · Selected record
                            </span>
                          )}
                        </div>
                        <p className="text-[#626B73]">
                          Due {formatShortClinicalDate(task.dueDate)}, {formatClinicalTime(task.dueTime)} ·{' '}
                          Assigned to {task.assignedToStaffName} · Priority: {task.priority}
                        </p>
                      </div>

                      {isDisputed && (
                        <button
                          type="button"
                          onClick={() => setTaskToReconcile(task)}
                          className="h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          Reconcile Discrepancy
                        </button>
                      )}
                    </div>

                    <p className="p-3 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-[#1D1D1F] leading-relaxed">
                      {task.instructions}
                    </p>

                    {task.patientDisputeReason && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">
                        <strong>Patient discrepancy report:</strong> {task.patientDisputeReason}
                      </div>
                    )}

                    {task.doctorReviewNotes && (
                      <div className="p-3 rounded-xl bg-[#E7F2EE] border border-[#CFE3DC] text-[#287C73]">
                        <strong>Doctor reconciliation note:</strong> {task.doctorReviewNotes}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (chartTab === 'recovery') {
      return (
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8ED]">
            <h3 className="text-base font-semibold text-[#1D1D1F]">Recovery Progress & Recorded Vitals</h3>
            <p className="text-xs text-[#626B73]">
              Recorded vital observations and mobility tracking for {selectedPatient.name}
            </p>
          </div>

          {clinicalVitals.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#626B73]">
              No vital observations recorded for this patient yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F5F5F7]/80 border-b border-[#E2E8ED] text-[11px] font-semibold uppercase tracking-wider text-[#626B73]">
                    <th className="py-2.5 px-4">Day / Time</th>
                    <th className="py-2.5 px-4">Blood Pressure</th>
                    <th className="py-2.5 px-4">Heart Rate</th>
                    <th className="py-2.5 px-4">Temp</th>
                    <th className="py-2.5 px-4">SpO₂</th>
                    <th className="py-2.5 px-4">Pain</th>
                    <th className="py-2.5 px-4">Mobility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8ED]">
                  {[...clinicalVitals].reverse().map((v) => (
                    <tr key={v.id} className="hover:bg-[#F5F5F7]/50">
                      <td className="py-3 px-4 font-medium text-[#1D1D1F] whitespace-nowrap">
                        {v.dayLabel}
                        <span className="block text-[11px] text-[#626B73] tabular-nums">
                          {formatShortClinicalDate(v.date)} · {v.time}
                        </span>
                      </td>
                      <td className="py-3 px-4 tabular-nums font-medium text-[#1D1D1F]">
                        {v.systolicBP}/{v.diastolicBP} mmHg
                      </td>
                      <td className="py-3 px-4 tabular-nums text-[#1D1D1F]">{v.heartRate} bpm</td>
                      <td className="py-3 px-4 tabular-nums text-[#1D1D1F]">{v.temperature}°C</td>
                      <td className="py-3 px-4 tabular-nums text-[#1D1D1F]">{v.oxygenSaturation}%</td>
                      <td className="py-3 px-4 tabular-nums text-[#1D1D1F]">{v.painLevel}/10</td>
                      <td className="py-3 px-4 text-[#626B73] capitalize">
                        {v.mobilityStatus.replace(/_/g, ' ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      );
    }

    // chartTab === 'messages'
    return (
      <div className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#287C73]" />
            <h3 className="text-base font-semibold text-[#1D1D1F]">
              Communication · {selectedPatient.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsPatientDetailMode(false);
              setCurrentRoute('messages');
            }}
            className="text-xs font-semibold text-[#287C73] hover:text-[#1F655D] cursor-pointer"
          >
            Open Full Inbox
          </button>
        </div>

        <div className="p-5 space-y-3 max-h-[380px] overflow-y-auto bg-[#F5F5F7]/50">
          {patientMessages.length === 0 ? (
            <p className="text-center text-xs text-[#626B73] py-6">
              No messages exchanged with {selectedPatient.name} yet.
            </p>
          ) : (
            patientMessages.map((msg) => {
              const isDoctor = msg.senderRole === 'doctor';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isDoctor ? 'items-end' : 'items-start'} gap-1`}
                >
                  <span className="text-[10px] text-[#626B73] px-1">
                    {msg.senderName} · {msg.timestamp}
                  </span>
                  <div
                    className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      isDoctor
                        ? 'bg-[#287C73] text-white'
                        : 'bg-white border border-[#E2E8ED] text-[#1D1D1F]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleChartSendReply} className="p-4 border-t border-[#E2E8ED] flex gap-2">
          <input
            type="text"
            value={chartReplyText}
            onChange={(e) => setChartReplyText(e.target.value)}
            placeholder={`Send a message to ${selectedPatient.name}...`}
            className="flex-1 h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-sm text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73]"
          />
          <button
            type="submit"
            disabled={!chartReplyText.trim()}
            className="h-10 px-4 rounded-xl bg-[#287C73] hover:bg-[#1F655D] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    );
  };

  const renderPatientPickerStrip = (label: string) => (
    <div className="bg-white rounded-[20px] border border-[#E2E8ED] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs text-[#626B73]">
        <Users className="w-4 h-4 text-[#287C73]" />
        <span className="font-medium text-[#1D1D1F]">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="active-patient-picker" className="text-xs text-[#626B73]">
          Patient:
        </label>
        <select
          id="active-patient-picker"
          value={selectedPatient.id}
          onChange={(e) => healthStore.setSelectedPatientId(e.target.value)}
          className="h-9 px-3 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-xs font-medium text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
        >
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.mrn})
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)] bg-[#F5F5F7]">
      {/* Persistent Collapsible Sidebar (Desktop) & Drawer (Mobile) */}
      <DoctorSidebar
        currentRoute={currentRoute}
        onNavigate={(route) => {
          setCurrentRoute(route);
          setIsPatientDetailMode(false);
          setFocusedRecord(null);
          setMissingRecordMessage(null);
        }}
        doctorName={doctor.name}
        doctorDepartment={doctor.department || 'General Surgery'}
        assignedPatientsCount={patients.length}
        pendingReviewsCount={pendingReviewsCount}
        openTasksCount={openTasksCount}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={onCloseMobileMenu}
      />

      {/* Main Viewport Area */}
      <div className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7 overflow-y-auto max-w-[1400px] mx-auto w-full min-w-0">
        {actionToast && (
          <div className="mb-4 px-4 py-3 rounded-2xl bg-[#E7F2EE] border border-[#CFE3DC] text-[#287C73] text-xs font-semibold flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {actionToast}
            </span>
            <button
              type="button"
              onClick={() => setActionToast(null)}
              className="text-[#287C73] hover:text-[#1F655D] cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          <PageTransitionWrapper
            key={isPatientDetailMode ? `detail_${selectedPatient.id}_${chartTab}` : currentRoute}
            routeKey={isPatientDetailMode ? `detail_${selectedPatient.id}_${chartTab}` : currentRoute}
          >
            {isPatientDetailMode ? (
              <div className="space-y-5">
                {renderPatientChartHeader()}

                {missingRecordMessage && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      {missingRecordMessage}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMissingRecordMessage(null)}
                      className="font-semibold underline cursor-pointer shrink-0"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {renderChartBody()}
              </div>
            ) : (
              <>
                {currentRoute === 'dashboard' && (
                  <DoctorDailyWorkspace
                    doctor={doctor}
                    patients={patients}
                    onSelectPatient={(pid, tab, focus) => handleOpenPatientChart(pid, tab, focus)}
                    onNavigateToTab={(route) => setCurrentRoute(route as DoctorNavRoute)}
                    onOpenAssignTaskModal={openAssignTaskModal}
                  />
                )}

                {currentRoute === 'my_patients' && (
                  <DoctorPatientList
                    patients={patients}
                    selectedPatientId={selectedPatient.id}
                    onSelectPatient={(pid, tab) => handleOpenPatientChart(pid, tab)}
                    onOpenAssignTaskModal={openAssignTaskModal}
                  />
                )}

                {currentRoute === 'appointments' && (
                  <DoctorAppointmentsView
                    patients={patients}
                    onSelectPatient={(pid, tab) => handleOpenPatientChart(pid, tab)}
                  />
                )}

                {currentRoute === 'followups' && (
                  <DoctorFollowupsView
                    patients={patients}
                    onSelectPatient={(pid, tab) => handleOpenPatientChart(pid, tab)}
                  />
                )}

                {currentRoute === 'care_team' && (
                  <CareTeamRosterTab
                    doctorPatients={patients}
                    onSelectPatient={(pid, tab) => handleOpenPatientChart(pid, tab)}
                  />
                )}

                {(currentRoute === 'meds' || currentRoute === 'prescriptions') && (
                  <div className="space-y-4">
                    {renderPatientPickerStrip(
                      currentRoute === 'prescriptions'
                        ? 'Digital Prescriptions Workspace'
                        : 'Authorized Patient Medications'
                    )}
                    {renderMedicationsPanel(true)}
                  </div>
                )}

                {currentRoute === 'reports' && (
                  <div className="space-y-4">
                    {renderPatientPickerStrip('Diagnostic Reports Workspace')}
                    {renderReportsPanel()}
                  </div>
                )}

                {(currentRoute === 'care_tasks' || currentRoute === 'clinical_reviews') && (
                  <DoctorClinicalReviewsView
                    mode={currentRoute === 'clinical_reviews' ? 'reviews' : 'tasks'}
                    patients={patients}
                    onReviewRecord={(patientId, taskId) =>
                      handleOpenPatientChart(patientId, 'tasks', { type: 'task', id: taskId })
                    }
                    onReconcileTask={(task) => {
                      setTaskToReconcile(task);
                      setReconcileNotes('');
                    }}
                    onOpenAssignTaskModal={openAssignTaskModal}
                  />
                )}

                {currentRoute === 'messages' && (
                  <DoctorFollowupsInbox
                    patients={patients}
                    onSelectPatient={(pid, tab) => handleOpenPatientChart(pid, tab)}
                  />
                )}

                {currentRoute === 'ai_handoff' && (
                  <div className="space-y-4">
                    {renderPatientPickerStrip('Structured AI SBAR Handoff')}

                    <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8ED] pb-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] border border-[#CFE3DC] text-[#287C73] flex items-center justify-center shrink-0">
                            <Sparkles className="w-5 h-5" />
                          </div>
                          <div>
                            <h2 className="text-base font-semibold text-[#1D1D1F]">
                              AI SBAR Clinical Handoff · {selectedPatient.name}
                            </h2>
                            <p className="text-xs text-[#626B73] mt-0.5">
                              {sbarSource === 'ai'
                                ? 'AI-generated draft from patient chart. Clinician review and verification required before use.'
                                : 'Structured baseline compiled from recorded patient chart data.'}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleGenerateSbar}
                          disabled={isLoadingSbar}
                          className="h-10 px-4 rounded-xl bg-[#287C73] hover:bg-[#1F655D] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSbar ? 'animate-spin' : ''}`} />
                          <span>{isLoadingSbar ? 'Generating...' : 'Generate AI SBAR Draft'}</span>
                        </button>
                      </div>

                      {/* Data vs AI Review Notice */}
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="px-2.5 py-1 rounded-md bg-[#F5F5F7] border border-[#E2E8ED] text-[#1D1D1F] font-medium">
                          Source: {sbarSource === 'ai' ? 'AI-Generated Summary Draft' : 'Recorded Chart Data'}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                          Clinician review required before handoff
                        </span>
                      </div>

                      {sbarError && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
                          {sbarError}
                        </div>
                      )}

                      <div className="space-y-3">
                        {(
                          [
                            {
                              key: 's' as const,
                              label: 'S · Situation',
                              tag: 'Current Status',
                              text: sbar.situation
                            },
                            {
                              key: 'b' as const,
                              label: 'B · Background',
                              tag: 'Recorded Chart Data',
                              text: sbar.background
                            },
                            {
                              key: 'a' as const,
                              label: 'A · Assessment',
                              tag: sbarSource === 'ai' ? 'AI Summary — Verify' : 'Recorded Observations',
                              text: sbar.assessment
                            },
                            {
                              key: 'r' as const,
                              label: 'R · Recommendation',
                              tag: 'Clinician Review Required',
                              text: sbar.recommendation
                            }
                          ] as const
                        ).map((section) => {
                          const isOpen = openSbarSections[section.key];
                          return (
                            <div
                              key={section.key}
                              className="rounded-2xl border border-[#E2E8ED] overflow-hidden"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenSbarSections((prev) => ({
                                    ...prev,
                                    [section.key]: !prev[section.key]
                                  }))
                                }
                                className="w-full px-4 py-3 bg-[#F5F5F7]/70 hover:bg-[#F5F5F7] flex items-center justify-between gap-2 text-left cursor-pointer"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-[#1D1D1F]">
                                    {section.label}
                                  </span>
                                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white border border-[#E2E8ED] text-[#626B73]">
                                    {section.tag}
                                  </span>
                                </div>
                                {isOpen ? (
                                  <ChevronUp className="w-4 h-4 text-[#626B73]" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-[#626B73]" />
                                )}
                              </button>
                              {isOpen && (
                                <div className="px-4 py-3.5 bg-white text-sm text-[#1D1D1F] leading-relaxed whitespace-pre-line">
                                  {section.text}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {currentRoute === 'history' && (
                  <div className="space-y-5">
                    {renderPatientPickerStrip('Audit Log & Longitudinal Timeline')}
                    <SmartCareTimeline patientId={selectedPatient.id} userRole="doctor" />

                    <div className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
                      <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-center gap-2">
                        <History className="w-4 h-4 text-[#287C73]" />
                        <h3 className="text-sm font-semibold text-[#1D1D1F]">
                          Medical Record Change Audit Trail ({recordChanges.length})
                        </h3>
                      </div>
                      {recordChanges.length === 0 ? (
                        <div className="p-8 text-center text-xs text-[#626B73]">
                          No record change events logged for {selectedPatient.name}.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#E2E8ED]">
                          {recordChanges.map((chg) => (
                            <div key={chg.id} className="px-5 py-3.5 text-xs space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-[#1D1D1F]">{chg.fieldName}</span>
                                <span className="font-mono text-[#626B73] text-[11px] tabular-nums">
                                  {formatLoggedTimestamp(chg.timestamp, simulatedDate)}
                                </span>
                              </div>
                              <p className="text-[#626B73]">
                                <strong>Reason:</strong> {chg.clinicalReason} · Changed by{' '}
                                <strong className="text-[#1D1D1F]">{chg.changedByName}</strong>
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {currentRoute === 'profile' && <DoctorProfileSettingsView />}
              </>
            )}
          </PageTransitionWrapper>
        </AnimatePresence>
      </div>

      {/* MODAL 1: Complete Assign Care Task Modal */}
      {showCreateTaskModal && (
        <div className="fixed inset-0 z-50 bg-[#1D1D1F]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] shadow-xl max-w-lg w-full p-6 space-y-4 border border-[#E2E8ED] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E2E8ED] pb-3">
              <div>
                <h3 className="font-semibold text-[#1D1D1F] text-base">Assign Care Task</h3>
                <p className="text-xs text-[#626B73]">
                  Create a clinical order for your authorized care team
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateTaskModal(false)}
                className="p-1.5 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="task-patient" className="font-semibold text-[#1D1D1F]">
                    Patient
                  </label>
                  <select
                    id="task-patient"
                    value={taskPatientId}
                    onChange={(e) => {
                      const nextPid = e.target.value;
                      setTaskPatientId(nextPid);
                      const pat = patients.find((p) => p.id === nextPid);
                      if (pat) {
                        setCareSetting(
                          pat.admissionStatus === 'post_discharge'
                            ? 'home_care_visit'
                            : 'inpatient_ward'
                        );
                      }
                    }}
                    className="w-full h-10 px-3 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.mrn})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="task-nurse" className="font-semibold text-[#1D1D1F]">
                    Assigned Nurse
                  </label>
                  <select
                    id="task-nurse"
                    value={assignedNurseId}
                    onChange={(e) => setAssignedNurseId(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                  >
                    {nurses.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="task-title" className="font-semibold text-[#1D1D1F]">
                  Task Title
                </label>
                <input
                  id="task-title"
                  type="text"
                  required
                  placeholder="e.g. Surgical Wound Dressing Check or Lab Draw"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="task-type" className="font-semibold text-[#1D1D1F]">
                    Task Type
                  </label>
                  <select
                    id="task-type"
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as CareTask['taskType'])}
                    className="w-full h-10 px-2.5 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                  >
                    <option value="wound_dressing">Wound Dressing</option>
                    <option value="medication">Medication</option>
                    <option value="lab_test">Lab Test</option>
                    <option value="vital_signs">Vital Signs</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="task-priority" className="font-semibold text-[#1D1D1F]">
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as CareTask['priority'])}
                    className="w-full h-10 px-2.5 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                  >
                    <option value="routine">Routine</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="task-setting" className="font-semibold text-[#1D1D1F]">
                    Care Setting
                  </label>
                  <select
                    id="task-setting"
                    value={careSetting}
                    onChange={(e) => setCareSetting(e.target.value as CareTask['careSetting'])}
                    className="w-full h-10 px-2.5 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                  >
                    <option value="inpatient_ward">Inpatient Ward</option>
                    <option value="home_care_visit">Home Care Visit</option>
                    <option value="outpatient_clinic">Outpatient Clinic</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="task-due-date" className="font-semibold text-[#1D1D1F]">
                    Scheduled Date
                  </label>
                  <input
                    id="task-due-date"
                    type="date"
                    required
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="task-due-time" className="font-semibold text-[#1D1D1F]">
                    Scheduled Time
                  </label>
                  <input
                    id="task-due-time"
                    type="time"
                    required
                    value={taskDueTime}
                    onChange={(e) => setTaskDueTime(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="task-instructions" className="font-semibold text-[#1D1D1F]">
                  Clinical Instructions
                </label>
                <textarea
                  id="task-instructions"
                  rows={3}
                  required
                  placeholder="Specify procedural steps, safety precautions, and patient verification expectations..."
                  value={taskInstructions}
                  onChange={(e) => setTaskInstructions(e.target.value)}
                  className="w-full p-3 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8ED]">
                <button
                  type="button"
                  onClick={() => setShowCreateTaskModal(false)}
                  className="h-10 px-4 text-[#626B73] hover:bg-[#F5F5F7] rounded-xl font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold rounded-xl cursor-pointer"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Disputed Care Task Reconciliation Modal (was previously unrendered!) */}
      {taskToReconcile && (
        <div className="fixed inset-0 z-50 bg-[#1D1D1F]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] shadow-xl max-w-lg w-full p-6 space-y-4 border border-[#E2E8ED]">
            <div className="flex items-start justify-between border-b border-[#E2E8ED] pb-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Care Discrepancy Reconciliation
                </span>
                <h3 className="font-semibold text-[#1D1D1F] text-base mt-1">
                  {taskToReconcile.title}
                </h3>
                <p className="text-xs text-[#626B73]">
                  Patient: {taskToReconcile.patientName} · Staff: {taskToReconcile.assignedToStaffName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTaskToReconcile(null)}
                className="p-1.5 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"
                aria-label="Close reconciliation modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {taskToReconcile.patientDisputeReason && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
                <strong className="block mb-0.5">Patient discrepancy report:</strong>
                {taskToReconcile.patientDisputeReason}
              </div>
            )}

            <form onSubmit={handleReconcileSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label htmlFor="reconcile-notes" className="font-semibold text-[#1D1D1F]">
                  Attending Physician Review & Reconciliation Notes
                </label>
                <textarea
                  id="reconcile-notes"
                  rows={3}
                  required
                  placeholder="Document your verification findings and clinical resolution..."
                  value={reconcileNotes}
                  onChange={(e) => setReconcileNotes(e.target.value)}
                  className="w-full p-3 bg-[#F5F5F7] border border-[#E2E8ED] rounded-xl text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8ED]">
                <button
                  type="button"
                  onClick={() => setTaskToReconcile(null)}
                  className="h-10 px-4 text-[#626B73] hover:bg-[#F5F5F7] rounded-xl font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold rounded-xl cursor-pointer"
                >
                  Mark Reviewed & Reconcile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Report Detail Modal */}
      {selectedReportToView && (
        <div className="fixed inset-0 z-50 bg-[#1D1D1F]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] shadow-xl max-w-2xl w-full p-6 space-y-4 border border-[#E2E8ED] max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-[#E2E8ED] pb-3">
              <div>
                <h3 className="font-semibold text-[#1D1D1F] text-base">
                  {selectedReportToView.title}
                </h3>
                <p className="text-xs text-[#626B73]">
                  {selectedReportToView.hospital} · {selectedReportToView.department} ·{' '}
                  {formatShortClinicalDate(selectedReportToView.date)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReportToView(null)}
                className="p-1.5 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"
                aria-label="Close report details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 bg-[#F5F5F7] rounded-xl border border-[#E2E8ED] leading-relaxed text-[#1D1D1F]">
                <strong className="block mb-1">Findings</strong>
                {selectedReportToView.findings}
              </div>
              <div className="p-4 bg-[#E7F2EE] rounded-xl border border-[#CFE3DC] text-[#1D1D1F] leading-relaxed">
                <strong className="block mb-1 text-[#287C73]">Clinical Impression</strong>
                {selectedReportToView.impression}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Digital Prescription Composer */}
      <DoctorCreatePrescriptionModal
        patient={selectedPatient}
        isOpen={showCreateRxModal}
        onClose={() => setShowCreateRxModal(false)}
        onSuccess={() => {
          showToast(`Digital prescription issued and synced to ${selectedPatient.name}'s chart.`);
        }}
      />
    </div>
  );
};
