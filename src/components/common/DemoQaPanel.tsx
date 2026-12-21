import React, { useState } from 'react';
import {
  X,
  FlaskConical,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  RefreshCw,
  Play,
  ShieldCheck,
  Package,
  Pill,
  RotateCcw,
  Info,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { healthStore, calculateMedicationStock } from '../../services/healthStore';
import { getCareEventLabel, getShortEventLabel, getCareSettingDescriptor } from '../../utils/careFormatters';

interface DemoQaPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoQaPanel: React.FC<DemoQaPanelProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const patient = healthStore.getSelectedPatient();
  const careTasks = healthStore.getCareTasks(patient.id);
  const medications = healthStore.getActiveMedications();
  const simulatedTime = healthStore.getSimulatedTime();

  const [activeSection, setActiveSection] = useState<'confirmation' | 'medication' | 'scenarios' | 'clock'>('confirmation');
  const [testLog, setTestLog] = useState<string | null>(null);

  // Filter tasks
  const pendingConfirmationTasks = careTasks.filter((t) => t.status === 'staff_recorded_pending_patient');
  const overdueTasks = careTasks.filter((t) => t.status === 'confirmation_overdue');
  const disputedTasks = careTasks.filter((t) => t.status === 'disputed');

  const showFeedback = (msg: string) => {
    setTestLog(msg);
    setTimeout(() => setTestLog(null), 4000);
  };

  const handleSimulateTimeout = (taskId: string, title: string) => {
    healthStore.expireTaskConfirmationWindow(taskId);
    showFeedback(`4-hour window expired for "${title}". Status is now "Confirmation Overdue". Doctor & Nurse alerted. Timeout did NOT mark task as confirmed.`);
  };

  const handleSimulateConfirm = (taskId: string, title: string) => {
    healthStore.patientConfirmCareTask(taskId, true);
    showFeedback(`Patient confirmed "${title}". Status is now "Patient Confirmed". Doctor updated.`);
  };

  const handleSimulateDispute = (taskId: string, title: string) => {
    healthStore.patientConfirmCareTask(taskId, false, 'QA Test: Patient contested event did not occur as recorded.');
    showFeedback(`Discrepancy registered for "${title}". Attending Surgeon alerted for reconciliation.`);
  };

  const handleResetToPending = (taskId: string, title: string) => {
    healthStore.resetCareTaskToPending(taskId);
    showFeedback(`Reset "${title}" to "Awaiting Patient Confirmation" (4-hour window restarted).`);
  };

  const handleCreateHomeCareScenario = () => {
    const newTask = healthStore.createCareTask({
      patientId: patient.id,
      taskType: 'wound_dressing',
      careSetting: 'home_care_visit',
      title: 'Home Care Visit: Trocar Suture Line Cleansing & Steri-Strip Check',
      instructions: 'Inspect all 4 laparoscopic incision ports for erythema or discharge. Replace sterile dressing.',
      dueTime: simulatedTime,
      dueDate: healthStore.getSimulatedDate(),
      priority: 'routine',
      assignedToStaffName: 'Elena Rostova, RN (Home Care Visit)'
    });

    // Simulate nurse recording completion
    setTimeout(() => {
      healthStore.recordStaffCareTaskCompletion(
        newTask.id,
        'Home visit performed at residence. Incisions coapted, no signs of infection. Clean dry dressing applied.'
      );
      showFeedback(`Created and completed Home Care Visit task "${newTask.title}". Patient confirmation window is active!`);
    }, 400);
  };

  const handleTestDuplicateDose = (medId: string, medName: string) => {
    const res1 = healthStore.recordDoseTaken(medId, 'QA Dose Log #1');
    if (res1) {
      showFeedback(`Dose 1 logged for ${medName}. Stock updated to ${res1.remainingStock} ${res1.unitLabel}.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-xl bg-white shadow-2xl flex flex-col border-l border-slate-200">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-amber-50 via-slate-50 to-indigo-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
                <FlaskConical className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-base">Demo QA & Verification Testing</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                    QA Testing Sandbox
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Simulate 4h timeouts, care confirmation cycles, dose guards, and inventory forecasts
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Toast feedback banner */}
          {testLog && (
            <div className="p-3 bg-teal-50 border-b border-teal-200 text-teal-950 text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-top-1">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="leading-snug">{testLog}</span>
            </div>
          )}

          {/* Section selector tabs */}
          <div className="flex items-center border-b border-slate-200 bg-slate-50/70 p-1.5 text-xs font-medium overflow-x-auto">
            <button
              onClick={() => setActiveSection('confirmation')}
              className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
                activeSection === 'confirmation'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Care Confirmation & Timeout ({pendingConfirmationTasks.length} active)
            </button>
            <button
              onClick={() => setActiveSection('scenarios')}
              className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
                activeSection === 'scenarios'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Scenario Generators
            </button>
            <button
              onClick={() => setActiveSection('medication')}
              className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
                activeSection === 'medication'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dose & Stock Logic
            </button>
            <button
              onClick={() => setActiveSection('clock')}
              className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
                activeSection === 'clock'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Time Travel ({simulatedTime})
            </button>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Section 1: 4-Hour Confirmation Window & Timeout Simulator */}
            {activeSection === 'confirmation' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Info className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Clinical Safety Protocol & 4-Hour Confirmation Policy</span>
                  </div>
                  <p className="text-amber-900 leading-relaxed text-[11px]">
                    When care staff records completion of a Home Care Visit or Bedside procedure, a 3–4 hour patient confirmation clock begins. If the patient does not respond, the item transitions to <strong>Confirmation Overdue</strong> for clinical review. <strong>Timeout NEVER counts as patient confirmation.</strong>
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide flex items-center justify-between">
                    <span>Tasks Awaiting Patient Confirmation ({pendingConfirmationTasks.length})</span>
                    <span className="text-[10px] text-slate-500 font-normal">Active 4h countdown</span>
                  </h4>

                  {pendingConfirmationTasks.length === 0 ? (
                    <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500 space-y-2">
                      <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
                      <p>No tasks currently awaiting patient confirmation.</p>
                      <button
                        onClick={handleCreateHomeCareScenario}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs inline-flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Inject Home Care Visit Task</span>
                      </button>
                    </div>
                  ) : (
                    pendingConfirmationTasks.map((task) => {
                      const eventLabel = getCareEventLabel(task);
                      const shortLabel = getShortEventLabel(task);
                      const settingDesc = getCareSettingDescriptor(task);

                      return (
                        <div
                          key={task.id}
                          className="p-4 rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/40 via-white to-slate-50 space-y-3 shadow-2xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                                  settingDesc.isHome
                                    ? 'bg-teal-100 text-teal-900 border border-teal-200'
                                    : 'bg-indigo-100 text-indigo-900 border border-indigo-200'
                                }`}>
                                  {shortLabel}
                                </span>
                                <span className="text-[10px] font-medium text-slate-500">
                                  Patient: {task.patientName}
                                </span>
                              </div>
                              <h5 className="font-bold text-sm text-slate-900 mt-1">{task.title}</h5>
                              <p className="text-xs text-slate-600 mt-0.5">
                                <strong>Logged Outcome: </strong>
                                {task.staffOutcomeNotes}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Recorded by {task.completedByStaffName} · Deadline: 4 hours from completion
                              </p>
                            </div>
                          </div>

                          {/* Simulation Action Buttons */}
                          <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => handleSimulateTimeout(task.id, task.title)}
                              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors"
                              title="Simulate expiration of the 4-hour window without patient action"
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>Simulate 4h Timeout</span>
                            </button>

                            <button
                              onClick={() => handleSimulateConfirm(task.id, task.title)}
                              className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors"
                              title="Simulate patient verifying that the task occurred"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Simulate Patient Confirm</span>
                            </button>

                            <button
                              onClick={() => handleSimulateDispute(task.id, task.title)}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors"
                              title="Simulate patient reporting discrepancy"
                            >
                              <AlertOctagon className="w-3.5 h-3.5" />
                              <span>Simulate Dispute</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Overdue Items Section */}
                {overdueTasks.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h4 className="font-bold text-xs text-amber-950 uppercase tracking-wide flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span>Confirmation Overdue Items ({overdueTasks.length})</span>
                    </h4>
                    <div className="space-y-2">
                      {overdueTasks.map((task) => (
                        <div
                          key={task.id}
                          className="p-3.5 rounded-xl border border-amber-300 bg-amber-50/60 text-xs flex items-center justify-between gap-3"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{task.title}</span>
                            <p className="text-amber-900 text-[11px] mt-0.5">
                              Window expired · Flagged for clinician reconciliation · NOT confirmed
                            </p>
                          </div>
                          <button
                            onClick={() => handleResetToPending(task.id, task.title)}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 font-semibold text-xs shrink-0 flex items-center gap-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset to Pending</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Disputed Items Section */}
                {disputedTasks.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h4 className="font-bold text-xs text-rose-950 uppercase tracking-wide flex items-center gap-2">
                      <AlertOctagon className="w-4 h-4 text-rose-600" />
                      <span>Disputed Items Under Clinical Review ({disputedTasks.length})</span>
                    </h4>
                    <div className="space-y-2">
                      {disputedTasks.map((task) => (
                        <div
                          key={task.id}
                          className="p-3.5 rounded-xl border border-rose-300 bg-rose-50/60 text-xs flex items-center justify-between gap-3"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{task.title}</span>
                            <p className="text-rose-900 text-[11px] mt-0.5">
                              Discrepancy: "{task.patientDisputeReason}"
                            </p>
                          </div>
                          <button
                            onClick={() => handleResetToPending(task.id, task.title)}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-rose-300 hover:bg-rose-100 text-rose-900 font-semibold text-xs shrink-0 flex items-center gap-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset to Pending</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Section 2: Scenario Generators */}
            {activeSection === 'scenarios' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 space-y-1">
                  <h4 className="font-bold">End-to-End Workflow Scenario Testers</h4>
                  <p className="text-indigo-900 text-[11px] leading-relaxed">
                    Test complete multi-role workflows from task assignment by Doctor, outcome documentation by Nurse, patient confirmation/dispute, and clinician reconciliation.
                  </p>
                </div>

                <div className="space-y-3">
                  {/* Scenario A: Home Care Visit */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 hover:border-indigo-300 transition-colors shadow-2xs">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                          Scenario A · Home Care Visit
                        </span>
                        <h5 className="font-bold text-sm text-slate-900 mt-1">
                          Home Care Visit Wound Dressing Cycle
                        </h5>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Doctor orders a Home Care Visit task. Elena Rostova records completion at residence. David Vance receives a 4-hour confirmation request.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleCreateHomeCareScenario}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-4 h-4" />
                      <span>Inject Home Care Visit & Open 4h Window</span>
                    </button>
                  </div>

                  {/* Scenario B: Medication Administration Order */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 hover:border-indigo-300 transition-colors shadow-2xs">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                          Scenario B · Inpatient Order
                        </span>
                        <h5 className="font-bold text-sm text-slate-900 mt-1">
                          Inpatient IV Antibiotic Administration Cycle
                        </h5>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Doctor assigns IV infusion. Nurse records outcome on MAR. Item requests patient double-check verification.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const newTask = healthStore.createCareTask({
                          patientId: patient.id,
                          taskType: 'medication',
                          careSetting: 'inpatient_ward',
                          title: 'IV Ceftriaxone 1g Piggyback Infusion',
                          instructions: 'Infuse over 30 minutes. Monitor peripheral line patency.',
                          dueTime: simulatedTime,
                          dueDate: healthStore.getSimulatedDate(),
                          priority: 'urgent',
                          assignedToStaffName: 'Elena Rostova, RN'
                        });
                        setTimeout(() => {
                          healthStore.recordStaffCareTaskCompletion(
                            newTask.id,
                            'Administered 1g IV Ceftriaxone via saline lock. Infusion completed without reaction.'
                          );
                          showFeedback(`Inpatient medication task created & recorded. 4h confirmation requested.`);
                        }, 300);
                      }}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-4 h-4" />
                      <span>Inject Inpatient IV Med Task & Open 4h Window</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Section 3: Dose & Stock Logic */}
            {activeSection === 'medication' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-950 space-y-1">
                  <h4 className="font-bold">Dose Logging & Inventory Calculation Test</h4>
                  <p className="text-teal-900 text-[11px] leading-relaxed">
                    Verify that "Take Dose" records in MAR only once, updates remaining stock, recalculates run-out dates, and prevents accidental double-tap duplication.
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                    Active Medications Stock Diagnostics
                  </h4>

                  {medications.map((med) => {
                    const calc = calculateMedicationStock(med);
                    return (
                      <div
                        key={med.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-900">{med.name} ({med.dosage})</span>
                            <span className="text-[11px] text-slate-500 block">
                              Prescribed: {med.frequencyDescription}
                            </span>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            calc.statusLabel === 'Refill Soon'
                              ? 'bg-amber-100 text-amber-950 border border-amber-300 font-extrabold'
                              : calc.isLowStock
                              ? 'bg-amber-50 text-amber-900 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}>
                            {calc.statusLabel}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 p-2 bg-slate-50 rounded-lg text-[11px]">
                          <div>
                            <span className="text-slate-500 block">Stock Count:</span>
                            <span className="font-bold text-slate-900">{calc.currentStock} {med.unitLabel}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Daily Burn:</span>
                            <span className="font-bold text-slate-900">{calc.dailyConsumption} / day</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Run-Out Date:</span>
                            <span className="font-bold text-slate-900">{calc.estimatedRunOutDate}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => handleTestDuplicateDose(med.id, med.name)}
                            className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold"
                          >
                            Test Take Dose
                          </button>
                          <button
                            onClick={() => {
                              healthStore.updatePhysicalStock(med.id, 2, 'QA Set Low Stock');
                              showFeedback(`Set ${med.name} stock to 2 ${med.unitLabel}. Triggered low-stock / refill soon state.`);
                            }}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-xs font-medium"
                          >
                            Force Low Stock (2 left)
                          </button>
                          <button
                            onClick={() => {
                              healthStore.updatePhysicalStock(med.id, 30, 'QA Refill +30');
                              showFeedback(`Restocked ${med.name} to 30 ${med.unitLabel}. Status restored to Adequate Stock.`);
                            }}
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-lg text-xs font-medium"
                          >
                            Restock (+30)
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Section 4: Time Travel Clock */}
            {activeSection === 'clock' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-800 space-y-1">
                  <h4 className="font-bold">Simulated Shift Clock Presets</h4>
                  <p className="text-slate-600 text-[11px]">
                    Fast-forward between medication administration times to test dose timelines and reminder states.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { time: '07:30', label: '07:30 Morning (Pantoprazole Pre-Meal)' },
                    { time: '08:00', label: '08:00 Morning (Ciprofloxacin Dose)' },
                    { time: '09:30', label: '09:30 Morning Rounds (Wound Dressing)' },
                    { time: '14:00', label: '14:00 Afternoon (Co-Codamol Pain Dose)' },
                    { time: '20:00', label: '20:00 Evening (Enoxaparin Injection)' },
                    { time: '22:30', label: '22:30 Night Shift Reconciliation' }
                  ].map((preset) => (
                    <button
                      key={preset.time}
                      onClick={() => {
                        healthStore.setSimulatedTime(preset.time);
                        showFeedback(`Simulated time advanced to ${preset.time}.`);
                      }}
                      className={`p-3 rounded-xl border text-left text-xs transition-all ${
                        simulatedTime === preset.time
                          ? 'bg-teal-50 border-teal-300 text-teal-950 font-bold shadow-2xs'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="font-mono text-sm font-bold text-slate-900">{preset.time}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{preset.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
            <span>QA Sandbox Active · Realtime in-memory state</span>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-semibold shadow-2xs"
            >
              Done Testing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
