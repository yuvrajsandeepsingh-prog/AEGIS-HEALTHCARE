import React, { useState, useMemo } from 'react';
import {
  TrendingDown,
  Plus,
  Search,
  Filter,
  DollarSign,
  Download,
  AlertTriangle,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  CreditCard
} from 'lucide-react';
import { HospitalExpense, ExpenseCategory, SupplierPayable, PaymentMethod } from '../../../types';

interface HospitalExpensesTabProps {
  expenses: HospitalExpense[];
  supplierPayables: SupplierPayable[];
  onAddExpense: (expense: Omit<HospitalExpense, 'id'>) => void;
  onRecordSupplierPayment: (payableId: string, amount: number) => void;
  recordedByName: string;
}

export const HospitalExpensesTab: React.FC<HospitalExpensesTabProps> = ({
  expenses,
  supplierPayables,
  onAddExpense,
  onRecordSupplierPayment,
  recordedByName
}) => {
  const [subTab, setSubTab] = useState<'expenses' | 'supplier_payables'>('expenses');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New expense form state
  const [newCategory, setNewCategory] = useState<ExpenseCategory>('Medical Supplies');
  const [newDescription, setNewDescription] = useState('');
  const [newSupplier, setNewSupplier] = useState('');
  const [newDepartment, setNewDepartment] = useState('Operating Theatres & Surgical');
  const [newAmount, setNewAmount] = useState('');
  const [newMethod, setNewMethod] = useState<PaymentMethod>('Bank Transfer');
  const [newRef, setNewRef] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  const totalPaidExpenses = expenses
    .filter((e) => e.status === 'Completed')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalPendingExpenses = expenses
    .filter((e) => e.status === 'Pending')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalSupplierPayablesOutstanding = supplierPayables.reduce(
    (sum, sp) => sum + sp.outstandingPayable,
    0
  );

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        e.id.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.supplierOrPayee.toLowerCase().includes(q) ||
        e.invoiceReference.toLowerCase().includes(q) ||
        (e.transactionId && e.transactionId.toLowerCase().includes(q)) ||
        (e.department && e.department.toLowerCase().includes(q)) ||
        e.recordedBy.toLowerCase().includes(q);

      const matchesCat = categoryFilter === 'all' || e.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || e.status === statusFilter;

      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [expenses, search, categoryFilter, statusFilter]);

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAmount || isNaN(Number(newAmount))) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const txnRef = `TXN-EXP-${Date.now().toString().slice(-7)}`;

    onAddExpense({
      expenseDate: todayStr,
      paymentDate: todayStr,
      category: newCategory,
      description: newDescription,
      supplierOrPayee: newSupplier,
      department: newDepartment,
      amount: Number(newAmount),
      paymentMethod: newMethod,
      transactionId: txnRef,
      status: 'Completed',
      invoiceReference: newRef || `SUP-INV-${Date.now().toString().slice(-6)}`,
      recordedBy: recordedByName,
      notes: newNotes
    });

    setIsAddModalOpen(false);
    setNewDescription('');
    setNewSupplier('');
    setNewDepartment('Operating Theatres & Surgical');
    setNewAmount('');
    setNewRef('');
    setNewNotes('');
  };

  const handleExportCSV = () => {
    const headers = [
      'Expense ID',
      'Expense Date',
      'Payment Date',
      'Category',
      'Description',
      'Supplier / Payee',
      'Department',
      'Amount',
      'Payment Method',
      'Transaction Ref',
      'Invoice Document Ref',
      'Status',
      'Recorded By'
    ];

    const rows = filteredExpenses.map((e) => [
      e.id,
      e.expenseDate,
      e.paymentDate || (e.status === 'Completed' ? e.expenseDate : 'Pending'),
      `"${e.category}"`,
      `"${e.description.replace(/"/g, '""')}"`,
      `"${e.supplierOrPayee.replace(/"/g, '""')}"`,
      `"${e.department || 'Hospital Operations'}"`,
      e.amount,
      e.paymentMethod,
      e.transactionId || `TXN-${e.id.toUpperCase()}`,
      e.invoiceReference,
      e.status,
      `"${e.recordedBy}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Hospital_Expenses_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Total Paid Operating Outflow</span>
          <span className="text-2xl font-black text-rose-700 block mt-1">
            {formatCurrency(totalPaidExpenses)}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Completed Bank & Gateway Payments</span>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Pending Expenses / Approvals</span>
          <span className="text-2xl font-black text-amber-700 block mt-1">
            {formatCurrency(totalPendingExpenses)}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Awaiting Verification Prior to Settlement</span>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Supplier Payables Liabilities</span>
          <span className="text-2xl font-black text-indigo-900 block mt-1">
            {formatCurrency(totalSupplierPayablesOutstanding)}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Institutional Vendor Accounts</span>
        </div>
      </div>

      {/* Subtab Switcher & Actions */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab('expenses')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'expenses'
                ? 'bg-indigo-600 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Operating Expenses ({expenses.length})
          </button>
          <button
            onClick={() => setSubTab('supplier_payables')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'supplier_payables'
                ? 'bg-indigo-600 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Supplier Payables Register ({supplierPayables.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          {subTab === 'expenses' && (
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              Export Expenses CSV
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Record Operating Expense
          </button>
        </div>
      </div>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateExpense}
            className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4 text-xs animate-in fade-in"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-rose-600" />
                Record New Hospital Operating Expense
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Expense Category:</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Medical Supplies">Medical Supplies</option>
                  <option value="Pharmacy Stock">Pharmacy Stock</option>
                  <option value="Laboratory Services">Laboratory Services</option>
                  <option value="Equipment & Maintenance">Equipment & Maintenance</option>
                  <option value="Utilities & Facilities">Utilities & Facilities</option>
                  <option value="Payroll & Clinical Staff">Payroll & Clinical Staff</option>
                  <option value="Administration & Compliance">Administration & Compliance</option>
                  <option value="Other Operating Expenses">Other Operating Expenses</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Amount (₹):</label>
                <input
                  required
                  type="number"
                  placeholder="e.g. 45000"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Supplier or Payee Name:</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Medtronic, Linde Gas..."
                  value={newSupplier}
                  onChange={(e) => setNewSupplier(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Department:</label>
                <input
                  type="text"
                  placeholder="e.g. ICU, OT, Pharmacy, Radiology..."
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Description / Clinical Purpose:</label>
              <input
                required
                type="text"
                placeholder="e.g. Emergency CR-cassettes, sterile laparoscopy packs..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Payment Method:</label>
                <select
                  value={newMethod}
                  onChange={(e) => setNewMethod(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                  <option value="Credit Card">Corporate Credit Card</option>
                  <option value="Cheque">Hospital Cheque</option>
                  <option value="Cash">Petty Cash</option>
                  <option value="UPI">Institutional UPI</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Supplier Invoice Number:</label>
                <input
                  type="text"
                  placeholder="e.g. SUP-2026-904"
                  value={newRef}
                  onChange={(e) => setNewRef(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Audit Notes:</label>
              <textarea
                rows={2}
                placeholder="Optional administrative justification notes..."
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs"
              >
                Record Expense
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subtab 1: Operating Expenses Table (all 13 required columns) */}
      {subTab === 'expenses' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden space-y-0">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by expense ID, description, payee, department, reference, recorded by..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 font-medium text-xs"
              >
                <option value="all">All Categories</option>
                <option value="Medical Supplies">Medical Supplies</option>
                <option value="Pharmacy Stock">Pharmacy Stock</option>
                <option value="Laboratory Services">Laboratory Services</option>
                <option value="Equipment & Maintenance">Equipment & Maintenance</option>
                <option value="Utilities & Facilities">Utilities & Facilities</option>
                <option value="Payroll & Clinical Staff">Payroll & Staff</option>
                <option value="Administration & Compliance">Administration</option>
                <option value="Other Operating Expenses">Other Operating</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 font-medium text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[1300px]">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 select-none">
                <tr>
                  <th className="py-3 px-3">Expense ID</th>
                  <th className="py-3 px-3">Expense Date</th>
                  <th className="py-3 px-3">Payment Date</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-3">Payee / Supplier</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-3">Method</th>
                  <th className="py-3 px-3">Transaction / Ref ID</th>
                  <th className="py-3 px-3">Invoice Doc Ref</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenses.map((exp) => {
                  const paymentDate = exp.paymentDate || (exp.status === 'Completed' ? exp.expenseDate : '—');
                  const dept = exp.department || (
                    exp.category === 'Medical Supplies' ? 'Surgery & Operating Theatres' :
                    exp.category === 'Pharmacy Stock' ? 'Inpatient Central Pharmacy' :
                    exp.category === 'Laboratory Services' ? 'Clinical Pathology & Blood Bank' :
                    exp.category === 'Equipment & Maintenance' ? 'Biomedical Engineering' :
                    exp.category === 'Utilities & Facilities' ? 'Facilities & Infrastructure' :
                    exp.category === 'Payroll & Clinical Staff' ? 'Human Resources & Medical Staff' :
                    'Hospital Administration'
                  );
                  const txnId = exp.transactionId || `TXN-${exp.id.toUpperCase().replace('_', '-')}`;

                  return (
                    <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* 1. Expense ID */}
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {exp.id}
                      </td>

                      {/* 2. Expense Date */}
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {exp.expenseDate}
                      </td>

                      {/* 3. Payment Date */}
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {paymentDate}
                      </td>

                      {/* 4. Category */}
                      <td className="py-2.5 px-3 font-semibold text-slate-800 whitespace-nowrap">
                        {exp.category}
                      </td>

                      {/* 5. Description */}
                      <td className="py-2.5 px-3 text-slate-700 max-w-xs truncate" title={exp.description}>
                        {exp.description}
                      </td>

                      {/* 6. Supplier / Payee */}
                      <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                        {exp.supplierOrPayee}
                      </td>

                      {/* 7. Department */}
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {dept}
                      </td>

                      {/* 8. Amount */}
                      <td className="py-2.5 px-3 text-right font-black text-rose-800 whitespace-nowrap">
                        {formatCurrency(exp.amount)}
                      </td>

                      {/* 9. Payment Method */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <CreditCard className="w-3 h-3 text-slate-400" />
                          {exp.paymentMethod}
                        </span>
                      </td>

                      {/* 10. Transaction / Ref ID */}
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {txnId}
                      </td>

                      {/* 11. Invoice Doc Ref */}
                      <td className="py-2.5 px-3 font-mono text-[11px] text-indigo-700 whitespace-nowrap font-medium">
                        {exp.invoiceReference}
                      </td>

                      {/* 12. Status */}
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          exp.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {exp.status}
                        </span>
                      </td>

                      {/* 13. Recorded By */}
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {exp.recordedBy}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 2: Supplier Payables Table */}
      {subTab === 'supplier_payables' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">Institutional Supplier Payables Ledger</span>
            <span className="text-slate-500">Aging accounts payable with partial payment capability</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">Supplier Name</th>
                  <th className="py-3 px-3">Invoice #</th>
                  <th className="py-3 px-3">Invoice Date</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3 text-right">Amount Due</th>
                  <th className="py-3 px-3 text-right text-emerald-700">Amount Paid</th>
                  <th className="py-3 px-3 text-right text-rose-700">Outstanding</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {supplierPayables.map((sp) => (
                  <tr key={sp.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{sp.supplierName}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{sp.supplierInvoiceNumber}</td>
                    <td className="py-2.5 px-3 text-slate-500">{sp.invoiceDate}</td>
                    <td className="py-2.5 px-3 text-slate-500">{sp.dueDate}</td>
                    <td className="py-2.5 px-3 text-right font-medium text-slate-800">{formatCurrency(sp.amountDue)}</td>
                    <td className="py-2.5 px-3 text-right font-semibold text-emerald-700">{formatCurrency(sp.amountPaid)}</td>
                    <td className="py-2.5 px-3 text-right font-black text-rose-800">{formatCurrency(sp.outstandingPayable)}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        sp.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : sp.status === 'Partially Paid'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : sp.status === 'Overdue'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {sp.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {sp.outstandingPayable > 0 ? (
                        <button
                          onClick={() => {
                            const pmt = Math.min(sp.outstandingPayable, 25000);
                            onRecordSupplierPayment(sp.id, pmt);
                          }}
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg transition-colors"
                        >
                          Disburse Partial Pay
                        </button>
                      ) : (
                        <span className="text-emerald-600 font-bold text-[11px] flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
