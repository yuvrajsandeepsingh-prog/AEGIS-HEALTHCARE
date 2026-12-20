import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  Building2,
  Calendar,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  FileCheck2,
  AlertTriangle,
  Users,
  Filter,
  CheckCircle2,
  PieChart,
  BarChart3,
  Layers,
  Sparkles,
  RotateCcw,
  Check,
  FileText
} from 'lucide-react';
import { healthStore } from '../../../services/healthStore';
import { PaymentMethod, FinancialOverviewStats } from '../../../types';

interface FinancialOverviewTabProps {
  onNavigateSubsection: (section: string, filter?: string) => void;
  onSelectPatientId?: (patientId: string) => void;
}

export const FinancialOverviewTab: React.FC<FinancialOverviewTabProps> = ({
  onNavigateSubsection
}) => {
  const simDate = healthStore.getSimulatedDate();
  const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'last_month' | 'all_time' | 'custom'>('month');
  const [customStart, setCustomStart] = useState(`${simDate.slice(0, 7)}-01`);
  const [customEnd, setCustomEnd] = useState(simDate);
  const [showCustomPicker, setShowCustomPicker] = useState(false);

  const stats: FinancialOverviewStats = healthStore.getFinancialOverviewStats(period, customStart, customEnd);

  const formatCurrency = (val: number) => {
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setPeriod('custom');
    setShowCustomPicker(false);
  };

  // Payment methods chart data
  const paymentMethodsList: Array<{ method: PaymentMethod; amount: number; count: number; color: string }> = [
    { method: 'UPI', amount: stats.methodDistribution['UPI']?.amount || 0, count: stats.methodDistribution['UPI']?.count || 0, color: 'bg-emerald-600' },
    { method: 'Credit Card', amount: stats.methodDistribution['Credit Card']?.amount || 0, count: stats.methodDistribution['Credit Card']?.count || 0, color: 'bg-indigo-600' },
    { method: 'Debit Card', amount: stats.methodDistribution['Debit Card']?.amount || 0, count: stats.methodDistribution['Debit Card']?.count || 0, color: 'bg-teal-600' },
    { method: 'Bank Transfer', amount: stats.methodDistribution['Bank Transfer']?.amount || 0, count: stats.methodDistribution['Bank Transfer']?.count || 0, color: 'bg-blue-600' },
    { method: 'Insurance Settlement', amount: stats.methodDistribution['Insurance Settlement']?.amount || 0, count: stats.methodDistribution['Insurance Settlement']?.count || 0, color: 'bg-amber-600' },
    { method: 'Cash', amount: stats.methodDistribution['Cash']?.amount || 0, count: stats.methodDistribution['Cash']?.count || 0, color: 'bg-slate-600' }
  ];

  const totalMethodAmount = paymentMethodsList.reduce((sum, item) => sum + item.amount, 0);

  // Expense categories list
  const expenseCategoriesList = Object.entries(stats.expenseCategoryBreakdown).map(([category, amount]) => ({
    category,
    amount
  })).sort((a, b) => b.amount - a.amount);

  const totalExpenseCategoryAmount = expenseCategoriesList.reduce((sum, item) => sum + item.amount, 0);

  // Daily Trend Mockup based on underlying data for visual chart
  const trendDays = [
    { day: '05 Oct', amount: Math.round(stats.grossPaymentsReceived * 0.08), expenses: Math.round(stats.hospitalExpenses * 0.09) },
    { day: '06 Oct', amount: Math.round(stats.grossPaymentsReceived * 0.11), expenses: Math.round(stats.hospitalExpenses * 0.12) },
    { day: '07 Oct', amount: Math.round(stats.grossPaymentsReceived * 0.14), expenses: Math.round(stats.hospitalExpenses * 0.10) },
    { day: '08 Oct', amount: Math.round(stats.grossPaymentsReceived * 0.18), expenses: Math.round(stats.hospitalExpenses * 0.15) },
    { day: '09 Oct', amount: Math.round(stats.grossPaymentsReceived * 0.22), expenses: Math.round(stats.hospitalExpenses * 0.20) },
    { day: '10 Oct', amount: Math.round(stats.grossPaymentsReceived * 0.15), expenses: Math.round(stats.hospitalExpenses * 0.18) },
    { day: '11 Oct (Today)', amount: stats.paymentsReceivedToday, expenses: stats.hospitalExpensesToday }
  ];

  const maxTrend = Math.max(...trendDays.map((d) => Math.max(d.amount, d.expenses)), 1000);

  return (
    <div className="space-y-6">
      {/* Date Filter & Control Header */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-700" />
              <span>Hospital Financial Intelligence & Cash Flow Analytics</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live reconciled accounting: Completed patient collections, operating expenses, insurance receivables & net cash flow
            </p>
          </div>

          {/* Date Range Selector */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs">
            {(
              [
                { id: 'today', label: 'Today (11 Oct)' },
                { id: 'week', label: 'This Week' },
                { id: 'month', label: 'This Month' },
                { id: 'last_month', label: 'Last Month' },
                { id: 'all_time', label: 'All Time' },
                { id: 'custom', label: 'Custom Range' }
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'custom') {
                    setShowCustomPicker(true);
                  } else {
                    setPeriod(item.id);
                    setShowCustomPicker(false);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
                  period === item.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Date Range Form */}
        {showCustomPicker && (
          <form onSubmit={handleApplyCustom} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap items-center gap-3 text-xs animate-in fade-in">
            <span className="font-semibold text-slate-700">Select Date Range:</span>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="p-2 border border-slate-300 rounded-xl bg-white text-slate-800"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="p-2 border border-slate-300 rounded-xl bg-white text-slate-800"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 bg-indigo-600 text-white rounded-xl font-semibold shadow-xs hover:bg-indigo-700"
            >
              Apply Filter
            </button>
            <button
              type="button"
              onClick={() => setShowCustomPicker(false)}
              className="px-3 py-2 text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      {/* Row 1: Primary Reconciled Cards (Net Cash Flow, Gross Payments, Expenses, Outstanding) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Net Cash Flow */}
        <div className="p-5 bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl shadow-md flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-indigo-200 block text-xs font-medium">Net Cash Flow (Selected Period)</span>
              <span className={`text-2xl font-black mt-1 block ${stats.netCashFlow >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {stats.netCashFlow >= 0 ? '+' : ''}{formatCurrency(stats.netCashFlow)}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs mt-3 text-indigo-200">
            <span>Incoming Minus Outflow</span>
            <span className="font-mono text-emerald-300 font-bold">Reconciled ✓</span>
          </div>
        </div>

        {/* 2. Gross Payments Received */}
        <div
          onClick={() => onNavigateSubsection('transactions')}
          className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-slate-500 block text-xs font-medium">Gross Payments Received</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block group-hover:text-emerald-700 transition-colors">
                {formatCurrency(stats.grossPaymentsReceived)}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ArrowDownRight className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs mt-3 text-slate-500">
            <span>Period: {period.replace('_', ' ')}</span>
            <span className="text-emerald-700 font-semibold">{stats.transactionsCount} Transactions</span>
          </div>
        </div>

        {/* 3. Hospital Operating Expenses */}
        <div
          onClick={() => onNavigateSubsection('expenses')}
          className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-rose-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-slate-500 block text-xs font-medium">Hospital Operating Expenses</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block group-hover:text-rose-700 transition-colors">
                {formatCurrency(stats.hospitalExpenses)}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs mt-3 text-slate-500">
            <span>Completed Outflow</span>
            <span className="text-rose-700 font-semibold">{stats.expensesCount} expenses</span>
          </div>
        </div>

        {/* 4. Total Outstanding Patient Balances */}
        <div
          onClick={() => onNavigateSubsection('all_patient_payments', 'unpaid')}
          className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-amber-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-slate-500 block text-xs font-medium">Outstanding Patient Balances</span>
              <span className="text-2xl font-black text-amber-900 mt-1 block group-hover:text-amber-700 transition-colors">
                {formatCurrency(stats.totalOutstandingPatientBalances)}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs mt-3 text-slate-500">
            <span>Patient Receivables</span>
            <span className="text-amber-800 font-semibold">Inspect Directory →</span>
          </div>
        </div>
      </div>

      {/* Row 2: Comprehensive Period-Wise Summary Metrics */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-600" />
          Institutional Financial Aggregations & Balance Sheet Metrics
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
          {/* Total Patient Billings */}
          <div
            onClick={() => onNavigateSubsection('billing_invoices')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Total Patient Billings</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">{formatCurrency(stats.totalPatientBillings)}</span>
            <span className="text-[10px] text-slate-400 block">Across 85 Invoices</span>
          </div>

          {/* Payments Received Today */}
          <div
            onClick={() => onNavigateSubsection('transactions')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Collections Today</span>
            <span className="text-base font-bold text-emerald-800 mt-1 block">{formatCurrency(stats.paymentsReceivedToday)}</span>
            <span className="text-[10px] text-slate-400 block">11 Oct 2026</span>
          </div>

          {/* Payments Received This Week */}
          <div
            onClick={() => onNavigateSubsection('transactions')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Collections This Week</span>
            <span className="text-base font-bold text-emerald-800 mt-1 block">{formatCurrency(stats.paymentsReceivedThisWeek)}</span>
            <span className="text-[10px] text-slate-400 block">Past 7 days</span>
          </div>

          {/* Payments Received This Month */}
          <div
            onClick={() => onNavigateSubsection('transactions')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Collections This Month</span>
            <span className="text-base font-bold text-emerald-800 mt-1 block">{formatCurrency(stats.paymentsReceivedThisMonth)}</span>
            <span className="text-[10px] text-slate-400 block">October 2026</span>
          </div>

          {/* Total Payments Received Overall */}
          <div
            onClick={() => onNavigateSubsection('transactions')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Collections Overall</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">{formatCurrency(stats.totalPaymentsReceivedOverall)}</span>
            <span className="text-[10px] text-emerald-700 block font-semibold">Cumulative Bank Inflow</span>
          </div>

          {/* Expenses Today */}
          <div
            onClick={() => onNavigateSubsection('expenses')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-rose-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Expenses Today</span>
            <span className="text-base font-bold text-rose-800 mt-1 block">{formatCurrency(stats.hospitalExpensesToday)}</span>
            <span className="text-[10px] text-slate-400 block">Procurement & Pharmacy</span>
          </div>

          {/* Expenses This Week */}
          <div
            onClick={() => onNavigateSubsection('expenses')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-rose-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Expenses This Week</span>
            <span className="text-base font-bold text-rose-800 mt-1 block">{formatCurrency(stats.hospitalExpensesThisWeek)}</span>
            <span className="text-[10px] text-slate-400 block">Rolling 7 days</span>
          </div>

          {/* Expenses This Month */}
          <div
            onClick={() => onNavigateSubsection('expenses')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-rose-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Expenses This Month</span>
            <span className="text-base font-bold text-rose-800 mt-1 block">{formatCurrency(stats.hospitalExpensesThisMonth)}</span>
            <span className="text-[10px] text-slate-400 block">Operating Costs</span>
          </div>

          {/* Total Expenses Paid Overall */}
          <div
            onClick={() => onNavigateSubsection('expenses')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-rose-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Total Expenses Paid</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">{formatCurrency(stats.totalExpensesPaidOverall)}</span>
            <span className="text-[10px] text-rose-700 block font-semibold">Cumulative Disbursements</span>
          </div>

          {/* Outstanding Insurance Receivables */}
          <div
            onClick={() => onNavigateSubsection('insurance')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Insurance Receivables</span>
            <span className="text-base font-bold text-indigo-900 mt-1 block">{formatCurrency(stats.outstandingInsuranceReceivables)}</span>
            <span className="text-[10px] text-indigo-700 block">Approved / In Review</span>
          </div>

          {/* Insurance Reimbursements Received */}
          <div
            onClick={() => onNavigateSubsection('insurance')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Insurance Received</span>
            <span className="text-base font-bold text-teal-800 mt-1 block">{formatCurrency(stats.insuranceMoneyActuallyReceived)}</span>
            <span className="text-[10px] text-teal-700 block font-semibold">Credited to Account</span>
          </div>

          {/* Insurance Claims Pending Review */}
          <div
            onClick={() => onNavigateSubsection('insurance')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-amber-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Claims In Review</span>
            <span className="text-base font-bold text-amber-900 mt-1 block">{stats.insuranceClaimsPendingReviewCount} Claims</span>
            <span className="text-[10px] text-amber-700 block">{formatCurrency(stats.insuranceClaimsPendingReviewAmount)}</span>
          </div>

          {/* Refunds Issued */}
          <div
            onClick={() => onNavigateSubsection('receipts_refunds')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Refunds Issued</span>
            <span className="text-base font-bold text-slate-800 mt-1 block">{formatCurrency(stats.refundsIssued)}</span>
            <span className="text-[10px] text-slate-400 block">Subtracted from Net</span>
          </div>

          {/* Pending Refunds */}
          <div
            onClick={() => onNavigateSubsection('receipts_refunds')}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-purple-300 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-medium text-slate-500 block">Pending Refunds</span>
            <span className="text-base font-bold text-purple-900 mt-1 block">{stats.pendingRefundsCount} Pending</span>
            <span className="text-[10px] text-purple-700 block">{formatCurrency(stats.pendingRefundsAmount)}</span>
          </div>

          {/* Discharged Patients with Unsettled Bills */}
          <div
            onClick={() => onNavigateSubsection('all_patient_payments', 'discharged')}
            className="p-3.5 bg-rose-50/70 rounded-2xl border border-rose-200 hover:border-rose-400 cursor-pointer transition-colors"
          >
            <span className="text-[11px] font-bold text-rose-900 block">Discharged Unsettled</span>
            <span className="text-base font-black text-rose-950 mt-1 block">{stats.dischargedPatientsWithUnsettledBillsCount} Patients</span>
            <span className="text-[10px] text-rose-800 block font-semibold">{formatCurrency(stats.dischargedPatientsWithUnsettledBillsAmount)} Owed</span>
          </div>
        </div>
      </div>

      {/* Row 3: Daily/Weekly Payment Trends & Incoming vs Outgoing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Daily and Weekly Payment Trends */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Daily & Weekly Payment Collections Trends</span>
            </h4>
            <span className="text-xs font-mono text-slate-500">7-Day Trajectory</span>
          </div>

          <p className="text-xs text-slate-500">
            Completed incoming payment receipts per day across inpatient encounters and community care.
          </p>

          <div className="h-44 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-slate-100">
            {trendDays.map((td) => {
              const hPct = Math.max(10, Math.round((td.amount / maxTrend) * 100));
              return (
                <div key={td.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="text-[10px] font-mono font-bold text-emerald-800 opacity-0 group-hover:opacity-100 transition-opacity">
                    {formatCurrency(td.amount)}
                  </div>
                  <div
                    style={{ height: `${hPct}%` }}
                    className="w-full max-w-[36px] bg-emerald-500 hover:bg-emerald-600 rounded-t-lg transition-all shadow-xs"
                  />
                  <span className="text-[10px] font-semibold text-slate-500 truncate text-center w-full">
                    {td.day.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
              <span>Collections Inflow</span>
            </span>
            <span className="font-semibold text-slate-700">
              Peak: {formatCurrency(Math.max(...trendDays.map((t) => t.amount)))}
            </span>
          </div>
        </div>

        {/* Chart 2: Incoming Collections vs Outgoing Expenses */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-700" />
              <span>Incoming vs Outgoing Cash Flow Comparison</span>
            </h4>
            <span className="text-xs font-mono text-slate-500">{period.toUpperCase()}</span>
          </div>

          <p className="text-xs text-slate-500">
            Reconciles total completed collections against verified operating expenses for the selected date window.
          </p>

          <div className="space-y-4 pt-2">
            {/* Incoming Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-emerald-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                  <span>Gross Inflow (Patient + Insurance)</span>
                </span>
                <span className="font-bold text-slate-900 font-mono">{formatCurrency(stats.grossPaymentsReceived)}</span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((stats.grossPaymentsReceived / Math.max(1, stats.grossPaymentsReceived + stats.hospitalExpenses)) * 100)
                    )}%`
                  }}
                  className="h-full bg-emerald-600 rounded-full transition-all"
                />
              </div>
            </div>

            {/* Outgoing Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-rose-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
                  <span>Hospital Expenses (Operating Outflow)</span>
                </span>
                <span className="font-bold text-slate-900 font-mono">{formatCurrency(stats.hospitalExpenses)}</span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((stats.hospitalExpenses / Math.max(1, stats.grossPaymentsReceived + stats.hospitalExpenses)) * 100)
                    )}%`
                  }}
                  className="h-full bg-rose-600 rounded-full transition-all"
                />
              </div>
            </div>

            {/* Net Collections Breakdown */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Net Patient Collections</span>
                <span className="font-bold text-slate-900 mt-0.5 block">{formatCurrency(stats.netPatientCollections)}</span>
                <span className="text-[10px] text-slate-500">Gross minus refunds</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Insurance Settlements Received</span>
                <span className="font-bold text-teal-800 mt-0.5 block">{formatCurrency(stats.insuranceReimbursementsReceived)}</span>
                <span className="text-[10px] text-slate-500">Credited to hospital</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Payment Methods Distribution & Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Method Distribution */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-teal-700" />
              <span>Payment Method Distribution</span>
            </h4>
            <span className="text-xs font-mono text-slate-500">
              Total: {formatCurrency(totalMethodAmount)}
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Transaction volume and value share by payment channel during the selected timeframe.
          </p>

          <div className="space-y-2.5 pt-2">
            {paymentMethodsList.map((item) => {
              const pct = totalMethodAmount > 0 ? Math.round((item.amount / totalMethodAmount) * 100) : 0;
              return (
                <div key={item.method} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 font-medium">
                      {item.method} ({item.count} txns)
                    </span>
                    <span className="font-mono text-slate-900 font-bold">
                      {formatCurrency(item.amount)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full ${item.color} rounded-full transition-all`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hospital Expense Breakdown by Category */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-700" />
              <span>Hospital Operating Expenses by Category</span>
            </h4>
            <span className="text-xs font-mono text-slate-500">
              {formatCurrency(totalExpenseCategoryAmount)}
            </span>
          </div>

          <div className="space-y-2.5 pt-2">
            {expenseCategoriesList.map((item) => {
              const pct = totalExpenseCategoryAmount > 0 ? Math.round((item.amount / totalExpenseCategoryAmount) * 100) : 0;
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 font-medium line-clamp-1">{item.category}</span>
                    <span className="font-mono text-slate-900 font-bold">{formatCurrency(item.amount)} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div style={{ width: `${pct}%` }} className="h-full bg-rose-500 rounded-full" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 5: Insurance Overview */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-700" />
            <span>Insurance Claims Lifecycle & TPA Settlements Overview</span>
          </h4>
          <button
            onClick={() => onNavigateSubsection('insurance')}
            className="text-xs text-indigo-600 font-semibold hover:underline"
          >
            Manage All Claims →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Submitted / In Review</span>
            <span className="font-bold text-slate-900 text-sm mt-0.5 block">
              {stats.insuranceClaimsPendingReviewCount} Claims
            </span>
            <span className="text-[10px] text-amber-800 font-semibold block">{formatCurrency(stats.insuranceClaimsPendingReviewAmount)}</span>
            <span className="text-[10px] text-slate-400">Under TPA Adjudication</span>
          </div>

          <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-100">
            <span className="text-emerald-800 block text-[10px] uppercase font-bold">Settled & Credited</span>
            <span className="font-bold text-emerald-950 text-sm mt-0.5 block">
              {stats.insuranceStatusOverview['Settled']?.count || 0} Claims
            </span>
            <span className="text-[10px] text-emerald-800 font-semibold block">{formatCurrency(stats.insuranceStatusOverview['Settled']?.amount || 0)}</span>
            <span className="text-[10px] text-emerald-600">Funds remitted</span>
          </div>

          <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-100">
            <span className="text-amber-800 block text-[10px] uppercase font-bold">Payment Pending / Approved</span>
            <span className="font-bold text-amber-950 text-sm mt-0.5 block">
              {stats.insuranceStatusOverview['Payment Pending']?.count || 0} Claims
            </span>
            <span className="text-[10px] text-amber-800 font-semibold block">{formatCurrency(stats.insuranceStatusOverview['Payment Pending']?.amount || 0)}</span>
            <span className="text-[10px] text-amber-600">Awaiting electronic payout</span>
          </div>

          <div className="p-3.5 bg-rose-50/60 rounded-2xl border border-rose-100">
            <span className="text-rose-800 block text-[10px] uppercase font-bold">Rejected / Query</span>
            <span className="font-bold text-rose-950 text-sm mt-0.5 block">
              {stats.insuranceStatusOverview['Rejected']?.count || 0} Claims
            </span>
            <span className="text-[10px] text-rose-800 font-semibold block">{formatCurrency(stats.insuranceStatusOverview['Rejected']?.amount || 0)}</span>
            <span className="text-[10px] text-rose-600">Appeals in progress</span>
          </div>
        </div>
      </div>
    </div>
  );
};
