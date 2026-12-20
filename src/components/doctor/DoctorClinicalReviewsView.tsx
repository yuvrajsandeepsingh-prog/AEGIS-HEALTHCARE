import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  ClipboardCheck,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  PlusCircle,
  User
} from 'lucide-react';
import { Patient, CareTask } from '../../types';
import { healthStore } from '../../services/healthStore';
import {
  getCareVerificationMeta,
  formatShortClinicalDate,
  formatClinicalTime,
  extractDateKey
} from '../../utils/clinicalDate';

interface DoctorClinicalReviewsViewProps {
  mode: 'reviews' | 'tasks';
  patients: Patient[];
  onReviewRecord: (patientId: string, taskId: string) => void;
  onReconcileTask: (task: CareTask) => void;
  onOpenAssignTaskModal: (patient?: Patient) => void;
}

type TaskFilter = 'all' | 'disputed' | 'overdue' | 'pending' | 'completed';

export const DoctorClinicalReviewsView: React.FC<DoctorClinicalReviewsViewProps> = ({
  mode,
  patients,
  onReviewRecord,
  onReconcileTask,
  onOpenAssignTaskModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<TaskFilter>(mode === 'reviews' ? 'disputed' : 'all');

  const simulatedNowMs = healthStore.getSimulatedNow().getTime();
  const simulatedDate = healthStore.getSimulatedDate();

  const patientMap = useMemo(() => {
    const map = new Map<string, Patient>();
    patients.forEach((p) => map.set(p.id, p));
    return map;
  }, [patients]);

  const enrichedTasks = useMemo(() => {
    const all = patients.flatMap((p) => healthStore.getCareTasks(p.id));
    return all.map((task) => {
      const meta = getCareVerificationMeta(task, simulatedNowMs);
      const dueDateKey = extractDateKey(task.dueDate);
      const isOverdue =
        Boolean(dueDateKey && dueDateKey < simulatedDate) &&
        task.status !== 'patient_confirmed' &&
        task.status !== 'reviewed_by_doctor';
      const isDisputed =
        task.status === 'disputed' || meta.state === 'Disputed' || meta.state === 'Escalated for Review';
      const isPendingReview =
        task.status === 'staff_recorded_pending_patient' ||
        task.status === 'assigned' ||
        task.status === 'in_progress' ||
        meta.isExpired;
      const isCompleted =
        task.status === 'patient_confirmed' || task.status === 'reviewed_by_doctor';

      const urgencyRank = isDisputed ? 0 : isOverdue ? 1 : task.status === 'staff_recorded_pending_patient' ? 2 : isPendingReview ? 3 : 4;

      return {
        task,
        patient: patientMap.get(task.patientId),
        meta,
        isOverdue,
        isDisputed,
        isPendingReview,
        isCompleted,
        urgencyRank
      };
    }).sort((a, b) => {
      if (a.urgencyRank !== b.urgencyRank) return a.urgencyRank - b.urgencyRank;
      return (a.task.dueDate || '').localeCompare(b.task.dueDate || '');
    });
  }, [patients, patientMap, simulatedNowMs, simulatedDate]);

  const counts = useMemo(() => {
    return {
      all: enrichedTasks.length,
      disputed: enrichedTasks.filter((t) => t.isDisputed).length,
      overdue: enrichedTasks.filter((t) => t.isOverdue).length,
      pending: enrichedTasks.filter((t) => t.isPendingReview && !t.isDisputed).length,
      completed: enrichedTasks.filter((t) => t.isCompleted).length
    };
  }, [enrichedTasks]);

  // If doctor switched to reviews mode and there are zero disputed, auto-show all unresolved safely via fallback filter view
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedTasks.filter((item) => {
      if (filter === 'disputed' && !item.isDisputed) return false;
      if (filter === 'overdue' && !item.isOverdue) return false;
      if (filter === 'pending' && !(item.isPendingReview && !item.isDisputed)) return false;
      if (filter === 'completed' && !item.isCompleted) return false;

      if (q) {
        const patientName = item.patient?.name.toLowerCase() || '';
        const mrn = item.patient?.mrn.toLowerCase() || '';
        const title = item.task.title.toLowerCase();
        const staff = (item.task.assignedToStaffName || '').toLowerCase();
        return patientName.includes(q) || mrn.includes(q) || title.includes(q) || staff.includes(q);
      }
      return true;
    });
  }, [enrichedTasks, filter, searchQuery]);

  const getStatusDisplay = (item: (typeof enrichedTasks)[number]) => {
    if (item.isDisputed) {
      return {
        label: item.meta.state === 'Escalated for Review' ? 'Escalated' : 'Disputed',
        cls: 'bg-rose-50 text-rose-800 border-rose-200'
      };
    }
    if (item.task.status === 'reviewed_by_doctor') {
      return { label: 'Reviewed by Doctor', cls: 'bg-[#E7F2EE] text-[#287C73] border-[#CFE3DC]' };
    }
    if (item.task.status === 'patient_confirmed') {
      return { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    }
    if (item.isOverdue) {
      return { label: 'Overdue', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    }
    if (item.task.status === 'staff_recorded_pending_patient') {
      return { label: 'Awaiting Confirmation', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
    }
    if (item.task.status === 'in_progress') {
      return { label: 'In Progress', cls: 'bg-[#E4EDF8] text-[#2B5B84] border-[#CBDCEE]' };
    }
    return { label: 'Assigned', cls: 'bg-[#F5F5F7] text-[#626B73] border-[#E2E8ED]' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] border border-[#CFE3DC] text-[#287C73] flex items-center justify-center shrink-0">
            {mode === 'reviews' ? (
              <ShieldAlert className="w-5 h-5" />
            ) : (
              <ClipboardCheck className="w-5 h-5" />
            )}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">
              {mode === 'reviews' ? 'Clinical Reviews & Discrepancies' : 'Care Tasks Management'}
            </h1>
            <p className="text-sm text-[#626B73] mt-0.5">
              {mode === 'reviews'
                ? 'Review flagged care discrepancies, overdue orders, and records awaiting verification across your assigned patients.'
                : 'Track assigned inpatient and home-care clinical tasks, verification states, and completion records.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenAssignTaskModal()}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-medium transition-colors shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Assign Care Task</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#626B73] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient name, MRN, task, or nurse..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-sm text-[#1D1D1F] placeholder:text-[#626B73] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73]"
            />
          </div>
          <span className="text-xs text-[#626B73] tabular-nums">
            Showing <strong className="text-[#1D1D1F]">{filteredTasks.length}</strong> of {counts.all} tasks
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'disputed', label: `Disputed (${counts.disputed})` },
              { id: 'overdue', label: `Overdue (${counts.overdue})` },
              { id: 'pending', label: `Awaiting / Open (${counts.pending})` },
              { id: 'completed', label: `Completed (${counts.completed})` }
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E7F2EE] text-[#287C73] border-[#CFE3DC] font-semibold'
                    : 'bg-white text-[#626B73] border-[#E2E8ED] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Task List */}
      <div className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-[#287C73] mx-auto opacity-75" />
            <p className="text-sm font-semibold text-[#1D1D1F]">No records in this filter</p>
            <p className="text-xs text-[#626B73]">
              Try switching to "All" or clearing your search query.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8ED]">
            {filteredTasks.map((item) => {
              const badge = getStatusDisplay(item);
              const { task, patient } = item;
              return (
                <div
                  key={task.id}
                  className="p-4 sm:p-5 hover:bg-[#F5F5F7]/60 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs font-semibold text-[#1D1D1F]">{task.title}</span>
                      <span className="text-[11px] text-[#626B73] capitalize">
                        · {task.priority} priority
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#626B73]">
                      <span className="inline-flex items-center gap-1 font-medium text-[#1D1D1F]">
                        <User className="w-3.5 h-3.5 text-[#626B73]" />
                        {patient?.name || task.patientName}
                      </span>
                      <span className="font-mono">{patient?.mrn || 'MRN N/A'}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#626B73]" />
                        Due {formatShortClinicalDate(task.dueDate)} · {formatClinicalTime(task.dueTime)}
                      </span>
                      <span>Staff: {task.assignedToStaffName}</span>
                    </div>

                    {task.patientDisputeReason && (
                      <div className="mt-1.5 p-2.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs text-rose-900 flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="font-semibold">Patient report:</strong> {task.patientDisputeReason}
                        </span>
                      </div>
                    )}

                    {task.doctorReviewNotes && (
                      <p className="text-xs text-[#287C73] font-medium">
                        Doctor review note: {task.doctorReviewNotes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.isDisputed && (
                      <button
                        type="button"
                        onClick={() => onReconcileTask(task)}
                        className="h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Reconcile
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onReviewRecord(task.patientId, task.id)}
                      className="h-9 px-3.5 rounded-xl bg-white hover:bg-[#E7F2EE] border border-[#E2E8ED] hover:border-[#CFE3DC] text-[#1D1D1F] hover:text-[#287C73] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Open Record</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
