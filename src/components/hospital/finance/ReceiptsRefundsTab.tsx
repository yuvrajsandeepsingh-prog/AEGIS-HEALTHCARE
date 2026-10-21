import React, { useState } from 'react';
import {
  FileCheck2,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  Eye,
  Check,
  X,
  Plus,
  CreditCard,
  Building2,
  DollarSign
} from 'lucide-react';
import {
  HospitalReceipt,
  PatientAdvanceDeposit,
  PatientRefundRecord,
  Patient,
  PatientInvoice,
  PaymentMethod
} from '../../../types';
import { healthStore } from '../../../services/healthStore';

interface ReceiptsRefundsTabProps {
  receipts: HospitalReceipt[];
  advanceDeposits: PatientAdvanceDeposit[];
  refundRecords: PatientRefundRecord[];
  patients: Patient[];
  invoices: PatientInvoice[];
  onOpenReceiptModal: (receipt: HospitalReceipt) => void;
  reviewerName: string;
  onShowToast: (msg: string) => void;
}

export const ReceiptsRefundsTab: React.FC<ReceiptsRefundsTabProps> = ({
  receipts,
  advanceDeposits,
  refundRecords,
  patients,
  invoices,
  onOpenReceiptModal,
  reviewerName,
  onShowToast
}) => {
  const [subTab, setSubTab] = useState<'receipts' | 'refunds_advances'>('receipts');

  // Receipt filters
  const [receiptSearch, setReceiptSearch] = useState('');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [rejectingReceiptId, setRejectingReceiptId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Refund modal
  const [isNewRefundOpen, setIsNewRefundOpen] = useState(false);
  const [refundPatientId, setRefundPatientId] = useState(patients[0]?.id || '');
  const [refundAmount, setRefundAmount] = useState<number>(2000);
  const [refundReason, setRefundReason] = useState('Excess inpatient co-pay deposit adjustment');
  const [refundMethod, setRefundMethod] = useState<PaymentMethod>('Bank Transfer');

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  const pendingCount = receipts.filter((r) => r.reviewStatus === 'Pending Review').length;
  const acceptedCount = receipts.filter((r) => r.reviewStatus === 'Accepted').length;
  const rejectedCount = receipts.filter((r) => r.reviewStatus === 'Rejected').length;

  const filteredReceipts = receipts.filter((rcpt) => {
    const q = receiptSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      rcpt.receiptNumber.toLowerCase().includes(q) ||
      rcpt.patientName.toLowerCase().includes(q) ||
      rcpt.invoiceNumber.toLowerCase().includes(q) ||
      (rcpt.paymentReference && rcpt.paymentReference.toLowerCase().includes(q));

    const matchesReview =
      reviewFilter === 'all' ||
      (reviewFilter === 'pending' && rcpt.reviewStatus === 'Pending Review') ||
      (reviewFilter === 'accepted' && rcpt.reviewStatus === 'Accepted') ||
      (reviewFilter === 'rejected' && rcpt.reviewStatus === 'Rejected');

    const matchesMethod = methodFilter === 'all' || rcpt.paymentMethod === methodFilter;

    return matchesSearch && matchesReview && matchesMethod;
  });

  const handleAccept = (receiptId: string) => {
    const res = healthStore.acceptReceipt(receiptId, reviewerName, 'Verified by Finance Desk');
    if (res.success) {
      onShowToast('Receipt successfully accepted into verified accounting ledger.');
    } else {
      onShowToast(res.error || 'Failed to accept receipt.');
    }
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (rejectingReceiptId && rejectionReason.trim()) {
      const res = healthStore.rejectReceipt(rejectingReceiptId, reviewerName, rejectionReason.trim());
      if (res.success) {
        onShowToast('Receipt verification rejected and auditable discrepancy logged.');
        setRejectingReceiptId(null);
        setRejectionReason('');
      } else {
        onShowToast(res.error || 'Failed to reject receipt.');
      }
    }
  };

  const handleReopen = (receiptId: string) => {
    const res = healthStore.reopenReceipt(receiptId, reviewerName, 'Reopened for secondary verification');
    if (res.success) {
      onShowToast('Receipt status reset to Pending Review.');
    } else {
      onShowToast(res.error || 'Failed to reopen receipt.');
    }
  };

  const handleCreateRefund = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === refundPatientId);
    if (!pat) return;
    const inv = invoices.find((i) => i.patientId === pat.id) || invoices[0];

    healthStore.requestRefund({
      patientId: pat.id,
      patientName: pat.name,
      invoiceId: inv?.id || 'inv_temp',
      invoiceNumber: inv?.invoiceNumber || 'INV-2026-TEMP',
      originalPaymentId: `txn_orig_${Date.now()}`,
      originalReceiptNumber: `RCP-2026-REF`,
      refundAmount: Number(refundAmount),
      reason: refundReason,
      refundMethod
    });

    onShowToast(`Refund of ${formatCurrency(refundAmount)} successfully processed for ${pat.name}.`);
    setIsNewRefundOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation Switch */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs w-full sm:w-auto">
          <button
            onClick={() => setSubTab('receipts')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold transition-colors ${
              subTab === 'receipts'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCheck2 className="w-4 h-4 text-indigo-600" />
            <span>Receipt Review Desk ({receipts.length})</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
                {pendingCount} Pending
              </span>
            )}
          </button>

          <button
            onClick={() => setSubTab('refunds_advances')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold transition-colors ${
              subTab === 'refunds_advances'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <RotateCcw className="w-4 h-4 text-emerald-600" />
            <span>Advances & Refunds ({advanceDeposits.length + refundRecords.length})</span>
          </button>
        </div>

        {subTab === 'refunds_advances' && (
          <button
            onClick={() => setIsNewRefundOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            Process New Refund
          </button>
        )}
      </div>

      {/* --- VIEW 1: RECEIPTS REVIEW DESK --- */}
      {subTab === 'receipts' && (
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
              <span className="text-[11px] text-emerald-700">Verified into Accounts Ledger</span>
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
              <span className="text-[11px] text-rose-700">Discrepancy Documented</span>
            </div>
          </div>

          {/* Rejection Modal */}
          {rejectingReceiptId && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <form
                onSubmit={handleConfirmReject}
                className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95"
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
                  placeholder="e.g. Mismatched transaction UTR, unconfirmed bank settlement..."
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500"
                />
                <div className="flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setRejectingReceiptId(null);
                      setRejectionReason('');
                    }}
                    className="px-3.5 py-2 text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-rose-600 text-white font-semibold rounded-xl hover:bg-rose-700 shadow-xs"
                  >
                    Confirm Rejection
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Search and Filter */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search receipt #, patient name, invoice #, or transaction UTR..."
                value={receiptSearch}
                onChange={(e) => setReceiptSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
              >
                <option value="all">All Payment Methods</option>
                <option value="UPI">UPI</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Insurance Settlement">Insurance Settlement</option>
              </select>
            </div>
          </div>

          {/* Receipts Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Receipt #</th>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Patient / Encounter</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Method & UTR</th>
                    <th className="py-3 px-4 text-center">Review Status</th>
                    <th className="py-3 px-4">Reviewer Details</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredReceipts.map((rcpt) => (
                    <tr
                      key={rcpt.id}
                      onClick={() => onOpenReceiptModal(rcpt)}
                      className="hover:bg-indigo-50/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {rcpt.receiptNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {rcpt.date.split('T')[0]} {rcpt.date.split('T')[1]?.substring(0, 5)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{rcpt.patientName}</div>
                        <div className="font-mono text-[11px] text-slate-400">{rcpt.encounterId}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                        {formatCurrency(rcpt.amount)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-800">{rcpt.paymentMethod}</span>
                        {rcpt.paymentReference && (
                          <span className="block font-mono text-[10px] text-slate-400">
                            {rcpt.paymentReference}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            rcpt.reviewStatus === 'Accepted'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : rcpt.reviewStatus === 'Rejected'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {rcpt.reviewStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[11px] text-slate-600">
                        {rcpt.reviewedBy ? (
                          <div>
                            <span className="font-semibold text-slate-800">{rcpt.reviewedBy}</span>
                            {rcpt.reviewNotes && (
                              <span className="block text-[10px] text-slate-400 truncate max-w-[180px]">
                                {rcpt.reviewNotes}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Not reviewed yet</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenReceiptModal(rcpt)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg"
                            title="Inspect Receipt & Review History"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {rcpt.reviewStatus !== 'Accepted' && (
                            <button
                              onClick={() => handleAccept(rcpt.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[10px] shadow-xs"
                              title="Accept into accounts"
                            >
                              Accept
                            </button>
                          )}

                          {rcpt.reviewStatus !== 'Rejected' && (
                            <button
                              onClick={() => setRejectingReceiptId(rcpt.id)}
                              className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold text-[10px] border border-rose-200"
                              title="Reject receipt"
                            >
                              Reject
                            </button>
                          )}

                          {rcpt.reviewStatus !== 'Pending Review' && (
                            <button
                              onClick={() => handleReopen(rcpt.id)}
                              className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                              title="Reopen for Review"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- VIEW 2: ADVANCES & REFUNDS --- */}
      {subTab === 'refunds_advances' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Total Inpatient Advances</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {formatCurrency(advanceDeposits.reduce((sum, a) => sum + a.amount, 0))}
              </span>
              <span className="text-[11px] text-slate-400 mt-1 block">{advanceDeposits.length} Recorded Deposits</span>
            </div>

            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Remaining Advance Pool</span>
              <span className="text-2xl font-black text-indigo-700 mt-1 block">
                {formatCurrency(advanceDeposits.reduce((sum, a) => sum + a.remainingAmount, 0))}
              </span>
              <span className="text-[11px] text-indigo-600 mt-1 block">Unadjusted Credit</span>
            </div>

            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Processed Refunds</span>
              <span className="text-2xl font-black text-rose-700 mt-1 block">
                {formatCurrency(refundRecords.reduce((sum, r) => sum + r.refundAmount, 0))}
              </span>
              <span className="text-[11px] text-rose-600 mt-1 block">{refundRecords.length} Refunds Issued</span>
            </div>
          </div>

          {/* Refund Records Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Audited Patient Refund Disbursements
              </h4>
              <span className="text-xs text-slate-500">{refundRecords.length} records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Refund ID</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Patient Name</th>
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4 text-right">Refund Amount</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {refundRecords.map((ref) => (
                    <tr key={ref.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{ref.id}</td>
                      <td className="py-3 px-4 text-slate-600">{ref.requestedDate.split('T')[0]}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{ref.patientName}</td>
                      <td className="py-3 px-4 font-mono text-slate-600">{ref.invoiceNumber}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-rose-700">
                        {formatCurrency(ref.refundAmount)}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{ref.refundMethod}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{ref.reason}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {ref.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Process Refund Modal */}
      {isNewRefundOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRefund}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95"
          >
            <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-indigo-600" />
              Process Patient Refund Disbursement
            </h4>
            <p className="text-xs text-slate-500">
              Deducts from net collections, recomputes the patient invoice balance, and writes to the audit log.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Select Patient:</label>
                <select
                  value={refundPatientId}
                  onChange={(e) => setRefundPatientId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.mrn}) · {p.roomNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Refund Amount (INR):</label>
                <input
                  type="number"
                  min="100"
                  max="100000"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Disbursement Method:</label>
                <select
                  value={refundMethod}
                  onChange={(e) => setRefundMethod(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                >
                  <option value="Bank Transfer">Bank Transfer / NEFT</option>
                  <option value="UPI">UPI</option>
                  <option value="Online Payment Gateway">Original Payment Gateway Return</option>
                  <option value="Cheque">Hospital Cheque</option>
                  <option value="Cash">Cash Counter</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Justification Reason:</label>
                <textarea
                  required
                  rows={2}
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs pt-2">
              <button
                type="button"
                onClick={() => setIsNewRefundOpen(false)}
                className="px-3.5 py-2 text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-xs"
              >
                Disburse & Authorize
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
