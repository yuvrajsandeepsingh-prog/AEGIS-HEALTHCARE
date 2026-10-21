import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck2,
  Download,
  Eye,
  Check,
  X
} from 'lucide-react';
import { HospitalReceipt, PaymentMethod, ReceiptReviewStatus } from '../../../types';

interface InvoicesReceiptsTabProps {
  receipts: HospitalReceipt[];
  onAcceptReceipt: (receiptId: string, reviewerName: string, notes?: string) => void;
  onRejectReceipt: (receiptId: string, reviewerName: string, reason: string) => void;
  onOpenReceiptModal: (receipt: HospitalReceipt) => void;
  reviewerName: string;
}

export const InvoicesReceiptsTab: React.FC<InvoicesReceiptsTabProps> = ({
  receipts,
  onAcceptReceipt,
  onRejectReceipt,
  onOpenReceiptModal,
  reviewerName
}) => {
  const [search, setSearch] = useState('');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [rejectingReceiptId, setRejectingReceiptId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const formatCurrency = (val: number) => '₹' + val.toLocaleString('en-IN');

  const pendingCount = receipts.filter((r) => r.reviewStatus === 'Pending Review').length;
  const acceptedCount = receipts.filter((r) => r.reviewStatus === 'Accepted').length;
  const rejectedCount = receipts.filter((r) => r.reviewStatus === 'Rejected').length;

  const filteredReceipts = receipts.filter((rcpt) => {
    const matchesSearch =
      rcpt.receiptNumber.toLowerCase().includes(search.toLowerCase()) ||
      rcpt.patientName.toLowerCase().includes(search.toLowerCase()) ||
      rcpt.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      (rcpt.paymentReference && rcpt.paymentReference.toLowerCase().includes(search.toLowerCase()));

    const matchesReview =
      reviewFilter === 'all' ||
      (reviewFilter === 'pending' && rcpt.reviewStatus === 'Pending Review') ||
      (reviewFilter === 'accepted' && rcpt.reviewStatus === 'Accepted') ||
      (reviewFilter === 'rejected' && rcpt.reviewStatus === 'Rejected');

    const matchesMethod =
      methodFilter === 'all' || rcpt.paymentMethod === methodFilter;

    return matchesSearch && matchesReview && matchesMethod;
  });

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (rejectingReceiptId && rejectionReason.trim()) {
      onRejectReceipt(rejectingReceiptId, reviewerName, rejectionReason.trim());
      setRejectingReceiptId(null);
      setRejectionReason('');
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setReviewFilter('pending')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            reviewFilter === 'pending'
              ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900">Pending Review</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-2xl font-black text-amber-900 mt-1 block">{pendingCount}</span>
          <span className="text-[11px] text-amber-700">Awaiting Finance Desk Sign-Off</span>
        </div>

        <div
          onClick={() => setReviewFilter('accepted')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            reviewFilter === 'accepted'
              ? 'bg-emerald-50/80 border-emerald-300 ring-2 ring-emerald-400'
              : 'bg-white border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-900">Accepted & Approved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-emerald-900 mt-1 block">{acceptedCount}</span>
          <span className="text-[11px] text-emerald-700">Verified by Administration</span>
        </div>

        <div
          onClick={() => setReviewFilter('rejected')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            reviewFilter === 'rejected'
              ? 'bg-rose-50/80 border-rose-300 ring-2 ring-rose-400'
              : 'bg-white border-slate-200 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-900">Rejected Receipts</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <span className="text-2xl font-black text-rose-900 mt-1 block">{rejectedCount}</span>
          <span className="text-[11px] text-rose-700">Discrepancy Logged</span>
        </div>
      </div>

      {/* Rejection Modal */}
      {rejectingReceiptId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmReject}
            className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4"
          >
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Reject Receipt Verification
            </h4>
            <p className="text-xs text-slate-500">
              Provide an auditable reason for rejecting this receipt. This will be preserved in immutable review history.
            </p>
            <textarea
              required
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Mismatched transaction UTR, unconfirmed payment gateway reference..."
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setRejectingReceiptId(null)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg shadow-xs"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search receipts by number, patient, invoice or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={reviewFilter}
            onChange={(e) => setReviewFilter(e.target.value as any)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium"
          >
            <option value="all">All Reviews</option>
            <option value="pending">Pending Review Only</option>
            <option value="accepted">Accepted Only</option>
            <option value="rejected">Rejected Only</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium"
          >
            <option value="all">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>
      </div>

      {/* Receipts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Receipt Number</th>
                <th className="py-3 px-3">Patient</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Payment Method</th>
                <th className="py-3 px-3">Reference / Txn</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-3 text-center">Review Status</th>
                <th className="py-3 px-3 text-right">Verification Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReceipts.map((rcpt) => (
                <tr key={rcpt.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3">
                    <span className="font-mono font-bold text-indigo-700 block">{rcpt.receiptNumber}</span>
                    <span className="font-mono text-[10px] text-slate-400">{rcpt.invoiceNumber}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 block">{rcpt.patientName}</span>
                    <span className="font-mono text-[10px] text-slate-400">{rcpt.encounterId}</span>
                  </td>
                  <td className="py-3 px-3 text-slate-500">{rcpt.date.split('T')[0]}</td>
                  <td className="py-3 px-3 font-medium text-slate-700">{rcpt.paymentMethod}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                    {rcpt.paymentReference || 'Direct Counter'}
                  </td>
                  <td className="py-3 px-3 text-right font-black text-slate-900">
                    {formatCurrency(rcpt.amount)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      rcpt.reviewStatus === 'Accepted'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : rcpt.reviewStatus === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
                    }`}>
                      {rcpt.reviewStatus}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onOpenReceiptModal(rcpt)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
                        title="Inspect receipt"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {rcpt.reviewStatus === 'Pending Review' && (
                        <>
                          <button
                            onClick={() => onAcceptReceipt(rcpt.id, reviewerName, 'Verified at Finance Desk')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[10px] shadow-2xs transition-colors"
                            title="Accept Receipt"
                          >
                            <Check className="w-3 h-3" />
                            Accept
                          </button>
                          <button
                            onClick={() => setRejectingReceiptId(rcpt.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-[10px] border border-rose-200 transition-colors"
                            title="Reject Receipt"
                          >
                            <X className="w-3 h-3" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReceipts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No receipts match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
