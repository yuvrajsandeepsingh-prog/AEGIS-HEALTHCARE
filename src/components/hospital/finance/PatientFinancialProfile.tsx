import React, { useState } from 'react';
import {
  Printer,
  Download,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Building2,
  Calendar,
  CreditCard,
  ShieldCheck,
  User,
  ArrowRight,
  TrendingDown,
  Layers,
  FileText,
  DollarSign,
  Receipt,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  X
} from 'lucide-react';
import {
  Patient,
  PatientInvoice,
  FinancialTransaction,
  HospitalReceipt,
  InsuranceClaim,
  PatientAdvanceDeposit,
  PatientRefundRecord
} from '../../../types';
import { healthStore } from '../../../services/healthStore';

interface PatientFinancialProfileProps {
  patient: Patient;
  invoice?: PatientInvoice;
  transactions: FinancialTransaction[];
  receipts: HospitalReceipt[];
  insuranceClaim?: InsuranceClaim;
  advanceDeposits: PatientAdvanceDeposit[];
  refundRecords: PatientRefundRecord[];
  billingPolicy: 'calendar_day' | 'night' | '24_hour';
  onBack: () => void;
  onOpenReceipt: (receipt: HospitalReceipt) => void;
}

export const PatientFinancialProfile: React.FC<PatientFinancialProfileProps> = ({
  patient,
  invoice,
  transactions,
  receipts,
  insuranceClaim,
  advanceDeposits,
  refundRecords,
  billingPolicy,
  onBack,
  onOpenReceipt
}) => {
  const [activeTab, setActiveTab] = useState<
    'stay' | 'itemized_bill' | 'payments' | 'insurance' | 'discharge_settlement' | 'timeline'
  >('stay');

  const [selectedTxn, setSelectedTxn] = useState<FinancialTransaction | null>(null);

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  // Length of stay calculation based on actual stored timestamps and configured billing policy
  const admDate = new Date(patient.admissionDate);
  const disDate = patient.dischargeDate ? new Date(patient.dischargeDate) : healthStore.getSimulatedNow();
  const diffHours = Math.max(1, (disDate.getTime() - admDate.getTime()) / (1000 * 60 * 60));
  const diffCalendarDays = Math.max(1, Math.ceil(diffHours / 24));
  const billableUnits = billingPolicy === 'night' ? Math.max(1, diffCalendarDays - 1) : diffCalendarDays;

  // Room rate calculation
  const roomItem = invoice?.items.find((item) => item.category === 'Room / Bed');
  const perDayRate = roomItem
    ? roomItem.unitPrice
    : patient.roomNumber.includes('ICU')
    ? 12000
    : patient.roomNumber.includes('Ward 4B')
    ? 4500
    : patient.roomNumber.includes('Suite')
    ? 6000
    : 3500;
  const totalRoomCharge = roomItem ? roomItem.totalAmount : perDayRate * billableUnits;

  // Bill totals
  const grossBill = invoice?.grossAmount || totalRoomCharge + 7500;
  const discountAmount = invoice?.discountAmount || 0;
  const netBill = invoice?.netAmount || grossBill - discountAmount;
  const insResp = invoice?.insuranceResponsibility || (insuranceClaim?.approvedAmount || 0);
  const patResp = invoice?.patientResponsibility || Math.max(0, netBill - insResp);
  const patPaid = invoice?.amountPaidByPatient || 0;
  const insPaid = invoice?.amountPaidByInsurance || 0;
  const refundsPaid = invoice?.refundedAmount || 0;
  const totalPaid = patPaid + insPaid;
  const outstandingBal = invoice?.outstandingBalance ?? Math.max(0, netBill - totalPaid);

  const advanceTotal = advanceDeposits.reduce((sum, a) => sum + a.amount, 0);
  const advanceApplied = advanceDeposits.reduce((sum, a) => sum + a.amountApplied, 0);

  const handlePrint = () => {
    window.print();
  };

  // Compile full chronological financial timeline
  const timelineEvents: Array<{
    id: string;
    date: string;
    type: 'invoice' | 'advance' | 'payment' | 'insurance' | 'refund' | 'discharge' | 'receipt_review';
    title: string;
    description: string;
    amount?: number;
    badge?: string;
    badgeColor?: string;
  }> = [];

  // 1. Admission
  timelineEvents.push({
    id: 'tl_adm',
    date: patient.admissionDate,
    type: 'invoice',
    title: 'Patient Inpatient Admission',
    description: `Admitted to ${patient.roomNumber} under Dr. ${patient.primaryDoctorName}. Stay accrual initiated under ${billingPolicy.replace('_', ' ')} billing rule.`
  });

  // 2. Advance Deposits
  advanceDeposits.forEach((adv) => {
    timelineEvents.push({
      id: `tl_adv_${adv.id}`,
      date: adv.date,
      type: 'advance',
      title: 'Advance Security Deposit Paid',
      description: `Security deposit of ${formatCurrency(adv.amount)} received via ${adv.paymentMethod} (${adv.receiptNumber}). Buffer remaining: ${formatCurrency(adv.remainingAmount)}.`,
      amount: adv.amount,
      badge: adv.status,
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    });
  });

  // 3. Invoice creation
  if (invoice) {
    timelineEvents.push({
      id: `tl_inv_${invoice.id}`,
      date: `${invoice.issueDate}T10:00:00Z`,
      type: 'invoice',
      title: 'Itemized Hospital Invoice Generated',
      description: `Invoice ${invoice.invoiceNumber} created for gross amount ${formatCurrency(invoice.grossAmount)} with net payable ${formatCurrency(invoice.netAmount)}.`,
      amount: invoice.netAmount,
      badge: invoice.status,
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
    });
  }

  // 4. Payments & Receipts
  transactions.forEach((txn) => {
    timelineEvents.push({
      id: `tl_txn_${txn.id}`,
      date: txn.date,
      type: 'payment',
      title: `Payment Received: ${txn.paymentMethod}`,
      description: `Amount of ${formatCurrency(txn.amount)} collected against invoice ${txn.invoiceNumber || invoice?.invoiceNumber || ''}. Ref: ${txn.paymentReference || 'N/A'}. Recorded by: ${txn.recordedBy}.`,
      amount: txn.amount,
      badge: txn.status,
      badgeColor: txn.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
    });
  });

  // 5. Receipt Reviews
  receipts.forEach((rcpt) => {
    if (rcpt.reviewHistory && rcpt.reviewHistory.length > 0) {
      rcpt.reviewHistory.forEach((rh) => {
        timelineEvents.push({
          id: `tl_rev_${rh.id}`,
          date: rh.timestamp,
          type: 'receipt_review',
          title: `Receipt Verification: ${rh.newStatus}`,
          description: `Receipt ${rcpt.receiptNumber} (${formatCurrency(rcpt.amount)}) reviewed by ${rh.reviewer}. ${rh.notes || ''}`,
          badge: rh.newStatus,
          badgeColor: rh.newStatus === 'Accepted' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : rh.newStatus === 'Rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-700 border-amber-200'
        });
      });
    }
  });

  // 6. Insurance Claim updates
  if (insuranceClaim) {
    timelineEvents.push({
      id: `tl_clm_sub`,
      date: insuranceClaim.submissionDate,
      type: 'insurance',
      title: 'TPA Insurance Claim Submitted',
      description: `Cashless pre-authorization filed with ${insuranceClaim.insurerName} for claim amount ${formatCurrency(insuranceClaim.claimAmount)}.`,
      amount: insuranceClaim.claimAmount,
      badge: 'Submitted',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200'
    });

    if (insuranceClaim.auditHistory) {
      insuranceClaim.auditHistory.forEach((ah) => {
        timelineEvents.push({
          id: `tl_clm_aud_${ah.id}`,
          date: ah.timestamp,
          type: 'insurance',
          title: `Insurance Adjudication: ${ah.newStatus}`,
          description: `Claim updated by ${ah.updatedBy}. Reason: ${ah.reason || 'Status transition'}. Approved: ${formatCurrency(insuranceClaim.approvedAmount)}. Received: ${formatCurrency(insuranceClaim.amountReceived)}.`,
          badge: ah.newStatus,
          badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
        });
      });
    }
  }

  // 7. Refunds
  refundRecords.forEach((ref) => {
    timelineEvents.push({
      id: `tl_ref_${ref.id}`,
      date: ref.requestedDate,
      type: 'refund',
      title: `Refund Processing (${ref.refundMethod})`,
      description: `Refund of ${formatCurrency(ref.refundAmount)} requested for: ${ref.reason}. Original receipt: ${ref.originalReceiptNumber}. Status: ${ref.status}.`,
      amount: ref.refundAmount,
      badge: ref.status,
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
    });
  });

  // 8. Discharge
  if (patient.dischargeDate) {
    timelineEvents.push({
      id: 'tl_dis',
      date: patient.dischargeDate,
      type: 'discharge',
      title: 'Clinical Patient Discharge',
      description: `Patient medically cleared and discharged from encounter ${patient.currentEncounterId}. Final financial settlement status: ${invoice?.status || 'Pending'}.`
    });
  }

  // Sort timeline chronologically
  timelineEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <button
            onClick={onBack}
            className="p-2.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-colors mt-0.5 border border-slate-200 shadow-2xs"
            title="Back to All Patient Payments directory"
          >
            <ArrowRight className="w-5 h-5 rotate-180" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">{patient.name}</h2>
              <span className="font-mono text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">
                {patient.mrn}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  patient.admissionStatus === 'admitted'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {patient.admissionStatus === 'admitted' ? '● Currently Inpatient' : 'Discharged Patient'}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  outstandingBal === 0
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                Financial Settlement: {outstandingBal === 0 ? 'Fully Settled' : invoice?.status || 'Pending'}
              </span>
            </div>

            <p className="text-xs text-slate-500 mt-2 flex flex-wrap items-center gap-4">
              <span>
                Encounter ID: <strong className="font-mono text-slate-800">{patient.currentEncounterId}</strong>
              </span>
              <span>
                Ward: <strong className="text-slate-800">{patient.roomNumber}</strong>
              </span>
              <span>
                Attending: <strong className="text-slate-800">{patient.primaryDoctorName}</strong>
              </span>
              <span>
                Nurse: <strong className="text-slate-800">{patient.assignedNurseName || 'Unassigned'}</strong>
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors shadow-2xs"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            Print Patient Statement
          </button>
        </div>
      </div>

      {/* Navigation Tabs for Profile Subsections */}
      <div className="flex space-x-1 border-b border-slate-200 overflow-x-auto no-scrollbar bg-white p-2 rounded-2xl shadow-xs">
        {[
          { id: 'stay', label: '1. Hospital Stay & Policy', icon: Building2 },
          { id: 'itemized_bill', label: '2. Itemized Hospital Bill', icon: FileText },
          { id: 'payments', label: `3. Payment History (${transactions.length})`, icon: CreditCard },
          { id: 'insurance', label: '4. Insurance & Claims', icon: ShieldCheck },
          { id: 'discharge_settlement', label: '5. Discharge Settlement', icon: CheckCircle2 },
          { id: 'timeline', label: `6. Financial Timeline (${timelineEvents.length})`, icon: Clock }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBSECTION 1: HOSPITAL STAY & BILLING POLICY */}
      {activeTab === 'stay' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-600" />
                Hospital Stay & Bed Category Ledger
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Computed billable stay duration, bed classification rates, and institutional billing policy application.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
              <div>
                <span className="text-slate-500 block font-medium">Patient & Encounter:</span>
                <strong className="text-slate-900 text-sm">{patient.name}</strong>
                <span className="block font-mono text-[11px] text-slate-500 mt-0.5">
                  ID: {patient.id} · Enc: {patient.currentEncounterId}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block font-medium">Admission Timestamp:</span>
                <strong className="text-slate-900 font-mono text-sm">{patient.admissionDate}</strong>
                <span className="block text-[11px] text-slate-500 mt-0.5">
                  Admitted to {patient.roomNumber}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block font-medium">Discharge Timestamp:</span>
                <strong className="text-slate-900 font-mono text-sm">
                  {patient.dischargeDate || 'Active Stay (Inpatient)'}
                </strong>
                <span className="block text-[11px] text-emerald-700 font-semibold mt-0.5">
                  {patient.admissionStatus === 'admitted' ? 'Accruing Daily Charges' : 'Encounter Concluded'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block font-medium">Applied Hospital Policy:</span>
                <strong className="text-indigo-700 text-sm uppercase">
                  {billingPolicy.replace('_', ' ')} BILLING
                </strong>
                <span className="block text-[11px] text-slate-500 mt-0.5">
                  {billableUnits} Billable {billingPolicy === 'night' ? 'Nights' : 'Days'}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-bold border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Room / Ward Category</th>
                    <th className="py-3 px-3">Room Number</th>
                    <th className="py-3 px-3 text-right">Per-Day / Night Rate</th>
                    <th className="py-3 px-3 text-center">Billable Units</th>
                    <th className="py-3 px-3">Policy Calculation Rule</th>
                    <th className="py-3 px-3 text-right">Total Room Charges</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  <tr>
                    <td className="py-3.5 px-3 font-bold text-slate-900">
                      {patient.roomNumber.includes('ICU')
                        ? 'Intensive Care Unit (Critical Care)'
                        : patient.roomNumber.includes('Suite')
                        ? 'Executive Deluxe Suite'
                        : patient.roomNumber.includes('Ward 4B')
                        ? 'Semi-Private Step-down Ward'
                        : 'General Inpatient Ward'}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-700">{patient.roomNumber}</td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-800">
                      {formatCurrency(perDayRate)}
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-indigo-700">{billableUnits}</td>
                    <td className="py-3.5 px-3 text-slate-600">
                      {billingPolicy === 'calendar_day'
                        ? 'Calendar Day: Midnight boundary accrual'
                        : billingPolicy === 'night'
                        ? 'Per-Night: Number of overnight stays occupied'
                        : '24-Hour Rolling: Rolling elapsed blocks from admission timestamp'}
                    </td>
                    <td className="py-3.5 px-3 text-right font-black text-slate-900 text-sm">
                      {formatCurrency(totalRoomCharge)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 text-xs text-indigo-900 space-y-1">
              <span className="font-bold block">Hospital Governance Billing Note:</span>
              <p className="text-slate-600 leading-relaxed">
                {healthStore.getHospitalName()} room accruals are reconciled nightly at 00:00 UTC. Discharged encounters transition to final settlement ledger while patient chart remains archived in Clinical Records.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUBSECTION 2: COMPLETE ITEMIZED HOSPITAL BILL */}
      {activeTab === 'itemized_bill' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
            <div>
              <span className="text-xs text-slate-500 font-medium block">Institutional Hospital Bill:</span>
              <h3 className="text-xl font-black text-slate-900 font-mono tracking-tight">
                {invoice?.invoiceNumber || `INV-${patient.currentEncounterId.slice(-6)}`}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span>Issue Date: <strong>{invoice?.issueDate || patient.admissionDate.split('T')[0]}</strong></span>
              <span>Due Date: <strong>{invoice?.dueDate || 'On Discharge'}</strong></span>
              <span className="px-3 py-1 rounded-full font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Invoice Status: {invoice?.status || 'Active Accrual'}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 font-bold border-y border-slate-200">
                <tr>
                  <th className="py-3 px-3">Service Category</th>
                  <th className="py-3 px-3">Item Description</th>
                  <th className="py-3 px-3 text-center">Qty</th>
                  <th className="py-3 px-3 text-right">Unit Price</th>
                  <th className="py-3 px-3 text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {invoice?.items.map((it) => (
                  <tr key={it.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px]">
                        {it.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{it.description}</td>
                    <td className="py-3 px-3 text-center font-mono">{it.quantity}</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-600">{formatCurrency(it.unitPrice)}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{formatCurrency(it.totalAmount)}</td>
                  </tr>
                ))}

                {(!invoice || invoice.items.length === 0) && (
                  <tr>
                    <td className="py-3 px-3 font-bold text-slate-800">Room / Bed</td>
                    <td className="py-3 px-3 text-slate-700">Inpatient Bed Accommodation ({patient.roomNumber})</td>
                    <td className="py-3 px-3 text-center font-mono">{billableUnits}</td>
                    <td className="py-3 px-3 text-right font-mono">{formatCurrency(perDayRate)}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{formatCurrency(totalRoomCharge)}</td>
                  </tr>
                )}
              </tbody>

              <tfoot className="border-t-2 border-slate-200 text-xs">
                <tr>
                  <td colSpan={4} className="py-2.5 px-3 text-right font-semibold text-slate-600">
                    Gross Charges:
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900 font-mono">
                    {formatCurrency(grossBill)}
                  </td>
                </tr>

                {discountAmount > 0 && (
                  <tr>
                    <td colSpan={4} className="py-1.5 px-3 text-right font-semibold text-emerald-700">
                      Approved Discounts / Institutional Adjustments ({invoice?.discountReason || 'Subsidy'}):
                    </td>
                    <td className="py-1.5 px-3 text-right font-bold text-emerald-700 font-mono">
                      -{formatCurrency(discountAmount)}
                    </td>
                  </tr>
                )}

                <tr className="bg-slate-50 font-black text-sm">
                  <td colSpan={4} className="py-3 px-3 text-right text-slate-900">
                    Net Invoice Amount:
                  </td>
                  <td className="py-3 px-3 text-right text-indigo-900 font-mono text-base">
                    {formatCurrency(netBill)}
                  </td>
                </tr>

                <tr>
                  <td colSpan={4} className="py-2 px-3 text-right text-slate-600 font-medium">
                    Third-Party Insurance Responsibility:
                  </td>
                  <td className="py-2 px-3 text-right text-blue-800 font-bold font-mono">
                    {formatCurrency(insResp)}
                  </td>
                </tr>

                <tr>
                  <td colSpan={4} className="py-2 px-3 text-right text-slate-600 font-medium">
                    Patient Co-pay Responsibility:
                  </td>
                  <td className="py-2 px-3 text-right text-slate-900 font-bold font-mono">
                    {formatCurrency(patResp)}
                  </td>
                </tr>

                <tr className="border-t border-slate-200">
                  <td colSpan={4} className="py-2 px-3 text-right text-emerald-800 font-bold">
                    Total Amount Actually Paid:
                  </td>
                  <td className="py-2 px-3 text-right text-emerald-800 font-black font-mono">
                    {formatCurrency(totalPaid)}
                  </td>
                </tr>

                <tr className="bg-amber-50/60 font-black text-sm border-t border-amber-200">
                  <td colSpan={4} className="py-3 px-3 text-right text-amber-950">
                    Remaining Outstanding Balance:
                  </td>
                  <td className="py-3 px-3 text-right text-amber-950 font-mono text-base">
                    {formatCurrency(outstandingBal)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* SUBSECTION 3: COMPLETE PAYMENT HISTORY (Support multiple payments against same bill) */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  Complete Payment History & Transaction Register
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Every transaction recorded against invoice {invoice?.invoiceNumber || patient.currentEncounterId}. Supports multiple payments across UPI, Card, NetBanking & Cash.
                </p>
              </div>
              <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
                Total Collections: {formatCurrency(totalPaid)}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[900px]">
                <thead className="bg-slate-50 text-slate-600 font-bold border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Transaction ID</th>
                    <th className="py-3 px-3">Receipt #</th>
                    <th className="py-3 px-3">Date & Time</th>
                    <th className="py-3 px-3 text-right">Amount</th>
                    <th className="py-3 px-3">Payment Method</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3">Invoice #</th>
                    <th className="py-3 px-3">Reference</th>
                    <th className="py-3 px-3">Recorded By</th>
                    <th className="py-3 px-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {transactions.map((txn) => {
                    const rcpt = receipts.find((r) => r.transactionId === txn.id || r.receiptNumber === txn.receiptNumber);
                    return (
                      <tr
                        key={txn.id}
                        onClick={() => setSelectedTxn(txn)}
                        className="hover:bg-indigo-50/50 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">{txn.id}</td>
                        <td className="py-3 px-3 font-mono text-indigo-700 font-semibold">{txn.receiptNumber || 'N/A'}</td>
                        <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{txn.date}</td>
                        <td className="py-3 px-3 text-right font-mono font-black text-slate-900">{formatCurrency(txn.amount)}</td>
                        <td className="py-3 px-3 font-semibold text-slate-800">{txn.paymentMethod}</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            txn.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {txn.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-600">{txn.invoiceNumber || invoice?.invoiceNumber}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-500 max-w-[140px] truncate">{txn.paymentReference}</td>
                        <td className="py-3 px-3 text-slate-600">{txn.recordedBy}</td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (rcpt) onOpenReceipt(rcpt);
                              else setSelectedTxn(txn);
                            }}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition-colors"
                          >
                            Inspect →
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-slate-400">
                        No financial payment transactions recorded yet for this invoice.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal / Panel for Detailed Transaction Record */}
          {selectedTxn && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 text-xs animate-in fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-indigo-600" />
                    Transaction Record Detail
                  </h3>
                  <button
                    onClick={() => setSelectedTxn(null)}
                    className="text-slate-400 hover:text-slate-700 font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Transaction ID:</span>
                    <strong className="font-mono text-slate-900">{selectedTxn.id}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Receipt Number:</span>
                    <strong className="font-mono text-indigo-700">{selectedTxn.receiptNumber || 'None'}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Timestamp:</span>
                    <strong className="text-slate-800">{selectedTxn.date}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Amount Collected:</span>
                    <strong className="text-emerald-700 font-black text-sm">{formatCurrency(selectedTxn.amount)}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Payment Method:</span>
                    <strong className="text-slate-900">{selectedTxn.paymentMethod}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Transaction Status:</span>
                    <span className="px-2 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {selectedTxn.status}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Invoice Number:</span>
                    <strong className="font-mono text-slate-900">{selectedTxn.invoiceNumber || invoice?.invoiceNumber}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Encounter ID:</span>
                    <strong className="font-mono text-slate-700">{selectedTxn.encounterId || patient.currentEncounterId}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Payment Reference:</span>
                    <strong className="font-mono text-slate-800 break-all">{selectedTxn.paymentReference || 'N/A'}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Recorded By:</span>
                    <strong className="text-slate-900">{selectedTxn.recordedBy}</strong>
                  </div>
                  {selectedTxn.notes && (
                    <div className="pt-2 text-slate-500">
                      <span className="block font-medium text-slate-700">Audit Notes:</span>
                      {selectedTxn.notes}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => setSelectedTxn(null)}
                    className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBSECTION 4: INSURANCE & CLAIMS */}
      {activeTab === 'insurance' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              Third-Party Health Insurance Policy & Cashless Claims
            </h3>
            {insuranceClaim && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                Claim Status: {insuranceClaim.status}
              </span>
            )}
          </div>

          {insuranceClaim ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-500 block font-medium">Insurer Name:</span>
                  <strong className="text-slate-900 text-sm">{insuranceClaim.insurerName}</strong>
                  <span className="block font-mono text-[11px] text-slate-400 mt-0.5">
                    {insuranceClaim.policyNumberMasked}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block font-medium">Claim ID:</span>
                  <strong className="font-mono text-slate-900 text-sm">{insuranceClaim.claimNumber}</strong>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    Encounter: {insuranceClaim.encounterId}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block font-medium">Approved Amount:</span>
                  <strong className="text-indigo-800 text-sm font-black">{formatCurrency(insuranceClaim.approvedAmount)}</strong>
                  <span className="block text-[11px] text-slate-400 mt-0.5">
                    Submitted: {formatCurrency(insuranceClaim.claimAmount)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block font-medium">Actually Received:</span>
                  <strong className="text-emerald-700 text-sm font-black">{formatCurrency(insuranceClaim.amountReceived)}</strong>
                  <span className="block text-[11px] text-amber-700 font-semibold mt-0.5">
                    {insuranceClaim.amountReceived < insuranceClaim.approvedAmount ? 'Pending Bank Credit' : 'Fully Settled'}
                  </span>
                </div>
              </div>

              {/* Document checklist */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 text-xs">
                <span className="font-bold text-slate-800 uppercase tracking-wider block">
                  Mandatory Insurance Document Checklist:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-medium text-slate-700">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${insuranceClaim.documentChecklist?.policyCopyVerified ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Insurance Card / Policy Copy</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${insuranceClaim.documentChecklist?.hospitalBillsAttached ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Itemized Hospital Bills</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${insuranceClaim.documentChecklist?.dischargeSummaryAttached ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Discharge Summary</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${insuranceClaim.documentChecklist?.itemizedPharmacyBreakdown ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Pharmacy Dispense Breakdown</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${insuranceClaim.documentChecklist?.preAuthApprovalLetter ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Pre-Authorization Letter</span>
                  </div>
                </div>
              </div>

              {/* Claim History */}
              {insuranceClaim.auditHistory && insuranceClaim.auditHistory.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Claim Adjudication Log:</h4>
                  <div className="space-y-2">
                    {insuranceClaim.auditHistory.map((ah) => (
                      <div key={ah.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-800">{ah.previousStatus} → {ah.newStatus}</span>
                          <p className="text-slate-500 mt-0.5">{ah.reason || 'Adjudication updated'}</p>
                        </div>
                        <div className="text-right text-[11px] text-slate-400">
                          <div>{ah.updatedBy}</div>
                          <div>{ah.timestamp.split('T')[0]}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs">
              No insurance claim on record for this encounter. Patient is enrolled under Direct Self-Pay.
            </div>
          )}
        </div>
      )}

      {/* SUBSECTION 5: DISCHARGE SETTLEMENT */}
      {activeTab === 'discharge_settlement' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                Discharge Financial Settlement & Account Clearance
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Reconciliation of all billing, advance deposits, patient payments, insurance receipts, and refunds upon patient discharge.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                patient.admissionStatus === 'post_discharge'
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}>
                Clinical: {patient.admissionStatus === 'post_discharge' ? 'Discharged' : 'Active Inpatient'}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                outstandingBal === 0
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}>
                Financial: {outstandingBal === 0 ? 'Account Settled' : 'Unsettled Balance'}
              </span>
            </div>
          </div>

          {/* 8 Specific Discharge Settlement Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* 1. Final Bill */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 font-medium block">1. Final Net Bill</span>
              <span className="text-xl font-black text-slate-900 block mt-1">{formatCurrency(netBill)}</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Gross: {formatCurrency(grossBill)}</span>
            </div>

            {/* 2. Advance / Deposit Applied */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 font-medium block">2. Advance Deposit Applied</span>
              <span className="text-xl font-black text-indigo-800 block mt-1">{formatCurrency(advanceApplied)}</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Total Deposited: {formatCurrency(advanceTotal)}</span>
            </div>

            {/* 3. Patient Payments Received */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 font-medium block">3. Patient Payments Received</span>
              <span className="text-xl font-black text-emerald-800 block mt-1">{formatCurrency(patPaid)}</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Responsibility: {formatCurrency(patResp)}</span>
            </div>

            {/* 4. Insurance Amount Actually Received */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 font-medium block">4. Insurance Actually Received</span>
              <span className="text-xl font-black text-blue-800 block mt-1">{formatCurrency(insPaid)}</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Remitted to Hospital Account</span>
            </div>

            {/* 5. Insurance Amount Approved but Unpaid */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 font-medium block">5. Insurance Approved Unpaid</span>
              <span className="text-xl font-black text-purple-800 block mt-1">
                {formatCurrency(Math.max(0, insResp - insPaid))}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Awaiting Insurer Remittance</span>
            </div>

            {/* 6. Refunds */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 font-medium block">6. Processed Refunds</span>
              <span className="text-xl font-black text-rose-800 block mt-1">{formatCurrency(refundsPaid)}</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Returned to Patient / Payee</span>
            </div>

            {/* 7. Remaining Outstanding Balance */}
            <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200">
              <span className="text-amber-900 font-bold block">7. Remaining Balance Owed</span>
              <span className="text-xl font-black text-amber-950 block mt-1">{formatCurrency(outstandingBal)}</span>
              <span className="text-[10px] text-amber-800 font-semibold mt-0.5 block">
                {outstandingBal === 0 ? 'Clearance Issued' : 'Due for Settlement'}
              </span>
            </div>

            {/* 8. Final Financial Settlement Status */}
            <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-200">
              <span className="text-indigo-900 font-bold block">8. Settlement Status</span>
              <span className="text-lg font-black text-indigo-950 block mt-1">
                {outstandingBal === 0 ? 'Fully Settled' : invoice?.status || 'Partially Paid'}
              </span>
              <span className="text-[10px] text-indigo-800 font-semibold mt-0.5 block">Institutional Clearance</span>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-1">
            <span className="font-bold text-slate-800 block">Independent Healthcare Governance Standard:</span>
            <p>
              Under St. Jude Metropolitan Medical Center clinical policies, a patient may be clinically discharged based on medical clearance while financial account settlement continues independently through institutional receivables and TPA insurance reconciliation.
            </p>
          </div>
        </div>
      )}

      {/* SUBSECTION 6: CHRONOLOGICAL FINANCIAL TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              Chronological Financial Timeline & Verification Audit Log
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sequence of invoice generation, deposits, payments, receipt reviews, insurance claims, refunds, and discharge events.
            </p>
          </div>

          <div className="relative pl-8 space-y-6 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
            {timelineEvents.map((evt) => {
              const dotColor =
                evt.type === 'payment'
                  ? 'bg-emerald-600 ring-emerald-100'
                  : evt.type === 'advance'
                  ? 'bg-teal-600 ring-teal-100'
                  : evt.type === 'insurance'
                  ? 'bg-blue-600 ring-blue-100'
                  : evt.type === 'refund'
                  ? 'bg-rose-600 ring-rose-100'
                  : evt.type === 'receipt_review'
                  ? 'bg-purple-600 ring-purple-100'
                  : evt.type === 'discharge'
                  ? 'bg-slate-900 ring-slate-200'
                  : 'bg-indigo-600 ring-indigo-100';

              return (
                <div key={evt.id} className="relative group">
                  <span
                    className={`absolute -left-8 top-1.5 w-3 h-3 rounded-full ${dotColor} ring-4 transition-all`}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{evt.title}</span>
                      {evt.badge && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${evt.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                          {evt.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{evt.date}</span>
                  </div>

                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{evt.description}</p>

                  {evt.amount !== undefined && (
                    <div className="mt-1 font-mono font-bold text-xs text-slate-800">
                      Amount: {formatCurrency(evt.amount)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
