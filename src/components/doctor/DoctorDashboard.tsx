import React, { useState, useEffect } from 'react';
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
  Eye,
  ArrowLeft,
  Building2
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { Patient, CareTask, PrescriptionMedication, MedicalReport } from '../../types';
import { MedicationThumbnail } from '../common/MedicationThumbnail';
import { getCareEventLabel, getShortEventLabel, getCareSettingDescriptor } from '../../utils/careFormatters';
import { SmartCareTimeline } from '../patient/SmartCareTimeline';
import { PatientConditionOverview } from './PatientConditionOverview';
import { CareTeamRosterTab } from './CareTeamRosterTab';
import { DoctorPatientList } from './DoctorPatientList';
import { DoctorSidebar, DoctorNavRoute } from './DoctorSidebar';
import { DoctorDailyWorkspace } from './DoctorDailyWorkspace';
import { DoctorAppointmentsView } from './DoctorAppointmentsView';
import { DoctorFollowupsInbox } from './DoctorFollowupsInbox';
import { AnimatePresence } from 'motion/react';
import { PageTransitionWrapper } from '../common/MotionPrimitives';


export const DoctorDashboard: React.FC = () => {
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
  const globalSelectedPatient = healthStore.getSelectedPatient();
  const selectedPatient = patients.some((p) => p.id === globalSelectedPatient.id)
    ? globalSelectedPatient
    : (patients[0] || globalSelectedPatient);

  const careTasks = healthStore.getCareTasks(selectedPatient.id);
  const medications = healthStore.getMedications(selectedPatient.id);
  const reports = healthStore.getReports(selectedPatient.id);
  const recordChanges = healthStore.getRecordChanges(selectedPatient.id);

  // Sidebar Route State
  const [currentRoute, setCurrentRoute] = useState<DoctorNavRoute>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isPatientDetailMode, setIsPatientDetailMode] = useState(false);

  // Modals
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [taskToReconcile, setTaskToReconcile] = useState<CareTask | null>(null);
  const [reconcileNotes, setReconcileNotes] = useState('');
  const [selectedReportToView, setSelectedReportToView] = useState<MedicalReport | null>(null);

  // AI SBAR State
  const [sbar, setSbar] = useState<{
    situation: string;
    background: string;
    assessment: string;
    recommendation: string;
  }>({
    situation: `${selectedPatient.name}, ${selectedPatient.age} yo ${selectedPatient.gender}, ${selectedPatient.diagnosis || 'Clinical evaluation in progress'}.`,
    background: `Admitted ${new Date(selectedPatient.admissionDate).toLocaleDateString()} to ${selectedPatient.hospital}. Room: ${selectedPatient.roomNumber || 'Outpatient'}. Primary Attending: ${selectedPatient.primaryDoctorName}.`,
    assessment: `Current Care Status: ${selectedPatient.admissionStatus.replace(/_/g, ' ')}. Documented allergies: ${selectedPatient.allergies.join(', ')}. Active prescriptions: ${medications.length}. Diagnostic reports on file: ${reports.length}.`,
    recommendation: `1. Review active medications (${medications.map(m => m.name).join(', ') || 'None active'}).\n2. Assess bedside care orders and diagnostic findings.\n3. Continue scheduled clinical pathway.`
  });

  // Dynamic SBAR update when selected patient changes
  useEffect(() => {
    setSbar({
      situation: `${selectedPatient.name}, ${selectedPatient.age} yo ${selectedPatient.gender}, ${selectedPatient.diagnosis || 'Clinical evaluation in progress'}.`,
      background: `Admitted ${new Date(selectedPatient.admissionDate).toLocaleDateString()} to ${selectedPatient.hospital}. Room: ${selectedPatient.roomNumber || 'Outpatient'}. Primary Attending: ${selectedPatient.primaryDoctorName}.`,
      assessment: `Current Care Status: ${selectedPatient.admissionStatus.replace(/_/g, ' ')}. Documented allergies: ${selectedPatient.allergies.join(', ')}. Active prescriptions: ${medications.length}. Diagnostic reports on file: ${reports.length}.`,
      recommendation: `1. Review active medications (${medications.map(m => m.name).join(', ') || 'None active'}).\n2. Assess bedside care orders and diagnostic findings.\n3. Continue scheduled clinical pathway.`
    });
  }, [selectedPatient.id]);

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

  // Filter tasks across all assigned patients for counts
  const allCareTasks = patients.flatMap((p) => healthStore.getCareTasks(p.id));
  const pendingReviewsCount = allCareTasks.filter(
    (t) => t.status === 'disputed' || t.status === 'staff_recorded_pending_patient'
  ).length;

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

  const handleOpenPatientChart = (patientId: string, subTab?: string) => {
    healthStore.setSelectedPatientId(patientId);
    setIsPatientDetailMode(true);
    if (subTab) {
      if (['meds', 'reports', 'history', 'ai_handoff'].includes(subTab)) {
        setCurrentRoute(subTab as DoctorNavRoute);
      }
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)] bg-[#F5F5F7]">
      {/* 1. Persistent Doctor Navigation Sidebar */}
      <DoctorSidebar
        currentRoute={currentRoute}
        onNavigate={(route) => {
          setCurrentRoute(route);
          setIsPatientDetailMode(false);
        }}
        doctorName={doctor.name}
        doctorDepartment={doctor.department || 'General Surgery'}
        assignedPatientsCount={patients.length}
        pendingReviewsCount={pendingReviewsCount}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* 2. Main Doctor Viewport Area */}
      <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <PageTransitionWrapper
            key={isPatientDetailMode ? `detail_${selectedPatient.id}_${currentRoute}` : currentRoute}
            routeKey={isPatientDetailMode ? `detail_${selectedPatient.id}_${currentRoute}` : currentRoute}
          >
        {/* If Patient Chart Detail Mode is explicitly open */}
        {isPatientDetailMode ? (
          <div className="space-y-5">
            {/* Header Navigation Back Button */}
            <div className="flex items-center justify-between bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 shadow-xs">
              <button
                onClick={() => setIsPatientDetailMode(false)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl transition-colors border border-slate-200"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>← Back to Doctor Workspace</span>
              </button>

              <div className="text-xs text-slate-500 font-medium">
                Viewing Chart for <strong className="text-slate-900">{selectedPatient.name}</strong> ({selectedPatient.mrn})
              </div>
            </div>

            {/* Compact Patient Condition Overview Header */}
            <PatientConditionOverview
              patient={selectedPatient}
              medications={medications}
              reports={reports}
              careTasks={careTasks}
              onNavigateToTab={(tab) => {
                if (tab === 'meds') setCurrentRoute('meds');
                if (tab === 'reports') setCurrentRoute('reports');
              }}
            />

            {/* Render Selected Patient Specific Content */}
            {currentRoute === 'meds' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <h3 className="font-bold text-sm text-slate-900">Current Prescribed Regimen for {selectedPatient.name}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {medications.map((m) => (
                    <div key={m.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <MedicationThumbnail medication={m} size="sm" />
                          <div>
                            <span className="font-bold text-slate-900 text-sm block">{m.name}</span>
                            <span className="text-[11px] text-slate-500">{m.genericName}</span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-100 text-teal-800">
                          {m.status}
                        </span>
                      </div>
                      <p className="text-slate-600 bg-white/60 p-2 rounded-lg border border-slate-200/60 text-[11px]">
                        <strong>Sig:</strong> {m.instructions}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentRoute !== 'meds' && (
              <div className="space-y-6">
                <SmartCareTimeline patientId={selectedPatient.id} userRole="doctor" />
              </div>
            )}
          </div>
        ) : (
          /* Normal Router Destinations */
          <>
            {currentRoute === 'dashboard' && (
              <DoctorDailyWorkspace
                doctor={doctor}
                patients={patients}
                onSelectPatient={(pid, tab) => handleOpenPatientChart(pid, tab)}
                onNavigateToTab={(route) => setCurrentRoute(route as DoctorNavRoute)}
                onOpenAssignTaskModal={() => setShowCreateTaskModal(true)}
              />
            )}

            {currentRoute === 'my_patients' && (
              <DoctorPatientList
                patients={patients}
                selectedPatientId={selectedPatient.id}
                onSelectPatient={(pid, tab) => handleOpenPatientChart(pid, tab)}
                onOpenAssignTaskModal={(pat) => {
                  healthStore.setSelectedPatientId(pat.id);
                  setShowCreateTaskModal(true);
                }}
              />
            )}

            {currentRoute === 'appointments' && (
              <DoctorAppointmentsView
                patients={patients}
                onSelectPatient={(pid, tab) => handleOpenPatientChart(pid, tab)}
              />
            )}

            {currentRoute === 'followups' && (
              <DoctorFollowupsInbox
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

            {currentRoute === 'meds' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">Current Prescribed Regimen</h3>
                    <p className="text-xs text-slate-500">Prescription records for {selectedPatient.name}</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {medications.length} Medications
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {medications.map((m) => (
                    <div key={m.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <MedicationThumbnail medication={m} size="sm" />
                          <div>
                            <span className="font-bold text-slate-900 text-sm block">{m.name}</span>
                            <span className="text-[11px] text-slate-500">{m.genericName}</span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-100 text-teal-800">
                          {m.status}
                        </span>
                      </div>
                      <p className="text-slate-600 bg-white/60 p-2 rounded-lg border border-slate-200/60 text-[11px]">
                        <strong>Sig:</strong> {m.instructions}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentRoute === 'reports' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">Diagnostic Reports & Laboratory Findings</h3>
                    <p className="text-xs text-slate-500">Workup results for {selectedPatient.name}</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {reports.length} Reports
                  </span>
                </div>

                <div className="space-y-3">
                  {reports.map((r) => (
                    <div key={r.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{r.title}</span>
                        <span className="text-slate-400 font-mono text-[11px]">{new Date(r.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-700">{r.findings}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                        <span className="text-teal-900 font-semibold bg-teal-50 p-2 rounded-lg border border-teal-200 flex-1 mr-3">
                          Impression: {r.impression}
                        </span>
                        <button
                          onClick={() => setSelectedReportToView(r)}
                          className="px-3.5 py-2 bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold text-xs rounded-xl shadow-2xs shrink-0 flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Report Details</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentRoute === 'history' && (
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
                        <p className="text-slate-600 text-[11px]">
                          <strong>Clinical Justification: </strong> {chg.clinicalReason} (Changed by {chg.changedByName})
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentRoute === 'ai_handoff' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">
                        AI Medical Shift Handoff Summary (SBAR Protocol)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Structured transfer summary for patient {selectedPatient.name}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateSbar}
                    disabled={isLoadingSbar}
                    className="px-3.5 py-2 bg-[#287C73] hover:bg-[#1F655D] text-white text-xs font-semibold rounded-xl shadow-2xs flex items-center gap-2"
                  >
                    {isLoadingSbar ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    <span>Regenerate SBAR</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-1.5">
                    <span className="font-bold text-indigo-900 uppercase text-[10px]">S · Situation</span>
                    <p className="font-semibold text-slate-900">{sbar.situation}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="font-bold text-slate-700 uppercase text-[10px]">B · Background</span>
                    <p className="text-slate-700">{sbar.background}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-1.5">
                    <span className="font-bold text-emerald-900 uppercase text-[10px]">A · Assessment</span>
                    <p className="text-slate-800">{sbar.assessment}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-1.5">
                    <span className="font-bold text-amber-900 uppercase text-[10px]">R · Recommendation</span>
                    <p className="text-slate-800 whitespace-pre-line">{sbar.recommendation}</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
          </PageTransitionWrapper>
        </AnimatePresence>
      </div>

      {/* Modals & Overlays */}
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
                  </select>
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
                  className="px-4 py-2 bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold rounded-xl shadow-xs"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedReportToView && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 space-y-4 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedReportToView.title}</h3>
                <p className="text-xs text-slate-500">{selectedReportToView.hospital} · {selectedReportToView.department}</p>
              </div>
              <button onClick={() => setSelectedReportToView(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <strong>Findings:</strong> {selectedReportToView.findings}
              </div>
              <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 text-teal-950 font-medium">
                <strong>Impression:</strong> {selectedReportToView.impression}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
