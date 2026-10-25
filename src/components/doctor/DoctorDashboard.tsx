import React, { useState } from 'react';
import {
  Stethoscope,
  Users,
  Activity,
  FileText,
  AlertTriangle,
  Clock,
  PlusCircle,
  CheckCircle2,
  AlertOctagon,
  Sparkles,
  Search,
  Filter,
  Pill,
  ShieldAlert,
  ChevronRight,
  ClipboardList,
  History,
  FileCheck2,
  X,
  Calendar,
  RefreshCw,
  Bot
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { Patient, CareTask, PrescriptionMedication } from '../../types';
import { MedicationThumbnail } from '../common/MedicationThumbnail';
import { getCareEventLabel, getShortEventLabel, getCareSettingDescriptor } from '../../utils/careFormatters';
import { SmartCareTimeline } from '../patient/SmartCareTimeline';

export const DoctorDashboard: React.FC = () => {
  const doctor = healthStore.getCurrentUser();
  const patients = healthStore.getPatients();
  const selectedPatient = healthStore.getSelectedPatient();
  const careTasks = healthStore.getCareTasks(selectedPatient.id);
  const medications = healthStore.getMedications();
  const reports = healthStore.getReports(selectedPatient.id);
  const recordChanges = healthStore.getRecordChanges(selectedPatient.id);

  // States
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'meds' | 'reports' | 'history' | 'ai_handoff'>('overview');
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [taskToReconcile, setTaskToReconcile] = useState<CareTask | null>(null);
  const [reconcileNotes, setReconcileNotes] = useState('');

  // AI SBAR State
  const [sbar, setSbar] = useState<{
    situation: string;
    background: string;
    assessment: string;
    recommendation: string;
  }>({
    situation: `${selectedPatient.name}, ${selectedPatient.age} yo ${selectedPatient.gender}, Post-Op Day 4 Lap Cholecystectomy.`,
    background: 'Admitted Oct 06 with symptomatic biliary colic. Intraoperative cholangiogram showed complete bile duct clearance. Gallbladder pathology benign chronic cholecystitis.',
    assessment: 'Normalizing liver enzymes (Total Bili 1.1 mg/dL, down from 2.8). Pain well-controlled on down-titrated Co-Codamol. Mild antibiotic nausea resolved with meals.',
    recommendation: '1. Complete oral Ciprofloxacin course through Oct 14.\n2. Recheck physical pain stock (refill pending).\n3. Outpatient Day 10 wound check on Oct 16 with Dr. Chen.'
  });
  const [isLoadingSbar, setIsLoadingSbar] = useState(false);
  const [sbarError, setSbarError] = useState<string | null>(null);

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
        throw new Error(data.error || 'Failed to generate SBAR handoff.');
      }
      if (data.sbar) {
        setSbar(data.sbar);
      }
    } catch (err: any) {
      console.error('Failed to generate SBAR:', err);
      setSbarError(err.message || 'Error generating clinical handoff.');
    } finally {
      setIsLoadingSbar(false);
    }
  };

  // Create Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskType, setTaskType] = useState<CareTask['taskType']>('wound_dressing');
  const [careSetting, setCareSetting] = useState<CareTask['careSetting']>(
    selectedPatient.admissionStatus === 'post_discharge' ? 'home_care_visit' : 'inpatient_ward'
  );
  const [taskInstructions, setTaskInstructions] = useState('');
  const [taskDueTime, setTaskDueTime] = useState('16:00');
  const [taskPriority, setTaskPriority] = useState<CareTask['priority']>('routine');
  const [assignedStaff, setAssignedStaff] = useState(
    selectedPatient.admissionStatus === 'post_discharge' ? 'Elena Rostova, RN (Home Care Visit)' : 'Elena Rostova, RN'
  );

  // Filter tasks
  const disputedTasks = careTasks.filter((t) => t.status === 'disputed');
  const pendingPatientTasks = careTasks.filter((t) => t.status === 'staff_recorded_pending_patient');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    healthStore.createCareTask({
      patientId: selectedPatient.id,
      taskType,
      careSetting,
      title: taskTitle,
      instructions: taskInstructions,
      dueTime: taskDueTime,
      dueDate: '2026-10-10',
      priority: taskPriority,
      assignedToStaffName: assignedStaff
    });

    setTaskTitle('');
    setTaskInstructions('');
    setShowCreateTaskModal(false);
  };

  const handleReconcileSubmit = () => {
    if (!taskToReconcile) return;
    healthStore.doctorReviewDisputedTask(taskToReconcile.id, reconcileNotes || 'Reconciled by attending surgeon Dr. Chen.');
    setTaskToReconcile(null);
    setReconcileNotes('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner: Doctor Identity & Roster */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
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
                {doctor.department} · License: {doctor.licenseNumber} · St. Jude Medical Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setCareSetting(selectedPatient.admissionStatus === 'post_discharge' ? 'home_care_visit' : 'inpatient_ward');
                setAssignedStaff(selectedPatient.admissionStatus === 'post_discharge' ? 'Elena Rostova, RN (Home Care Visit)' : 'Elena Rostova, RN');
                setShowCreateTaskModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Assign Care Task</span>
            </button>
          </div>
        </div>

        {/* Assigned Patients Switcher */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
            Assigned Inpatients & Outpatients ({patients.length})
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
                      ? 'bg-indigo-50/90 border-indigo-300 text-indigo-950 font-bold shadow-2xs'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{pat.name}</span>
                    <span className="text-[10px] font-mono opacity-70">({pat.mrn})</span>
                  </div>
                  <div className="text-[10px] opacity-80 mt-0.5">
                    {pat.admissionStatus === 'post_discharge' ? 'Post-Discharge Day 4' : pat.roomNumber}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Discrepancy Alert Bar (if any disputed tasks exist) */}
      {disputedTasks.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-300 shadow-2xs space-y-2 animate-in slide-in-from-top-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-xs text-rose-950 uppercase tracking-wide">
                  Clinical Discrepancy Flagged: {getShortEventLabel(disputedTasks[0])} Disputed
                </h4>
                <p className="text-xs text-rose-900 mt-0.5 leading-relaxed">
                  Patient {selectedPatient.name} reported that {getCareEventLabel(disputedTasks[0])}{' '}
                  <span className="font-bold">"{disputedTasks[0].title}"</span> was NOT performed as recorded by staff.
                </p>
                <p className="text-xs text-rose-800 italic mt-1 bg-white/80 p-2 rounded-lg border border-rose-200">
                  Patient stated: "{disputedTasks[0].patientDisputeReason}"
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setTaskToReconcile(disputedTasks[0]);
                setReconcileNotes(disputedTasks[0].doctorReviewNotes || '');
              }}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shrink-0 shadow-2xs"
            >
              Reconcile Record
            </button>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors shrink-0 ${
            activeTab === 'overview' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Live Patient Context Snapshot
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === 'tasks' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Care Tasks & Orders ({careTasks.length})</span>
          {disputedTasks.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('meds')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors shrink-0 ${
            activeTab === 'meds' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Medication Regimen ({medications.filter(m => m.status === 'active').length})
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors shrink-0 ${
            activeTab === 'reports' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Reports & Pathology ({reports.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors shrink-0 ${
            activeTab === 'history' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Record Change Audit ({recordChanges.length})
        </button>
        <button
          onClick={() => setActiveTab('ai_handoff')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors shrink-0 flex items-center gap-1 text-indigo-700 ${
            activeTab === 'ai_handoff' ? 'bg-indigo-600 text-white shadow-2xs font-bold' : 'hover:bg-slate-200/60'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Clinical Handoff (SBAR)</span>
        </button>
      </div>

      {/* Tab 1: Live Patient Context Snapshot */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Top Quick Clinical Context Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">What Matters Right Now?</span>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedPatient.name} · {selectedPatient.diagnosis}
                </h3>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                Recovery Trajectory: Favorable
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                <span className="font-bold text-slate-500 uppercase text-[10px]">Vital Status</span>
                <p className="font-semibold text-slate-900">BP: 124/78 · HR: 72 bpm · Afebrile (98.4°F)</p>
                <p className="text-slate-500 text-[11px]">Normotensive post-op Day 4</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                <span className="font-bold text-slate-500 uppercase text-[10px]">Allergy Safety Matrix</span>
                <p className="font-bold text-rose-700">{selectedPatient.allergies.join(', ')}</p>
                <p className="text-slate-500 text-[11px]">Strict avoidance of beta-lactam class</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                <span className="font-bold text-slate-500 uppercase text-[10px]">Attending Care Team</span>
                <p className="font-semibold text-slate-900">Dr. A. Chen (Surgeon) · Elena Rostova (RN)</p>
                <p className="text-slate-500 text-[11px]">Primary Encounter: St. Jude Ward 4B</p>
              </div>
            </div>
          </div>

          {/* Clinical Workup & Pending Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left: Pending Actions / Tasks */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-indigo-600" />
                  <span>Bedside Care Tasks Status</span>
                </h4>
                <button
                  onClick={() => setShowCreateTaskModal(true)}
                  className="text-xs text-indigo-600 font-semibold hover:underline"
                >
                  + Add Task
                </button>
              </div>

              <div className="space-y-2">
                {careTasks.map((t) => (
                  <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{t.title}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          t.status === 'disputed'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : t.status === 'confirmation_overdue'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300 font-extrabold'
                            : t.status === 'staff_recorded_pending_patient'
                            ? 'bg-amber-100 text-amber-800'
                            : t.status === 'patient_confirmed'
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {t.status === 'confirmation_overdue' ? 'Confirmation Overdue' : t.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{t.instructions}</p>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>Assigned to: {t.assignedToStaffName}</span>
                      <span>Due: {t.dueTime}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Active Medications Overview */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <Pill className="w-4 h-4 text-teal-600" />
                <span>Active Prescriptions & Compliance</span>
              </h4>

              <div className="space-y-2">
                {medications.filter(m => m.status === 'active').map((m) => (
                  <div key={m.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{m.name} {m.dosage}</span>
                      <span className="text-[10px] font-mono text-slate-500">Rx #{m.rxNumber}</span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{m.frequencyDescription}</p>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>Doses Taken: {m.recordedDosesTaken}</span>
                      <span className="text-teal-700 font-semibold">Remaining: {m.physicalStockOverride ?? (m.startingQuantity - m.recordedDosesTaken)} {m.unitLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Care Tasks Table */}
      {activeTab === 'tasks' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <span className="font-bold text-xs text-slate-800">
              Assigned Clinical Orders & Verification Status ({careTasks.length})
            </span>
            <button
              onClick={() => setShowCreateTaskModal(true)}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
            >
              + Create Order
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {careTasks.map((task) => {
              const shortLabel = getShortEventLabel(task);
              const settingDesc = getCareSettingDescriptor(task);

              return (
                <div key={task.id} className="p-4 sm:p-5 text-xs space-y-2 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                          settingDesc.isHome
                            ? 'bg-teal-100 text-teal-800 border border-teal-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {settingDesc.label}
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {shortLabel}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900">{task.title}</h4>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            task.status === 'disputed'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : task.status === 'confirmation_overdue'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300 font-extrabold'
                              : task.status === 'staff_recorded_pending_patient'
                              ? 'bg-amber-100 text-amber-800'
                              : task.status === 'patient_confirmed'
                              ? 'bg-teal-100 text-teal-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {task.status === 'confirmation_overdue' ? 'Confirmation Overdue' : task.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1">{task.instructions}</p>
                    </div>

                  {task.status === 'disputed' && (
                    <button
                      onClick={() => {
                        setTaskToReconcile(task);
                        setReconcileNotes(task.doctorReviewNotes || '');
                      }}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold shrink-0"
                    >
                      Reconcile Dispute
                    </button>
                  )}
                </div>

                {task.staffOutcomeNotes && (
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-700">
                    <strong>Nurse Outcome Notes: </strong> {task.staffOutcomeNotes} (by {task.completedByStaffName})
                  </div>
                )}

                {task.patientDisputeReason && (
                  <div className="p-2.5 bg-rose-50 rounded-lg border border-rose-200 text-[11px] text-rose-900">
                    <strong>Patient Contested: </strong> {task.patientDisputeReason}
                  </div>
                )}

                {task.doctorReviewNotes && (
                  <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-[11px] text-emerald-900">
                    <strong>Surgeon Reconciliation: </strong> {task.doctorReviewNotes}
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>Assigned To: {task.assignedToStaffName}</span>
                  <span>Due: {task.dueDate} at {task.dueTime}</span>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {/* Tab 6: AI Clinical Handoff (SBAR) */}
      {activeTab === 'ai_handoff' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900">
                    AI Medical Shift Handoff Summary (SBAR Protocol)
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Gemini 3.8 Flash
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Structured clinical transfer summary for surgical attending and resident cross-coverage
                </p>
              </div>
            </div>

            <button
              onClick={handleGenerateSbar}
              disabled={isLoadingSbar}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl shadow-2xs flex items-center gap-2 transition-colors self-start sm:self-auto shrink-0"
            >
              {isLoadingSbar ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing Chart...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Regenerate Live SBAR</span>
                </>
              )}
            </button>
          </div>

          {sbarError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center justify-between">
              <span>{sbarError}</span>
              <button
                onClick={handleGenerateSbar}
                className="underline font-bold text-rose-900 hover:opacity-80"
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Situation */}
            <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-1.5">
              <span className="font-bold text-indigo-900 uppercase text-[10px] tracking-wider">
                S · Situation
              </span>
              <p className="font-semibold text-slate-900 leading-relaxed">{sbar.situation}</p>
            </div>

            {/* Background */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                B · Background
              </span>
              <p className="text-slate-700 leading-relaxed">{sbar.background}</p>
            </div>

            {/* Assessment */}
            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-1.5">
              <span className="font-bold text-emerald-900 uppercase text-[10px] tracking-wider">
                A · Assessment
              </span>
              <p className="text-slate-800 leading-relaxed">{sbar.assessment}</p>
            </div>

            {/* Recommendation */}
            <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-1.5">
              <span className="font-bold text-amber-900 uppercase text-[10px] tracking-wider">
                R · Recommendation & Next Steps
              </span>
              <p className="text-slate-800 leading-relaxed whitespace-pre-line">{sbar.recommendation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Smart Care Timeline & Record Change Audit */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <SmartCareTimeline patientId={selectedPatient.id} userRole="doctor" />

          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-xs text-slate-800">
              Medical Record Change History (Clinical Audit Trail)
            </div>
            <div className="divide-y divide-slate-100">
              {recordChanges.map((chg) => (
                <div key={chg.id} className="p-4 sm:p-5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{chg.fieldName}</span>
                    <span className="font-mono text-slate-400 text-[11px]">{new Date(chg.timestamp).toLocaleDateString()}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Previous Value:</span>
                      <span className="font-mono text-rose-700">{chg.previousValue}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">New Value:</span>
                      <span className="font-mono text-emerald-700 font-bold">{chg.newValue}</span>
                    </div>
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    <strong>Clinical Justification: </strong> {chg.clinicalReason} (Changed by {chg.changedByName})
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Medications */}
      {activeTab === 'meds' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Current Prescribed Regimen</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {medications.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <MedicationThumbnail medication={m} size="sm" />
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">{m.name} ({m.dosage})</span>
                      <span className="text-[11px] text-slate-500">{m.genericName}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-100 text-teal-800 shrink-0">
                    {m.status}
                  </span>
                </div>
                <p className="text-slate-600">Sig: {m.instructions}</p>
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 flex items-center justify-between">
                  <span>Frequency: {m.frequencyDescription}</span>
                  <span>Rx #{m.rxNumber}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Reports */}
      {activeTab === 'reports' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Diagnostic Reports & Findings</h3>
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{r.title}</span>
                  <span className="text-slate-400 font-mono text-[11px]">{new Date(r.date).toLocaleDateString()}</span>
                </div>
                <p className="text-slate-700">{r.findings}</p>
                <p className="text-teal-900 font-semibold bg-teal-50 p-2 rounded-lg border border-teal-200">
                  Impression: {r.impression}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Create Care Task */}
      {showCreateTaskModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Assign New Clinical Care Task</h3>
              <button onClick={() => setShowCreateTaskModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-800">Task Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wound Dressing Inspection or Lab Draw"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-800">Task Type:</label>
                  <select
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as any)}
                    className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="wound_dressing">Wound Dressing</option>
                    <option value="medication">Medication Administration</option>
                    <option value="lab_test">Diagnostic Lab Test</option>
                    <option value="vital_signs">Vital Signs Check</option>
                    <option value="physiotherapy">Physiotherapy / Ambulation</option>
                    <option value="discharge_eval">Discharge Evaluation</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-800">Care Setting:</label>
                  <select
                    value={careSetting}
                    onChange={(e) => {
                      const setting = e.target.value as any;
                      setCareSetting(setting);
                      if (setting === 'home_care_visit') {
                        setAssignedStaff('Elena Rostova, RN (Home Care Visit)');
                      } else {
                        setAssignedStaff('Elena Rostova, RN');
                      }
                    }}
                    className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="home_care_visit">Home Care Visit (Post-Discharge)</option>
                    <option value="inpatient_ward">Inpatient Ward (Bedside)</option>
                    <option value="outpatient_clinic">Outpatient Clinic</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-800">Assigned Nurse / Staff:</label>
                  <input
                    type="text"
                    value={assignedStaff}
                    onChange={(e) => setAssignedStaff(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-800">Due Time:</label>
                  <input
                    type="time"
                    value={taskDueTime}
                    onChange={(e) => setTaskDueTime(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-800">Doctor Instructions:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Specific procedural steps, precautions, and expectations..."
                  value={taskInstructions}
                  onChange={(e) => setTaskInstructions(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-200 text-indigo-900 text-[11px]">
                Requires patient confirmation within 3–4 hours of nurse execution.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateTaskModal(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-xs"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Reconcile Disputed Task */}
      {taskToReconcile && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 animate-in fade-in">
            <h3 className="font-bold text-slate-900 text-sm">
              Clinical Dispute Reconciliation · {taskToReconcile.title}
            </h3>
            <p className="text-xs text-slate-600">
              Patient reported this task was not performed. Enter surgeon clinical review notes to reconcile the record.
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-800">Doctor Reconciliation Notes:</label>
              <textarea
                rows={4}
                value={reconcileNotes}
                onChange={(e) => setReconcileNotes(e.target.value)}
                placeholder="e.g. Investigated via pharmacy log: confirmed dose was cancelled and oral alternative substituted."
                className="w-full text-xs text-slate-800 p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTaskToReconcile(null)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReconcileSubmit}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
              >
                Save Reconciliation & Clear Alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
