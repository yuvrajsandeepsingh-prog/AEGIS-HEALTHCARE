import React, { useState } from 'react';
import {
  FileCheck2,
  X,
  Printer,
  CheckCircle2,
  Clock,
  AlertTriangle,
  CreditCard,
  User,
  Building2,
  Calendar,
  Check
} from 'lucide-react';
import { HospitalReceipt } from '../../../types';

interface ReceiptDetailModalProps {
  receipt: HospitalReceipt;
  onClose: () => void;
  onAccept: (receiptId: string, reviewerName: string, notes?: string) => void;
  onReject: (receiptId: string, reviewerName: string, reason: string) => void;
  reviewerName: string;
}

export const ReceiptDetailModal: React.FC<ReceiptDetailModalProps> = ({
  receipt,
  onClose,
  onAccept,
  onReject,
  reviewerName
}) => {
  const [rejectMode, setRejectMode] = useState(false);
  const [reason, setReason] = useState('');
  const [acceptNotes, setAcceptNotes] = useState('Payment receipt verified against hospital gateway ledger');

  const formatCurrency = (val: number) => '₹' + val.toLocaleString('en-IN');

  const handleAccept = () => {
    onAccept(receipt.id, reviewerName, acceptNotes);
    onClose();
  };

  const handleReject = () => {
    if (!reason.trim()) return;
    onReject(receipt.id, reviewerName, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Modal Top */}
        <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-teal-300">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-teal-300 font-mono block">ST. JUDE MEMORIAL HOSPITAL</span>
              <h3 className="text-base font-black tracking-tight">{receipt.receiptNumber}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs">
          {/* Header Summary */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 grid grid-cols-2 gap-3">
            <div>
              <span className="text-slate-400 block">Patient Name:</span>
              <strong className="text-sm text-slate-900 font-bold">{receipt.patientName}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Linked Invoice:</span>
              <strong className="font-mono text-indigo-700">{receipt.invoiceNumber}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Collection Amount:</span>
              <strong className="text-lg text-emerald-700 font-black">{formatCurrency(receipt.amount)}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Payment Method:</span>
              <strong className="text-slate-800">{receipt.paymentMethod}</strong>
            </div>
          </div>

          {/* Transaction Metadata */}
          <div className="space-y-1.5">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Transaction ID:</span>
              <span className="font-mono font-bold text-slate-800">{receipt.transactionId}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Receipt Creation Date:</span>
              <span className="text-slate-800">{receipt.date}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Payment Reference:</span>
              <span className="font-mono text-slate-800">{receipt.paymentReference || 'Cashier Counter'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Payment Transaction Status:</span>
              <span className="font-bold text-emerald-700 uppercase">{receipt.paymentStatus}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Institutional Review Status:</span>
              <span className={`px-2 py-0.5 rounded-full font-bold ${
                receipt.reviewStatus === 'Accepted'
                  ? 'bg-emerald-100 text-emerald-800'
                  : receipt.reviewStatus === 'Rejected'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {receipt.reviewStatus}
              </span>
            </div>
          </div>

          {/* Review History */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-800">Immutable Review History ({receipt.reviewHistory.length}):</h4>
            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
              {receipt.reviewHistory.map((h) => (
                <div key={h.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px]">
                  <div className="flex justify-between text-slate-500">
                    <span>{h.reviewer}</span>
                    <span className="font-mono">{h.timestamp.split('T')[0]}</span>
                  </div>
                  <div className="font-semibold text-slate-800 mt-0.5">
                    Transitioned from <strong>{h.previousStatus}</strong> → <strong className="text-indigo-700">{h.newStatus}</strong>
                  </div>
                  {h.notes && <p className="text-slate-500 italic mt-0.5">"{h.notes}"</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Action Area */}
          {receipt.reviewStatus === 'Pending Review' && (
            <div className="pt-3 border-t border-slate-200">
              {!rejectMode ? (
                <div className="flex items-center justify-between gap-3">
                  <button
                    onClick={() => setRejectMode(true)}
                    className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 font-bold rounded-xl transition-colors"
                  >
                    Reject Receipt
                  </button>

                  <button
                    onClick={handleAccept}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    Accept & Approve Receipt
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="font-bold text-rose-900 block">Rejection Justification:</label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter auditable rejection reason..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setRejectMode(false)}
                      className="px-3 py-1.5 text-slate-500"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleReject}
                      className="px-4 py-1.5 bg-rose-600 text-white font-bold rounded-xl"
                    >
                      Confirm Rejection
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
