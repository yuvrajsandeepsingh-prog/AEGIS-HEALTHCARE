import React, { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  Printer,
  ChevronRight,
  DollarSign,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X
} from 'lucide-react';
import { PatientInvoice, Patient } from '../../../types';

interface PatientBillingInvoicesTabProps {
  invoices: PatientInvoice[];
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
}

export const PatientBillingInvoicesTab: React.FC<PatientBillingInvoicesTabProps> = ({
  invoices,
  patients,
  onSelectPatient
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<PatientInvoice | null>(null);

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  const patientMap = new Map<string, Patient>();
  patients.forEach((p) => patientMap.set(p.id, p));

  const filteredInvoices = invoices.filter((inv) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      inv.invoiceNumber.toLowerCase().includes(q) ||
      inv.patientName.toLowerCase().includes(q) ||
      inv.encounterId.toLowerCase().includes(q) ||
      inv.patientId.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.netAmount, 0);
  const totalCollected = invoices.reduce((sum, inv) => sum + inv.amountPaidByPatient + inv.amountPaidByInsurance, 0);
  const totalOutstanding = invoices.reduce((sum, inv) => sum + inv.outstandingBalance, 0);
  const totalInsurancePending = invoices.reduce((sum, inv) => {
    const unreceived = Math.max(0, inv.insuranceResponsibility - inv.amountPaidByInsurance);
    return sum + unreceived;
  }, 0);

  const handlePrintModal = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header and Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Invoiced</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="text-2xl font-black text-slate-900 mt-2 block">{formatCurrency(totalInvoiced)}</span>
          <span className="text-[11px] text-slate-400 mt-1 block">{invoices.length} Issued Invoices</span>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Collections Settled</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-emerald-700 mt-2 block">{formatCurrency(totalCollected)}</span>
          <span className="text-[11px] text-emerald-600 mt-1 block">Patient + Insurance Receipts</span>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Insurance Pending</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-2xl font-black text-blue-700 mt-2 block">{formatCurrency(totalInsurancePending)}</span>
          <span className="text-[11px] text-blue-600 mt-1 block">Awaiting TPA Settlement</span>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Outstanding Invoices</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-2xl font-black text-amber-900 mt-2 block">{formatCurrency(totalOutstanding)}</span>
          <span className="text-[11px] text-amber-700 mt-1 block">Active Patient Balances</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by invoice number (e.g. INV-2026), patient name, encounter ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
          >
            <option value="all">All Invoice Statuses</option>
            <option value="Paid">Paid in Full</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Pending">Pending Payment</option>
            <option value="Overdue">Overdue</option>
            <option value="Insurance Pending">Insurance Pending</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Patient / Encounter</th>
                <th className="py-3 px-4 text-right">Gross Bill</th>
                <th className="py-3 px-4 text-right">Discount</th>
                <th className="py-3 px-4 text-right">Net Bill</th>
                <th className="py-3 px-4 text-right">Paid (Patient)</th>
                <th className="py-3 px-4 text-right">Paid (Insurance)</th>
                <th className="py-3 px-4 text-right">Outstanding</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredInvoices.map((inv) => {
                const patient = patientMap.get(inv.patientId);

                return (
                  <tr
                    key={inv.id}
                    onClick={() => setSelectedInvoice(inv)}
                    className="hover:bg-indigo-50/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {inv.issueDate}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{inv.patientName}</div>
                      <div className="font-mono text-[11px] text-slate-400">{inv.encounterId}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                      {formatCurrency(inv.grossAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-500">
                      {inv.discountAmount > 0 ? (
                        <span className="text-rose-600">-{formatCurrency(inv.discountAmount)}</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(inv.netAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700">
                      {inv.amountPaidByPatient > 0 ? formatCurrency(inv.amountPaidByPatient) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-blue-700">
                      {inv.amountPaidByInsurance > 0 ? formatCurrency(inv.amountPaidByInsurance) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-amber-900">
                      {formatCurrency(inv.outstandingBalance)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : inv.status === 'Partially Paid'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : inv.status === 'Overdue'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : inv.status === 'Insurance Pending'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="View Itemized Breakdown"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {patient && (
                          <button
                            onClick={() => onSelectPatient(patient)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          >
                            Profile
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Itemized Invoice Inspection Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-white/10 rounded-md text-indigo-200">
                    {selectedInvoice.invoiceNumber}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      selectedInvoice.status === 'Paid'
                        ? 'bg-emerald-400/20 text-emerald-300'
                        : selectedInvoice.status === 'Partially Paid'
                        ? 'bg-blue-400/20 text-blue-300'
                        : 'bg-amber-400/20 text-amber-300'
                    }`}
                  >
                    {selectedInvoice.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold mt-1">{selectedInvoice.patientName}</h3>
                <p className="text-xs text-slate-400 font-mono">
                  Encounter: {selectedInvoice.encounterId} · Issued: {selectedInvoice.issueDate}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintModal}
                  className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                  title="Print Bill"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Line Items Breakdown */}
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Itemized Clinical & Stay Charges
              </h4>

              <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
                {selectedInvoice.items.map((item) => (
                  <div key={item.id} className="p-3 text-xs flex items-center justify-between hover:bg-slate-50">
                    <div>
                      <span className="text-[10px] font-bold text-indigo-600 block uppercase">
                        {item.category}
                      </span>
                      <span className="font-semibold text-slate-800">{item.description}</span>
                      <span className="block text-[10px] text-slate-400">
                        Qty: {item.quantity} × {formatCurrency(item.unitPrice)}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {formatCurrency(item.totalAmount)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Summary Calculations */}
              <div className="p-4 bg-slate-50 rounded-2xl space-y-2 text-xs font-medium">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Hospital Bill:</span>
                  <span className="font-mono">{formatCurrency(selectedInvoice.grossAmount)}</span>
                </div>

                {selectedInvoice.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount / Community Subsidy ({selectedInvoice.discountReason || 'Authorized'}):</span>
                    <span className="font-mono">-{formatCurrency(selectedInvoice.discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-2 text-sm">
                  <span>Net Payable Amount:</span>
                  <span className="font-mono">{formatCurrency(selectedInvoice.netAmount)}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 text-slate-600 border-t border-slate-200">
                  <div>
                    <span>Insurance Responsibility:</span>
                    <span className="font-mono font-semibold block text-indigo-700">
                      {formatCurrency(selectedInvoice.insuranceResponsibility)}
                    </span>
                  </div>
                  <div>
                    <span>Patient Responsibility:</span>
                    <span className="font-mono font-semibold block text-slate-800">
                      {formatCurrency(selectedInvoice.patientResponsibility)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-center">
                  <div className="p-2 bg-emerald-50 rounded-xl">
                    <span className="text-[10px] text-emerald-800 font-bold block">Patient Paid</span>
                    <span className="font-mono font-bold text-emerald-700 text-xs">
                      {formatCurrency(selectedInvoice.amountPaidByPatient)}
                    </span>
                  </div>
                  <div className="p-2 bg-blue-50 rounded-xl">
                    <span className="text-[10px] text-blue-800 font-bold block">Insurance Paid</span>
                    <span className="font-mono font-bold text-blue-700 text-xs">
                      {formatCurrency(selectedInvoice.amountPaidByInsurance)}
                    </span>
                  </div>
                  <div className="p-2 bg-amber-50 rounded-xl">
                    <span className="text-[10px] text-amber-900 font-bold block">Outstanding</span>
                    <span className="font-mono font-black text-amber-900 text-xs">
                      {formatCurrency(selectedInvoice.outstandingBalance)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-400">Payment Due: {selectedInvoice.dueDate}</span>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl"
              >
                Close Breakdown
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
