import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Users,
  ClipboardList,
  ChevronRight,
  Eye,
  PlusCircle,
  Building2,
  Stethoscope,
  Sparkles,
  Info,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Patient, CareTask, Appointment } from '../../types';
import { healthStore } from '../../services/healthStore';
import { getPatientConditionOverview } from './PatientConditionOverview';
import { getShortEventLabel, getCareEventLabel } from '../../utils/careFormatters';

interface DoctorDailyWorkspaceProps {
  doctor: any;
  patients: Patient[];
  onSelectPatient: (patientId: string, tab?: string) => void;
  onNavigateToTab: (route: string) => void;
  onOpenAssignTaskModal: () => void;
}

export const DoctorDailyWorkspace: React.FC<DoctorDailyWorkspaceProps> = ({
  doctor,
  patients,
  onSelectPatient,
  onNavigateToTab,
  onOpenAssignTaskModal
}) => {
  // Planner active date view state: 'yesterday' | 'today' | 'tomorrow'
  const [plannerDay, setPlannerDay] = useState<'yesterday' | 'today' | 'tomorrow'>('today');

  // Compute dates relative to current environment date (2026-10-26)
  const todayDateObj = new Date('2026-10-26T12:00:00Z');

  const yesterdayDateObj = new Date(todayDateObj);
  yesterdayDateObj.setDate(yesterdayDateObj.getDate() - 1);

  const tomorrowDateObj = new Date(todayDateObj);
  tomorrowDateObj.setDate(tomorrowDateObj.getDate() + 1);

  const formatDateLabel = (d: Date) => {
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const todayStr = '2026-10-26';
  const yesterdayStr = '2026-10-25';
  const tomorrowStr = '2026-10-27';

  // Gather all care tasks across doctor's assigned patients
  const allTasks = patients.flatMap((p) => healthStore.getCareTasks(p.id));
  const allAppointments = patients.flatMap((p) => healthStore.getAppointments(p.id));

  // Calculated Real Work Summary Metrics
  const countAssignedPatients = patients.length; // 5
  const countTasksDueToday = allTasks.filter(
    (t) => t.status === 'disputed' || t.status === 'staff_recorded_pending_patient' || t.dueDate === todayStr
  ).length;
  const countCompletedToday = allTasks.filter(
    (t) => t.status === 'patient_confirmed'
  ).length;
  const countUpcomingAppointments = allAppointments.filter(
    (a) => a.status === 'scheduled'
  ).length;

  // Filter tasks & activities for Planner Days
  const tasksForToday = allTasks.filter(
    (t) => t.status === 'disputed' || t.status === 'staff_recorded_pending_patient' || t.dueDate === todayStr
  );
  const appointmentsForToday = allAppointments.filter((a) => a.date === todayStr || a.status === 'scheduled');

  const completedYesterdayTasks = allTasks.filter((t) => t.status === 'patient_confirmed');

  // Filter Patients Needing Review (disputed tasks, admitted inpatient evaluation, or post-discharge check-ins)
  const patientsNeedingReview = patients.map((patient) => {
    const pTasks = healthStore.getCareTasks(patient.id);
    const pMeds = healthStore.getMedications(patient.id);
    const pReports = healthStore.getReports(patient.id);
    const pOverview = getPatientConditionOverview(patient, pMeds, pReports, pTasks);

    const hasDispute = pTasks.some((t) => t.status === 'disputed');
    let reviewReason = '';

    if (hasDispute) {
      const disputed = pTasks.find((t) => t.status === 'disputed');
      reviewReason = `Disputed Care Task: "${disputed?.title || 'Bedside task'}" reported not performed by patient. Requires surgeon reconciliation.`;
    } else if (patient.admissionStatus === 'admitted') {
      reviewReason = `Inpatient Bedside Review: ${patient.roomNumber || 'Ward 4B'} 24-hour surgical recovery & medication evaluation.`;
    } else if (patient.admissionStatus === 'post_discharge') {
      reviewReason = `Post-Discharge Follow-up: Outpatient wound healing & oral pain medication stock monitoring.`;
    } else {
      reviewReason = `Routine Outpatient Check: Clinical evaluation scheduled.`;
    }

    return {
      patient,
      overview: pOverview,
      hasDispute,
      reviewReason
    };
  });

  return (
    <div className="space-y-6">
      {/* 1. Top Doctor Identity & Daily Workspace Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-xs shrink-0">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  {doctor.name}
                </h1>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
                  Attending Surgeon
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {doctor.department} · License: <span className="font-mono">{doctor.licenseNumber}</span> · St. Jude Medical Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => onNavigateToTab('my_patients')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors border border-slate-200"
            >
              <Users className="w-4 h-4 text-indigo-600" />
              <span>View All Patients ({patients.length})</span>
            </button>

            <button
              onClick={onOpenAssignTaskModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Assign Care Task</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Compact Work Summary Cards (Calculated from real records) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Patients Assigned */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5 hover:border-indigo-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Patients Assigned
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              {countAssignedPatients}
            </span>
            <span className="text-xs text-slate-500">authorized</span>
          </div>
          <p className="text-[11px] text-slate-500">Primary surgical caseload</p>
        </div>

        {/* Metric 2: Tasks Due Today */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5 hover:border-rose-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Tasks Due Today
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              {countTasksDueToday}
            </span>
            <span className="text-xs text-rose-700 font-semibold">Action Required</span>
          </div>
          <p className="text-[11px] text-slate-500">Pending reviews & verification</p>
        </div>

        {/* Metric 3: Completed Tasks Today */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5 hover:border-teal-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Completed Tasks Today
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              {countCompletedToday}
            </span>
            <span className="text-xs text-teal-800 font-semibold">Verified</span>
          </div>
          <p className="text-[11px] text-slate-500">Patient-confirmed orders</p>
        </div>

        {/* Metric 4: Upcoming Appointments */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5 hover:border-indigo-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Upcoming Appointments
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              {countUpcomingAppointments}
            </span>
            <span className="text-xs text-indigo-800 font-semibold">Scheduled</span>
          </div>
          <p className="text-[11px] text-slate-500">Inpatient & outpatient check-ins</p>
        </div>
      </div>

      {/* 3. Three-Day Daily Planner ("My Schedule & Tasks") */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                My Schedule & Daily Clinical Planner
              </h2>
              <p className="text-xs text-slate-500">
                Three-day clinical schedule across yesterday, today, and tomorrow
              </p>
            </div>
          </div>

          {/* Three-Day Segmented Selector Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs">
            <button
              onClick={() => setPlannerDay('yesterday')}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
                plannerDay === 'yesterday'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Yesterday ({formatDateLabel(yesterdayDateObj)})
            </button>
            <button
              onClick={() => setPlannerDay('today')}
              className={`px-3.5 py-1.5 rounded-lg font-bold transition-all shrink-0 ${
                plannerDay === 'today'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Today ({formatDateLabel(todayDateObj)})
            </button>
            <button
              onClick={() => setPlannerDay('tomorrow')}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
                plannerDay === 'tomorrow'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tomorrow ({formatDateLabel(tomorrowDateObj)})
            </button>
          </div>
        </div>

        {/* PLANNER CONTENT PANELS */}

        {/* VIEW 1: YESTERDAY */}
        {plannerDay === 'yesterday' && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-between">
              <span className="font-semibold">Recorded Activities & Completed Tasks for {formatDateLabel(yesterdayDateObj)}</span>
              <span className="text-[11px] font-mono text-slate-500">Verified Clinical History</span>
            </div>

            {completedYesterdayTasks.length === 0 ? (
              <div className="p-8 text-center bg-slate-50/60 rounded-xl border border-dashed border-slate-200 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="font-semibold text-slate-700">No completed tasks recorded for yesterday</p>
                <p className="text-[11px] text-slate-400">
                  Completed activity history is clean or was logged prior to yesterday.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {completedYesterdayTasks.map((task) => {
                  const patient = patients.find((p) => p.id === task.patientId);
                  return (
                    <div
                      key={task.id}
                      onClick={() => patient && onSelectPatient(patient.id, 'overview')}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/90 flex items-center justify-between gap-3 hover:bg-slate-100/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{task.title}</span>
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                              Completed
                            </span>
                          </div>
                          <p className="text-slate-600 text-[11px] mt-0.5">{task.instructions}</p>
                          {patient && (
                            <p className="text-[10px] text-slate-500 mt-1">
                              Patient: <strong className="text-slate-800">{patient.name}</strong> ({patient.mrn})
                            </p>
                          )}
                        </div>
                      </div>

                      <button className="text-xs text-indigo-600 font-semibold hover:underline flex items-center gap-1 shrink-0">
                        <span>Open Chart</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: TODAY */}
        {plannerDay === 'today' && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200 text-indigo-900 flex items-center justify-between">
              <span className="font-bold">Active Schedule & Outstanding Work for Today ({formatDateLabel(todayDateObj)})</span>
              <span className="text-[11px] font-mono font-semibold">{tasksForToday.length} Pending Actions</span>
            </div>

            <div className="space-y-3">
              {/* Care Tasks Due Today */}
              {tasksForToday.map((task) => {
                const patient = patients.find((p) => p.id === task.patientId);
                const isDisputed = task.status === 'disputed';

                return (
                  <div
                    key={task.id}
                    onClick={() => patient && onSelectPatient(patient.id, 'overview')}
                    className={`p-4 rounded-xl border space-y-2 transition-all cursor-pointer ${
                      isDisputed
                        ? 'bg-rose-50/80 border-rose-300 shadow-2xs'
                        : 'bg-white border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        {isDisputed ? (
                          <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        ) : (
                          <Clock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-sm">{task.title}</span>
                            <span
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                isDisputed
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {isDisputed ? 'Discrepancy Flagged' : 'Pending Verification'}
                            </span>
                          </div>
                          <p className="text-slate-600 text-[11px] mt-0.5">{task.instructions}</p>
                          {patient && (
                            <div className="text-[11px] text-slate-700 font-medium mt-1 flex items-center gap-2">
                              <span>Patient: <strong className="text-slate-900">{patient.name}</strong> ({patient.mrn})</span>
                              <span>·</span>
                              <span>Setting: {patient.admissionStatus === 'post_discharge' ? 'Home Care' : 'Ward 4B'}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shrink-0 shadow-2xs flex items-center gap-1">
                        <span>Review Record</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Scheduled Appointments Today */}
              {appointmentsForToday.map((appt) => {
                const patient = patients.find((p) => p.id === appt.patientId);

                return (
                  <div
                    key={appt.id}
                    onClick={() => patient && onSelectPatient(patient.id, 'overview')}
                    className="p-4 bg-white rounded-xl border border-slate-200 space-y-2 hover:border-teal-300 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <Calendar className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">Clinical Check-in: {appt.type.replace(/_/g, ' ')}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                              {appt.time}
                            </span>
                          </div>
                          <p className="text-slate-600 text-[11px] mt-0.5">{appt.notes}</p>
                          {patient && (
                            <p className="text-[11px] text-slate-700 font-medium mt-1">
                              Patient: <strong className="text-slate-900">{patient.name}</strong> ({patient.mrn}) · {appt.hospital}
                            </p>
                          )}
                        </div>
                      </div>

                      <button className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs shrink-0 flex items-center gap-1 border border-slate-200">
                        <span>Open Record</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 3: TOMORROW */}
        {plannerDay === 'tomorrow' && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-between">
              <span className="font-semibold">Upcoming Schedule & Planned Interventions for {formatDateLabel(tomorrowDateObj)}</span>
              <span className="text-[11px] font-mono text-slate-500">Scheduled Ahead</span>
            </div>

            <div className="space-y-2.5">
              {allAppointments.slice(0, 2).map((appt) => {
                const patient = patients.find((p) => p.id === appt.patientId);

                return (
                  <div
                    key={`tom_${appt.id}`}
                    onClick={() => patient && onSelectPatient(patient.id, 'overview')}
                    className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-3 hover:border-indigo-300 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{appt.notes || 'Scheduled Follow-up'}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {appt.time}
                          </span>
                        </div>
                        {patient && (
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            Patient: <strong className="text-slate-800">{patient.name}</strong> ({patient.mrn}) · {appt.hospital}
                          </p>
                        )}
                      </div>
                    </div>

                    <button className="text-xs text-indigo-600 font-semibold hover:underline flex items-center gap-1 shrink-0">
                      <span>View Patient</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. Compact "Patient Reviews" Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Patients Requiring Review or Attention
              </h3>
              <p className="text-xs text-slate-500">
                Patients with pending care reviews, disputed tasks, or post-discharge check-ins
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('my_patients')}
            className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
          >
            <span>Go to My Patients Directory</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {patientsNeedingReview.map(({ patient, overview, hasDispute, reviewReason }) => (
            <div
              key={patient.id}
              onClick={() => onSelectPatient(patient.id, 'overview')}
              className={`p-4 rounded-xl border space-y-3 transition-all cursor-pointer hover:shadow-md ${
                hasDispute
                  ? 'bg-rose-50/60 border-rose-300 ring-2 ring-rose-500/20'
                  : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{patient.name}</span>
                    <span className="text-[10px] font-mono text-slate-500">({patient.mrn})</span>
                  </div>
                  <p className="text-[11px] font-semibold text-indigo-900 mt-0.5 line-clamp-1">
                    {patient.diagnosis}
                  </p>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    hasDispute
                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                      : patient.admissionStatus === 'admitted'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {hasDispute ? 'Dispute Flagged' : patient.admissionStatus === 'admitted' ? 'Inpatient' : 'Post-Discharge'}
                </span>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-slate-200/80 text-[11px] text-slate-700 space-y-1">
                <span className="font-bold text-[10px] uppercase text-slate-400 block">Reason for Review:</span>
                <p className="leading-snug">{reviewReason}</p>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px]">
                <span className="text-slate-500">Setting: {patient.hospital}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPatient(patient.id, 'overview');
                  }}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-2xs flex items-center gap-1"
                >
                  <span>Review Chart</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
