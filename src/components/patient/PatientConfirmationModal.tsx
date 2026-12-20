import React, { useState } from 'react';
import {
  X,
  Clock,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ShieldCheck,
  User,
  Calendar,
  AlertOctagon,
  Info
} from 'lucide-react';
import { CareTask } from '../../types';
import { healthStore } from '../../services/healthStore';
import { getCareEventLabel, getShortEventLabel } from '../../utils/careFormatters';
import {
  formatClinicalTime,
  formatShortClinicalDate,
  getCareVerificationMeta
} from '../../utils/clinicalDate';

interface PatientConfirmationModalProps {
  task: CareTask | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PatientConfirmationModal: React.FC<PatientConfirmationModalProps> = ({
  task,
  isOpen,
  onClose
}) => {
  const [mode, setMode] = useState<'decision' | 'dispute_reason'>('decision');
  const [disputeReason, setDisputeReason] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [outcomeMessage, setOutcomeMessage] = useState('');

  if (!isOpen || !task) return null;

  const eventLabel = getCareEventLabel(task);
  const shortLabel = getShortEventLabel(task);
  const simulatedNowMs = healthStore.getSimulatedNow().getTime();
  const verification = getCareVerificationMeta(task, simulatedNowMs);
  const isExpiredOrClosed = verification.isExpired || !verification.canConfirm;

  const recordedDisplayTime = task.completedAt
    ? `${formatShortClinicalDate(task.completedAt)}, ${formatClinicalTime(task.completedAt)}`
    : `${formatShortClinicalDate(task.dueDate)}, ${formatClinicalTime(task.dueTime)}`;

  const deadlineDisplayTime = task.confirmationDeadline
    ? `${formatShortClinicalDate(task.confirmationDeadline)}, ${formatClinicalTime(task.confirmationDeadline)}`
    : null;

  const handleConfirm = () => {
    // Safety guard: never allow confirming an expired verification window
    if (isExpiredOrClosed) return;
    healthStore.patientConfirmCareTask(task.id, true);
    setOutcomeMessage(
      `Thank you. Your confirmation for this ${shortLabel.toLowerCase()} has been recorded and your doctor has been updated.`
    );
    setIsSubmitted(true);
    window.setTimeout(() => {
      setIsSubmitted(false);
      setMode('decision');
      onClose();
    }, 1500);
  };

  const handleDispute = () => {
    healthStore.patientConfirmCareTask(
      task.id,
      false,
      disputeReason ||
        (verification.isExpired
          ? `Late discrepancy note submitted after window expiry for ${shortLabel.toLowerCase()}.`
          : `Patient reported this ${shortLabel.toLowerCase()} was not completed as documented.`)
    );
    setOutcomeMessage(
      `Discrepancy registered for this ${shortLabel.toLowerCase()}. An alert has been flagged for your care team for clinical reconciliation.`
    );
    setIsSubmitted(true);
    window.setTimeout(() => {
      setIsSubmitted(false);
      setMode('decision');
      setDisputeReason('');
      onClose();
    }, 1800);
  };

  const handleRequestReview = () => {
    healthStore.patientConfirmCareTask(
      task.id,
      false,
      verification.isExpired
        ? `Verification window expired; patient requested nursing team review and clarification for ${shortLabel.toLowerCase()}.`
        : `Patient requested assistance to clarify ${shortLabel.toLowerCase()} status.`
    );
    setOutcomeMessage(
      'Your review request has been routed to the nursing team coordinator. The original care record remains preserved.'
    );
    setIsSubmitted(true);
    window.setTimeout(() => {
      setIsSubmitted(false);
      setMode('decision');
      onClose();
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#1D1D1F]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${shortLabel} Verification`}
    >
      <div className="bg-white rounded-[20px] shadow-2xl max-w-lg w-full overflow-hidden border border-[#E2E8ED]">
        {/* Header */}
        <div
          className={`p-5 border-b border-[#E2E8ED] flex items-center justify-between ${
            verification.isExpired
              ? 'bg-rose-50/70'
              : verification.state === 'Disputed' || verification.state === 'Escalated for Review'
              ? 'bg-rose-50/70'
              : 'bg-[#E7F2EE]/60'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                verification.isExpired || verification.state === 'Disputed' || verification.state === 'Escalated for Review'
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-[#287C73] text-white'
              }`}
            >
              {verification.isExpired ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-[#1D1D1F] text-base leading-tight">
                {shortLabel} Verification
              </h3>
              <p
                className={`text-xs font-medium mt-0.5 tabular-nums ${
                  verification.isExpired ? 'text-rose-800' : 'text-[#287C73]'
                }`}
              >
                {verification.badgeText} · {eventLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-[#626B73] hover:text-[#1D1D1F] hover:bg-white/80 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5">
          {isSubmitted ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#E7F2EE] text-[#287C73] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-semibold text-[#1D1D1F] text-base">Record Updated</h4>
              <p className="text-sm text-[#626B73] max-w-sm mx-auto leading-relaxed">
                {outcomeMessage}
              </p>
            </div>
          ) : mode === 'decision' ? (
            <>
              {/* Task Details */}
              <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E2E8ED] space-y-3">
                {verification.isExpired && (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs leading-relaxed">
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>Verification window expired.</strong> Normal confirmation is closed so records are never silently confirmed after the 4-hour safety window. The original record is preserved and you can request a nurse review or file a late note below.
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-[#1D1D1F] text-sm">{task.title}</span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                      verification.isExpired || verification.state === 'Disputed' || verification.state === 'Escalated for Review'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : verification.state === 'Confirmed'
                        ? 'bg-[#E7F2EE] text-[#287C73] border-[#D5E8DF]'
                        : 'bg-amber-50 text-amber-900 border-amber-200'
                    }`}
                  >
                    {verification.state}
                  </span>
                </div>

                <p className="text-sm text-[#626B73] leading-relaxed">
                  <strong className="text-[#1D1D1F]">Care Staff Entry: </strong>
                  {task.staffOutcomeNotes || task.instructions}
                </p>

                <div className="pt-2.5 border-t border-[#E2E8ED] flex flex-wrap items-center justify-between gap-2 text-xs text-[#626B73]">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>{task.completedByStaffName || task.assignedToStaffName}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{recordedDisplayTime}</span>
                  </span>
                </div>

                {deadlineDisplayTime && (
                  <p className="text-[11px] text-[#626B73] tabular-nums flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>4-hour deadline: {deadlineDisplayTime}</span>
                  </p>
                )}

                {task.patientDisputeReason && (
                  <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    <strong>Discrepancy note:</strong> {task.patientDisputeReason}
                  </p>
                )}

                {task.doctorReviewNotes && (
                  <p className="text-xs text-[#1D1D1F] bg-[#E7F2EE] border border-[#D5E8DF] rounded-xl px-3 py-2">
                    <strong>Doctor review:</strong> {task.doctorReviewNotes}
                  </p>
                )}
              </div>

              {/* Action Buttons strictly honoring verification window policy */}
              <div className="space-y-2.5">
                {verification.canConfirm && (
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="w-full p-3.5 rounded-xl border border-[#D5E8DF] bg-[#E7F2EE] hover:bg-[#D5E8DF] text-[#1D1D1F] text-sm flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-[#287C73] text-white flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                      <div className="text-left">
                        <div className="font-semibold text-[#1D1D1F]">Yes, this was completed</div>
                        <div className="text-xs text-[#626B73]">I received this care activity as described</div>
                      </div>
                    </div>
                    <span className="text-[#287C73] text-xs font-semibold">Confirm →</span>
                  </button>
                )}

                {(verification.canConfirm || verification.isExpired) && (
                  <button
                    type="button"
                    onClick={() => setMode('dispute_reason')}
                    className="w-full p-3.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100/80 text-rose-950 text-sm flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-rose-700 text-white flex items-center justify-center shrink-0">
                        <AlertOctagon className="w-4 h-4" />
                      </span>
                      <div className="text-left">
                        <div className="font-semibold">
                          {verification.isExpired ? 'Submit late discrepancy note' : 'No, this was not completed'}
                        </div>
                        <div className="text-xs text-rose-800">
                          Flag for clinical reconciliation and audit log
                        </div>
                      </div>
                    </div>
                    <span className="text-rose-800 text-xs font-semibold">Report →</span>
                  </button>
                )}

                {(verification.canConfirm || verification.isExpired) && (
                  <button
                    type="button"
                    onClick={handleRequestReview}
                    className="w-full min-h-[44px] p-3 rounded-xl border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-[#287C73]" />
                    <span>
                      {verification.isExpired
                        ? 'Request Nurse / Coordinator Review'
                        : 'I need help / Ask a question'}
                    </span>
                  </button>
                )}

                {!verification.canConfirm && !verification.isExpired && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full min-h-[44px] p-3 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Close Record
                  </button>
                )}
              </div>

              {/* Policy note */}
              <div className="flex items-start gap-2 text-xs text-[#626B73]">
                <Info className="w-3.5 h-3.5 text-[#626B73] shrink-0 mt-0.5" />
                <span>
                  Expired verification windows are never auto-confirmed or deleted. Original entries remain in the medical audit trail.
                </span>
              </div>
            </>
          ) : (
            /* Dispute / Late Note Form */
            <div className="space-y-4">
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>
                  Describe what occurred for <strong>{task.title}</strong>. Your care team will review and preserve both records in the audit trail.
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#1D1D1F]">
                  Explanation for Doctor & Care Team
                </label>
                <textarea
                  rows={4}
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="Describe whether this care activity took place or what needs clarification..."
                  className="w-full text-sm text-[#1D1D1F] p-3 border border-[#E2E8ED] rounded-xl focus:ring-2 focus:ring-[#287C73] focus:border-[#287C73] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMode('decision')}
                  className="px-4 py-2 text-sm font-medium text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-xl cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleDispute}
                  className="px-4 py-2 text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-xl cursor-pointer"
                >
                  Submit Discrepancy Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
