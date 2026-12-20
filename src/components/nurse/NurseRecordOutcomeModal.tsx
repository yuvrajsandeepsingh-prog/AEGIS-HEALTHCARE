import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldAlert,
  User,
  X
} from 'lucide-react';
import { CareTask, Patient } from '../../types';
import { healthStore } from '../../services/healthStore';
import { formatClinicalDate, formatClinicalTime } from '../../utils/clinicalDate';

type OutcomeChoice = 'completed' | 'partial' | 'patient_refused' | 'deferred';

interface NurseRecordOutcomeModalProps {
  task: CareTask;
  patient: Patient;
  onClose: () => void;
  onSubmitted: (taskId: string) => void;
}

const OUTCOME_OPTIONS: Array<{
  id: OutcomeChoice;
  label: string;
  description: string;
}> = [
  {
    id: 'completed',
    label: 'Completed as Ordered',
    description: 'Care task was performed fully according to physician instructions.'
  },
  {
    id: 'partial',
    label: 'Partially Completed',
    description: 'Only part of the ordered care could be delivered; document specifics.'
  },
  {
    id: 'patient_refused',
    label: 'Patient Refused',
    description: 'Patient declined care after explanation; physician notified if indicated.'
  },
  {
    id: 'deferred',
    label: 'Deferred / Held',
    description: 'Task held for clinical or scheduling reason; specify next planned window.'
  }
];

function getAllergyBanner(patient: Patient) {
  const list = (patient.allergies || []).map((a) => a.trim()).filter(Boolean);
  if (list.length === 0) {
    return {
      tone: 'amber' as const,
      title: 'Allergy status not recorded — verify before care',
      detail: 'Confirm allergy history directly with the patient or physician before administering medications or care.'
    };
  }
  const isExplicitNKDA =
    list.length === 1 &&
    (list[0].toLowerCase().includes('no known') || list[0].toLowerCase().includes('nkda'));
  if (isExplicitNKDA) {
    return {
      tone: 'emerald' as const,
      title: 'No Known Drug Allergies (NKDA)',
      detail: list[0]
    };
  }
  return {
    tone: 'rose' as const,
    title: 'Allergy Warning',
    detail: list.join(' · ')
  };
}

function getCareSettingLabel(patient: Patient): string {
  if (patient.admissionStatus === 'admitted') {
    return [patient.roomNumber, patient.bedNumber].filter(Boolean).join(' · ') || 'Inpatient Ward';
  }
  if (patient.admissionStatus === 'observation') {
    return [patient.roomNumber, patient.bedNumber].filter(Boolean).join(' · ') || 'Observation Unit';
  }
  if (patient.admissionStatus === 'post_discharge') {
    return 'Home Care (Post-Discharge)';
  }
  return 'Outpatient Clinic';
}

export const NurseRecordOutcomeModal: React.FC<NurseRecordOutcomeModalProps> = ({
  task,
  patient,
  onClose,
  onSubmitted
}) => {
  // Deliberately NO preselected successful outcome
  const [outcomeType, setOutcomeType] = useState<OutcomeChoice | null>(null);
  const [notes, setNotes] = useState('');
  const [confirmedIdentity, setConfirmedIdentity] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reset form whenever patient or task changes
  useEffect(() => {
    setOutcomeType(null);
    setNotes('');
    setConfirmedIdentity(false);
    setError(null);
    setSubmitting(false);
  }, [task.id, patient.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const allergy = getAllergyBanner(patient);
  const normalizedMrn = (patient.mrn || '').replace(/^#+/, '');
  const canSubmit = Boolean(outcomeType) && notes.trim().length > 0 && confirmedIdentity && !submitting;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outcomeType) {
      setError('Please select a care outcome before submitting.');
      return;
    }
    if (!notes.trim()) {
      setError('Please enter concise nursing outcome notes.');
      return;
    }
    if (!confirmedIdentity) {
      setError('Please confirm you verified patient identity, task, and clinical details.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const res = healthStore.recordStaffCareTaskCompletion(task.id, notes.trim(), {
      outcomeType,
      expectedPatientId: patient.id,
      expectedEncounterId: patient.currentEncounterId
    });

    if (!res.ok) {
      setError(res.error || 'Unable to record outcome. Please review the patient context and try again.');
      setSubmitting(false);
      return;
    }

    onSubmitted(task.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D1D1F]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-outcome-title"
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-[#E2E8ED] shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E2E8ED] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 id="record-outcome-title" className="text-base font-semibold text-[#1D1D1F]">
                Record Care Task Outcome
              </h2>
              <p className="text-xs text-[#626B73] mt-0.5">
                Opens a 4-hour patient verification window logged to the clinical audit trail.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close record outcome modal"
            className="p-1.5 rounded-lg text-[#626B73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-4">
          {/* Patient Identity Block */}
          <div className="rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/70 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <User className="w-4 h-4 text-[#287C73] shrink-0" />
                <span className="font-semibold text-sm text-[#1D1D1F]">{patient.name}</span>
                <span className="text-xs text-[#626B73] font-medium">
                  MRN #{normalizedMrn}
                </span>
              </div>
              <span className="text-xs font-medium text-[#287C73] bg-[#E7F2EE] border border-[#CFE3DC] px-2.5 py-0.5 rounded-md">
                {getCareSettingLabel(patient)}
              </span>
            </div>

            {/* Full Non-Truncated Allergy Warning */}
            <div
              className={`rounded-lg px-3 py-2 text-xs border flex items-start gap-2 ${
                allergy.tone === 'rose'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : allergy.tone === 'amber'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-[#E7F2EE] border-[#CFE3DC] text-[#1E5E57]'
              }`}
            >
              {allergy.tone === 'emerald' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#287C73]" />
              ) : (
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    allergy.tone === 'rose' ? 'text-rose-600' : 'text-amber-600'
                  }`}
                />
              )}
              <div className="min-w-0 break-words">
                <span className="font-semibold">{allergy.title}:</span>{' '}
                <span>{allergy.detail}</span>
              </div>
            </div>
          </div>

          {/* Original Clinical Task Instructions */}
          <div className="rounded-xl border border-[#E2E8ED] p-3.5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#1D1D1F]">{task.title}</p>
              <span className="inline-flex items-center gap-1 text-xs text-[#626B73]">
                <Clock className="w-3.5 h-3.5" />
                Due {formatClinicalDate(task.dueDate, { month: 'short', day: 'numeric', year: 'numeric' })} · {formatClinicalTime(task.dueTime)}
              </span>
            </div>
            <p className="text-xs text-[#626B73] leading-relaxed">{task.instructions}</p>
            <p className="text-[11px] text-[#626B73] pt-1">
              Ordered by <span className="font-medium text-[#1D1D1F]">{task.assignedByDoctorName}</span>
            </p>
          </div>

          {/* Explicit Outcome Options (NO default selection) */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-[#626B73]">
              Select Care Outcome <span className="text-rose-600">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {OUTCOME_OPTIONS.map((opt) => {
                const selected = outcomeType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setOutcomeType(opt.id);
                      if (error) setError(null);
                    }}
                    aria-pressed={selected}
                    className={`text-left rounded-xl border p-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287C73] ${
                      selected
                        ? 'border-[#287C73] bg-[#E7F2EE]/70'
                        : 'border-[#E2E8ED] bg-white hover:bg-[#F5F5F7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#1D1D1F]">{opt.label}</span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          selected ? 'border-[#287C73] bg-[#287C73]' : 'border-[#C5CDD5] bg-white'
                        }`}
                      >
                        {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="text-xs text-[#626B73] mt-1 leading-snug">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Nursing Notes */}
          <div className="space-y-1.5">
            <label
              htmlFor="nurse-outcome-notes"
              className="block text-xs font-semibold uppercase tracking-wider text-[#626B73]"
            >
              Nursing Clinical Notes <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="nurse-outcome-notes"
              rows={3}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Document site observations, patient response, vital checks, or reason if partial/refused/deferred..."
              className="w-full rounded-xl border border-[#E2E8ED] bg-white px-3.5 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#8E969E] focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73]"
            />
          </div>

          {/* Explicit Review Confirmation Checkbox */}
          <label className="flex items-start gap-2.5 rounded-xl border border-[#E2E8ED] bg-[#F5F5F7]/60 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmedIdentity}
              onChange={(e) => {
                setConfirmedIdentity(e.target.checked);
                if (error) setError(null);
              }}
              className="mt-0.5 w-4 h-4 rounded border-[#C5CDD5] text-[#287C73] focus:ring-[#287C73]"
            />
            <span className="text-xs text-[#1D1D1F] leading-relaxed">
              I confirm I have verified the patient identity (<strong>{patient.name}</strong>, MRN #{normalizedMrn}), the ordered task, allergy status, and my selected outcome before submitting.
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E2E8ED]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E2E8ED] bg-white text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="px-4 py-2 rounded-xl bg-[#287C73] text-white text-sm font-semibold hover:bg-[#216760] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {submitting ? 'Recording...' : 'Submit Outcome'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
