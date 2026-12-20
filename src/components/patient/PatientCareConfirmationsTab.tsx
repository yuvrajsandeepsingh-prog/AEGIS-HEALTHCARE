import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  User,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { CareTask } from '../../types';
import { getCareEventLabel, getShortEventLabel } from '../../utils/careFormatters';
import { PatientConfirmationModal } from './PatientConfirmationModal';

export function formatRemainingWindow(deadlineIso?: string, nowMs: number = Date.now()): {
  label: string;
  isExpired: boolean;
  isUrgent: boolean;
} {
  if (!deadlineIso) {
    return { label: '4h window active', isExpired: false, isUrgent: false };
  }
  const deadlineMs = new Date(deadlineIso).getTime();
  if (Number.isNaN(deadlineMs)) {
    return { label: '4h window active', isExpired: false, isUrgent: false };
  }
  const diffMs = deadlineMs - nowMs;
  if (diffMs <= 0) {
    return { label: 'Window expired', isExpired: true, isUrgent: true };
  }
  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const label = hours > 0 ? `${hours}h ${minutes}m left` : `${minutes}m left`;
  return { label, isExpired: false, isUrgent: totalMinutes <= 60 };
}

export const PatientCareConfirmationsTab: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const careTasks = healthStore.getCareTasks(patient.id);
  const [selectedTask, setSelectedTask] = useState<CareTask | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const pendingTasks = careTasks.filter((t) => t.status === 'staff_recorded_pending_patient');
  const overdueTasks = careTasks.filter((t) => t.status === 'confirmation_overdue');
  const disputedTasks = careTasks.filter((t) => t.status === 'disputed');
  const confirmedTasks = careTasks.filter(
    (t) => t.status === 'patient_confirmed' || t.status === 'reviewed_by_doctor'
  );

  const visibleTasks =
    filter === 'pending'
      ? [...pendingTasks, ...overdueTasks, ...disputedTasks]
      : filter === 'resolved'
      ? confirmedTasks
      : [...pendingTasks, ...disputedTasks, ...overdueTasks, ...confirmedTasks];

  const getStatusDisplay = (task: CareTask) => {
    switch (task.status) {
      case 'staff_recorded_pending_patient': {
        const countdown = formatRemainingWindow(task.confirmationDeadline, nowMs);
        return {
          text: countdown.isExpired ? 'Window Expired' : `Awaiting Confirmation · ${countdown.label}`,
          badgeClass: countdown.isExpired
            ? 'bg-rose-50 text-rose-800 border-rose-200'
            : 'bg-amber-50 text-amber-900 border-amber-200',
          icon: Clock
        };
      }
      case 'confirmation_overdue':
        return {
          text: 'Confirmation Overdue',
          badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
          icon: AlertCircle
        };
      case 'disputed':
        return {
          text: 'Disputed · Under Review',
          badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
          icon: AlertTriangle
        };
      case 'reviewed_by_doctor':
        return {
          text: 'Reviewed by Doctor',
          badgeClass: 'bg-[#E7F2EE] text-[#287C73] border-[#D5E8DF]',
          icon: ShieldCheck
        };
      default:
        return {
          text: 'Confirmed by You',
          badgeClass: 'bg-[#E7F2EE] text-[#287C73] border-[#D5E8DF]',
          icon: CheckCircle2
        };
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
            Care Confirmations
          </h1>
          <p className="text-[15px] text-[#626B73]">
            Verify medications and care tasks recorded by your care team within the 4-hour safety window.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E2E8ED] self-start">
          {(
            [
              { id: 'all', label: `All (${pendingTasks.length + overdueTasks.length + disputedTasks.length + confirmedTasks.length})` },
              { id: 'pending', label: `Action Needed (${pendingTasks.length + overdueTasks.length + disputedTasks.length})` },
              { id: 'resolved', label: `Confirmed (${confirmedTasks.length})` }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === item.id
                  ? 'bg-[#287C73] text-white'
                  : 'text-[#626B73] hover:text-[#1D1D1F]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-[#E7F2EE] border border-[#D5E8DF] text-[#1D1D1F] text-sm font-medium flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#287C73] shrink-0" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold text-[#287C73] hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {visibleTasks.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-10 text-center space-y-2">
          <ShieldCheck className="w-8 h-8 text-[#287C73] mx-auto" />
          <h2 className="text-base font-semibold text-[#1D1D1F]">No confirmations in this view</h2>
          <p className="text-sm text-[#626B73]">
            Whenever a clinician logs a medication or care visit, it will appear here for your verification.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleTasks.map((task) => {
            const statusInfo = getStatusDisplay(task);
            const StatusIcon = statusInfo.icon;
            const canRespond = task.status === 'staff_recorded_pending_patient';

            return (
              <div
                key={task.id}
                className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#626B73]">
                      {getCareEventLabel(task)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold tabular-nums ${statusInfo.badgeClass}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{statusInfo.text}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-[#1D1D1F]">{task.title}</h3>
                  <p className="text-sm text-[#626B73] leading-relaxed">
                    {task.staffOutcomeNotes || task.instructions}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs text-[#626B73]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>Recorded by {task.completedByStaffName || task.assignedToStaffName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {task.dueDate} ·{' '}
                        {task.completedAt
                          ? new Date(task.completedAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : task.dueTime}
                      </span>
                    </span>
                  </div>

                  {task.patientDisputeReason && (
                    <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                      Discrepancy note: {task.patientDisputeReason}
                    </p>
                  )}
                </div>

                {canRespond ? (
                  <button
                    type="button"
                    onClick={() => setSelectedTask(task)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    <span>Review {getShortEventLabel(task)}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <span className="text-xs font-medium text-[#626B73] shrink-0">
                    {task.patientConfirmedAt
                      ? `Logged ${new Date(task.patientConfirmedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}`
                      : 'Record finalized'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <PatientConfirmationModal
        task={selectedTask}
        isOpen={Boolean(selectedTask)}
        onClose={() => {
          setSelectedTask(null);
          setFeedback('Care confirmation response saved to your medical record.');
          window.setTimeout(() => setFeedback(null), 4000);
        }}
      />
    </div>
  );
};
