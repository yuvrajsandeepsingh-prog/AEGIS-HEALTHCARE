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
  const [mode, setMode] = useState<'decision' | 'dispute_reason' | 'help'>('decision');
  const [disputeReason, setDisputeReason] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [outcomeMessage, setOutcomeMessage] = useState('');

  if (!isOpen || !task) return null;

  const eventLabel = getCareEventLabel(task);
  const shortLabel = getShortEventLabel(task);

  const handleConfirm = () => {
    healthStore.patientConfirmCareTask(task.id, true);
    setOutcomeMessage(`Thank you. Your confirmation for this ${shortLabel.toLowerCase()} has been recorded and your doctor has been updated.`);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setMode('decision');
      onClose();
    }, 1500);
  };

  const handleDispute = () => {
    healthStore.patientConfirmCareTask(
      task.id,
      false,
      disputeReason || `Patient reported this ${shortLabel.toLowerCase()} was not completed as documented.`
    );
    setOutcomeMessage(`Discrepancy registered for this ${shortLabel.toLowerCase()}. An alert has been flagged for Dr. Chen and the nursing team for urgent reconciliation.`);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setMode('decision');
      onClose();
    }, 2000);
  };

  const handleHelp = () => {
    healthStore.patientConfirmCareTask(
      task.id,
      false,
      `Patient requested assistance to clarify ${shortLabel.toLowerCase()} status.`
    );
    setOutcomeMessage('Your inquiry has been sent to the on-call ward coordinator.');
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setMode('decision');
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-indigo-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">{shortLabel} Verification</h3>
              <p className="text-xs text-indigo-800 font-medium">
                3–4 Hour Verification Window Active · {eventLabel}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {isSubmitted ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Record Updated</h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                {outcomeMessage}
              </p>
            </div>
          ) : mode === 'decision' ? (
            <>
              {/* Notification Banner */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-900">
                      Your {shortLabel.toLowerCase()} record was updated. Please confirm whether this care task was completed.
                    </p>
                    <p className="text-xs text-slate-600">
                      Patient confirmation provides double-check safety between clinicians and home/ward care.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{task.title}</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                      Awaiting Your Confirmation
                    </span>
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed">
                    <strong>Care Staff Entry: </strong>
                    {task.staffOutcomeNotes || task.instructions}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      Recorded by: <strong>{task.completedByStaffName || task.assignedToStaffName}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Time: <strong>{task.completedAt ? new Date(task.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : task.dueTime}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 Main Action Choices */}
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={handleConfirm}
                  className="w-full p-3.5 rounded-xl border border-teal-200 bg-teal-50/60 hover:bg-teal-100 text-teal-900 font-semibold text-xs flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <div className="text-slate-900 font-bold">Yes, this was completed</div>
                      <div className="text-[11px] text-teal-700">I received this medication / procedure as described</div>
                    </div>
                  </div>
                  <span className="text-teal-700 text-xs font-bold group-hover:translate-x-0.5 transition-transform">Confirm →</span>
                </button>

                <button
                  onClick={() => setMode('dispute_reason')}
                  className="w-full p-3.5 rounded-xl border border-rose-200 bg-rose-50/40 hover:bg-rose-100/70 text-rose-900 font-semibold text-xs flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <AlertOctagon className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <div className="text-slate-900 font-bold">No, this was not completed</div>
                      <div className="text-[11px] text-rose-700">Flag discrepancy for Dr. Chen and nursing team</div>
                    </div>
                  </div>
                  <span className="text-rose-700 text-xs font-bold group-hover:translate-x-0.5 transition-transform">Dispute →</span>
                </button>

                <button
                  onClick={handleHelp}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-slate-500" />
                  <span>I need help / Report a problem or question</span>
                </button>
              </div>

              {/* Policy note */}
              <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  Confirmations automatically expire if not acknowledged within 4 hours and are flagged as overdue.
                </span>
              </div>
            </>
          ) : (
            /* Dispute Reason Input Form */
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>
                  You are reporting that this {shortLabel.toLowerCase()} (<strong>{task.title}</strong>) was not completed. Please describe what happened so your clinical team can investigate.
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-800">
                  Explanation for Doctor & Care Team:
                </label>
                <textarea
                  rows={4}
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="e.g. The nurse did not visit my room, or the medicine was not handed to me, or I was asleep..."
                  className="w-full text-xs text-slate-800 p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setMode('decision')}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl"
                >
                  Back
                </button>
                <button
                  onClick={handleDispute}
                  className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs"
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
