import React, { useState } from 'react';
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  User,
  Calendar,
  ChevronRight,
  HelpCircle
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { CareTask } from '../../types';
import { getCareEventLabel, getShortEventLabel } from '../../utils/careFormatters';
import {
  formatClinicalTime,
  formatShortClinicalDate,
  getCareVerificationMeta,
  VerificationDisplayState
} from '../../utils/clinicalDate';
import { PatientConfirmationModal } from './PatientConfirmationModal';

export const PatientCareConfirmationsTab: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const careTasks = healthStore.getCareTasks(patient.id);
  const simulatedNowMs = healthStore.getSimulatedNow().getTime();

  const [selectedTask, setSelectedTask] = useState<CareTask | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'action' | 'resolved'>('all');

  const tasksWithMeta = careTasks.map((task) => ({
    task,
    meta: getCareVerificationMeta(task, simulatedNowMs)
  }));

  const actionTasks = tasksWithMeta.filter(
    ({ meta }) =>
      meta.canConfirm ||
      meta.isExpired ||
      meta.state === 'Disputed' ||
      meta.state === 'Escalated for Review'
  );
  const resolvedTasks = tasksWithMeta.filter(({ meta }) => meta.state === 'Confirmed');

  const visibleItems =
    filter === 'action'
      ? actionTasks
      : filter === 'resolved'
      ? resolvedTasks
      : [...actionTasks, ...resolvedTasks, ...tasksWithMeta.filter((i) => !actionTasks.includes(i) && !resolvedTasks.includes(i))];

  const getStateBadge = (state: VerificationDisplayState) => {
    switch (state) {
      case 'Confirmation Window Active':
      case 'Awaiting Confirmation':
        return {
          className: 'bg-amber-50 text-amber-900 border-amber-200',
          icon: Clock
        };
      case 'Expired':
        return {
          className: 'bg-rose-50 text-rose-800 border-rose-200',
          icon: AlertCircle
        };
      case 'Disputed':
      case 'Escalated for Review':
        return {
          className: 'bg-rose-50 text-rose-800 border-rose-200',
          icon: AlertTriangle
        };
      case 'Confirmed':
      default:
        return {
          className: 'bg-[#E7F2EE] text-[#287C73] border-[#D5E8DF]',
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
            Verify medications and care activities logged by your team relative to the active clinical clock ({formatShortClinicalDate(healthStore.getSimulatedDate())}, {formatClinicalTime(healthStore.getSimulatedTime())}).
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E2E8ED] self-start shrink-0">
          {(
            [
              { id: 'all', label: `All (${tasksWithMeta.length})` },
              { id: 'action', label: `Attention (${actionTasks.length})` },
              { id: 'resolved', label: `Confirmed (${resolvedTasks.length})` }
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

      {visibleItems.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-10 text-center space-y-2">
          <ShieldCheck className="w-8 h-8 text-[#287C73] mx-auto" />
          <h2 className="text-base font-semibold text-[#1D1D1F]">No confirmations in this view</h2>
          <p className="text-sm text-[#626B73]">
            Whenever a clinician records a medication or care visit, it will appear here with its audit trail.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleItems.map(({ task, meta }) => {
            const badge = getStateBadge(meta.state);
            const StatusIcon = badge.icon;
            const dateLabel = task.completedAt
              ? `${formatShortClinicalDate(task.completedAt)}, ${formatClinicalTime(task.completedAt)}`
              : `${formatShortClinicalDate(task.dueDate)}, ${formatClinicalTime(task.dueTime)}`;

            return (
              <div
                key={task.id}
                className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#626B73]">
                      {getCareEventLabel(task)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold tabular-nums ${badge.className}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{meta.badgeText}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-[#1D1D1F]">{task.title}</h3>
                  <p className="text-sm text-[#626B73] leading-relaxed">
                    {task.staffOutcomeNotes || task.instructions}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs text-[#626B73]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>{task.completedByStaffName || task.assignedToStaffName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{dateLabel}</span>
                    </span>
                  </div>

                  {task.patientDisputeReason && (
                    <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                      <strong>Discrepancy note:</strong> {task.patientDisputeReason}
                    </p>
                  )}

                  {task.doctorReviewNotes && (
                    <p className="text-xs text-[#1D1D1F] bg-[#E7F2EE]/70 border border-[#D5E8DF] rounded-xl px-3 py-2">
                      <strong>Doctor review:</strong> {task.doctorReviewNotes}
                    </p>
                  )}
                </div>

                {meta.canConfirm ? (
                  <button
                    type="button"
                    onClick={() => setSelectedTask(task)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    <span>Review & Confirm</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : meta.isExpired ? (
                  <button
                    type="button"
                    onClick={() => setSelectedTask(task)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-800 text-sm font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Request Review</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedTask(task)}
                    className="inline-flex items-center justify-center gap-1 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-xs font-medium transition-colors cursor-pointer shrink-0"
                  >
                    <span>View {getShortEventLabel(task)}</span>
                  </button>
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
          setFeedback('Care record status saved to your audit history.');
          window.setTimeout(() => setFeedback(null), 4000);
        }}
      />
    </div>
  );
};
