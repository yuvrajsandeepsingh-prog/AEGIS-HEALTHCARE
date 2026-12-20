import React, { useMemo, useState } from 'react';
import {
  Users,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  PlusCircle,
  AlertTriangle,
  MapPin,
  X,
  FileText,
  History,
  ExternalLink
} from 'lucide-react';
import { Appointment, CareTask, Patient, UserProfile } from '../../types';
import { healthStore } from '../../services/healthStore';
import {
  extractDateKey,
  formatClinicalDate,
  formatClinicalTime,
  formatShortClinicalDate,
  getCareVerificationMeta,
  parseTimeToMinutes
} from '../../utils/clinicalDate';

export type DirectFocusTarget = {
  type: 'task' | 'report' | 'medication' | 'appointment';
  id: string;
};

interface DoctorDailyWorkspaceProps {
  doctor: UserProfile;
  patients: Patient[];
  onSelectPatient: (patientId: string, tab?: string, focus?: DirectFocusTarget) => void;
  onNavigateToTab: (route: string) => void;
  onOpenAssignTaskModal: (patient?: Patient) => void;
}

type DayKey = 'yesterday' | 'today' | 'tomorrow';

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const base = new Date(`${dateKey}T12:00:00Z`);
  if (Number.isNaN(base.getTime())) return dateKey;
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return base.toISOString().slice(0, 10);
}

function getGreeting(simulatedTime: string): string {
  const mins = parseTimeToMinutes(simulatedTime);
  const hour = Math.floor(mins / 60);
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export const DoctorDailyWorkspace: React.FC<DoctorDailyWorkspaceProps> = ({
  doctor,
  patients,
  onSelectPatient,
  onNavigateToTab,
  onOpenAssignTaskModal
}) => {
  // Single consistent simulated clinical clock source (fixes old hardcoded 2026-10-26)
  const simulatedDate = healthStore.getSimulatedDate();
  const simulatedTime = healthStore.getSimulatedTime();
  const simulatedNowMs = healthStore.getSimulatedNow().getTime();
  const currentMinutes = parseTimeToMinutes(simulatedTime);

  const doctorProfile = healthStore.getDoctorById(doctor.id);
  const doctorAppointments = healthStore.getDoctorAppointments(doctor.id);

  // Schedule state (preserved across filter changes)
  const [selectedDay, setSelectedDay] = useState<DayKey>('today');
  const [scheduleStatusFilter, setScheduleStatusFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [drawerAppointment, setDrawerAppointment] = useState<Appointment | null>(null);

  const dateMap: Record<DayKey, string> = useMemo(
    () => ({
      yesterday: shiftDateKey(simulatedDate, -1),
      today: simulatedDate,
      tomorrow: shiftDateKey(simulatedDate, 1)
    }),
    [simulatedDate]
  );

  const patientMap = useMemo(() => {
    const map = new Map<string, Patient>();
    patients.forEach((p) => map.set(p.id, p));
    return map;
  }, [patients]);

  // All care tasks strictly across authorized patients
  const allCareTasks = useMemo(
    () => patients.flatMap((p) => healthStore.getCareTasks(p.id)),
    [patients]
  );

  // Summary metrics (accurate dynamic counts, zero fabricated trends)
  const inpatientCount = patients.filter((p) => p.admissionStatus === 'admitted').length;
  const outpatientCount = patients.length - inpatientCount;

  const priorityActions = useMemo(() => {
    return allCareTasks
      .filter((t) => t.status !== 'patient_confirmed' && t.status !== 'reviewed_by_doctor')
      .map((task) => {
        const meta = getCareVerificationMeta(task, simulatedNowMs);
        const dueKey = extractDateKey(task.dueDate);
        const isOverdue = Boolean(dueKey && dueKey < simulatedDate);
        const isDisputed =
          task.status === 'disputed' || meta.state === 'Disputed' || meta.state === 'Escalated for Review';
        const isAwaitingVerification = task.status === 'staff_recorded_pending_patient';
        const isUrgent = task.priority === 'urgent';

        let urgencyScore = 5;
        let categoryLabel = 'Open Order';
        let tone: 'critical' | 'warning' | 'neutral' = 'neutral';

        if (isDisputed) {
          urgencyScore = 0;
          categoryLabel = meta.state === 'Escalated for Review' ? 'Escalated' : 'Discrepancy';
          tone = 'critical';
        } else if (isOverdue || meta.isExpired) {
          urgencyScore = 1;
          categoryLabel = meta.isExpired ? 'Expired Window' : 'Overdue';
          tone = 'warning';
        } else if (isAwaitingVerification) {
          urgencyScore = 2;
          categoryLabel = 'Pending Review';
          tone = 'warning';
        } else if (isUrgent) {
          urgencyScore = 3;
          categoryLabel = 'Urgent Order';
          tone = 'warning';
        } else {
          return null;
        }

        return {
          task,
          patient: patientMap.get(task.patientId),
          meta,
          isOverdue,
          isDisputed,
          categoryLabel,
          tone,
          urgencyScore
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => {
        if (a.urgencyScore !== b.urgencyScore) return a.urgencyScore - b.urgencyScore;
        return (a.task.dueDate || '').localeCompare(b.task.dueDate || '');
      });
  }, [allCareTasks, patientMap, simulatedDate, simulatedNowMs]);

  const completedTasksToday = useMemo(() => {
    return allCareTasks.filter((t) => {
      const dueKey = extractDateKey(t.dueDate);
      const isDone = t.status === 'patient_confirmed' || t.status === 'reviewed_by_doctor';
      return isDone && (!dueKey || dueKey === simulatedDate);
    }).length;
  }, [allCareTasks, simulatedDate]);

  const todaysAppointments = useMemo(() => {
    return doctorAppointments.filter((a) => extractDateKey(a.date) === simulatedDate);
  }, [doctorAppointments, simulatedDate]);

  const todaysRemainingCount = todaysAppointments.filter(
    (a) => a.status !== 'completed' && a.status !== 'cancelled' && a.status !== 'declined'
  ).length;

  // Schedule for selected day (falls back cleanly to showing upcoming scheduled appointments note if day is empty)
  const selectedDayKey = dateMap[selectedDay];
  const dayAppointments = useMemo(() => {
    const matches = doctorAppointments.filter((a) => extractDateKey(a.date) === selectedDayKey);
    const filtered = matches.filter((a) => {
      if (scheduleStatusFilter === 'upcoming') {
        return a.status !== 'completed' && a.status !== 'cancelled' && a.status !== 'declined';
      }
      if (scheduleStatusFilter === 'completed') {
        return a.status === 'completed';
      }
      return true;
    });
    return filtered.sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
  }, [doctorAppointments, selectedDayKey, scheduleStatusFilter]);

  const nextUpcomingAppointments = useMemo(() => {
    return doctorAppointments
      .filter((a) => {
        const key = extractDateKey(a.date);
        return (
          Boolean(key && key >= simulatedDate) &&
          a.status !== 'completed' &&
          a.status !== 'cancelled' &&
          a.status !== 'declined'
        );
      })
      .sort((a, b) => {
        const dateCmp = (extractDateKey(a.date) || '').localeCompare(extractDateKey(b.date) || '');
        if (dateCmp !== 0) return dateCmp;
        return parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time);
      });
  }, [doctorAppointments, simulatedDate]);

  const nextAppointmentId = useMemo(() => {
    if (selectedDay !== 'today') return null;
    const candidate = dayAppointments.find(
      (a) =>
        a.status !== 'completed' &&
        a.status !== 'cancelled' &&
        a.status !== 'declined' &&
        parseTimeToMinutes(a.time) >= currentMinutes
    );
    return candidate?.id || null;
  }, [dayAppointments, selectedDay, currentMinutes]);

  // Patients Requiring Attention (concise, deduplicated per patient)
  const patientsRequiringAttention = useMemo(() => {
    const seen = new Map<
      string,
      {
        patient: Patient;
        reason: string;
        statusLabel: string;
        tone: 'critical' | 'warning' | 'neutral';
        focusTaskId?: string;
      }
    >();

    // First from unresolved priority actions
    priorityActions.forEach((item) => {
      if (!item.patient || seen.has(item.patient.id)) return;
      seen.set(item.patient.id, {
        patient: item.patient,
        reason: item.task.title,
        statusLabel: item.categoryLabel,
        tone: item.tone,
        focusTaskId: item.task.id
      });
    });

    // Then patients with unread messages if space remains
    if (seen.size < 5) {
      patients.forEach((patient) => {
        if (seen.has(patient.id) || seen.size >= 5) return;
        const unread = healthStore.getUnreadMessageCount(patient.id);
        if (unread > 0) {
          seen.set(patient.id, {
            patient,
            reason: `${unread} unread patient message${unread > 1 ? 's' : ''}`,
            statusLabel: 'Needs Reply',
            tone: 'neutral'
          });
        }
      });
    }

    return Array.from(seen.values()).slice(0, 5);
  }, [priorityActions, patients]);

  // Compact Recent Clinical Activity from real recordChanges
  const recentActivity = useMemo(() => {
    const all = patients.flatMap((p) =>
      healthStore.getRecordChanges(p.id).map((chg) => ({
        change: chg,
        patient: p
      }))
    );
    return all
      .sort((a, b) => new Date(b.change.timestamp).getTime() - new Date(a.change.timestamp).getTime())
      .slice(0, 5);
  }, [patients]);

  const greeting = getGreeting(simulatedTime);
  const lastName = doctor.name.replace(/^Dr\.?\s+/i, '').split(' ').slice(-1)[0] || doctor.name;

  const getAppointmentStatusStyle = (status: Appointment['status']) => {
    switch (status) {
      case 'scheduled':
      case 'confirmed':
        return 'bg-[#E7F2EE] text-[#287C73] border-[#CFE3DC]';
      case 'pending':
      case 'requested':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'completed':
        return 'bg-[#F5F5F7] text-[#626B73] border-[#E2E8ED]';
      case 'declined':
      case 'cancelled':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-[#F5F5F7] text-[#626B73] border-[#E2E8ED]';
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Compact Physician Welcome Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
            {greeting}, Dr. {lastName}
          </h1>
          <p className="text-sm text-[#626B73] flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>{formatClinicalDate(simulatedDate)}</span>
            <span aria-hidden="true">·</span>
            <span>{doctorProfile?.specialty || doctor.department || 'General Surgery'}</span>
            <span aria-hidden="true">·</span>
            <span>{doctor.hospitalName}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateToTab('my_patients')}
            className="h-10 px-4 rounded-xl bg-white hover:bg-[#F5F5F7] border border-[#E2E8ED] text-[#1D1D1F] text-sm font-medium transition-colors cursor-pointer"
          >
            View My Patients
          </button>
          <button
            type="button"
            onClick={() => onOpenAssignTaskModal()}
            className="h-10 px-4 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Assign Care Task</span>
          </button>
        </div>
      </section>

      {/* 2. Four Equal-Height Clinical Overview Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Clinical overview metrics">
        {/* Card 1: Assigned Patients */}
        <button
          type="button"
          onClick={() => onNavigateToTab('my_patients')}
          className="text-left bg-white rounded-[20px] border border-[#E2E8ED] hover:border-[#287C73]/50 p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-[#626B73]">Assigned Patients</span>
            <div className="w-8 h-8 rounded-xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-semibold text-[#1D1D1F] tabular-nums leading-none">
              {patients.length}
            </p>
            <p className="text-xs text-[#626B73] mt-2 tabular-nums">
              {inpatientCount} inpatient · {outpatientCount} outpatient / home
            </p>
          </div>
        </button>

        {/* Card 2: Pending Clinical Reviews */}
        <button
          type="button"
          onClick={() => onNavigateToTab('clinical_reviews')}
          className="text-left bg-white rounded-[20px] border border-[#E2E8ED] hover:border-[#287C73]/50 p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-[#626B73]">Pending Clinical Reviews</span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                priorityActions.some((a) => a.isDisputed)
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-semibold text-[#1D1D1F] tabular-nums leading-none">
              {priorityActions.length}
            </p>
            <p className="text-xs text-[#626B73] mt-2 tabular-nums">
              {priorityActions.filter((a) => a.isDisputed).length} disputed ·{' '}
              {priorityActions.filter((a) => !a.isDisputed).length} awaiting / overdue
            </p>
          </div>
        </button>

        {/* Card 3: Completed Tasks */}
        <button
          type="button"
          onClick={() => onNavigateToTab('care_tasks')}
          className="text-left bg-white rounded-[20px] border border-[#E2E8ED] hover:border-[#287C73]/50 p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-[#626B73]">Completed Tasks</span>
            <div className="w-8 h-8 rounded-xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-semibold text-[#1D1D1F] tabular-nums leading-none">
              {completedTasksToday}
            </p>
            <p className="text-xs text-[#626B73] mt-2">
              Confirmed for {formatShortClinicalDate(simulatedDate)}
            </p>
          </div>
        </button>

        {/* Card 4: Today's Appointments */}
        <button
          type="button"
          onClick={() => onNavigateToTab('appointments')}
          className="text-left bg-white rounded-[20px] border border-[#E2E8ED] hover:border-[#287C73]/50 p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-medium text-[#626B73]">Today's Appointments</span>
            <div className="w-8 h-8 rounded-xl bg-[#E4EDF8] text-[#2B5B84] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-semibold text-[#1D1D1F] tabular-nums leading-none">
              {todaysAppointments.length}
            </p>
            <p className="text-xs text-[#626B73] mt-2 tabular-nums">
              {todaysAppointments.length > 0
                ? `${todaysRemainingCount} remaining today`
                : `${nextUpcomingAppointments.length} upcoming scheduled`}
            </p>
          </div>
        </button>
      </section>

      {/* 3. Priority Clinical Action Center (always visible, unresolved only) */}
      <section className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden" aria-label="Priority Clinical Action Center">
        <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle
              className={`w-4 h-4 shrink-0 ${
                priorityActions.some((a) => a.isDisputed) ? 'text-rose-600' : 'text-[#287C73]'
              }`}
            />
            <h2 className="text-base font-semibold text-[#1D1D1F] truncate">
              Priority Clinical Action Center
            </h2>
            {priorityActions.length > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-[#F5F5F7] border border-[#E2E8ED] text-xs font-semibold text-[#1D1D1F] tabular-nums">
                {priorityActions.length}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateToTab('clinical_reviews')}
            className="text-xs font-semibold text-[#287C73] hover:text-[#1F655D] inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>View All Reviews</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {priorityActions.length === 0 ? (
          <div className="px-5 py-8 text-center space-y-1.5">
            <CheckCircle2 className="w-6 h-6 text-[#287C73] mx-auto" />
            <p className="text-sm font-medium text-[#1D1D1F]">No unresolved clinical reviews</p>
            <p className="text-xs text-[#626B73]">
              All assigned care tasks and verifications are currently reconciled.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8ED]">
            {priorityActions.slice(0, 5).map((item) => {
              const { task, patient } = item;
              return (
                <div
                  key={task.id}
                  className="px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F5F5F7]/60 transition-colors"
                >
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                          item.tone === 'critical'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {item.categoryLabel}
                      </span>
                      <span className="text-sm font-semibold text-[#1D1D1F] truncate">
                        {task.title}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-[#626B73]">
                      <span className="font-medium text-[#1D1D1F]">
                        {patient?.name || task.patientName}
                      </span>
                      <span className="font-mono">{patient?.mrn || 'MRN N/A'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        Due {formatShortClinicalDate(task.dueDate)}, {formatClinicalTime(task.dueTime)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{task.assignedToStaffName}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectPatient(task.patientId, 'tasks', { type: 'task', id: task.id })
                    }
                    className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                      item.tone === 'critical'
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-[#287C73] hover:bg-[#1F655D] text-white'
                    }`}
                  >
                    <span>Review</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Two-Column Clinical Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left (~65%): Today's Clinical Schedule */}
        <section className="lg:col-span-8 bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8ED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#1D1D1F]">Clinical Schedule</h2>
              <p className="text-xs text-[#626B73] tabular-nums">
                {formatClinicalDate(selectedDayKey, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-0.5 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED]">
                {(['yesterday', 'today', 'tomorrow'] as DayKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDay(key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                      selectedDay === key
                        ? 'bg-white text-[#1D1D1F] shadow-2xs font-semibold'
                        : 'text-[#626B73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>

              <select
                value={scheduleStatusFilter}
                onChange={(e) => setScheduleStatusFilter(e.target.value as typeof scheduleStatusFilter)}
                aria-label="Filter schedule by status"
                className="h-8 px-2.5 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-xs font-medium text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
              >
                <option value="all">All Status</option>
                <option value="upcoming">Active / Upcoming</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {dayAppointments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8ED] bg-[#F5F5F7]/70 text-[11px] font-semibold uppercase tracking-wider text-[#626B73]">
                    <th className="py-2.5 px-4">Time</th>
                    <th className="py-2.5 px-4">Patient</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4 hidden sm:table-cell">Location</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8ED]">
                  {dayAppointments.map((appt) => {
                    const patient = patientMap.get(appt.patientId);
                    const isNext = appt.id === nextAppointmentId;
                    return (
                      <tr
                        key={appt.id}
                        className={`transition-colors ${
                          isNext ? 'bg-[#E7F2EE]/45' : 'hover:bg-[#F5F5F7]/60'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-[#1D1D1F] whitespace-nowrap tabular-nums">
                          {appt.time}
                          {isNext && (
                            <span className="ml-2 text-[10px] font-sans font-semibold text-[#287C73]">
                              Next
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-[#1D1D1F] block whitespace-nowrap">
                            {patient?.name || 'Assigned Patient'}
                          </span>
                          <span className="text-[11px] text-[#626B73] font-mono">
                            {patient?.mrn || ''}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#1D1D1F] capitalize">
                          {appt.type.replace(/_/g, ' ')}
                        </td>
                        <td className="py-3 px-4 text-[#626B73] hidden sm:table-cell max-w-[180px] truncate">
                          {appt.hospital}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold capitalize whitespace-nowrap ${getAppointmentStatusStyle(
                              appt.status
                            )}`}
                          >
                            {appt.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDrawerAppointment(appt)}
                            className="text-[#287C73] hover:text-[#1F655D] font-semibold cursor-pointer"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#1D1D1F] font-medium">
                  <Calendar className="w-4 h-4 text-[#626B73] shrink-0" />
                  <span>
                    No appointments scheduled for {selectedDay} ({formatShortClinicalDate(selectedDayKey)}).
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToTab('appointments')}
                  className="text-[#287C73] hover:text-[#1F655D] font-semibold whitespace-nowrap cursor-pointer"
                >
                  Open Calendar
                </button>
              </div>

              {nextUpcomingAppointments.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#626B73] px-1">
                    Next Upcoming Consultations
                  </p>
                  <div className="divide-y divide-[#E2E8ED] border border-[#E2E8ED] rounded-2xl overflow-hidden">
                    {nextUpcomingAppointments.slice(0, 4).map((appt) => {
                      const patient = patientMap.get(appt.patientId);
                      return (
                        <div
                          key={appt.id}
                          className="px-4 py-3 flex items-center justify-between gap-3 text-xs hover:bg-[#F5F5F7]/60 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#1D1D1F] truncate">
                              {patient?.name || 'Assigned Patient'}
                              <span className="ml-2 font-mono font-normal text-[11px] text-[#626B73]">
                                {formatShortClinicalDate(appt.date)} · {appt.time}
                              </span>
                            </p>
                            <p className="text-[11px] text-[#626B73] truncate capitalize">
                              {appt.type.replace(/_/g, ' ')} · {appt.hospital}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDrawerAppointment(appt)}
                            className="text-[#287C73] hover:text-[#1F655D] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            View Details
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="px-5 py-3 border-t border-[#E2E8ED] bg-[#F5F5F7]/40 flex items-center justify-end">
            <button
              type="button"
              onClick={() => onNavigateToTab('appointments')}
              className="text-xs font-semibold text-[#287C73] hover:text-[#1F655D] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View Full Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Right (~35%): Patients Requiring Attention */}
        <section className="lg:col-span-4 bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#1D1D1F]">Patients Requiring Attention</h2>
            <span className="text-xs text-[#626B73] tabular-nums">{patientsRequiringAttention.length}</span>
          </div>

          {patientsRequiringAttention.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#626B73]">
              No patients currently flagged for follow-up.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8ED]">
              {patientsRequiringAttention.map((entry) => (
                <div key={entry.patient.id} className="p-4 space-y-2.5 hover:bg-[#F5F5F7]/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E7F2EE] text-[#287C73] text-xs font-semibold flex items-center justify-center shrink-0">
                      {getInitials(entry.patient.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                          {entry.patient.name}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold whitespace-nowrap ${
                            entry.tone === 'critical'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : entry.tone === 'warning'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-[#F5F5F7] text-[#626B73] border-[#E2E8ED]'
                          }`}
                        >
                          {entry.statusLabel}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-[#626B73]">{entry.patient.mrn}</p>
                      <p className="text-xs text-[#626B73] mt-1 line-clamp-2">{entry.reason}</p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        entry.focusTaskId
                          ? onSelectPatient(entry.patient.id, 'tasks', {
                              type: 'task',
                              id: entry.focusTaskId
                            })
                          : onSelectPatient(entry.patient.id, 'overview')
                      }
                      className="text-xs font-semibold text-[#287C73] hover:text-[#1F655D] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Review Patient</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 5. Compact Recent Clinical Activity (from real audit recordChanges) */}
      {recentActivity.length > 0 && (
        <section className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8ED] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#287C73]" />
              <h2 className="text-sm font-semibold text-[#1D1D1F]">Recent Clinical Activity</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToTab('history')}
              className="text-xs font-semibold text-[#287C73] hover:text-[#1F655D] cursor-pointer"
            >
              View Audit Log
            </button>
          </div>
          <div className="divide-y divide-[#E2E8ED]">
            {recentActivity.map(({ change, patient }) => (
              <div
                key={change.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#F5F5F7]/50 transition-colors"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-[#1D1D1F]">{change.fieldName}</span>
                  <span className="text-[#626B73]">
                    {' '}
                    · {patient.name} · {change.changedByName}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#626B73] shrink-0 tabular-nums">
                  {formatShortClinicalDate(change.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Slide-Over Appointment Detail Drawer */}
      {drawerAppointment && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#1D1D1F]/35 backdrop-blur-xs"
            onClick={() => setDrawerAppointment(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#E2E8ED] shadow-xl flex flex-col">
            <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#287C73]">
                  Appointment Details
                </p>
                <h3 className="text-base font-semibold text-[#1D1D1F] mt-0.5">
                  {patientMap.get(drawerAppointment.patientId)?.name || 'Patient Consultation'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerAppointment(null)}
                className="p-2 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"
                aria-label="Close appointment details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-5 space-y-4 overflow-y-auto text-sm">
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED] text-xs">
                <div>
                  <span className="text-[#626B73] block mb-0.5">Date</span>
                  <span className="font-semibold text-[#1D1D1F]">
                    {formatShortClinicalDate(drawerAppointment.date)}
                  </span>
                </div>
                <div>
                  <span className="text-[#626B73] block mb-0.5">Time</span>
                  <span className="font-semibold text-[#1D1D1F] tabular-nums">
                    {drawerAppointment.time}
                  </span>
                </div>
                <div>
                  <span className="text-[#626B73] block mb-0.5">Type</span>
                  <span className="font-semibold text-[#1D1D1F] capitalize">
                    {drawerAppointment.type.replace(/_/g, ' ')}
                  </span>
                </div>
                <div>
                  <span className="text-[#626B73] block mb-0.5">Status</span>
                  <span className="font-semibold text-[#287C73] capitalize">
                    {drawerAppointment.status}
                  </span>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <span className="font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#287C73]" />
                  Location
                </span>
                <p className="text-[#626B73] pl-5">{drawerAppointment.hospital}</p>
              </div>

              <div className="space-y-1.5 text-xs">
                <span className="font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#287C73]" />
                  Clinical Notes / Visit Reason
                </span>
                <p className="p-3.5 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-[#1D1D1F] leading-relaxed">
                  {drawerAppointment.notes || 'Routine scheduled consultation.'}
                </p>
              </div>
            </div>

            <div className="p-4 border-t border-[#E2E8ED] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDrawerAppointment(null)}
                className="h-10 px-4 rounded-xl text-sm font-medium text-[#626B73] hover:bg-[#F5F5F7] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const pid = drawerAppointment.patientId;
                  setDrawerAppointment(null);
                  onSelectPatient(pid, 'overview');
                }}
                className="h-10 px-4 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Open Patient Chart</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
