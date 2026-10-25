import React, { useState } from 'react';
import {
  Activity,
  Pill,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ClipboardList,
  User,
  Building2,
  Check,
  X,
  AlertOctagon,
  Calendar,
  Sparkles
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { CareTask, Patient } from '../../types';
import { getCareEventLabel, getShortEventLabel, getCareSettingDescriptor } from '../../utils/careFormatters';
import { SmartCareTimeline } from '../patient/SmartCareTimeline';

export const NurseDashboard: React.FC = () => {
  const nurse = healthStore.getCurrentUser();
  const patients = healthStore.getPatients();
  const selectedPatient = healthStore.getSelectedPatient();
  const careTasks = healthStore.getCareTasks();
  const simulatedTime = healthStore.getSimulatedTime();

  // Task recording modal state
  const [taskToRecord, setTaskToRecord] = useState<CareTask | null>(null);
  const [outcomeNotes, setOutcomeNotes] = useState('');
  const [activeTab, setActiveTab] = useState<'tasks' | 'mar' | 'confirmations' | 'timeline'>('tasks');

  // Filter tasks for Nurse Elena
  const pendingTasks = careTasks.filter(
    (t) => t.status === 'assigned' || t.status === 'in_progress'
  );
  const awaitingPatientTasks = careTasks.filter(
    (t) => t.status === 'staff_recorded_pending_patient'
  );
  const overdueTasks = careTasks.filter(
    (t) => t.status === 'confirmation_overdue'
  );
  const completedOrConfirmedTasks = careTasks.filter(
    (t) => t.status === 'patient_confirmed' || t.status === 'reviewed_by_doctor'
  );
  const disputedTasks = careTasks.filter((t) => t.status === 'disputed');

  const handleRecordTaskCompletion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskToRecord) return;

    healthStore.recordStaffCareTaskCompletion(
      taskToRecord.id,
      outcomeNotes || 'Task performed successfully per clinical protocol.'
    );

    setTaskToRecord(null);
    setOutcomeNotes('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Nurse Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  {nurse.name}
                </h1>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Lead Inpatient Nurse (RN)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {nurse.department} · License: {nurse.licenseNumber} · Current Shift Clock: {simulatedTime}
              </p>
            </div>
          </div>
        </div>

        {/* Ward Bed Census Quick Selector */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
            Ward 4B Bed Roster
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {patients.map((pat) => {
              const isSelected = pat.id === selectedPatient.id;
              return (
                <button
                  key={pat.id}
                  onClick={() => healthStore.setSelectedPatientId(pat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border text-left shrink-0 transition-all ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold shadow-2xs'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">{pat.roomNumber}</span>
                    <span>· {pat.name}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[200px]">
                    Allergies: {pat.allergies.join(', ') || 'NKDA'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'tasks' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Care Tasks To Execute ({pendingTasks.length})
        </button>
        <button
          onClick={() => setActiveTab('confirmations')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
            activeTab === 'confirmations' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Awaiting Patient Confirmation ({awaitingPatientTasks.length})</span>
          {awaitingPatientTasks.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('mar')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'mar' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          MAR Administration History
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'timeline' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Smart Care Timeline
        </button>
      </div>

      {/* Tab 1: Tasks to Execute */}
      {activeTab === 'tasks' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <span className="font-bold text-xs text-slate-800">
              Active Bedside Orders Due for Execution
            </span>
            <span className="text-xs text-slate-500">
              Assigned by Dr. Alistair Chen
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingTasks.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                All assigned tasks for current round have been recorded!
              </div>
            ) : (
              pendingTasks.map((task) => {
                const shortLabel = getShortEventLabel(task);
                const settingDesc = getCareSettingDescriptor(task);

                return (
                  <div key={task.id} className="p-4 sm:p-5 text-xs space-y-2 hover:bg-slate-50/50">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                            settingDesc.isHome
                              ? 'bg-teal-100 text-teal-800 border border-teal-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}>
                            {settingDesc.label}
                          </span>
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {shortLabel}
                          </span>
                          <h4 className="font-bold text-sm text-slate-900">{task.title}</h4>
                          <span className="font-semibold text-slate-500">for {task.patientName} ({task.roomNumber})</span>
                        </div>
                        <p className="text-slate-600 mt-1 leading-relaxed">{task.instructions}</p>
                      </div>

                      <button
                        onClick={() => setTaskToRecord(task)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-xs shadow-xs shrink-0 flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>Record Outcome</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>Due: {task.dueDate} at {task.dueTime}</span>
                      <span>Assigned by: {task.assignedByDoctorName}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Awaiting Patient Confirmation Tracker */}
      {activeTab === 'confirmations' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs">
            <strong>Care Task Safety Workflow: </strong>
            When staff records completion, the item enters "Staff Recorded — Awaiting Patient Confirmation". The patient has a 3–4 hour window to verify or dispute.
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Tasks Within 4-Hour Confirmation Window ({awaitingPatientTasks.length})</span>
            </div>
            <div className="divide-y divide-slate-100">
              {awaitingPatientTasks.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No tasks currently waiting for patient confirmation.
                </div>
              ) : (
                awaitingPatientTasks.map((task) => {
                  const shortLabel = getShortEventLabel(task);
                  const settingDesc = getCareSettingDescriptor(task);

                  return (
                    <div key={task.id} className="p-4 sm:p-5 text-xs space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                              settingDesc.isHome
                                ? 'bg-teal-100 text-teal-800 border border-teal-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {settingDesc.label}
                            </span>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                              Awaiting Patient · {shortLabel}
                            </span>
                            <h4 className="font-bold text-sm text-slate-900">{task.title}</h4>
                            <span className="text-slate-500">({task.patientName})</span>
                          </div>
                          <p className="text-slate-600 mt-1">
                            <strong>Staff Notes: </strong> {task.staffOutcomeNotes}
                          </p>
                        </div>

                        <div className="text-right text-[11px] text-amber-800 font-semibold shrink-0 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200">
                          <Clock className="w-3.5 h-3.5 inline mr-1" />
                          <span>Deadline: ~4 hours from recording</span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-400 pt-1">
                        Recorded by: {task.completedByStaffName} at {new Date(task.completedAt || '').toLocaleTimeString()}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Overdue Tasks Section if any */}
          {overdueTasks.length > 0 && (
            <div className="bg-white rounded-2xl border border-amber-300 shadow-2xs overflow-hidden">
              <div className="p-3 bg-amber-50 border-b border-amber-200 flex items-center justify-between text-xs font-bold text-amber-950">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Confirmation Overdue Items ({overdueTasks.length})</span>
                </div>
                <span className="text-[10px] text-amber-800 font-normal">Window expired without patient confirmation</span>
              </div>
              <div className="divide-y divide-amber-100">
                {overdueTasks.map((task) => (
                  <div key={task.id} className="p-4 text-xs space-y-2 bg-amber-50/30">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-200 text-amber-950">
                          Confirmation Overdue
                        </span>
                        <h4 className="font-bold text-sm text-slate-900">{task.title}</h4>
                        <span className="text-slate-500">({task.patientName})</span>
                      </div>
                    </div>
                    <p className="text-slate-600">
                      <strong>Staff Recorded: </strong> {task.staffOutcomeNotes}
                    </p>
                    <p className="text-[11px] text-amber-900 italic">
                      Policy note: This item was NOT automatically treated as patient-confirmed. Follow-up bedside check or attending review required.
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: MAR Administration Log */}
      {activeTab === 'mar' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-xs text-slate-800">
            Medication Administration Record (MAR)
          </div>
          <div className="divide-y divide-slate-100">
            {healthStore.getMARItems().map((mar) => (
              <div key={mar.id} className="p-4 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{mar.medicationName}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {mar.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-slate-600">{mar.dosage} · Route: {mar.route}</p>
                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span>Administered by: {mar.administeredByStaffName}</span>
                  <span>Scheduled: {mar.scheduledTime} · Actual: {mar.administeredTime ? new Date(mar.administeredTime).toLocaleTimeString() : 'N/A'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Smart Care Timeline */}
      {activeTab === 'timeline' && (
        <SmartCareTimeline patientId={selectedPatient.id} userRole="nurse" />
      )}

      {/* Modal: Record Task Completion */}
      {taskToRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Record Bedside Task Outcome</h3>
                <p className="text-xs text-slate-500">{taskToRecord.title} for {taskToRecord.patientName}</p>
              </div>
              <button onClick={() => setTaskToRecord(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordTaskCompletion} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-800">Actual Clinical Outcome Notes:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="e.g. Trocar wounds inspected; Dermabond intact without erythema; clean dressing reapplied..."
                  value={outcomeNotes}
                  onChange={(e) => setOutcomeNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950 text-[11px]">
                Upon saving, this task status becomes <strong>"Staff Recorded — Awaiting Patient Confirmation"</strong> and opens the 4-hour patient verification window.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTaskToRecord(null)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-xs"
                >
                  Confirm & Submit To Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
