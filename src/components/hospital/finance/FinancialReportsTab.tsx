import React, { useState } from 'react';
import {
  PieChart,
  BarChart3,
  TrendingUp,
  Download,
  Calendar,
  DollarSign,
  FileText,
  Printer,
  Layers,
  ArrowRight
} from 'lucide-react';
import { PatientInvoice, HospitalExpense, FinancialTransaction, HospitalReceipt, InsuranceClaim } from '../../../types';

interface FinancialReportsTabProps {
  invoices: PatientInvoice[];
  expenses: HospitalExpense[];
  transactions: FinancialTransaction[];
  receipts: HospitalReceipt[];
  claims: InsuranceClaim[];
  period: string;
}

export const FinancialReportsTab: React.FC<FinancialReportsTabProps> = ({
  invoices,
  expenses,
  transactions,
  receipts,
  claims,
  period
}) => {
  const [selectedReport, setSelectedReport] = useState<string>('daily_summary');

  const formatCurrency = (val: number) => '₹' + val.toLocaleString('en-IN');

  const totalGrossBilled = invoices.reduce((sum, inv) => sum + inv.grossAmount, 0);
  const totalNetBilled = invoices.reduce((sum, inv) => sum + inv.netAmount, 0);
  const totalDiscounts = invoices.reduce((sum, inv) => sum + inv.discountAmount, 0);
  const totalPatientCollections = receipts.reduce((sum, r) => sum + r.amount, 0);
  const totalInsuranceSettled = claims.reduce((sum, c) => sum + c.amountReceived, 0);
  const totalOperatingExpenses = expenses.filter((e) => e.status === 'Completed').reduce((sum, e) => sum + e.amount, 0);
  const totalPatientReceivables = invoices.reduce((sum, inv) => sum + inv.outstandingBalance, 0);
  const totalInsuranceReceivables = claims.reduce((sum, c) => sum + Math.max(0, c.approvedAmount - c.amountReceived), 0);

  const handleExportCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportSummary = () => {
    handleExportCSV('AegisHealth_Executive_Financial_Summary', ['Metric', 'Amount (INR)', 'Notes'], [
      ['Gross Billed Revenue', totalGrossBilled, 'All 85 registered patient accounts'],
      ['Total Approved Discounts', totalDiscounts, 'Senior citizen and hospital charity subsidies'],
      ['Net Billed Revenue', totalNetBilled, 'Gross minus discounts'],
      ['Total Patient Collections', totalPatientCollections, 'Verified electronic and cashier receipts'],
      ['Total Insurance Settlements', totalInsuranceSettled, 'Direct insurer NEFT payments'],
      ['Total Operating Expenses', totalOperatingExpenses, 'Paid vendor, supply and utility expenses'],
      ['Net Operating Cash Flow', totalPatientCollections + totalInsuranceSettled - totalOperatingExpenses, 'Incoming minus outgoing'],
      ['Patient Accounts Receivable', totalPatientReceivables, 'Outstanding balance on invoices'],
      ['Insurance Receivables', totalInsuranceReceivables, 'Approved claims pending payment']
    ]);
  };

  const reportsList = [
    { id: 'daily_summary', title: 'Executive Financial Summary', desc: 'Overall balance sheet, total collections, expenses & net cash flow' },
    { id: 'outstanding_balances', title: 'Patient Outstanding Balances Report', desc: 'Itemized list of patients with active unpaid balances' },
    { id: 'unsettled_discharges', title: 'Discharged Patients with Unsettled Bills', desc: 'Encounter closed but invoice pending or partially paid' },
    { id: 'insurance_claims', title: 'Insurance Claims & Receivables Audit', desc: 'TPA submissions, approvals, reimbursements and uncollected balances' },
    { id: 'expenses_breakdown', title: 'Department & Category Expenses Report', desc: 'Operating outflows sorted by supplier and expense category' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            Institutional Financial Reports & Audit Export
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit-grade reporting across patient billings, operating outflows, and third-party reimbursements
          </p>
        </div>

        <button
          onClick={handleExportSummary}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition-colors shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          Export Executive CSV
        </button>
      </div>

      {/* Report Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          {reportsList.map((rep) => (
            <div
              key={rep.id}
              onClick={() => setSelectedReport(rep.id)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedReport === rep.id
                  ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-400'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <h4 className="text-xs font-bold text-slate-900">{rep.title}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">{rep.desc}</p>
            </div>
          ))}
        </div>

        {/* Report Display Area */}
        <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          {selectedReport === 'daily_summary' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <h4 className="text-sm font-bold text-slate-900">Executive Summary Table</h4>
                <button onClick={() => window.print()} className="text-xs text-indigo-600 font-semibold flex items-center gap-1">
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 px-3 text-slate-600">Total Gross Billings</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">{formatCurrency(totalGrossBilled)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 text-slate-600">Discounts & Subsidies</td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-700">-{formatCurrency(totalDiscounts)}</td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="py-2.5 px-3 text-slate-900">Net Billed Revenue</td>
                      <td className="py-2.5 px-3 text-right font-black text-indigo-900">{formatCurrency(totalNetBilled)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 text-slate-600">Actual Patient Collections</td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-700">{formatCurrency(totalPatientCollections)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 text-slate-600">Insurance Reimbursements Received</td>
                      <td className="py-2.5 px-3 text-right font-bold text-blue-700">{formatCurrency(totalInsuranceSettled)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 text-slate-600">Hospital Operating Outflows</td>
                      <td className="py-2.5 px-3 text-right font-bold text-rose-700">-{formatCurrency(totalOperatingExpenses)}</td>
                    </tr>
                    <tr className="bg-slate-900 text-white font-bold">
                      <td className="py-3 px-3">Net Operating Cash Flow</td>
                      <td className="py-3 px-3 text-right font-black text-emerald-400">
                        {formatCurrency(totalPatientCollections + totalInsuranceSettled - totalOperatingExpenses)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedReport === 'outstanding_balances' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">Unpaid Patient Balances</h4>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold sticky top-0">
                    <tr>
                      <th className="py-2 px-2">Patient</th>
                      <th className="py-2 px-2">Invoice</th>
                      <th className="py-2 px-2 text-right">Net Bill</th>
                      <th className="py-2 px-2 text-right">Outstanding</th>
                      <th className="py-2 px-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.filter((i) => i.outstandingBalance > 0).map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-2 px-2 font-bold text-slate-900">{inv.patientName}</td>
                        <td className="py-2 px-2 font-mono text-slate-500">{inv.invoiceNumber}</td>
                        <td className="py-2 px-2 text-right">{formatCurrency(inv.netAmount)}</td>
                        <td className="py-2 px-2 text-right font-black text-amber-900">{formatCurrency(inv.outstandingBalance)}</td>
                        <td className="py-2 px-2 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-50 text-amber-800 font-bold">
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedReport === 'unsettled_discharges' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">Discharged Patients with Unsettled Accounts</h4>
              <p className="text-xs text-slate-500">
                Patients clinically discharged whose bills are either pending insurer clearance or patient co-pay
              </p>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold sticky top-0">
                    <tr>
                      <th className="py-2 px-2">Patient</th>
                      <th className="py-2 px-2">Discharged On</th>
                      <th className="py-2 px-2 text-right">Outstanding</th>
                      <th className="py-2 px-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.filter((i) => i.dischargeDate && i.outstandingBalance > 0).map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-2 px-2 font-bold text-slate-900">{inv.patientName}</td>
                        <td className="py-2 px-2 text-slate-500">{inv.dischargeDate}</td>
                        <td className="py-2 px-2 text-right font-black text-rose-800">{formatCurrency(inv.outstandingBalance)}</td>
                        <td className="py-2 px-2 text-center font-bold text-amber-700">{inv.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedReport === 'insurance_claims' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">TPA Claims Audit Stream</h4>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold sticky top-0">
                    <tr>
                      <th className="py-2 px-2">Insurer</th>
                      <th className="py-2 px-2">Claim ID</th>
                      <th className="py-2 px-2 text-right">Approved</th>
                      <th className="py-2 px-2 text-right">Received</th>
                      <th className="py-2 px-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {claims.map((clm) => (
                      <tr key={clm.id}>
                        <td className="py-2 px-2 font-medium text-slate-800">{clm.insurerName}</td>
                        <td className="py-2 px-2 font-mono text-slate-500">{clm.claimNumber}</td>
                        <td className="py-2 px-2 text-right font-bold text-indigo-700">{formatCurrency(clm.approvedAmount)}</td>
                        <td className="py-2 px-2 text-right font-black text-emerald-700">{formatCurrency(clm.amountReceived)}</td>
                        <td className="py-2 px-2 text-center font-bold text-slate-700">{clm.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedReport === 'expenses_breakdown' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">Hospital Operating Expense Breakdown</h4>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold sticky top-0">
                    <tr>
                      <th className="py-2 px-2">Category</th>
                      <th className="py-2 px-2">Payee</th>
                      <th className="py-2 px-2">Reference</th>
                      <th className="py-2 px-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {expenses.map((e) => (
                      <tr key={e.id}>
                        <td className="py-2 px-2 font-bold text-slate-800">{e.category}</td>
                        <td className="py-2 px-2 text-slate-700">{e.supplierOrPayee}</td>
                        <td className="py-2 px-2 font-mono text-slate-400">{e.invoiceReference}</td>
                        <td className="py-2 px-2 text-right font-black text-rose-800">{formatCurrency(e.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
