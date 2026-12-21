import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  FileText,
  History,
  Home,
  Info,
  Pill,
  Search,
  ShieldAlert,
  Stethoscope,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { CareTask, ClinicalVitalRecord, MARItem, Patient } from '../../types';
import {
  formatClinicalDate,
  formatClinicalTime,
  formatLoggedTimestamp,
  formatPatientLocation,
  formatShortClinicalDate,
  getCareVerificationMeta,
  parseTimeToMinutes
} from '../../utils/clinicalDate';
import { NurseNavRoute, NurseSidebar } from './NurseSidebar';
import { NurseRecordOutcomeModal } from './NurseRecordOutcomeModal';
import { NurseObservationsPanel } from './NurseObservationsPanel';
import { NurseHandoverView } from './NurseHandoverView';
import { NurseWardRosterView } from './NurseWardRosterView';
import { NurseProfileSettingsView } from './NurseProfileSettingsView';
import { SmartCareTimeline } from '../patient/SmartCareTimeline';

interface NurseDashboardProps {
  isMobileMenuOpen?: boolean;
  onCloseMobileMenu?: () => void;
  searchSelectedPatient?: { patientId: string; nonce: number } | null;
  onOpenNotifications?: () => void;
}

type PatientWorkspaceTab = 'tasks' | 'mar' | 'confirmations' | 'observations' | 'timeline';
type DirectoryFilter =
  | 'all'
  | 'current_ward'
  | 'inpatients'
  | 'home_care'
  | 'pending_tasks'
  | 'awaiting_confirmation';
type TaskFilter = 'all' | 'due' | 'awaiting' | 'attention' | 'completed';
type MarActionStatus = 'administered' | 'patient_refused' | 'delayed' | 'omitted';

function getCareSettingLabel(patient: Patient): string {
  return formatPatientLocation(patient);
}

function getAllergyInfo(patient: Patient): {
  tone: 'rose' | 'amber' | 'emerald';
  title: string;
  detail: string;
} {
  const list = (patient.allergies || []).map((a) => a.trim()).filter(Boolean);
  if (list.length === 0) {
    return {
      tone: 'amber',
      title: 'Allergy status not recorded — verify before care',
      detail: 'Confirm allergies with patient or physician prior to administering medications or care.'
    };
  }
  const isNKDA =
    list.length === 1 &&
    (list[0].toLowerCase().includes('no known') || list[0].toLowerCase().includes('nkda'));
  if (isNKDA) {
    return {
      tone: 'emerald',
      title: 'No Known Drug Allergies',
      detail: list[0]
    };
  }
  return {
    tone: 'rose',
    title: 'Allergies',
    detail: list.join(' · ')
  };
}

function isSelfAdministeredMAR(mar: MARItem): boolean {
  const name = (mar.administeredByStaffName || '').toLowerCase();
  const id = mar.administeredByStaffId || '';
  return name.includes('self') || id.startsWith('usr_pat_');
}

function getGreeting(timeStr: string): string {
  const mins = parseTimeToMinutes(timeStr);
  if (mins < 12 * 60) return 'Good morning';
  if (mins < 17 * 60) return 'Good afternoon';
  return 'Good evening';
}

function normalizeMrn(mrn?: string): string {
  return (mrn || '').replace(/^#+/, '');
}

const WORKSPACE_ROUTES: NurseNavRoute[] = [
  'dashboard',
  'my_patients',
  'care_tasks',
  'mar',
  'confirmations',
  'observations',
  'timeline'
];

export const NurseDashboard: React.FC<NurseDashboardProps> = ({
  isMobileMenuOpen = false,
  onCloseMobileMenu,
  searchSelectedPatient,
  onOpenNotifications
}) => {
  const [storeTick, setStoreTick] = useState(0);
  useEffect(() => {
    const unsubscribe = healthStore.subscribe(() => {
      setStoreTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  const currentUser = healthStore.getCurrentUser();
  const nurseProfile = healthStore.getNurseById(currentUser.id);
  const nurseWard = nurseProfile?.ward || currentUser.department || 'Ward 4B';
  const nurseFirstName = (currentUser.name || 'Nurse')
    .replace(/,.*$/, '')
    .trim()
    .split(/\s+/)[0];

  const simulatedDate = healthStore.getSimulatedDate();
  const simulatedTime = healthStore.getSimulatedTime();
  const simulatedNow = healthStore.getSimulatedNow();
  const simulatedNowMs = simulatedNow.getTime();

  // STRICT authorization scope: ONLY patients assigned to this nurse
  const assignedPatients = useMemo(
    () => healthStore.getPatientsForNurse(currentUser.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser.id, storeTick, simulatedDate, simulatedTime]
  );

  // Build strict per-patient maps
  const assignedPatientIds = useMemo(
    () => new Set(assignedPatients.map((p) => p.id)),
    [assignedPatients]
  );

  const careTasksByPatient = useMemo(() => {
    const map: Record<string, CareTask[]> = {};
    assignedPatients.forEach((p) => {
      map[p.id] = [...healthStore.getCareTasks(p.id)].sort((a, b) => {
        if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        return parseTimeToMinutes(a.dueTime) - parseTimeToMinutes(b.dueTime);
      });
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignedPatients, storeTick]);

  const marByPatient = useMemo(() => {
    const map: Record<string, MARItem[]> = {};
    assignedPatients.forEach((p) => {
      map[p.id] = [...healthStore.getMARItems(p.id)].sort((a, b) => {
        if (a.scheduledDate !== b.scheduledDate) return a.scheduledDate.localeCompare(b.scheduledDate);
        return parseTimeToMinutes(a.scheduledTime) - parseTimeToMinutes(b.scheduledTime);
      });
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignedPatients, storeTick]);

  const vitalsByPatient = useMemo(() => {
    const map: Record<string, ClinicalVitalRecord[]> = {};
    assignedPatients.forEach((p) => {
      map[p.id] = healthStore.getClinicalVitals(p.id);
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignedPatients, storeTick]);

  // Navigation & selection state
  const [activeRoute, setActiveRoute] = useState<NurseNavRoute>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<string | 'ALL'>(() => {
    const initialList = healthStore.getPatientsForNurse(currentUser.id);
    const vance = initialList.find((p) => p.id === 'pat_david_vance');
    return vance ? vance.id : initialList[0]?.id || 'ALL';
  });
  const selectedPatientIdRef = useRef<string | 'ALL'>(selectedPatientId);
  selectedPatientIdRef.current = selectedPatientId;

  const [activeTab, setActiveTab] = useState<PatientWorkspaceTab>('tasks');
  const [directorySearch, setDirectorySearch] = useState('');
  const [directoryFilter, setDirectoryFilter] = useState<DirectoryFilter>('all');
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [focusedRecordId, setFocusedRecordId] = useState<string | null>(null);
  const [showRoutineReminders, setShowRoutineReminders] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Modals
  const [outcomeModalTask, setOutcomeModalTask] = useState<{ task: CareTask; patient: Patient } | null>(null);
  const [marModalItem, setMarModalItem] = useState<{ item: MARItem; patient: Patient } | null>(null);
  const [marActionStatus, setMarActionStatus] = useState<MarActionStatus | null>(null);
  const [marActionNotes, setMarActionNotes] = useState('');
  const [marConfirmedCheck, setMarConfirmedCheck] = useState(false);
  const [marActionError, setMarActionError] = useState<string | null>(null);

  // Keep selected patient strictly inside authorized scope
  useEffect(() => {
    if (selectedPatientId !== 'ALL' && !assignedPatientIds.has(selectedPatientId)) {
      const next = assignedPatients[0]?.id || 'ALL';
      setSelectedPatientId(next);
    }
  }, [assignedPatients, assignedPatientIds, selectedPatientId]);

  // Clear stale contextual state whenever selectedPatientId changes
  useEffect(() => {
    setOutcomeModalTask(null);
    setMarModalItem(null);
    setMarActionStatus(null);
    setMarActionNotes('');
    setMarConfirmedCheck(false);
    setMarActionError(null);
    setExpandedTaskIds({});
    setTaskFilter('all');
  }, [selectedPatientId]);

  // Handle global Header patient search selection
  useEffect(() => {
    if (!searchSelectedPatient) return;
    if (!assignedPatientIds.has(searchSelectedPatient.patientId)) return;
    setSelectedPatientId(searchSelectedPatient.patientId);
    if (!WORKSPACE_ROUTES.includes(activeRoute)) {
      setActiveRoute('my_patients');
    }
    setActiveTab('tasks');
    setFocusedRecordId(null);
  }, [searchSelectedPatient?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-dismiss transient success feedback
  useEffect(() => {
    if (!statusBanner) return;
    const timer = window.setTimeout(() => setStatusBanner(null), 4500);
    return () => window.clearTimeout(timer);
  }, [statusBanner]);

  const handleNavigate = (route: NurseNavRoute) => {
    if (route === 'notifications') {
      onOpenNotifications?.();
      return;
    }
    setActiveRoute(route);
    setFocusedRecordId(null);

    if (route === 'care_tasks') setActiveTab('tasks');
    if (route === 'mar') setActiveTab('mar');
    if (route === 'confirmations') setActiveTab('confirmations');
    if (route === 'observations') {
      if (selectedPatientId === 'ALL' && assignedPatients[0]) {
        setSelectedPatientId(assignedPatients[0].id);
      }
      setActiveTab('observations');
    }
    if (route === 'timeline') {
      if (selectedPatientId === 'ALL' && assignedPatients[0]) {
        setSelectedPatientId(assignedPatients[0].id);
      }
      setActiveTab('timeline');
    }
  };

  const handleSelectPatient = (
    patientId: string | 'ALL',
    tab?: PatientWorkspaceTab,
    recordId?: string
  ) => {
    if (patientId !== 'ALL' && !assignedPatientIds.has(patientId)) return;
    setSelectedPatientId(patientId);
    if (tab) setActiveTab(tab);
    if (recordId) setFocusedRecordId(recordId);
    else setFocusedRecordId(null);
    if (!WORKSPACE_ROUTES.includes(activeRoute)) {
      setActiveRoute('dashboard');
    }
  };

  // Shift-wide metrics computed strictly from authorized patients
  const allAssignedTasks = assignedPatients.flatMap((p) => careTasksByPatient[p.id] || []);
  const allAssignedMar = assignedPatients.flatMap((p) => marByPatient[p.id] || []);
  const nurseNotifications = healthStore.getNotifications('nurse');
  const unreadNotificationsCount = nurseNotifications.filter((n) => !n.isRead).length;

  const tasksDueCount = allAssignedTasks.filter(
    (t) => t.status === 'assigned' || t.status === 'in_progress'
  ).length;
  const medsDueCount = allAssignedMar.filter(
    (m) => m.status === 'scheduled' || m.status === 'delayed'
  ).length;
  const awaitingConfirmationCount = allAssignedTasks.filter((t) => {
    const meta = getCareVerificationMeta(t, simulatedNowMs);
    return t.status === 'staff_recorded_pending_patient' && !meta.isExpired;
  }).length;
  const completedTasksCount = allAssignedTasks.filter(
    (t) => t.status === 'patient_confirmed' || t.status === 'reviewed_by_doctor'
  ).length;

  // Priority Action Center items
  const urgentAlerts = useMemo(() => {
    const items: Array<{
      id: string;
      patientId: string;
      patientName: string;
      title: string;
      detail: string;
      tone: 'rose' | 'amber';
      tab: PatientWorkspaceTab;
      recordId: string;
      label: string;
    }> = [];

    allAssignedTasks.forEach((task) => {
      const meta = getCareVerificationMeta(task, simulatedNowMs);
      if (task.status === 'disputed') {
        items.push({
          id: `dispute-${task.id}`,
          patientId: task.patientId,
          patientName: task.patientName,
          title: task.title,
          detail: task.patientDisputeReason || 'Patient disputed this care record. Review required.',
          tone: 'rose',
          tab: 'confirmations',
          recordId: task.id,
          label: 'Disputed Record'
        });
      } else if (meta.isExpired) {
        items.push({
          id: `expired-${task.id}`,
          patientId: task.patientId,
          patientName: task.patientName,
          title: task.title,
          detail: '4-hour patient verification window expired without confirmation. Escalated for review.',
          tone: 'rose',
          tab: 'confirmations',
          recordId: task.id,
          label: 'Expired Window'
        });
      } else if (task.status === 'staff_recorded_pending_patient' && meta.isUrgent) {
        items.push({
          id: `expiring-${task.id}`,
          patientId: task.patientId,
          patientName: task.patientName,
          title: task.title,
          detail: `Confirmation window closing soon (${meta.remainingLabel || 'under 1 hour'}).`,
          tone: 'amber',
          tab: 'confirmations',
          recordId: task.id,
          label: 'Expiring Soon'
        });
      } else if (
        (task.status === 'assigned' || task.status === 'in_progress') &&
        (task.dueDate < simulatedDate ||
          (task.dueDate === simulatedDate &&
            parseTimeToMinutes(task.dueTime) < parseTimeToMinutes(simulatedTime)))
      ) {
        items.push({
          id: `overdue-${task.id}`,
          patientId: task.patientId,
          patientName: task.patientName,
          title: task.title,
          detail: `Scheduled for ${formatShortClinicalDate(task.dueDate)} at ${formatClinicalTime(task.dueTime)}.`,
          tone: 'amber',
          tab: 'tasks',
          recordId: task.id,
          label: 'Overdue Task'
        });
      }
    });

    return items;
  }, [allAssignedTasks, simulatedNowMs, simulatedDate, simulatedTime]);

  const routineReminders = useMemo(() => {
    const items: Array<{
      id: string;
      patientId: string;
      patientName: string;
      title: string;
      detail: string;
      tab: PatientWorkspaceTab;
      recordId: string;
    }> = [];

    allAssignedMar.forEach((mar) => {
      if (mar.status === 'scheduled' || mar.status === 'delayed') {
        const patient = assignedPatients.find((p) => p.id === mar.patientId);
        if (!patient) return;
        items.push({
          id: `mar-rem-${mar.id}`,
          patientId: mar.patientId,
          patientName: patient.name,
          title: `${mar.medicationName} (${mar.dosage})`,
          detail: `Scheduled ${formatShortClinicalDate(mar.scheduledDate)} at ${formatClinicalTime(mar.scheduledTime)} · ${mar.route}`,
          tab: 'mar',
          recordId: mar.id
        });
      }
    });

    allAssignedTasks.forEach((task) => {
      if (
        (task.status === 'assigned' || task.status === 'in_progress') &&
        !(
          task.dueDate < simulatedDate ||
          (task.dueDate === simulatedDate &&
            parseTimeToMinutes(task.dueTime) < parseTimeToMinutes(simulatedTime))
        )
      ) {
        items.push({
          id: `task-rem-${task.id}`,
          patientId: task.patientId,
          patientName: task.patientName,
          title: task.title,
          detail: `Due ${formatShortClinicalDate(task.dueDate)} at ${formatClinicalTime(task.dueTime)}`,
          tab: 'tasks',
          recordId: task.id
        });
      }
    });

    return items;
  }, [allAssignedMar, allAssignedTasks, assignedPatients, simulatedDate, simulatedTime]);

  // Directory filtering strictly inside authorized patients
  const wardPrefix = (nurseWard.split('-')[0] || 'Ward 4B').trim().toLowerCase();
  const filteredDirectoryPatients = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return assignedPatients.filter((p) => {
      const pTasks = careTasksByPatient[p.id] || [];
      if (
        directoryFilter === 'current_ward' &&
        (
          (p.admissionStatus !== 'admitted' && p.admissionStatus !== 'observation') ||
          !(p.roomNumber || '').toLowerCase().includes(wardPrefix)
        )
      ) {
        return false;
      }
      if (
        directoryFilter === 'inpatients' &&
        p.admissionStatus !== 'admitted' &&
        p.admissionStatus !== 'observation'
      ) {
        return false;
      }
      if (
        directoryFilter === 'home_care' &&
        p.admissionStatus !== 'post_discharge' &&
        p.admissionStatus !== 'outpatient'
      ) {
        return false;
      }
      if (
        directoryFilter === 'pending_tasks' &&
        !pTasks.some((t) => t.status === 'assigned' || t.status === 'in_progress')
      ) {
        return false;
      }
      if (
        directoryFilter === 'awaiting_confirmation' &&
        !pTasks.some((t) => t.status === 'staff_recorded_pending_patient')
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        (p.roomNumber || '').toLowerCase().includes(q) ||
        (p.bedNumber || '').toLowerCase().includes(q)
      );
    });
  }, [assignedPatients, careTasksByPatient, directorySearch, directoryFilter, wardPrefix]);

  // Active patient context (strictly isolated!)
  const isAllMode = selectedPatientId === 'ALL';
  const activePatient = isAllMode
    ? null
    : assignedPatients.find((p) => p.id === selectedPatientId) || null;

  const activeTasks = isAllMode
    ? allAssignedTasks
    : activePatient
    ? careTasksByPatient[activePatient.id] || []
    : [];

  const activeMar = isAllMode
    ? allAssignedMar
    : activePatient
    ? marByPatient[activePatient.id] || []
    : [];

  const activeVitals = activePatient ? vitalsByPatient[activePatient.id] || [] : [];

  const filteredTasks = useMemo(() => {
    return activeTasks.filter((t) => {
      const meta = getCareVerificationMeta(t, simulatedNowMs);
      if (taskFilter === 'due') return t.status === 'assigned' || t.status === 'in_progress';
      if (taskFilter === 'awaiting') {
        return t.status === 'staff_recorded_pending_patient' && !meta.isExpired;
      }
      if (taskFilter === 'attention') return t.status === 'disputed' || meta.isExpired;
      if (taskFilter === 'completed') {
        return t.status === 'patient_confirmed' || t.status === 'reviewed_by_doctor';
      }
      return true;
    });
  }, [activeTasks, taskFilter, simulatedNowMs]);

  const confirmationTasks = useMemo(() => {
    return activeTasks.filter(
      (t) =>
        t.status === 'staff_recorded_pending_patient' ||
        t.status === 'patient_confirmed' ||
        t.status === 'disputed' ||
        t.status === 'confirmation_overdue' ||
        t.status === 'reviewed_by_doctor'
    );
  }, [activeTasks]);

  const openMarModal = (item: MARItem) => {
    const patient = assignedPatients.find((p) => p.id === item.patientId);
    if (!patient) return;
    setMarModalItem({ item, patient });
    setMarActionStatus(null);
    setMarActionNotes('');
    setMarConfirmedCheck(false);
    setMarActionError(null);
  };

  const handleSubmitMarAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!marModalItem) return;
    // Guard against stale patient switch while modal was open
    if (
      selectedPatientIdRef.current !== 'ALL' &&
      selectedPatientIdRef.current !== marModalItem.patient.id
    ) {
      setMarActionError('Active patient context changed. Please reopen this record.');
      return;
    }
    if (!marActionStatus) {
      setMarActionError('Please select an administration outcome.');
      return;
    }
    if (!marConfirmedCheck) {
      setMarActionError('Please confirm patient identity, dose, route, and allergy check.');
      return;
    }

    const res = healthStore.recordMARAdministration({
      marId: marModalItem.item.id,
      expectedPatientId: marModalItem.patient.id,
      status: marActionStatus,
      notes: marActionNotes
    });

    if (!res.ok) {
      setMarActionError(res.error || 'Unable to document MAR status.');
      return;
    }

    setStatusBanner(
      `MAR record updated for ${marModalItem.patient.name}: ${marModalItem.item.medicationName} (${marActionStatus.replace(/_/g, ' ')}).`
    );
    setMarModalItem(null);
  };

  // Activity History strictly for assigned patients
  const nurseActivityHistory = useMemo(() => {
    return healthStore
      .getRecordChanges()
      .filter((c) => assignedPatientIds.has(c.patientId))
      .slice(0, 40);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignedPatientIds, storeTick]);

  // Care Team physicians & staff across assigned patients
  const careTeamGroups = useMemo(() => {
    const map = new Map<
      string,
      { doctorName: string; doctorId: string; patients: Patient[] }
    >();
    assignedPatients.forEach((p) => {
      const existing = map.get(p.primaryDoctorId);
      if (existing) {
        existing.patients.push(p);
      } else {
        map.set(p.primaryDoctorId, {
          doctorId: p.primaryDoctorId,
          doctorName: p.primaryDoctorName,
          patients: [p]
        });
      }
    });
    return Array.from(map.values());
  }, [assignedPatients]);

  const patientNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    assignedPatients.forEach((p) => {
      map[p.id] = p.name;
    });
    return map;
  }, [assignedPatients]);

  const renderTaskStatusBadge = (task: CareTask) => {
    const meta = getCareVerificationMeta(task, simulatedNowMs);
    if (task.status === 'assigned' || task.status === 'in_progress') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F5F5F7] text-[#1D1D1F] border border-[#E2E8ED]">
          {task.status === 'in_progress' ? 'In Progress' : 'Scheduled'}
        </span>
      );
    }
    if (task.status === 'patient_confirmed' || task.status === 'reviewed_by_doctor') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#E7F2EE] text-[#1E5E57] border border-[#CFE3DC]">
          <CheckCircle2 className="w-3 h-3 text-[#287C73]" />
          {meta.badgeText}
        </span>
      );
    }
    if (task.status === 'disputed' || meta.isExpired) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
          <AlertTriangle className="w-3 h-3 text-rose-600" />
          {meta.badgeText}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
        <Clock className="w-3 h-3 text-amber-600" />
        {meta.remainingLabel ? `Awaiting · ${meta.remainingLabel}` : 'Awaiting Confirmation'}
      </span>
    );
  };

  const renderMainWorkspace = () => {
    const activeAllergy = activePatient ? getAllergyInfo(activePatient) : null;

    return (
      <div className="space-y-5">
        {/* Welcome Header (shown prominently on dashboard) */}
        {activeRoute === 'dashboard' && (
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold text-[#1D1D1F] tracking-tight">
                {getGreeting(simulatedTime)}, {nurseFirstName}
              </h1>
              <p className="text-sm text-[#626B73] mt-0.5">
                {nurseProfile?.designation || 'Registered Nurse'} ·{' '}
                {nurseProfile?.department || currentUser.department || 'Clinical Nursing'} ·{' '}
                {nurseWard}
              </p>
              <p className="text-xs text-[#626B73] mt-1 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#287C73]" />
                {formatClinicalDate(simulatedDate)} · {formatClinicalTime(simulatedTime)} UTC
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleNavigate('my_patients')}
                className="px-3.5 py-2 rounded-xl border border-[#E2E8ED] bg-white text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
              >
                My Patients
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSelectPatient('ALL', 'tasks');
                  setActiveRoute('care_tasks');
                }}
                className="px-3.5 py-2 rounded-xl bg-[#287C73] text-white text-sm font-semibold hover:bg-[#216760] transition-colors cursor-pointer"
              >
                Care Tasks
              </button>
            </div>
          </div>
        )}

        {/* Section Title for focused routes */}
        {activeRoute !== 'dashboard' && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">
                {activeRoute === 'my_patients'
                  ? 'My Assigned Patients'
                  : activeRoute === 'care_tasks'
                  ? 'Care Tasks'
                  : activeRoute === 'mar'
                  ? 'Medication Administration Record (MAR)'
                  : activeRoute === 'confirmations'
                  ? 'Pending Confirmations & Verification'
                  : activeRoute === 'observations'
                  ? 'Patient Observations'
                  : 'Smart Care Timeline'}
              </h1>
              <p className="text-sm text-[#626B73] mt-0.5">
                Showing authorized patients assigned to {currentUser.name} ({assignedPatients.length} total).
              </p>
            </div>
          </div>
        )}

        {/* 5 Clickable Dynamic Shift Overview Cards (Dashboard) */}
        {activeRoute === 'dashboard' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
            {[
              {
                label: 'Assigned Patients',
                value: assignedPatients.length,
                sub: 'Active roster',
                icon: Users,
                onClick: () => {
                  setDirectoryFilter('all');
                  handleNavigate('my_patients');
                }
              },
              {
                label: 'Tasks Due',
                value: tasksDueCount,
                sub: 'Open care orders',
                icon: ClipboardCheck,
                onClick: () => {
                  setTaskFilter('due');
                  handleSelectPatient('ALL', 'tasks');
                }
              },
              {
                label: 'Medications Due',
                value: medsDueCount,
                sub: 'Scheduled / delayed',
                icon: Pill,
                onClick: () => handleSelectPatient('ALL', 'mar')
              },
              {
                label: 'Awaiting Confirmation',
                value: awaitingConfirmationCount,
                sub: 'Active 4h window',
                icon: ShieldAlert,
                highlight: awaitingConfirmationCount > 0,
                onClick: () => handleSelectPatient('ALL', 'confirmations')
              },
              {
                label: 'Completed Tasks',
                value: completedTasksCount,
                sub: 'Confirmed / reviewed',
                icon: CheckCircle2,
                onClick: () => {
                  setTaskFilter('completed');
                  handleSelectPatient('ALL', 'tasks');
                }
              }
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.label}
                  type="button"
                  onClick={card.onClick}
                  className="text-left rounded-2xl border border-[#E2E8ED] bg-white p-4 hover:border-[#287C73]/50 hover:bg-[#E7F2EE]/25 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#626B73]">{card.label}</span>
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        card.highlight
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-[#E7F2EE] text-[#287C73]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <p className="text-2xl font-semibold text-[#1D1D1F] tabular-nums mt-2">
                    {card.value}
                  </p>
                  <p className="text-[11px] text-[#626B73] mt-0.5">{card.sub}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* Priority Action Center (Dashboard) */}
        {activeRoute === 'dashboard' && (urgentAlerts.length > 0 || routineReminders.length > 0) && (
          <section className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2E8ED] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#287C73]" />
                <h2 className="text-sm font-semibold text-[#1D1D1F]">Priority Action Center</h2>
                {urgentAlerts.length > 0 && (
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
                    {urgentAlerts.length} priority
                  </span>
                )}
              </div>
              {routineReminders.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowRoutineReminders((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#287C73] hover:text-[#216760] cursor-pointer"
                >
                  {showRoutineReminders ? 'Hide' : 'Show'} {routineReminders.length} routine reminder(s)
                  {showRoutineReminders ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {urgentAlerts.length > 0 ? (
              <div className="divide-y divide-[#E2E8ED]">
                {urgentAlerts.map((alert) => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => handleSelectPatient(alert.patientId, alert.tab, alert.recordId)}
                    className="w-full text-left px-4 py-3 flex items-start justify-between gap-3 hover:bg-[#F5F5F7]/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          alert.tone === 'rose' ? 'text-rose-600' : 'text-amber-600'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#1D1D1F]">
                            {alert.patientName}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-md border ${
                              alert.tone === 'rose'
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {alert.label}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#1D1D1F] mt-0.5">{alert.title}</p>
                        <p className="text-xs text-[#626B73] mt-0.5 line-clamp-2">{alert.detail}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#626B73] shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-3 text-xs text-[#626B73] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#287C73]" />
                No escalated discrepancies or overdue alerts right now.
              </div>
            )}

            {showRoutineReminders && routineReminders.length > 0 && (
              <div className="border-t border-[#E2E8ED] bg-[#F5F5F7]/50 px-4 py-3 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#626B73]">
                  Upcoming Routine Reminders
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {routineReminders.map((rem) => (
                    <button
                      key={rem.id}
                      type="button"
                      onClick={() => handleSelectPatient(rem.patientId, rem.tab, rem.recordId)}
                      className="text-left rounded-xl border border-[#E2E8ED] bg-white px-3 py-2.5 hover:border-[#287C73]/40 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#1D1D1F] truncate">
                        {rem.patientName} · {rem.title}
                      </p>
                      <p className="text-[11px] text-[#626B73] mt-0.5">{rem.detail}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Balanced Two-Column Clinical Workspace (Left ~30% | Right ~70%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN: Authorized Vertical Patient Directory */}
          <aside className="lg:col-span-4 xl:col-span-4 rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden lg:sticky lg:top-20">
            <div className="p-3.5 border-b border-[#E2E8ED] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#1D1D1F]">My Assigned Patients</h2>
                <span className="text-xs font-medium text-[#626B73] tabular-nums">
                  {filteredDirectoryPatients.length}/{assignedPatients.length}
                </span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#626B73] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={directorySearch}
                  onChange={(e) => setDirectorySearch(e.target.value)}
                  placeholder="Search name, MRN, bed..."
                  aria-label="Search assigned patients"
                  className="w-full rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/70 pl-9 pr-8 py-1.5 text-xs text-[#1D1D1F] placeholder:text-[#8E969E] focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73]"
                />
                {directorySearch && (
                  <button
                    type="button"
                    onClick={() => setDirectorySearch('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#626B73] hover:text-[#1D1D1F] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    {
                      id: 'all',
                      label: 'All',
                      count: assignedPatients.length
                    },
                    {
                      id: 'current_ward',
                      label: 'Current Ward',
                      count: assignedPatients.filter(
                        (p) =>
                          (p.admissionStatus === 'admitted' || p.admissionStatus === 'observation') &&
                          (p.roomNumber || '').toLowerCase().includes(wardPrefix)
                      ).length
                    },
                    {
                      id: 'inpatients',
                      label: 'Inpatients',
                      count: assignedPatients.filter(
                        (p) => p.admissionStatus === 'admitted' || p.admissionStatus === 'observation'
                      ).length
                    },
                    {
                      id: 'home_care',
                      label: 'Home Care',
                      count: assignedPatients.filter(
                        (p) => p.admissionStatus === 'post_discharge' || p.admissionStatus === 'outpatient'
                      ).length
                    },
                    {
                      id: 'pending_tasks',
                      label: 'Pending Tasks',
                      count: assignedPatients.filter((p) =>
                        (careTasksByPatient[p.id] || []).some(
                          (t) => t.status === 'assigned' || t.status === 'in_progress'
                        )
                      ).length
                    },
                    {
                      id: 'awaiting_confirmation',
                      label: 'Awaiting Confirm.',
                      count: assignedPatients.filter((p) =>
                        (careTasksByPatient[p.id] || []).some(
                          (t) => t.status === 'staff_recorded_pending_patient'
                        )
                      ).length
                    }
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setDirectoryFilter(chip.id)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
                      directoryFilter === chip.id
                        ? 'bg-[#287C73] text-white'
                        : 'bg-[#F5F5F7] text-[#586169] hover:text-[#1D1D1F]'
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={`tabular-nums ${
                        directoryFilter === chip.id ? 'text-white/90' : 'text-[#586169]'
                      }`}
                    >
                      ({chip.count})
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aggregate Shift View Toggle */}
            <div className="p-2 border-b border-[#E2E8ED]">
              <button
                type="button"
                onClick={() => handleSelectPatient('ALL')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  isAllMode
                    ? 'bg-[#E7F2EE] text-[#1D1D1F] border border-[#CFE3DC] font-semibold'
                    : 'hover:bg-[#F5F5F7] text-[#626B73] font-medium border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Users className={`w-3.5 h-3.5 ${isAllMode ? 'text-[#287C73]' : ''}`} />
                  All Assigned Patients (Shift View)
                </span>
                <span className="tabular-nums text-[11px]">{tasksDueCount} due</span>
              </button>
            </div>

            {/* Vertical Patient List */}
            <div className="max-h-[520px] overflow-y-auto divide-y divide-[#E2E8ED]">
              {filteredDirectoryPatients.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#626B73]">
                  No assigned patients match your filter.
                </div>
              ) : (
                filteredDirectoryPatients.map((patient) => {
                  const isSelected = !isAllMode && selectedPatientId === patient.id;
                  const pTasks = careTasksByPatient[patient.id] || [];
                  const due = pTasks.filter(
                    (t) => t.status === 'assigned' || t.status === 'in_progress'
                  ).length;
                  const attention = pTasks.filter((t) => {
                    const meta = getCareVerificationMeta(t, simulatedNowMs);
                    return t.status === 'disputed' || meta.isExpired;
                  }).length;
                  const pendingConf = pTasks.filter(
                    (t) => t.status === 'staff_recorded_pending_patient'
                  ).length;
                  const isHome =
                    patient.admissionStatus === 'post_discharge' ||
                    patient.admissionStatus === 'outpatient';

                  return (
                    <button
                      key={patient.id}
                      type="button"
                      onClick={() => handleSelectPatient(patient.id)}
                      className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#287C73] ${
                        isSelected
                          ? 'bg-[#E7F2EE]/80 border-l-3 border-l-[#287C73]'
                          : 'hover:bg-[#F5F5F7]/70 border-l-3 border-l-transparent'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                            {patient.name}
                          </p>
                          <p className="text-[11px] text-[#626B73] mt-0.5 truncate">
                            MRN #{normalizeMrn(patient.mrn)} ·{' '}
                            {isHome ? (
                              <span className="inline-flex items-center gap-0.5 text-[#287C73] font-medium">
                                <Home className="w-3 h-3" />
                                {getCareSettingLabel(patient)}
                              </span>
                            ) : (
                              getCareSettingLabel(patient)
                            )}
                          </p>
                        </div>
                        {attention > 0 ? (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 tabular-nums">
                            {attention} alert
                          </span>
                        ) : pendingConf > 0 ? (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 tabular-nums">
                            {pendingConf} verify
                          </span>
                        ) : due > 0 ? (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-[#F5F5F7] text-[#1D1D1F] border border-[#E2E8ED] tabular-nums">
                            {due} due
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-[#626B73] mt-1 truncate">
                        {patient.diagnosis}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* RIGHT COLUMN: Focused Selected Patient Context OR Shift Aggregate View */}
          <section className="lg:col-span-8 xl:col-span-8 space-y-4 min-w-0">
            {/* Sticky Identity & Allergy Safety Header */}
            {activePatient && activeAllergy ? (
              <div className="rounded-2xl border border-[#E2E8ED] bg-white p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-[#1D1D1F]">
                        {activePatient.name}
                      </h2>
                      <span className="text-xs font-medium text-[#626B73]">
                        MRN #{normalizeMrn(activePatient.mrn)}
                      </span>
                      <span className="text-xs font-medium text-[#287C73] bg-[#E7F2EE] border border-[#CFE3DC] px-2 py-0.5 rounded-md">
                        {getCareSettingLabel(activePatient)}
                      </span>
                    </div>
                    <p className="text-xs text-[#626B73] mt-1">
                      {activePatient.age}y {activePatient.gender} · Blood Type{' '}
                      <span className="text-[#1D1D1F] font-medium">
                        {activePatient.bloodType || 'Not recorded'}
                      </span>{' '}
                      · {activePatient.diagnosis}
                    </p>
                    <p className="text-xs text-[#626B73] mt-1 inline-flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-[#287C73]" />
                      Attending Physician:{' '}
                      <span className="text-[#1D1D1F] font-medium">
                        {activePatient.primaryDoctorName}
                      </span>
                    </p>
                  </div>
                </div>

                {/* FULL Non-Truncated Allergy Banner */}
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs border flex items-start gap-2 ${
                    activeAllergy.tone === 'rose'
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : activeAllergy.tone === 'amber'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-[#E7F2EE] border-[#CFE3DC] text-[#1E5E57]'
                  }`}
                >
                  {activeAllergy.tone === 'emerald' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#287C73]" />
                  ) : (
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        activeAllergy.tone === 'rose' ? 'text-rose-600' : 'text-amber-600'
                      }`}
                    />
                  )}
                  <div className="min-w-0 break-words leading-relaxed">
                    <span className="font-semibold">{activeAllergy.title}:</span>{' '}
                    <span>{activeAllergy.detail}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#CFE3DC] bg-[#E7F2EE]/55 p-4 flex items-start gap-3">
                <Users className="w-5 h-5 text-[#287C73] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1D1D1F]">
                    All Assigned Patients — Aggregate Shift View
                  </h2>
                  <p className="text-xs text-[#626B73] mt-0.5">
                    Displaying tasks, MAR items, and confirmations across all {assignedPatients.length} patients assigned to you. Select a patient on the left to inspect allergies, observations, or timeline.
                  </p>
                </div>
              </div>
            )}

            {/* Contextual Workspace Tabs — wrap cleanly with zero horizontal scroll */}
            <div
              role="tablist"
              aria-label="Patient clinical workspace tabs"
              className="flex flex-wrap items-center gap-1.5 pb-1.5 border-b border-[#E2E8ED]"
            >
              {(
                [
                  { id: 'tasks', label: 'Care Tasks', icon: ClipboardCheck, count: activeTasks.length },
                  { id: 'mar', label: 'Medications & MAR', icon: Pill, count: activeMar.length },
                  {
                    id: 'confirmations',
                    label: 'Pending Confirmations',
                    icon: ShieldAlert,
                    count: confirmationTasks.length
                  },
                  { id: 'observations', label: 'Observations', icon: Activity },
                  { id: 'timeline', label: 'Smart Care Timeline', icon: FileText }
                ] as Array<{
                  id: PatientWorkspaceTab;
                  label: string;
                  icon: React.ComponentType<{ className?: string }>;
                  count?: number;
                }>
              ).map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setFocusedRecordId(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#287C73] text-[#1E5E57] bg-[#E7F2EE]'
                        : 'border-transparent text-[#586169] hover:text-[#1D1D1F] hover:bg-[#F5F5F7]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    {typeof tab.count === 'number' && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                          isSelected
                            ? 'bg-[#287C73] text-white'
                            : 'bg-[#F5F5F7] text-[#626B73]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* TAB CONTENT: Care Tasks */}
            {activeTab === 'tasks' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All Tasks' },
                        { id: 'due', label: 'Due / Open' },
                        { id: 'awaiting', label: 'Awaiting Confirmation' },
                        { id: 'attention', label: 'Disputed / Expired' },
                        { id: 'completed', label: 'Completed' }
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTaskFilter(f.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          taskFilter === f.id
                            ? 'bg-[#287C73] text-white'
                            : 'bg-white border border-[#E2E8ED] text-[#626B73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredTasks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#CFD8E0] bg-[#F5F5F7]/50 p-10 text-center">
                    <ClipboardCheck className="w-8 h-8 text-[#8E969E] mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#1D1D1F]">No care tasks found</p>
                    <p className="text-xs text-[#626B73] mt-1">
                      {activePatient
                        ? `There are no ${taskFilter === 'all' ? '' : `${taskFilter} `}care tasks recorded for ${activePatient.name}.`
                        : 'No care tasks match the selected filter across your assigned patients.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredTasks.map((task) => {
                      const taskPatient = assignedPatients.find((p) => p.id === task.patientId);
                      const isExpanded = Boolean(expandedTaskIds[task.id]);
                      const isFocused = focusedRecordId === task.id;
                      const canRecord =
                        task.status === 'assigned' ||
                        task.status === 'in_progress' ||
                        task.status === 'confirmation_overdue';

                      return (
                        <div
                          key={task.id}
                          className={`rounded-2xl border bg-white p-4 transition-colors ${
                            isFocused
                              ? 'border-[#287C73] ring-2 ring-[#287C73]/20'
                              : 'border-[#E2E8ED]'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {isAllMode && (
                                  <span className="text-[11px] font-semibold text-[#287C73] bg-[#E7F2EE] border border-[#CFE3DC] px-2 py-0.5 rounded-md">
                                    {task.patientName}
                                  </span>
                                )}
                                <h3 className="text-sm font-semibold text-[#1D1D1F]">
                                  {task.title}
                                </h3>
                                {renderTaskStatusBadge(task)}
                              </div>

                              <p className="text-xs text-[#626B73] flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Clock className="w-3.5 h-3.5" />
                                  {formatShortClinicalDate(task.dueDate)} ·{' '}
                                  {formatClinicalTime(task.dueTime)}
                                </span>
                                <span>Ordered by {task.assignedByDoctorName}</span>
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedTaskIds((prev) => ({
                                    ...prev,
                                    [task.id]: !prev[task.id]
                                  }))
                                }
                                className="px-2.5 py-1.5 rounded-xl border border-[#E2E8ED] text-xs font-medium text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                              >
                                {isExpanded ? 'Hide Notes' : 'Instructions'}
                              </button>
                              {canRecord && taskPatient && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOutcomeModalTask({ task, patient: taskPatient })
                                  }
                                  className="px-3 py-1.5 rounded-xl bg-[#287C73] text-white text-xs font-semibold hover:bg-[#216760] transition-colors cursor-pointer"
                                >
                                  Record Outcome
                                </button>
                              )}
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="mt-3 pt-3 border-t border-[#E2E8ED] text-xs space-y-2">
                              <p className="text-[#1D1D1F] leading-relaxed">
                                <span className="font-semibold text-[#626B73]">
                                  Clinical Instructions:{' '}
                                </span>
                                {task.instructions}
                              </p>
                              {task.staffOutcomeNotes && (
                                <p className="text-[#1D1D1F] bg-[#F5F5F7] rounded-xl p-2.5 border border-[#E2E8ED]">
                                  <span className="font-semibold">Recorded Outcome: </span>
                                  {task.staffOutcomeNotes}
                                  {task.completedAt && (
                                    <span className="text-[#626B73] ml-1">
                                      ({formatLoggedTimestamp(task.completedAt, simulatedDate)})
                                    </span>
                                  )}
                                </p>
                              )}
                              {task.patientDisputeReason && (
                                <p className="text-rose-900 bg-rose-50 rounded-xl p-2.5 border border-rose-200">
                                  <span className="font-semibold">Patient Dispute Reason: </span>
                                  {task.patientDisputeReason}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: Medications & MAR */}
            {activeTab === 'mar' && (
              <div className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E2E8ED] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1D1D1F]">
                      Medication Administration Record (MAR)
                    </h3>
                    <p className="text-[11px] text-[#626B73]">
                      Distinguishes nurse administration from patient self-administration. Already-administered doses are locked against duplicate entry.
                    </p>
                  </div>
                  <span className="text-xs text-[#626B73] tabular-nums">
                    {activeMar.length} record(s)
                  </span>
                </div>

                {activeMar.length === 0 ? (
                  <div className="p-10 text-center">
                    <Pill className="w-8 h-8 text-[#8E969E] mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#1D1D1F]">
                      No MAR medication entries
                    </p>
                    <p className="text-xs text-[#626B73] mt-1">
                      {activePatient
                        ? `No scheduled or recorded MAR doses exist for ${activePatient.name}.`
                        : 'No MAR medication records exist across your assigned patients.'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F5F5F7] text-[#626B73] border-b border-[#E2E8ED]">
                        <tr>
                          {isAllMode && (
                            <th className="px-4 py-2.5 font-semibold whitespace-nowrap">
                              Patient
                            </th>
                          )}
                          <th className="px-4 py-2.5 font-semibold whitespace-nowrap">
                            Scheduled
                          </th>
                          <th className="px-3 py-2.5 font-semibold">Medication</th>
                          <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Dose</th>
                          <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Route</th>
                          <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Status</th>
                          <th className="px-3 py-2.5 font-semibold whitespace-nowrap">
                            Actual Time
                          </th>
                          <th className="px-3 py-2.5 font-semibold whitespace-nowrap">
                            Recorded By
                          </th>
                          <th className="px-4 py-2.5 font-semibold text-right whitespace-nowrap">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8ED]">
                        {activeMar.map((mar) => {
                          const selfAdmin = isSelfAdministeredMAR(mar);
                          const isLocked = mar.status === 'administered';
                          const isFocused = focusedRecordId === mar.id;

                          return (
                            <tr
                              key={mar.id}
                              className={
                                isFocused
                                  ? 'bg-[#E7F2EE]/50'
                                  : 'hover:bg-[#F5F5F7]/50 transition-colors'
                              }
                            >
                              {isAllMode && (
                                <td className="px-4 py-3 font-medium text-[#1D1D1F] whitespace-nowrap">
                                  {patientNameMap[mar.patientId] || mar.patientId}
                                </td>
                              )}
                              <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                                <div className="font-medium text-[#1D1D1F]">
                                  {formatClinicalTime(mar.scheduledTime)}
                                </div>
                                <div className="text-[11px] text-[#626B73]">
                                  {formatShortClinicalDate(mar.scheduledDate)}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-semibold text-[#1D1D1F]">
                                {mar.medicationName}
                              </td>
                              <td className="px-3 py-3 text-[#1D1D1F] whitespace-nowrap">
                                {mar.dosage}
                              </td>
                              <td className="px-3 py-3 text-[#626B73] whitespace-nowrap">
                                {mar.route}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {mar.status === 'administered' ? (
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                                      selfAdmin
                                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                                        : 'bg-[#E7F2EE] text-[#1E5E57] border-[#CFE3DC]'
                                    }`}
                                  >
                                    {selfAdmin ? 'Self-Administered' : 'Administered'}
                                  </span>
                                ) : mar.status === 'patient_refused' || mar.status === 'omitted' ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
                                    {mar.status === 'patient_refused' ? 'Refused' : 'Omitted'}
                                  </span>
                                ) : mar.status === 'delayed' ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                    Delayed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F5F5F7] text-[#1D1D1F] border border-[#E2E8ED]">
                                    Scheduled
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap text-[#626B73] tabular-nums">
                                {mar.administeredTime
                                  ? formatClinicalTime(mar.administeredTime)
                                  : '—'}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                {mar.administeredByStaffName ? (
                                  <div>
                                    <div className="font-medium text-[#1D1D1F]">
                                      {mar.administeredByStaffName}
                                    </div>
                                    <div className="text-[10px] text-[#626B73]">
                                      {selfAdmin ? 'Patient Entry' : 'Clinical Staff'}
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-[#626B73]">—</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                {isLocked ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#626B73]">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#287C73]" />
                                    Recorded
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openMarModal(mar)}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#287C73] text-white text-[11px] font-semibold hover:bg-[#216760] transition-colors cursor-pointer"
                                  >
                                    Document
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: Pending Confirmations (4-hour window) */}
            {activeTab === 'confirmations' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-[#CFE3DC] bg-[#E7F2EE]/60 px-3.5 py-2.5 text-xs text-[#1E5E57] flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#287C73]" />
                  <p>
                    Confirmation windows are synchronized to the active clinical clock (
                    <strong>{formatShortClinicalDate(simulatedDate)} · {formatClinicalTime(simulatedTime)} UTC</strong>
                    ). Expired windows are escalated and never auto-confirmed; disputed records cannot be overwritten.
                  </p>
                </div>

                {confirmationTasks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#CFD8E0] bg-[#F5F5F7]/50 p-10 text-center">
                    <ShieldAlert className="w-8 h-8 text-[#8E969E] mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#1D1D1F]">
                      No verification records
                    </p>
                    <p className="text-xs text-[#626B73] mt-1">
                      {activePatient
                        ? `There are no submitted, confirmed, disputed, or expired verification records for ${activePatient.name}.`
                        : 'No verification records found for your assigned patients.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {confirmationTasks.map((task) => {
                      const meta = getCareVerificationMeta(task, simulatedNowMs);
                      const isFocused = focusedRecordId === task.id;
                      return (
                        <div
                          key={task.id}
                          className={`rounded-2xl border bg-white p-4 space-y-2.5 ${
                            isFocused
                              ? 'border-[#287C73] ring-2 ring-[#287C73]/20'
                              : task.status === 'disputed' || meta.isExpired
                              ? 'border-rose-200'
                              : 'border-[#E2E8ED]'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                {isAllMode && (
                                  <span className="text-[11px] font-semibold text-[#287C73] bg-[#E7F2EE] border border-[#CFE3DC] px-2 py-0.5 rounded-md">
                                    {task.patientName}
                                  </span>
                                )}
                                <h3 className="text-sm font-semibold text-[#1D1D1F]">
                                  {task.title}
                                </h3>
                              </div>
                              <p className="text-xs text-[#626B73] mt-0.5">
                                {task.completedAt
                                  ? formatLoggedTimestamp(task.completedAt, simulatedDate)
                                  : `Scheduled ${formatShortClinicalDate(task.dueDate)}`}
                                {task.completedByStaffName
                                  ? ` · By ${task.completedByStaffName}`
                                  : ''}
                              </p>
                            </div>
                            {renderTaskStatusBadge(task)}
                          </div>

                          {task.confirmationDeadline &&
                            task.status === 'staff_recorded_pending_patient' && (
                              <p className="text-xs text-[#626B73]">
                                4-hour verification deadline:{' '}
                                <span className="font-medium text-[#1D1D1F]">
                                  {formatShortClinicalDate(task.confirmationDeadline)} ·{' '}
                                  {formatClinicalTime(task.confirmationDeadline)} UTC
                                </span>
                                {meta.remainingLabel && (
                                  <span
                                    className={`ml-2 font-semibold ${
                                      meta.isExpired
                                        ? 'text-rose-700'
                                        : meta.isUrgent
                                        ? 'text-amber-700'
                                        : 'text-[#287C73]'
                                    }`}
                                  >
                                    ({meta.remainingLabel})
                                  </span>
                                )}
                              </p>
                            )}

                          {task.staffOutcomeNotes && (
                            <p className="text-xs text-[#1D1D1F] bg-[#F5F5F7] rounded-xl p-2.5 border border-[#E2E8ED]">
                              <span className="font-semibold">Staff Outcome: </span>
                              {task.staffOutcomeNotes}
                            </p>
                          )}

                          {task.patientDisputeReason && (
                            <p className="text-xs text-rose-900 bg-rose-50 rounded-xl p-2.5 border border-rose-200">
                              <span className="font-semibold">Dispute Details: </span>
                              {task.patientDisputeReason}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: Observations */}
            {activeTab === 'observations' && (
              activePatient ? (
                <NurseObservationsPanel
                  patientName={activePatient.name}
                  vitals={activeVitals}
                />
              ) : (
                <div className="rounded-2xl border border-dashed border-[#CFD8E0] bg-[#F5F5F7]/50 p-10 text-center text-xs text-[#626B73]">
                  Select a specific patient from the directory to view their vital sign observations and trend charts.
                </div>
              )
            )}

            {/* TAB CONTENT: Smart Care Timeline */}
            {activeTab === 'timeline' && (
              activePatient ? (
                <SmartCareTimeline
                  patientId={activePatient.id}
                  userRole="nurse"
                  focusedRecordId={focusedRecordId}
                  onClearFocus={() => setFocusedRecordId(null)}
                />
              ) : (
                <div className="rounded-2xl border border-dashed border-[#CFD8E0] bg-[#F5F5F7]/50 p-10 text-center text-xs text-[#626B73]">
                  Select a specific patient from the directory to inspect their longitudinal Smart Care Timeline.
                </div>
              )
            )}
          </section>
        </div>
      </div>
    );
  };

  const renderMyShiftView = () => (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">My Shift Schedule</h1>
        <p className="text-sm text-[#626B73] mt-0.5">
          Chronological care tasks and scheduled medications for {formatClinicalDate(simulatedDate)}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8ED] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1D1D1F]">Assigned Care Tasks</h2>
            <span className="text-xs text-[#626B73] tabular-nums">
              {allAssignedTasks.length} total
            </span>
          </div>
          <div className="divide-y divide-[#E2E8ED]">
            {allAssignedTasks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectPatient(t.patientId, 'tasks', t.id)}
                className="w-full text-left px-4 py-3 hover:bg-[#F5F5F7]/60 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1D1D1F] truncate">{t.title}</p>
                  <p className="text-xs text-[#626B73]">
                    {t.patientName} · {formatShortClinicalDate(t.dueDate)} at{' '}
                    {formatClinicalTime(t.dueTime)}
                  </p>
                </div>
                {renderTaskStatusBadge(t)}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8ED] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1D1D1F]">Scheduled Medications (MAR)</h2>
            <span className="text-xs text-[#626B73] tabular-nums">
              {allAssignedMar.length} total
            </span>
          </div>
          <div className="divide-y divide-[#E2E8ED]">
            {allAssignedMar.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectPatient(m.patientId, 'mar', m.id)}
                className="w-full text-left px-4 py-3 hover:bg-[#F5F5F7]/60 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                    {m.medicationName} ({m.dosage})
                  </p>
                  <p className="text-xs text-[#626B73]">
                    {patientNameMap[m.patientId]} · {formatClinicalTime(m.scheduledTime)} · {m.route}
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#626B73] capitalize">
                  {m.status.replace(/_/g, ' ')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderCareTeamView = () => (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">Care Team</h1>
        <p className="text-sm text-[#626B73] mt-0.5">
          Attending physicians collaborating on your {assignedPatients.length} assigned patients.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {careTeamGroups.map((group) => {
          const doc = healthStore.getDoctorById(group.doctorId);
          return (
            <div
              key={group.doctorId}
              className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#1D1D1F]">{group.doctorName}</h2>
                  <p className="text-xs text-[#626B73]">
                    {doc?.specialty || 'Attending Physician'} · {doc?.department || 'Clinical Care'}
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t border-[#E2E8ED] space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#626B73]">
                  Shared Patients ({group.patients.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.patients.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPatient(p.id, 'tasks')}
                      className="px-2.5 py-1 rounded-lg bg-[#F5F5F7] hover:bg-[#E7F2EE] text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderActivityHistoryView = () => (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">Activity History</h1>
        <p className="text-sm text-[#626B73] mt-0.5">
          Clinical documentation and audit log entries for your authorized assigned patients.
        </p>
      </div>
      <div className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
        {nurseActivityHistory.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#626B73]">
            <History className="w-7 h-7 mx-auto mb-2 text-[#8E969E]" />
            No record changes logged yet for your assigned patients.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8ED]">
            {nurseActivityHistory.map((entry) => (
              <div key={entry.id} className="px-4 py-3 text-xs space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#1D1D1F]">
                    {patientNameMap[entry.patientId] || entry.patientId} · {entry.fieldName}
                  </span>
                  <span className="text-[#626B73] tabular-nums">
                    {formatShortClinicalDate(entry.timestamp)} ·{' '}
                    {formatClinicalTime(entry.timestamp)}
                  </span>
                </div>
                <p className="text-[#626B73]">
                  <span className="font-medium text-[#1D1D1F]">{entry.changedByName}</span> (
                  {entry.role}) — {entry.newValue}
                </p>
                {entry.clinicalReason && (
                  <p className="text-[#626B73] italic">{entry.clinicalReason}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F5F5F7] flex w-full">
      <NurseSidebar
        currentRoute={activeRoute}
        onNavigate={handleNavigate}
        nurseName={currentUser.name}
        nurseWard={nurseWard}
        assignedPatientsCount={assignedPatients.length}
        tasksDueCount={tasksDueCount}
        pendingConfirmationsCount={awaitingConfirmationCount}
        unreadNotificationsCount={unreadNotificationsCount}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((c) => !c)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={onCloseMobileMenu}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] mx-auto w-full">
        {statusBanner && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-[#CFE3DC] bg-[#E7F2EE] px-4 py-2.5 text-xs font-medium text-[#1E5E57] flex items-center justify-between gap-3"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#287C73]" />
              {statusBanner}
            </span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              aria-label="Dismiss notification"
              className="text-[#287C73] hover:text-[#1E5E57] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {WORKSPACE_ROUTES.includes(activeRoute) && renderMainWorkspace()}
        {activeRoute === 'ward_roster' && (
          <NurseWardRosterView
            nurseWard={nurseWard}
            assignedPatients={assignedPatients}
            beds={healthStore.getBeds()}
            careTasksByPatient={careTasksByPatient}
            onSelectPatient={(pid) => handleSelectPatient(pid, 'tasks')}
          />
        )}
        {activeRoute === 'my_shift' && renderMyShiftView()}
        {activeRoute === 'care_team' && renderCareTeamView()}
        {activeRoute === 'handover' && (
          <NurseHandoverView
            nurseName={currentUser.name}
            nurseWard={nurseWard}
            assignedPatients={assignedPatients}
            careTasksByPatient={careTasksByPatient}
            marByPatient={marByPatient}
            vitalsByPatient={vitalsByPatient}
            simulatedDate={simulatedDate}
            simulatedNowMs={simulatedNowMs}
            onSelectPatient={(pid, tab) => handleSelectPatient(pid, tab)}
          />
        )}
        {activeRoute === 'activity_history' && renderActivityHistoryView()}
        {activeRoute === 'profile' && (
          <NurseProfileSettingsView
            account={currentUser}
            profile={nurseProfile}
            assignedPatientsCount={assignedPatients.length}
          />
        )}
      </main>

      {/* Record Care Task Outcome Modal */}
      {outcomeModalTask && (
        <NurseRecordOutcomeModal
          task={outcomeModalTask.task}
          patient={outcomeModalTask.patient}
          onClose={() => setOutcomeModalTask(null)}
          onSubmitted={(taskId) => {
            setStatusBanner(
              `Care task outcome recorded for ${outcomeModalTask.patient.name}. 4-hour patient verification window started.`
            );
            setFocusedRecordId(taskId);
          }}
        />
      )}

      {/* MAR Documentation Modal */}
      {marModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D1D1F]/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mar-modal-title"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl border border-[#E2E8ED] shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-start justify-between gap-2">
              <div>
                <h2 id="mar-modal-title" className="text-base font-semibold text-[#1D1D1F]">
                  Document MAR Medication
                </h2>
                <p className="text-xs text-[#626B73] mt-0.5">
                  {marModalItem.patient.name} · MRN #{normalizeMrn(marModalItem.patient.mrn)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMarModalItem(null)}
                aria-label="Close MAR modal"
                className="p-1.5 rounded-lg text-[#626B73] hover:bg-[#F5F5F7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitMarAction} className="p-5 space-y-4 text-xs">
              <div className="rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/70 p-3 space-y-1">
                <p className="text-sm font-semibold text-[#1D1D1F]">
                  {marModalItem.item.medicationName} — {marModalItem.item.dosage}
                </p>
                <p className="text-[#626B73]">
                  Route: {marModalItem.item.route} · Scheduled{' '}
                  {formatShortClinicalDate(marModalItem.item.scheduledDate)} at{' '}
                  {formatClinicalTime(marModalItem.item.scheduledTime)}
                </p>
              </div>

              {(() => {
                const a = getAllergyInfo(marModalItem.patient);
                return (
                  <div
                    className={`rounded-lg px-3 py-2 border flex items-start gap-2 ${
                      a.tone === 'rose'
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : a.tone === 'amber'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-[#E7F2EE] border-[#CFE3DC] text-[#1E5E57]'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="break-words">
                      <strong>{a.title}:</strong> {a.detail}
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-2">
                <p className="font-semibold uppercase tracking-wider text-[#626B73]">
                  Administration Status <span className="text-rose-600">*</span>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'administered', label: 'Administered' },
                      { id: 'delayed', label: 'Delayed' },
                      { id: 'patient_refused', label: 'Patient Refused' },
                      { id: 'omitted', label: 'Omitted / Held' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setMarActionStatus(opt.id);
                        setMarActionError(null);
                      }}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        marActionStatus === opt.id
                          ? 'border-[#287C73] bg-[#E7F2EE] text-[#1E5E57]'
                          : 'border-[#E2E8ED] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="mar-notes-input"
                  className="font-semibold uppercase tracking-wider text-[#626B73] block"
                >
                  Administration Notes
                </label>
                <textarea
                  id="mar-notes-input"
                  rows={2}
                  value={marActionNotes}
                  onChange={(e) => setMarActionNotes(e.target.value)}
                  placeholder="Optional clinical note (e.g., injection site, reason if delayed/refused)..."
                  className="w-full rounded-xl border border-[#E2E8ED] px-3 py-2 text-xs text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73]"
                />
              </div>

              <label className="flex items-start gap-2 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/60 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marConfirmedCheck}
                  onChange={(e) => {
                    setMarConfirmedCheck(e.target.checked);
                    setMarActionError(null);
                  }}
                  className="mt-0.5 w-4 h-4 rounded border-[#C5CDD5] text-[#287C73]"
                />
                <span className="text-[#1D1D1F]">
                  I verified patient identity, medication, prescribed dose, route, and allergy status.
                </span>
              </label>

              {marActionError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">
                  {marActionError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8ED]">
                <button
                  type="button"
                  onClick={() => setMarModalItem(null)}
                  className="px-3.5 py-2 rounded-xl border border-[#E2E8ED] bg-white font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!marActionStatus || !marConfirmedCheck}
                  className="px-4 py-2 rounded-xl bg-[#287C73] text-white font-semibold hover:bg-[#216760] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  Save MAR Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
