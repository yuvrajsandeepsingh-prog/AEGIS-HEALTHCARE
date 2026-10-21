import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck2,
  ChevronRight,
  Eye,
  Check,
  Building2,
  Users
} from 'lucide-react';
import { InsuranceClaim, InsuranceClaimStatus } from '../../../types';

interface InsuranceClaimsTabProps {
  claims: InsuranceClaim[];
  onUpdateClaimStatus: (
    claimId: string,
    newStatus: InsuranceClaimStatus,
    updatedBy: string,
    reason?: string,
    approvedAmount?: number,
    amountReceived?: number
  ) => void;
  reviewerName: string;
}

export const InsuranceClaimsTab: React.FC<InsuranceClaimsTabProps> = ({
  claims,
  onUpdateClaimStatus,
  reviewerName
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaim | null>(null);

  const formatCurrency = (val: number) => '₹' + val.toLocaleString('en-IN');

  const totalSubmitted = claims.reduce((sum, c) => sum + c.claimAmount, 0);
  const totalApproved = claims.reduce((sum, c) => sum + c.approvedAmount, 0);
  const totalReceived = claims.reduce((sum, c) => sum + c.amountReceived, 0);
  const totalReceivables = Math.max(0, totalApproved - totalReceived);

  const filteredClaims = claims.filter((c) => {
    const matchesSearch =
      c.claimNumber.toLowerCase().includes(search.toLowerCase()) ||
      c.patientName.toLowerCase().includes(search.toLowerCase()) ||
      c.insurerName.toLowerCase().includes(search.toLowerCase()) ||
      c.mrn.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">Total Claims Submitted</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">{formatCurrency(totalSubmitted)}</span>
          <span className="text-[11px] text-slate-400 mt-1 block">{claims.length} total policy claims</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">Approved by Insurers</span>
          <span className="text-2xl font-black text-indigo-700 block mt-1">{formatCurrency(totalApproved)}</span>
          <span className="text-[11px] text-slate-400 mt-1 block">Sanctioned TPA amount</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">Reimbursements Received</span>
          <span className="text-2xl font-black text-emerald-700 block mt-1">{formatCurrency(totalReceived)}</span>
          <span className="text-[11px] text-slate-400 mt-1 block">Actually credited to hospital account</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">Outstanding Insurance Receivables</span>
          <span className="text-2xl font-black text-amber-700 block mt-1">{formatCurrency(totalReceivables)}</span>
          <span className="text-[11px] text-slate-400 mt-1 block">Approved pending bank NEFT settlement</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search claims by number, patient name, insurer, or MRN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-medium"
          >
            <option value="all">All Claim Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Payment Pending">Payment Pending</option>
            <option value="Settled">Settled</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Main Claims Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Claim ID / Policy</th>
                <th className="py-3 px-3">Patient / MRN</th>
                <th className="py-3 px-3">Insurer Name</th>
                <th className="py-3 px-3 text-right">Claim Amount</th>
                <th className="py-3 px-3 text-right">Approved</th>
                <th className="py-3 px-3 text-right">Received</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClaims.map((claim) => (
                <tr key={claim.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3">
                    <span className="font-mono font-bold text-indigo-700 block">{claim.claimNumber}</span>
                    <span className="font-mono text-[10px] text-slate-400">{claim.policyNumberMasked}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 block">{claim.patientName}</span>
                    <span className="font-mono text-[10px] text-slate-400">{claim.mrn}</span>
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-800">{claim.insurerName}</td>
                  <td className="py-3 px-3 text-right font-semibold text-slate-900">{formatCurrency(claim.claimAmount)}</td>
                  <td className="py-3 px-3 text-right font-bold text-indigo-700">{formatCurrency(claim.approvedAmount)}</td>
                  <td className="py-3 px-3 text-right font-black text-emerald-700">{formatCurrency(claim.amountReceived)}</td>
                  <td className="py-3 px-3 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      claim.status === 'Settled'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : claim.status === 'Approved' || claim.status === 'Payment Pending'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : claim.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {claim.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setSelectedClaim(claim)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-semibold"
                    >
                      Manage Claim
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Claim Detail / Action Modal */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">{selectedClaim.id}</span>
                <h3 className="text-sm font-bold text-slate-900">{selectedClaim.insurerName}</h3>
              </div>
              <button
                onClick={() => setSelectedClaim(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
              <div>
                <span className="text-slate-500 block">Patient Name:</span>
                <strong className="text-slate-900">{selectedClaim.patientName}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Policy Reference:</span>
                <strong className="font-mono text-slate-900">{selectedClaim.policyNumberMasked}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Current Status:</span>
                <strong className="text-indigo-700">{selectedClaim.status}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Amount Received:</span>
                <strong className="text-emerald-700">{formatCurrency(selectedClaim.amountReceived)}</strong>
              </div>
            </div>

            <div>
              <span className="font-bold text-slate-800 block mb-2">Transition Claim Status:</span>
              <div className="flex flex-wrap gap-2">
                {selectedClaim.status !== 'Approved' && (
                  <button
                    onClick={() => {
                      onUpdateClaimStatus(selectedClaim.id, 'Approved', reviewerName, 'Claim pre-authorization sanctioned by TPA', selectedClaim.claimAmount);
                      setSelectedClaim(null);
                    }}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg font-bold"
                  >
                    Mark Approved
                  </button>
                )}

                {selectedClaim.status !== 'Settled' && (
                  <button
                    onClick={() => {
                      const settlementAmt = selectedClaim.approvedAmount > 0 ? selectedClaim.approvedAmount : selectedClaim.claimAmount;
                      onUpdateClaimStatus(selectedClaim.id, 'Settled', reviewerName, 'NEFT settlement funds credited into hospital accounts', settlementAmt, settlementAmt);
                      setSelectedClaim(null);
                    }}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-bold"
                  >
                    Mark Settled (Funds Received)
                  </button>
                )}

                {selectedClaim.status !== 'Rejected' && (
                  <button
                    onClick={() => {
                      onUpdateClaimStatus(selectedClaim.id, 'Rejected', reviewerName, 'Policy exclusion / pre-existing condition denied by insurer');
                      setSelectedClaim(null);
                    }}
                    className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold"
                  >
                    Mark Rejected
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
