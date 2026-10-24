import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Bed,
  User,
  Stethoscope,
  HeartPulse,
  DollarSign,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Patient, PatientInvoice } from '../../types';

interface DischargeReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  invoice?: PatientInvoice;
  onConfirmDischarge: (patient: Patient, dischargeNotes: string) => void;
}

export const DischargeReviewModal: React.FC<DischargeReviewModalProps> = ({
  isOpen,
  onClose,
  patient,
  invoice,
  onConfirmDischarge
}) => {
  const [dischargeNotes, setDischargeNotes] = useState(
    'Clinical discharge criteria satisfied. Stable vital signs, wound healing uneventful. Prescribed home care regimen and remote monitoring.'
  );
  const [acknowledgeFinancialBalance, setAcknowledgeFinancialBalance] = useState(true);
  const [confirmAccessRevocation, setConfirmAccessRevocation] = useState(true);

  if (!isOpen || !patient) return null;

  const admDate = new Date(patient.admissionDate);
  const now = new Date('2026-10-19T10:15:00Z');
  const stayDays = Math.max(1, Math.ceil((now.getTime() - admDate.getTime()) / (1000 * 60 * 60 * 24)));

  const outstandingBalance = invoice ? invoice.outstandingBalance : 0;
  const isSettled = outstandingBalance === 0;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmDischarge(patient, dischargeNotes);
    onClose();
  };

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Inpatient Clinical Discharge Protocol</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-400/20 text-teal-300">
                  Encounter: {patient.currentEncounterId}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-disciplinary discharge verification, bed turnover authorization & clinical access expiry
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleConfirm} className="p-6 space-y-5 text-xs">
          {/* Patient Details & Admission Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase block">Patient Name</span>
              <span className="font-bold text-slate-900 text-sm mt-0.5 block">{patient.name}</span>
              <span className="text-[10px] text-slate-500 font-mono">{patient.mrn}</span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase block">Stay Duration</span>
              <span className="font-bold text-indigo-700 text-sm mt-0.5 block">{stayDays} Days</span>
              <span className="text-[10px] text-slate-500">Admitted: {patient.admissionDate.split('T')[0]}</span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase block">Bed & Room</span>
              <span className="font-bold text-slate-900 text-sm mt-0.5 block">{patient.roomNumber}</span>
              <span className="text-[10px] text-slate-500">Will be marked Available</span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase block">Attending Clinician</span>
              <span className="font-bold text-slate-900 text-sm mt-0.5 block truncate">{patient.primaryDoctorName}</span>
              <span className="text-[10px] text-slate-500 truncate block">Nurse: {patient.assignedNurseName}</span>
            </div>
          </div>

          {/* Financial Settlement Snapshot */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-indigo-600" />
                <span className="font-bold text-slate-900">Financial Billing & Settlement Reference</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  isSettled
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {isSettled ? 'Account Settled ✓' : 'Outstanding Balance Pending'}
              </span>
            </div>

            {invoice ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-slate-600">
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 block">Total Net Bill</span>
                  <span className="font-bold text-slate-900 font-mono text-sm">{formatCurrency(invoice.netAmount)}</span>
                </div>
                <div className="p-2.5 bg-emerald-50/60 rounded-xl">
                  <span className="text-[10px] text-emerald-800 block">Patient Paid</span>
                  <span className="font-bold text-emerald-700 font-mono text-sm">{formatCurrency(invoice.amountPaidByPatient)}</span>
                </div>
                <div className="p-2.5 bg-blue-50/60 rounded-xl">
                  <span className="text-[10px] text-blue-800 block">Insurance Resp</span>
                  <span className="font-bold text-blue-700 font-mono text-sm">{formatCurrency(invoice.insuranceResponsibility)}</span>
                </div>
                <div className="p-2.5 bg-amber-50/60 rounded-xl">
                  <span className="text-[10px] text-amber-800 block">Outstanding Balance</span>
                  <span className="font-black text-amber-900 font-mono text-sm">{formatCurrency(invoice.outstandingBalance)}</span>
                </div>
              </div>
            ) : (
              <p className="text-slate-500 italic">No finalized invoice generated yet. Provisional charges apply.</p>
            )}

            {!isSettled && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2 text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Patient has an outstanding balance of {formatCurrency(outstandingBalance)}.</p>
                  <p className="text-[11px] text-amber-700">
                    Hospital policy allows clinical discharge without blocking patient exit. Financial settlement will remain tracked as an unsettled post-discharge receivable.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Clinical Discharge Notes */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-800 block">
              Discharge Summary & Clinical Continuity Plan:
            </label>
            <textarea
              required
              rows={3}
              value={dischargeNotes}
              onChange={(e) => setDischargeNotes(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Compliance & Authorization Checklist */}
          <div className="space-y-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledgeFinancialBalance}
                onChange={(e) => setAcknowledgeFinancialBalance(e.target.checked)}
                className="mt-0.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-slate-700 font-medium">
                Clinical criteria verified; separate financial tracking acknowledged for any remaining balance.
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmAccessRevocation}
                onChange={(e) => setConfirmAccessRevocation(e.target.checked)}
                className="mt-0.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-slate-700 font-medium">
                <strong>Access Expiry Protocol:</strong> Active inpatient medical record write access for attending clinician will expire. Remote follow-up mode will engage.
              </span>
            </label>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-slate-600 hover:text-slate-900 font-semibold rounded-xl"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!confirmAccessRevocation || !acknowledgeFinancialBalance}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm Authorized Clinical Discharge</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
