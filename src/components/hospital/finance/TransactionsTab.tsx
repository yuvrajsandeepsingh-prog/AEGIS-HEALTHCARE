import React, { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  Download,
  DollarSign,
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  Building2,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { FinancialTransaction, TransactionType, PaymentMethod } from '../../../types';

interface TransactionsTabProps {
  transactions: FinancialTransaction[];
}

export const TransactionsTab: React.FC<TransactionsTabProps> = ({ transactions }) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  const formatCurrency = (val: number) => '₹' + val.toLocaleString('en-IN');

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      (t.patientName && t.patientName.toLowerCase().includes(search.toLowerCase())) ||
      (t.invoiceNumber && t.invoiceNumber.toLowerCase().includes(search.toLowerCase())) ||
      (t.paymentReference && t.paymentReference.toLowerCase().includes(search.toLowerCase())) ||
      t.payerOrPayee.toLowerCase().includes(search.toLowerCase());

    const matchesType = typeFilter === 'all' || t.transactionType === typeFilter;
    const matchesMethod = methodFilter === 'all' || t.paymentMethod === methodFilter;

    return matchesSearch && matchesType && matchesMethod;
  });

  const totalPages = Math.ceil(filteredTransactions.length / pageSize);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            Financial Transactions General Ledger
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time audit log of incoming collections, insurance settlements, refunds & hospital expense outflows
          </p>
        </div>

        <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200">
          Total Recorded: {transactions.length} Transactions
        </span>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions by ID, patient, invoice number, or reference..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium"
          >
            <option value="all">All Types</option>
            <option value="Patient Payment">Patient Payments</option>
            <option value="Insurance Settlement">Insurance Settlements</option>
            <option value="Hospital Expense">Hospital Expenses</option>
            <option value="Refund">Refunds</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium"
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

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Txn ID</th>
                <th className="py-3 px-3">Date & Time</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Payer / Payee</th>
                <th className="py-3 px-3">Method</th>
                <th className="py-3 px-3">Reference</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedTransactions.map((t) => {
                const isOutflow = t.transactionType === 'Hospital Expense' || t.transactionType === 'Refund';

                return (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{t.id}</td>
                    <td className="py-3 px-3 text-slate-500 whitespace-nowrap">{t.date.replace('T', ' ').slice(0, 16)}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      <span className="flex items-center gap-1">
                        {isOutflow ? (
                          <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                        {t.transactionType}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block">{t.payerOrPayee}</span>
                      {t.patientName && t.payerOrPayee !== t.patientName && (
                        <span className="text-[10px] text-slate-400">Pt: {t.patientName}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-700">{t.paymentMethod}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-500">{t.paymentReference}</td>
                    <td className="py-3 px-3 text-right font-black">
                      <span className={isOutflow ? 'text-rose-700' : 'text-emerald-700'}>
                        {isOutflow ? '-' : '+'}{formatCurrency(t.amount)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : t.status === 'Partially Refunded' || t.status === 'Refunded'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {paginatedTransactions.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No transactions match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div>
            Showing <strong>{(currentPage - 1) * pageSize + 1}</strong> to{' '}
            <strong>{Math.min(currentPage * pageSize, filteredTransactions.length)}</strong> of{' '}
            <strong>{filteredTransactions.length}</strong> transactions
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-3 py-1 font-bold">
              {currentPage} / {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
